// Rutas de la página web pública (sin iniciar sesión): /api/publico/...
const express = require('express')
const mongoose = require('mongoose')
const Product = require('../models/Product')
const Solicitud = require('../models/Solicitud')
const ConfiguracionSitio = require('../models/ConfiguracionSitio')
const { TIPOS_DOCUMENTO } = require('../utils/documento')
const { avisarNuevaSolicitud } = require('../services/solicitudes')

const router = express.Router()

const baseDisponible = () => mongoose.connection.readyState === 1
router.use((req, res, next) =>
  baseDisponible() ? next() : res.status(503).json({ error: 'El servicio no está disponible en este momento. Intenta de nuevo en unos minutos.' })
)

// Datos públicos del negocio y textos de la web
function sitioPublico(config) {
  const c = config.toObject()
  return {
    empresa: c.empresa,
    redes: c.redes,
    web: {
      titulo: c.web.titulo,
      subtitulo: c.web.subtitulo,
      quienes_somos: c.web.quienes_somos,
      servicios: (c.web.servicios || []).filter((s) => s.titulo),
      mostrar_precios: c.web.mostrar_precios !== false
    }
  }
}

router.get('/sitio', async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=60')
    res.json(sitioPublico(await ConfiguracionSitio.obtener()))
  } catch (error) {
    res.status(500).json({ error: 'No se pudo cargar la información del sitio' })
  }
})

// Producto tal como se muestra en la web: sin stock exacto, proveedor ni costos internos
function productoPublico(p, mostrarPrecios) {
  return {
    _id: p._id,
    nombre: p.nombre,
    descripcion: p.descripcion,
    tipo: p.tipo,
    categoria: p.tipo === 'Accesorio' ? p.categoria || null : null,
    codigo_producto: p.codigo_producto,
    precio: mostrarPrecios ? p.precio : null,
    disponible: (p.stock ?? 0) > 0,
    imagenes: p.imagenes?.length ? p.imagenes : p.imagen_url ? [p.imagen_url] : [],
    especificaciones: Array.isArray(p.especificaciones) ? p.especificaciones : [],
    destacado: !!p.destacado
  }
}

const VISIBLES = { estado: true, visible_web: { $ne: false } }

router.get('/catalogo', async (req, res) => {
  try {
    const [productos, config] = await Promise.all([
      Product.find(VISIBLES).sort({ destacado: -1, nombre: 1 }).lean(),
      ConfiguracionSitio.obtener()
    ])
    res.json(productos.map((p) => productoPublico(p, config.web.mostrar_precios !== false)))
  } catch (error) {
    res.status(500).json({ error: 'No se pudo cargar el catálogo' })
  }
})

router.get('/catalogo/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Producto no encontrado' })
    const [p, config] = await Promise.all([
      Product.findOne({ _id: req.params.id, ...VISIBLES }).lean(),
      ConfiguracionSitio.obtener()
    ])
    if (!p) return res.status(404).json({ error: 'Producto no encontrado' })
    res.json(productoPublico(p, config.web.mostrar_precios !== false))
  } catch (error) {
    res.status(500).json({ error: 'No se pudo cargar el producto' })
  }
})

// Límite simple contra abuso: máx. 5 solicitudes por IP cada 15 minutos
const VENTANA = 15 * 60 * 1000
const MAXIMO = 5
const intentos = new Map()
function limitar(req, res, next) {
  const ahora = Date.now()
  const lista = (intentos.get(req.ip) || []).filter((t) => ahora - t < VENTANA)
  if (lista.length >= MAXIMO) {
    return res.status(429).json({ error: 'Has enviado varias solicitudes seguidas. Espera unos minutos o escríbenos por WhatsApp.' })
  }
  lista.push(ahora)
  intentos.set(req.ip, lista)
  if (intentos.size > 5000) intentos.clear()
  next()
}

const texto = (v, max) => String(v ?? '').trim().slice(0, max)

router.post('/solicitudes', limitar, async (req, res) => {
  const b = req.body || {}
  // Campo trampa invisible para personas: si viene lleno, es un robot. Se responde "ok" sin guardar.
  if (b.sitio_web) return res.status(201).json({ ok: true })

  const errores = []
  const nombre = texto(b.nombre, 120)
  const telefono = texto(b.telefono, 30)
  const email = texto(b.email, 160).toLowerCase()
  if (nombre.length < 2) errores.push('Escribe tu nombre')
  if (telefono.replace(/\D/g, '').length < 7) errores.push('Escribe un celular o teléfono válido')
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errores.push('El correo no es válido')
  if (b.acepta_datos !== true) errores.push('Debes autorizar el tratamiento de tus datos para poder responderte')

  const pedidos = Array.isArray(b.productos) ? b.productos.slice(0, 30) : []
  const ids = pedidos.map((p) => p?.producto).filter((id) => mongoose.isValidObjectId(id))
  const encontrados = ids.length ? await Product.find({ _id: { $in: ids }, ...VISIBLES }).select('nombre').lean() : []
  const porId = new Map(encontrados.map((p) => [String(p._id), p]))
  const productos = pedidos
    .filter((p) => porId.has(String(p?.producto)))
    .map((p) => ({
      producto: p.producto,
      nombre: porId.get(String(p.producto)).nombre,
      cantidad: Math.min(Math.max(parseInt(p.cantidad, 10) || 1, 1), 9999)
    }))
  const mensaje = texto(b.mensaje, 2000)
  if (!productos.length && mensaje.length < 5) errores.push('Cuéntanos qué necesitas o agrega productos a tu cotización')

  if (errores.length) return res.status(400).json({ error: errores.join('. ') })

  try {
    const solicitud = await Solicitud.create({
      nombre,
      empresa: texto(b.empresa, 160) || undefined,
      tipo_documento: TIPOS_DOCUMENTO.includes(b.tipo_documento) && texto(b.numero_documento, 30) ? b.tipo_documento : undefined,
      numero_documento: texto(b.numero_documento, 30) || undefined,
      telefono,
      email: email || undefined,
      ciudad: texto(b.ciudad, 80) || undefined,
      mensaje: mensaje || undefined,
      productos,
      acepta_datos: true
    })
    res.status(201).json({ ok: true, id: solicitud._id })
    // El aviso al dueño no hace esperar al visitante
    avisarNuevaSolicitud(solicitud).catch((e) => console.error(`⚠ Aviso de solicitud: ${e.message}`))
  } catch (error) {
    res.status(500).json({ error: 'No se pudo enviar tu solicitud. Intenta de nuevo o escríbenos por WhatsApp.' })
  }
})

module.exports = router
module.exports.productoPublico = productoPublico
