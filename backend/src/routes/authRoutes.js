const express = require('express')
const crypto = require('crypto')
const mongoose = require('mongoose')
const router = express.Router()
const User = require('../models/User')
const { enviarCorreo } = require('../utils/correo')
const { firmarToken } = require('../middleware/auth')
const { crearLimitador, limitarPorIp, minutos } = require('../utils/limitador')
const { MIN_PASSWORD } = require('../utils/constantes')

const VIGENCIA_RESET_MS = 60 * 60 * 1000 // el enlace de recuperación dura 1 hora
const ESPERA_REENVIO_MS = 60 * 1000 // no se envía más de un enlace por minuto al mismo usuario
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

// No hay registro público: las cuentas las crea el administrador en "Usuarios".

// Respaldo en memoria para practicar SIN base de datos. Está apagado salvo que USUARIOS_DEMO=si:
// en un servidor publicado, si la base se cae nadie debe poder entrar con estas contraseñas conocidas.
const modoDemo = () => process.env.USUARIOS_DEMO === 'si'
const SIN_BASE = 'No hay conexión con la base de datos. Intenta de nuevo en unos minutos.'
const usuariosDemo = {
  'admin@wiclatex.com': { id: '1', nombre: 'Admin User', email: 'admin@wiclatex.com', password: 'admin123', rol: 'Administrador' },
  'user@wiclatex.com': { id: '2', nombre: 'Test User', email: 'user@wiclatex.com', password: 'user123', rol: 'Representante' }
}

const dbConectada = () => mongoose.connection.readyState === 1

const datosUsuario = (u) => ({ id: u._id || u.id, nombre: u.nombre, email: u.email, rol: u.rol })

// Contra quien prueba contraseñas una tras otra: se cuentan solo los intentos fallidos.
// Por IP (10 cada 15 min) y por cuenta (30 por hora, aunque cambien de IP). Entrar bien limpia el contador de la IP.
const fallosPorIp = crearLimitador({ ventanaMs: 15 * 60 * 1000, maximo: 10 })
const fallosPorCuenta = crearLimitador({ ventanaMs: 60 * 60 * 1000, maximo: 30 })

router.post('/login', async (req, res) => {
  try {
    const { password } = req.body
    const email = String(req.body.email || '').toLowerCase().trim()

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña requeridos' })
    }

    const bloqueo = fallosPorIp.bloqueado(req.ip) ? fallosPorIp.minutosRestantes(req.ip)
      : fallosPorCuenta.bloqueado(email) ? fallosPorCuenta.minutosRestantes(email) : 0
    if (bloqueo) {
      res.setHeader('Retry-After', String(bloqueo * 60))
      return res.status(429).json({ error: `Demasiados intentos fallidos. Espera ${minutos(bloqueo)} e inténtalo de nuevo.` })
    }
    const fallo = () => {
      fallosPorIp.contar(req.ip)
      fallosPorCuenta.contar(email)
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    if (dbConectada()) {
      const usuario = await User.findOne({ email }).select('+password')
      if (!usuario || !usuario.estado || !(await usuario.compararPassword(String(password)))) {
        return fallo()
      }
      fallosPorIp.limpiar(req.ip)
      return res.json({
        message: 'Login exitoso',
        token: firmarToken(usuario._id, usuario.rol),
        usuario: datosUsuario(usuario)
      })
    }

    if (!modoDemo()) return res.status(503).json({ error: SIN_BASE })
    const demo = usuariosDemo[email]
    if (!demo || demo.password !== password) {
      return fallo()
    }
    res.json({
      message: 'Login exitoso (modo demo)',
      token: firmarToken(demo.id, demo.rol),
      usuario: datosUsuario(demo)
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Paso 1 de la recuperación: enviar un enlace al correo.
// La respuesta es la misma exista o no el correo, para no revelar qué cuentas existen.
const limitarRecuperacion = limitarPorIp({
  ventanaMs: 15 * 60 * 1000,
  maximo: 5,
  mensaje: (espera) => `Ya pediste varios enlaces. Espera ${espera} y revisa tu correo (también la carpeta de spam).`
})
const limitarRestablecer = limitarPorIp({
  ventanaMs: 15 * 60 * 1000,
  maximo: 10,
  mensaje: (espera) => `Demasiados intentos. Espera ${espera} e inténtalo de nuevo.`
})

router.post('/olvide', limitarRecuperacion, async (req, res) => {
  const respuesta = { message: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.' }
  try {
    const email = (req.body.email || '').toLowerCase().trim()
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Ingresa un email válido' })
    }
    if (!dbConectada()) {
      return res.status(503).json({ error: 'La recuperación de contraseña no está disponible sin base de datos' })
    }

    const usuario = await User.findOne({ email, estado: true }).select('+reset_expira')
    if (!usuario) return res.json(respuesta)

    const enviadoHace = usuario.reset_expira ? Date.now() - (usuario.reset_expira.getTime() - VIGENCIA_RESET_MS) : Infinity
    if (enviadoHace < ESPERA_REENVIO_MS) return res.json(respuesta)

    const token = crypto.randomBytes(32).toString('hex')
    await User.updateOne(
      { _id: usuario._id },
      { reset_token_hash: hashToken(token), reset_expira: new Date(Date.now() + VIGENCIA_RESET_MS) }
    )

    const enlace = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/restablecer/${token}`
    await enviarCorreo({
      para: usuario.email,
      asunto: 'WICLATEX ERP - Restablecer contraseña',
      texto:
        `Hola ${usuario.nombre}:\n\n` +
        `Recibimos una solicitud para restablecer tu contraseña de WICLATEX ERP.\n` +
        `Abre este enlace para crear una nueva (vence en 1 hora):\n\n${enlace}\n\n` +
        `Si no fuiste tú, ignora este mensaje; tu contraseña no cambiará.`,
      html:
        `<p>Hola ${usuario.nombre.replace(/[<>&]/g, '')}:</p>` +
        `<p>Recibimos una solicitud para restablecer tu contraseña de <strong>WICLATEX ERP</strong>.</p>` +
        `<p><a href="${enlace}" style="background:#0079AD;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">Crear nueva contraseña</a></p>` +
        `<p style="color:#555">El enlace vence en 1 hora. Si no fuiste tú, ignora este mensaje; tu contraseña no cambiará.</p>`
    })

    res.json(respuesta)
  } catch (error) {
    console.error('Error en recuperación de contraseña:', error.message)
    res.status(500).json({ error: 'No se pudo enviar el correo. Intenta de nuevo más tarde.' })
  }
})

// Paso 2: con el token del enlace, guardar la nueva contraseña
router.post('/restablecer', limitarRestablecer, async (req, res) => {
  try {
    const { token, password } = req.body
    if (!token || !password) {
      return res.status(400).json({ error: 'Faltan datos' })
    }
    if (String(password).length < MIN_PASSWORD) {
      return res.status(400).json({ error: `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres` })
    }
    if (!dbConectada()) {
      return res.status(503).json({ error: 'La recuperación de contraseña no está disponible sin base de datos' })
    }

    const usuario = await User.findOne({
      reset_token_hash: hashToken(String(token)),
      reset_expira: { $gt: new Date() },
      estado: true
    })
    if (!usuario) {
      return res.status(400).json({ error: 'El enlace no es válido o ya venció. Solicita uno nuevo.' })
    }

    usuario.password = String(password)
    usuario.reset_token_hash = undefined
    usuario.reset_expira = undefined
    usuario.updatedAt = Date.now()
    await usuario.save()

    res.json({ message: 'Contraseña actualizada. Ya puedes iniciar sesión.' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
