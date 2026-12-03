// Agenda del dueño: lo que hay que hacer (atrasado y próximos días), con los datos
// del cliente para llamar, escribir por WhatsApp o ver la dirección en el mapa.
const Installation = require('../models/Installation')
const Sale = require('../models/Sale')
const Training = require('../models/Training')
const { hoyUTC } = require('./alertas')

const DIA = 24 * 60 * 60 * 1000
const CAMPOS_CLIENTE = 'nombre_empresa contacto_principal telefono direccion ciudad'

const datosCliente = (c) =>
  c
    ? {
        id: c._id,
        nombre: c.nombre_empresa,
        contacto: c.contacto_principal || null,
        telefono: c.telefono || null,
        direccion: c.direccion || null,
        ciudad: c.ciudad || null
      }
    : null

async function calcularAgenda({ dias = 30 } = {}) {
  const hoy = hoyUTC()
  const limite = new Date(hoy.getTime() + (dias + 1) * DIA)
  const conCliente = (q) =>
    q.populate('cliente', CAMPOS_CLIENTE).populate('producto', 'nombre').populate('tecnico_asignado', 'nombre')

  const [mantenimientos, instalaciones, ventas, capacitaciones] = await Promise.all([
    conCliente(Installation.find({ fecha_proximo_mantenimiento: { $lt: limite } })),
    conCliente(Installation.find({ estado: { $in: ['Programada', 'Pendiente'] }, fecha_instalacion: { $lt: limite } })),
    Sale.find({ estado: { $in: ['Pedido', 'En Proceso'] }, fecha_entrega_estimada: { $lt: limite } }).populate('cliente', CAMPOS_CLIENTE),
    Training.find({ estado: 'Programada', fecha_inicio: { $gte: hoy, $lt: limite } })
  ])

  const eventos = []

  for (const i of mantenimientos) {
    eventos.push({
      id: `mantenimiento-${i._id}`,
      tipo: 'mantenimiento',
      fecha: i.fecha_proximo_mantenimiento,
      vencido: i.fecha_proximo_mantenimiento < hoy,
      titulo: `Mantenimiento: ${i.producto?.nombre || 'equipo'}`,
      detalle: `Instalación ${i.numero_instalacion}`,
      cliente: datosCliente(i.cliente),
      lugar: i.ubicacion || null,
      tecnico: i.tecnico_asignado?.nombre || null,
      instalacion_id: i._id
    })
  }

  for (const i of instalaciones) {
    eventos.push({
      id: `instalacion-${i._id}`,
      tipo: 'instalacion',
      fecha: i.fecha_instalacion,
      vencido: i.fecha_instalacion < hoy,
      titulo: `Instalación: ${i.producto?.nombre || i.numero_instalacion}`,
      detalle: `N° ${i.numero_instalacion} · ${i.estado}`,
      cliente: datosCliente(i.cliente),
      lugar: i.ubicacion || null,
      tecnico: i.tecnico_asignado?.nombre || null,
      instalacion_id: i._id
    })
  }

  for (const v of ventas) {
    eventos.push({
      id: `entrega-${v._id}`,
      tipo: 'entrega',
      fecha: v.fecha_entrega_estimada,
      vencido: v.fecha_entrega_estimada < hoy,
      titulo: `Entrega: venta ${v.numero_venta}`,
      detalle: `Estado: ${v.estado}`,
      cliente: datosCliente(v.cliente),
      lugar: null,
      tecnico: null,
      venta_id: v._id
    })
  }

  for (const c of capacitaciones) {
    eventos.push({
      id: `capacitacion-${c._id}`,
      tipo: 'capacitacion',
      fecha: c.fecha_inicio,
      vencido: false,
      titulo: `Capacitación: ${c.nombre}`,
      detalle: `${c.duracion_horas} h${c.tema ? ` · ${c.tema}` : ''}`,
      cliente: null,
      lugar: null,
      tecnico: null
    })
  }

  eventos.sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
  return { eventos, dias, hoy }
}

module.exports = { calcularAgenda }
