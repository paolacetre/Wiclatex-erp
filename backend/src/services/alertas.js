// Cálculo de alertas: lo usan la pantalla de Alertas, la campana y el resumen diario por correo
const Product = require('../models/Product')
const Installation = require('../models/Installation')
const Sale = require('../models/Sale')
const { alertaCopia } = require('./copias')
const { GENERA_CARTERA, resumenPago } = require('../models/Sale')
const Training = require('../models/Training')
const Solicitud = require('../models/Solicitud')
const { STOCK_MINIMO, DIAS_AVISO } = require('../utils/constantes')

const DIA = 24 * 60 * 60 * 1000
const ORDEN_NIVEL = { critica: 0, advertencia: 1, info: 2 }

// Las fechas de los formularios se guardan como medianoche UTC,
// así que "hoy" se expresa igual: el día local a medianoche UTC.
function hoyUTC() {
  const n = new Date()
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()))
}

const nombreDe = (x, campo = 'nombre') => (x && x[campo]) || '—'
const dinero = (v) => `$${Number(v || 0).toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const unidades = (n) => (n === 1 ? 'Queda 1 unidad' : `Quedan ${n} unidades`)

const ROLES_SOLICITUDES = ['Administrador', 'Representante']
const ROLES_CARTERA = ['Administrador', 'Representante']
const HORA = 60 * 60 * 1000
function hace(fecha) {
  const horas = Math.floor((Date.now() - new Date(fecha).getTime()) / HORA)
  if (horas < 1) return 'hace menos de 1 hora'
  if (horas < 24) return `hace ${horas} h`
  const dias = Math.floor(horas / 24)
  return dias === 1 ? 'hace 1 día' : `hace ${dias} días`
}

// Pendientes vencidos y lo que vence en los próximos DIAS_AVISO días.
// rol: quién consulta (sin rol = resumen diario del dueño, incluye todo)
async function calcularAlertas({ rol } = {}) {
  const verSistema = !rol || rol === 'Administrador'
  const verSolicitudes = !rol || ROLES_SOLICITUDES.includes(rol)
  const verCartera = !rol || ROLES_CARTERA.includes(rol)
  const hoy = hoyUTC()
  const limite = new Date(hoy.getTime() + (DIAS_AVISO + 1) * DIA)

  const [productos, mantenimientos, instalaciones, ventas, capacitaciones, solicitudes, cobros] = await Promise.all([
    Product.find({
      estado: true,
      $expr: { $lte: [{ $ifNull: ['$stock', 0] }, { $ifNull: ['$stock_minimo', STOCK_MINIMO] }] }
    }),
    Installation.find({ fecha_proximo_mantenimiento: { $lt: limite } })
      .populate('cliente', 'nombre_empresa')
      .populate('producto', 'nombre')
      .populate('tecnico_asignado', 'nombre'),
    Installation.find({ estado: { $in: ['Programada', 'Pendiente'] }, fecha_instalacion: { $lt: limite } })
      .populate('cliente', 'nombre_empresa')
      .populate('producto', 'nombre')
      .populate('tecnico_asignado', 'nombre'),
    Sale.find({ estado: { $in: ['Pedido', 'En Proceso'] }, fecha_entrega_estimada: { $lt: limite } })
      .populate('cliente', 'nombre_empresa'),
    Training.find({ estado: 'Programada', fecha_inicio: { $gte: hoy, $lt: limite } }),
    verSolicitudes ? Solicitud.find({ estado: 'Nueva' }).sort({ createdAt: 1 }).lean() : [],
    // Cobros: solo las ventas con fecha límite de pago (las demás se ven en Cartera, sin alerta diaria)
    verCartera
      ? Sale.find({ estado: { $in: GENERA_CARTERA }, fecha_limite_pago: { $lt: limite } }).populate('cliente', 'nombre_empresa')
      : []
  ])

  const alertas = []

  for (const p of productos) {
    const stock = p.stock ?? 0
    const agotado = stock <= 0
    alertas.push({
      id: `stock-${p._id}`,
      tipo: 'stock',
      nivel: agotado ? 'critica' : 'advertencia',
      titulo: `${agotado ? 'Sin stock' : 'Stock bajo'}: ${p.nombre}`,
      detalle: `${unidades(stock)} (mínimo ${p.stock_minimo ?? STOCK_MINIMO})`,
      fecha: null,
      enlace: '/products'
    })
  }

  for (const i of mantenimientos) {
    const vencido = i.fecha_proximo_mantenimiento < hoy
    alertas.push({
      id: `mantenimiento-${i._id}`,
      tipo: 'mantenimiento',
      nivel: vencido ? 'critica' : 'advertencia',
      titulo: `${vencido ? 'Mantenimiento vencido' : 'Mantenimiento próximo'}: ${nombreDe(i.producto)}`,
      detalle: `${nombreDe(i.cliente, 'nombre_empresa')} · Instalación ${i.numero_instalacion}` +
        (i.tecnico_asignado ? ` · Técnico: ${i.tecnico_asignado.nombre}` : ''),
      fecha: i.fecha_proximo_mantenimiento,
      enlace: '/installations'
    })
  }

  for (const i of instalaciones) {
    const atrasada = i.fecha_instalacion < hoy
    alertas.push({
      id: `instalacion-${i._id}`,
      tipo: 'instalacion',
      nivel: atrasada ? 'critica' : 'info',
      titulo: `${atrasada ? 'Instalación atrasada' : 'Instalación próxima'}: ${i.numero_instalacion}`,
      detalle: `${nombreDe(i.cliente, 'nombre_empresa')} · ${nombreDe(i.producto)}` +
        (i.tecnico_asignado ? ` · Técnico: ${i.tecnico_asignado.nombre}` : ''),
      fecha: i.fecha_instalacion,
      enlace: '/installations'
    })
  }

  for (const v of ventas) {
    const atrasada = v.fecha_entrega_estimada < hoy
    alertas.push({
      id: `entrega-${v._id}`,
      tipo: 'entrega',
      nivel: atrasada ? 'critica' : 'advertencia',
      titulo: `${atrasada ? 'Entrega atrasada' : 'Entrega próxima'}: venta ${v.numero_venta}`,
      detalle: `${nombreDe(v.cliente, 'nombre_empresa')} · Estado: ${v.estado} · Total ${dinero(v.total)}`,
      fecha: v.fecha_entrega_estimada,
      enlace: '/sales'
    })
  }

  for (const v of cobros) {
    const { saldo } = resumenPago(v)
    if (saldo <= 0) continue
    const vencido = v.fecha_limite_pago < hoy
    alertas.push({
      id: `cobro-${v._id}`,
      tipo: 'cobro',
      nivel: vencido ? 'critica' : 'advertencia',
      titulo: `${vencido ? 'Pago vencido' : 'Pago próximo a vencer'}: venta ${v.numero_venta}`,
      detalle: `${nombreDe(v.cliente, 'nombre_empresa')} · Saldo ${dinero(saldo)} de ${dinero(v.total)}`,
      fecha: v.fecha_limite_pago,
      enlace: '/cartera'
    })
  }

  for (const c of capacitaciones) {
    alertas.push({
      id: `capacitacion-${c._id}`,
      tipo: 'capacitacion',
      nivel: 'info',
      titulo: `Capacitación próxima: ${c.nombre}`,
      detalle: `${c.duracion_horas} h${c.tema ? ` · ${c.tema}` : ''}`,
      fecha: c.fecha_inicio,
      enlace: '/trainings'
    })
  }

  for (const s of solicitudes) {
    const sinResponder = Date.now() - new Date(s.createdAt).getTime() > 24 * HORA
    const productos = (s.productos || []).map((p) => `${p.cantidad} × ${p.nombre}`).join(', ')
    alertas.push({
      id: `solicitud-${s._id}`,
      tipo: 'solicitud',
      nivel: sinResponder ? 'advertencia' : 'info',
      titulo: `${sinResponder ? 'Solicitud sin responder' : 'Nueva solicitud web'}: ${s.empresa ? `${s.nombre} (${s.empresa})` : s.nombre}`,
      detalle: [`Recibida ${hace(s.createdAt)}`, s.telefono && `Tel. ${s.telefono}`, productos].filter(Boolean).join(' · '),
      fecha: null,
      enlace: '/solicitudes'
    })
  }

  if (verSistema) {
    const copia = alertaCopia()
    if (copia) alertas.push(copia)
  }

  alertas.sort((a, b) =>
    ORDEN_NIVEL[a.nivel] - ORDEN_NIVEL[b.nivel] ||
    (a.fecha ? new Date(a.fecha).getTime() : Infinity) - (b.fecha ? new Date(b.fecha).getTime() : Infinity)
  )

  const resumen = { total: alertas.length, critica: 0, advertencia: 0, info: 0 }
  alertas.forEach((a) => { resumen[a.nivel]++ })

  return { alertas, resumen, dias_aviso: DIAS_AVISO }
}

module.exports = { calcularAlertas, hoyUTC }
