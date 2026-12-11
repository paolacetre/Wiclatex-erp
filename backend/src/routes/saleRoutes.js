const express = require('express')
const mongoose = require('mongoose')
const router = express.Router()
const Sale = require('../models/Sale')
const { GENERA_CARTERA, resumenPago, pesos: pesosVenta } = require('../models/Sale')
const Product = require('../models/Product')
const { permitirRoles } = require('../middleware/auth')
const { generarPdfVenta, pesos } = require('../services/cotizacionPdf')
const { enviarCorreo, correoConfigurado, explicarError, logoCorreo } = require('../utils/correo')

const idDe = (v) => String(v && v._id ? v._id : v)

// Descuenta (signo -1) o devuelve (signo +1) stock; si falta stock revierte y lanza error
async function moverStock(lineas = [], signo) {
  const aplicadas = []
  try {
    for (const l of lineas) {
      const cantidad = Number(l.cantidad) || 0
      const filtro = { _id: idDe(l.producto) }
      if (signo < 0) filtro.stock = { $gte: cantidad }
      const prod = await Product.findOneAndUpdate(filtro, { $inc: { stock: signo * cantidad } })
      if (!prod) {
        const real = await Product.findById(filtro._id)
        throw Object.assign(
          new Error(real ? `Stock insuficiente de "${real.nombre}" (disponible ${real.stock})` : 'Producto no encontrado'),
          { name: 'ValidationError' }
        )
      }
      aplicadas.push(l)
    }
  } catch (err) {
    for (const l of aplicadas) {
      await Product.findByIdAndUpdate(idDe(l.producto), { $inc: { stock: -signo * (Number(l.cantidad) || 0) } })
    }
    throw err
  }
}

// Campos que calcula el servidor o que no se editan desde el formulario
// (los pagos tienen su propia ruta: /:id/pagos)
function datosEditables(body = {}) {
  const { _id, __v, subtotal, iva, total, createdAt, updatedAt, pagos, pagado, saldo, estado_pago, ...datos } = body
  if (!datos.numero_venta) delete datos.numero_venta // vacío = consecutivo automático (o se conserva el actual)
  return datos
}

function responderError(res, error) {
  if (error.code === 11000) return res.status(400).json({ error: 'Ya existe una venta con ese número' })
  if (error.name === 'ValidationError') {
    const mensajes = error.errors ? Object.values(error.errors).map((e) => e.message) : [error.message]
    return res.status(400).json({ error: mensajes.join('. ') })
  }
  if (error.name === 'CastError') return res.status(404).json({ error: 'Venta no encontrada' })
  res.status(500).json({ error: error.message })
}

const conDatos = (q) => q.populate('cliente').populate('productos.producto').populate('pagos.registrado_por', 'nombre')

// Crear venta (las cotizaciones no descuentan stock; los pedidos sí)
router.post('/', async (req, res) => {
  try {
    const venta = new Sale(datosEditables(req.body))
    await venta.validate()
    if (venta.mueveStock()) await moverStock(venta.productos, -1)
    try {
      await venta.save()
    } catch (e) {
      if (venta.mueveStock()) await moverStock(venta.productos, 1)
      throw e
    }
    await venta.populate('cliente')
    await venta.populate('productos.producto')
    res.status(201).json(venta)
  } catch (error) {
    responderError(res, error)
  }
})

// Obtener todas las ventas (las más recientes primero)
router.get('/', async (req, res) => {
  try {
    res.json(await conDatos(Sale.find().sort({ fecha_venta: -1 })))
  } catch (error) {
    responderError(res, error)
  }
})

// ── Cartera: lo que deben los clientes ──────────────────────────────────────────
// Solo el administrador y los representantes ven y registran cobros
const ROLES_CARTERA = ['Administrador', 'Representante']
const DIA = 24 * 60 * 60 * 1000

// Las fechas de formulario se guardan como medianoche UTC: "hoy" se expresa igual
function hoyUTC() {
  const n = new Date()
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()))
}

