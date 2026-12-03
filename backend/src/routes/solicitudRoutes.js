// Bandeja de solicitudes que llegan desde la página web (Administrador y Representante)
const express = require('express')
const mongoose = require('mongoose')
const Solicitud = require('../models/Solicitud')
const { ESTADOS_SOLICITUD } = require('../models/Solicitud')
const Client = require('../models/Client')
const Sale = require('../models/Sale')
const Product = require('../models/Product')
const ConfiguracionSitio = require('../models/ConfiguracionSitio')

const router = express.Router()

const conDatos = (q) =>
  q.populate('cliente', 'nombre_empresa tipo_documento numero_documento digito_verificacion')
    .populate('venta', 'numero_venta total estado')
    .populate('atendida_por', 'nombre')
    .populate('productos.producto', 'nombre precio codigo_producto estado')

function responderError(res, error) {
  if (error.code === 11000) {
    return res.status(400).json({ error: 'Ya existe un cliente con ese documento. Elige "Cliente existente" y búscalo en la lista.' })
  }
  if (error.name === 'ValidationError') {
    const mensajes = error.errors ? Object.values(error.errors).map((e) => e.message) : [error.message]
    return res.status(400).json({ error: mensajes.join('. ') })
  }
  if (error.name === 'CastError') return res.status(404).json({ error: 'Solicitud no encontrada' })
  res.status(500).json({ error: error.message })
}

router.get('/', async (req, res) => {
  try {
    const filtro = ESTADOS_SOLICITUD.includes(req.query.estado) ? { estado: req.query.estado } : {}
    res.json(await conDatos(Solicitud.find(filtro).sort({ createdAt: -1 }).limit(300)))
  } catch (error) {
    responderError(res, error)
  }
})

// Para el número del menú
router.get('/resumen', async (req, res) => {
  try {
    const conteo = await Solicitud.aggregate([{ $group: { _id: '$estado', n: { $sum: 1 } } }])
    const resumen = Object.fromEntries(ESTADOS_SOLICITUD.map((e) => [e, 0]))
    conteo.forEach((c) => { resumen[c._id] = c.n })
    res.json({ nuevas: resumen.Nueva, por_estado: resumen })
  } catch (error) {
    responderError(res, error)
  }
})

const digitos = (t) => String(t || '').replace(/\D/g, '')

// Clientes que podrían ser la misma persona/empresa (por documento, correo o celular)
async function posiblesClientes(s) {
  const doc = digitos(s.numero_documento)
  const tel = digitos(s.telefono).slice(-10)
  const email = String(s.email || '').toLowerCase()
  const clientes = await Client.find({ estado: true }).select('nombre_empresa tipo_documento numero_documento digito_verificacion email telefono contacto_principal ciudad').lean()
  return clientes
    .map((c) => {
      const motivos = []
      if (doc && digitos(c.numero_documento) === doc) motivos.push('documento')
      if (email && String(c.email || '').toLowerCase() === email) motivos.push('correo')
      if (tel.length >= 7 && digitos(c.telefono).slice(-10) === tel) motivos.push('celular')
      return motivos.length ? { ...c, motivos } : null
    })
    .filter(Boolean)
}

router.get('/:id', async (req, res) => {
  try {
    const s = await conDatos(Solicitud.findById(req.params.id))
    if (!s) return res.status(404).json({ error: 'Solicitud no encontrada' })
    const config = await ConfiguracionSitio.obtener()
    res.json({ solicitud: s, posibles_clientes: await posiblesClientes(s), iva_porcentaje: config.cotizacion.iva_porcentaje })
  } catch (error) {
    responderError(res, error)
  }
})

