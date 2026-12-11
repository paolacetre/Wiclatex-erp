// Configuración del sitio y de las cotizaciones (solo Administrador)
const express = require('express')
const ConfiguracionSitio = require('../models/ConfiguracionSitio')

const router = express.Router()

const texto = (v, max = 300) => String(v ?? '').trim().slice(0, max)
const digitos = (t) => String(t || '').replace(/\D/g, '')

// "instagram.com/x", "@x" o la URL completa → https://instagram.com/x
const DOMINIOS = { facebook: 'facebook.com', instagram: 'instagram.com', tiktok: 'tiktok.com', youtube: 'youtube.com' }
function enlaceRed(red, valor) {
  let v = texto(valor, 200)
  if (!v) return ''
  if (v.startsWith('@')) v = `${DOMINIOS[red]}/${red === 'tiktok' || red === 'youtube' ? '@' : ''}${v.slice(1)}`
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`
  try {
    const url = new URL(v)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error()
    return url.toString()
  } catch {
    throw Object.assign(new Error(`El enlace de ${red} no es válido`), { status: 400 })
  }
}

router.get('/', async (req, res) => {
  try {
    res.json(await ConfiguracionSitio.obtener())
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.put('/', async (req, res) => {
  try {
    const b = req.body || {}
    const e = b.empresa || {}
    const w = b.web || {}
    const c = b.cotizacion || {}
    const r = b.redes || {}
    const s = b.seo || {}
    const errores = []

    const email = texto(e.email, 160).toLowerCase()
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errores.push('El correo de la empresa no es válido')
    const whatsapp = texto(e.whatsapp, 30)
    if (whatsapp) {
      const d = digitos(whatsapp)
      if (!(/^3\d{9}$/.test(d) || /^573\d{9}$/.test(d))) errores.push('El WhatsApp debe ser un celular colombiano de 10 dígitos (ej.: 300 123 4567)')
    }
    const iva = Number(c.iva_porcentaje)
    if (!Number.isFinite(iva) || iva < 0 || iva > 100) errores.push('El IVA debe estar entre 0 y 100')
    const validez = Number(c.validez_dias)
    if (!Number.isInteger(validez) || validez < 1 || validez > 365) errores.push('La validez de la cotización debe ser de 1 a 365 días')
    if (!texto(e.nombre, 80)) errores.push('El nombre comercial es obligatorio')
    // Se acepta el código solo o la etiqueta completa <meta name="google-site-verification" content="…">
    let verificacion = texto(s.google_verificacion, 400)
    const enEtiqueta = verificacion.match(/content\s*=\s*["']([^"']*)["']/i)
    if (enEtiqueta) verificacion = enEtiqueta[1].trim()
    if (verificacion && !/^[\w-]{10,100}$/.test(verificacion)) {
      errores.push('El código de verificación de Google no es válido: copia lo que está entre comillas después de content=')
    }

    let redes
    try {
      redes = Object.fromEntries(Object.keys(DOMINIOS).map((red) => [red, enlaceRed(red, r[red])]))
    } catch (error) {
      errores.push(error.message)
    }
    if (errores.length) return res.status(400).json({ error: errores.join('. ') })

    const config = await ConfiguracionSitio.obtener()
    config.set({
      empresa: {
        nombre: texto(e.nombre, 80),
        razon_social: texto(e.razon_social, 160),
        nit: texto(e.nit, 30),
        telefono: texto(e.telefono, 40),
        whatsapp,
        email,
        direccion: texto(e.direccion, 160),
        ciudad: texto(e.ciudad, 80),
        horario: texto(e.horario, 160)
      },
      redes,
      web: {
        titulo: texto(w.titulo, 120),
        subtitulo: texto(w.subtitulo, 300),
        quienes_somos: texto(w.quienes_somos, 3000),
        servicios: (Array.isArray(w.servicios) ? w.servicios : []).slice(0, 6).map((s) => ({
          titulo: texto(s?.titulo, 60),
          texto: texto(s?.texto, 300)
        })),
        mostrar_precios: w.mostrar_precios !== false
      },
      seo: {
        descripcion: texto(s.descripcion, 160),
        google_verificacion: verificacion
      },
      cotizacion: {
        iva_porcentaje: iva,
        validez_dias: validez,
        condiciones: texto(c.condiciones, 2000)
      },
      actualizado_por: req.usuario.id
    })
    await config.save()
    res.json({ message: 'Configuración guardada', configuracion: config })
  } catch (error) {
    res.status(error.status || (error.name === 'ValidationError' ? 400 : 500)).json({ error: error.message })
  }
})

module.exports = router