// Ventas en firme con saldo pendiente + totales para las tarjetas de la pantalla Cartera
router.get('/cartera', permitirRoles(...ROLES_CARTERA), async (req, res) => {
  try {
    const hoy = hoyUTC()
    const n = new Date()
    const inicioMes = new Date(Date.UTC(n.getFullYear(), n.getMonth(), 1))

    const [ventas, conPagosDelMes] = await Promise.all([
      Sale.find({ estado: { $in: GENERA_CARTERA } })
        .populate('cliente', 'nombre_empresa contacto_principal telefono email')
        .populate('pagos.registrado_por', 'nombre'),
      Sale.find({ 'pagos.fecha': { $gte: inicioMes } }).select('pagos').lean()
    ])

    const pendientes = ventas
      .filter((v) => resumenPago(v).saldo > 0)
      .map((v) => v.toJSON())
      .sort((a, b) => {
        // Primero lo vencido, luego por fecha límite (las que no tienen van al final) y por antigüedad
        const la = a.fecha_limite_pago ? new Date(a.fecha_limite_pago).getTime() : Infinity
        const lb = b.fecha_limite_pago ? new Date(b.fecha_limite_pago).getTime() : Infinity
        return la - lb || new Date(a.fecha_venta) - new Date(b.fecha_venta)
      })

    const vencidas = pendientes.filter((v) => v.fecha_limite_pago && new Date(v.fecha_limite_pago) < hoy)
    const cobrado_mes = conPagosDelMes
      .flatMap((v) => v.pagos)
      .filter((p) => new Date(p.fecha) >= inicioMes)
      .reduce((s, p) => s + (p.valor || 0), 0)

    res.json({
      ventas: pendientes,
      resumen: {
        por_cobrar: pendientes.reduce((s, v) => s + v.saldo, 0),
        ventas: pendientes.length,
        clientes: new Set(pendientes.map((v) => String(v.cliente?._id))).size,
        vencido: vencidas.reduce((s, v) => s + v.saldo, 0),
        ventas_vencidas: vencidas.length,
        cobrado_mes: Math.round(cobrado_mes * 100) / 100
      }
    })
  } catch (error) {
    responderError(res, error)
  }
})

// Registrar un abono o pago: { fecha, valor, metodo, referencia, notas }
router.post('/:id/pagos', permitirRoles(...ROLES_CARTERA), async (req, res) => {
  try {
    const venta = await Sale.findById(req.params.id)
    if (!venta) return res.status(404).json({ error: 'Venta no encontrada' })
    if (venta.estado === 'Cotización') {
      return res.status(400).json({ error: 'Es una cotización: para registrar pagos, primero cámbiala a Pedido.' })
    }
    if (!GENERA_CARTERA.includes(venta.estado)) {
      return res.status(400).json({ error: 'La venta está cancelada: no se pueden registrar pagos.' })
    }

    const { fecha, metodo, referencia, notas } = req.body || {}
    const valor = Math.round(Number(req.body?.valor) * 100) / 100
    const cuando = new Date(fecha)
    if (!fecha || Number.isNaN(cuando.getTime())) return res.status(400).json({ error: 'Indica la fecha del pago' })
    if (cuando.getTime() >= hoyUTC().getTime() + DIA) return res.status(400).json({ error: 'La fecha del pago no puede ser futura' })
    if (!(valor > 0)) return res.status(400).json({ error: 'El valor del pago debe ser mayor que cero' })

    const { saldo } = resumenPago(venta)
    if (valor > saldo + 0.01) {
      return res.status(400).json({
        error: saldo > 0 ? `El pago supera el saldo pendiente (${pesosVenta(saldo)})` : 'Esta venta ya está pagada en su totalidad'
      })
    }

    venta.pagos.push({
      fecha: cuando,
      valor,
      metodo: metodo || undefined,
      referencia: referencia || undefined,
      notas: notas || undefined,
      registrado_por: mongoose.isValidObjectId(req.usuario?.id) ? req.usuario.id : undefined
    })
    venta.updatedAt = Date.now()
    await venta.save()
    res.status(201).json(await conDatos(Sale.findById(venta._id)))
  } catch (error) {
    responderError(res, error)
  }
})

// Eliminar un pago mal registrado (solo Administrador, por el middleware soloAdminEliminar)
router.delete('/:id/pagos/:pagoId', async (req, res) => {
  try {
    const venta = await Sale.findById(req.params.id)
    if (!venta) return res.status(404).json({ error: 'Venta no encontrada' })
    const pago = venta.pagos.id(req.params.pagoId)
    if (!pago) return res.status(404).json({ error: 'Pago no encontrado' })
    pago.deleteOne()
    venta.updatedAt = Date.now()
    await venta.save()
    res.json(await conDatos(Sale.findById(venta._id)))
  } catch (error) {
    responderError(res, error)
  }
})

// PDF de la cotización / pedido
router.get('/:id/pdf', async (req, res) => {
  try {
    const r = await generarPdfVenta(req.params.id)
    if (!r) return res.status(404).json({ error: 'Venta no encontrada' })
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `inline; filename="${r.archivo}"`)
    res.setHeader('Cache-Control', 'no-store')
    res.send(r.buffer)
  } catch (error) {
    responderError(res, error)
  }
})