// Cambiar estado o notas internas
router.put('/:id', async (req, res) => {
  try {
    const s = await Solicitud.findById(req.params.id)
    if (!s) return res.status(404).json({ error: 'Solicitud no encontrada' })
    const { estado, notas } = req.body || {}
    if (estado !== undefined) {
      if (!ESTADOS_SOLICITUD.includes(estado)) return res.status(400).json({ error: 'Estado no válido' })
      if (estado === 'Convertida' && !s.venta) return res.status(400).json({ error: 'Para marcarla como convertida, crea la cotización' })
      s.estado = estado
      if (estado !== 'Nueva' && !s.atendida_en) {
        s.atendida_en = new Date()
        s.atendida_por = req.usuario.id
      }
    }
    if (notas !== undefined) s.notas = String(notas).slice(0, 2000)
    await s.save()
    res.json(await conDatos(Solicitud.findById(s._id)))
  } catch (error) {
    responderError(res, error)
  }
})

// Convierte la solicitud en cliente + cotización.
// body: { cliente_id } o { cliente: { nombre_empresa, tipo_documento, numero_documento, ... } },
//       productos: [{ producto, cantidad, precio_unitario }], iva_porcentaje, notas
router.post('/:id/convertir', async (req, res) => {
  let clienteCreado = null
  try {
    const s = await Solicitud.findById(req.params.id)
    if (!s) return res.status(404).json({ error: 'Solicitud no encontrada' })
    if (s.venta) return res.status(400).json({ error: 'Esta solicitud ya tiene una cotización' })

    const b = req.body || {}
    const lineas = (Array.isArray(b.productos) ? b.productos : []).filter((l) => mongoose.isValidObjectId(l?.producto))
    if (!lineas.length) return res.status(400).json({ error: 'Agrega al menos un producto a la cotización' })
    const existentes = await Product.countDocuments({ _id: { $in: lineas.map((l) => l.producto) } })
    if (existentes !== new Set(lineas.map((l) => String(l.producto))).size) {
      return res.status(400).json({ error: 'Uno de los productos ya no existe' })
    }

    let cliente
    if (b.cliente_id) {
      cliente = await Client.findOne({ _id: b.cliente_id, estado: true })
      if (!cliente) return res.status(400).json({ error: 'El cliente elegido no existe o está desactivado' })
    } else {
      const c = b.cliente || {}
      cliente = new Client({
        nombre_empresa: c.nombre_empresa,
        tipo_documento: c.tipo_documento || 'NIT',
        numero_documento: c.numero_documento,
        contacto_principal: c.contacto_principal,
        email: c.email,
        telefono: c.telefono,
        direccion: c.direccion,
        ciudad: c.ciudad,
        pais: 'Colombia'
      })
      await cliente.save()
      clienteCreado = cliente
    }

    const venta = new Sale({
      cliente: cliente._id,
      estado: 'Cotización',
      productos: lineas.map((l) => ({
        producto: l.producto,
        cantidad: Number(l.cantidad),
        precio_unitario: Number(l.precio_unitario)
      })),
      iva_porcentaje: b.iva_porcentaje ?? undefined,
      notas: b.notas ? String(b.notas).slice(0, 3000) : undefined,
      solicitud: s._id
    })
    await venta.save()

    s.estado = 'Convertida'
    s.cliente = cliente._id
    s.venta = venta._id
    if (!s.atendida_en) {
      s.atendida_en = new Date()
      s.atendida_por = req.usuario.id
    }
    await s.save()

    res.status(201).json({
      message: `Cotización N° ${venta.numero_venta} creada${clienteCreado ? ' y cliente registrado' : ''}`,
      venta: { _id: venta._id, numero_venta: venta.numero_venta, total: venta.total },
      cliente: { _id: cliente._id, nombre_empresa: cliente.nombre_empresa, email: cliente.email, telefono: cliente.telefono }
    })
  } catch (error) {
    // Si la cotización falló, no dejar un cliente nuevo a medias
    if (clienteCreado) await Client.deleteOne({ _id: clienteCreado._id }).catch(() => {})
    responderError(res, error)
  }
})

// Borrar (p. ej. spam). Solo administradores (soloAdminEliminar en index.js)
router.delete('/:id', async (req, res) => {
  try {
    const s = await Solicitud.findByIdAndDelete(req.params.id)
    if (!s) return res.status(404).json({ error: 'Solicitud no encontrada' })
    res.json({ message: 'Solicitud eliminada' })
  } catch (error) {
    responderError(res, error)
  }
})

module.exports = router