// Enviar el PDF por correo al cliente: { para, mensaje }
router.post('/:id/enviar', async (req, res) => {
  try {
    const para = String(req.body?.para || '').trim()
    const mensaje = String(req.body?.mensaje || '').trim().slice(0, 3000)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(para)) return res.status(400).json({ error: 'Escribe un correo válido' })
    if (!correoConfigurado()) {
      return res.status(400).json({ error: 'El correo del sistema no está configurado (EMAIL_USER y EMAIL_PASS en el servidor).' })
    }
    const r = await generarPdfVenta(req.params.id)
    if (!r) return res.status(404).json({ error: 'Venta no encontrada' })

    const { venta, config } = r
    const empresa = config.empresa?.nombre || 'WICLATEX'
    const tipo = venta.estado === 'Cotización' ? 'Cotización' : 'Pedido'
    const asunto = `${tipo} N° ${venta.numero_venta} · ${empresa}`
    const cuerpo = mensaje ||
      `Hola${venta.cliente?.contacto_principal ? ` ${venta.cliente.contacto_principal}` : ''},\n\n` +
      `Adjuntamos la ${tipo.toLowerCase()} N° ${venta.numero_venta} por un total de ${pesos(venta.total)}.\n\n` +
      'Quedamos atentos a cualquier inquietud.\n\nCordialmente,\n' + empresa
    const escapar = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1f2937;max-width:560px">
      <table role="presentation" style="border-collapse:collapse;margin:0 0 18px"><tr>
        <td style="padding:0 12px 0 0;vertical-align:middle">${logoCorreo(40)}</td>
        <td style="vertical-align:middle;font-size:20px;font-weight:bold;color:#2A145D;letter-spacing:1px">${escapar(empresa)}</td>
      </tr></table>
      ${escapar(cuerpo).replace(/\n/g, '<br>')}
      <p style="margin-top:20px;font-size:13px;color:#5b6474">📎 ${escapar(r.archivo)}</p></div>`

    await enviarCorreo({
      para,
      asunto,
      texto: cuerpo,
      html,
      nombre: empresa,
      responderA: config.empresa?.email || undefined,
      adjuntos: [{ filename: r.archivo, content: r.buffer, contentType: 'application/pdf' }]
    })
    res.json({ message: `${tipo} enviada a ${para}` })
  } catch (error) {
    if (error.code || error.responseCode) return res.status(502).json({ error: explicarError(error) })
    responderError(res, error)
  }
})

// Obtener venta por ID
router.get('/:id', async (req, res) => {
  try {
    const venta = await conDatos(Sale.findById(req.params.id))
    if (!venta) return res.status(404).json({ error: 'Venta no encontrada' })
    res.json(venta)
  } catch (error) {
    responderError(res, error)
  }
})

// Actualizar venta: devuelve el stock anterior y descuenta el nuevo según el estado
router.put('/:id', async (req, res) => {
  try {
    const venta = await Sale.findById(req.params.id)
    if (!venta) return res.status(404).json({ error: 'Venta no encontrada' })

    const antesMovia = venta.mueveStock()
    const lineasAntes = venta.productos.map((l) => ({ producto: l.producto, cantidad: l.cantidad }))

    venta.set({ ...datosEditables(req.body), updatedAt: Date.now() })
    await venta.validate()
    const lineasNuevas = venta.productos.map((l) => ({ producto: l.producto, cantidad: l.cantidad }))

    if (antesMovia) await moverStock(lineasAntes, 1)
    try {
      if (venta.mueveStock()) await moverStock(lineasNuevas, -1)
    } catch (e) {
      if (antesMovia) await moverStock(lineasAntes, -1).catch(() => {})
      throw e
    }
    try {
      await venta.save()
    } catch (e) {
      if (venta.mueveStock()) await moverStock(lineasNuevas, 1).catch(() => {})
      if (antesMovia) await moverStock(lineasAntes, -1).catch(() => {})
      throw e
    }
    await venta.populate('cliente')
    await venta.populate('productos.producto')
    res.json(venta)
  } catch (error) {
    responderError(res, error)
  }
})

// Eliminar venta (devuelve el stock si lo había descontado)
router.delete('/:id', async (req, res) => {
  try {
    const venta = await Sale.findByIdAndDelete(req.params.id)
    if (!venta) return res.status(404).json({ error: 'Venta no encontrada' })
    if (venta.mueveStock()) await moverStock(venta.productos, 1).catch(() => {})
    res.json({ message: 'Venta eliminada' })
  } catch (error) {
    responderError(res, error)
  }
})

module.exports = router
