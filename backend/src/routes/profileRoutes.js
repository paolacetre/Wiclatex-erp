// "Mi perfil": cada usuario ve y edita sus propios datos y cambia su contraseña.
// El rol no se cambia aquí (eso lo hace un administrador en Usuarios).
const express = require('express')
const mongoose = require('mongoose')
const router = express.Router()
const User = require('../models/User')

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const { MIN_PASSWORD } = require('../utils/constantes')

const datosPerfil = (u) => ({
  id: u._id,
  nombre: u.nombre,
  email: u.email,
  telefono: u.telefono || '',
  rol: u.rol,
  createdAt: u.createdAt,
  updatedAt: u.updatedAt
})

router.use((req, res, next) =>
  mongoose.connection.readyState === 1
    ? next()
    : res.status(503).json({ error: 'El perfil no está disponible: no hay conexión con la base de datos' })
)

// Devuelve el usuario de la sesión o responde 404 (p. ej. si fue desactivado)
async function usuarioActual(req, res, conPassword = false) {
  const consulta = User.findById(req.usuario.id)
  if (conPassword) consulta.select('+password')
  const usuario = await consulta.catch(() => null)
  if (!usuario || !usuario.estado) {
    res.status(404).json({ error: 'Usuario no encontrado' })
    return null
  }
  return usuario
}

router.get('/', async (req, res) => {
  try {
    const usuario = await usuarioActual(req, res)
    if (usuario) res.json(datosPerfil(usuario))
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.put('/', async (req, res) => {
  try {
    const usuario = await usuarioActual(req, res)
    if (!usuario) return

    const nombre = String(req.body.nombre ?? usuario.nombre).trim()
    const email = String(req.body.email ?? usuario.email).toLowerCase().trim()
    const telefono = String(req.body.telefono ?? usuario.telefono ?? '').trim()

    if (nombre.length < 2) return res.status(400).json({ error: 'Escribe tu nombre' })
    if (!EMAIL_VALIDO.test(email)) return res.status(400).json({ error: 'Ingresa un email válido' })
    if (telefono && !/^[0-9+()\s-]{7,20}$/.test(telefono)) {
      return res.status(400).json({ error: 'El teléfono solo puede tener números, espacios y los signos + - ( )' })
    }
    if (email !== usuario.email && (await User.exists({ email, _id: { $ne: usuario._id } }))) {
      return res.status(400).json({ error: 'Ese email ya lo usa otro usuario' })
    }

    usuario.set({ nombre, email, telefono: telefono || undefined, updatedAt: Date.now() })
    await usuario.save()
    res.json({ message: 'Tus datos se guardaron', usuario: datosPerfil(usuario) })
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ error: 'Ese email ya lo usa otro usuario' })
    res.status(500).json({ error: error.message })
  }
})

// Cambiar contraseña: exige la actual. Responde 400 (no 401) si no coincide,
// para que el frontend no lo confunda con una sesión vencida.
router.put('/password', async (req, res) => {
  try {
    const actual = String(req.body?.actual || '')
    const nueva = String(req.body?.nueva || '')
    if (!actual || !nueva) return res.status(400).json({ error: 'Escribe la contraseña actual y la nueva' })
    if (nueva.length < MIN_PASSWORD) {
      return res.status(400).json({ error: `La nueva contraseña debe tener al menos ${MIN_PASSWORD} caracteres` })
    }

    const usuario = await usuarioActual(req, res, true)
    if (!usuario) return
    if (!(await usuario.compararPassword(actual))) {
      return res.status(400).json({ error: 'La contraseña actual no es correcta' })
    }
    if (actual === nueva) return res.status(400).json({ error: 'La nueva contraseña debe ser distinta de la actual' })

    usuario.password = nueva // se cifra en el pre('save') del modelo
    usuario.reset_token_hash = undefined // invalida cualquier enlace de recuperación pendiente
    usuario.reset_expira = undefined
    usuario.updatedAt = Date.now()
    await usuario.save()
    res.json({ message: 'Tu contraseña se cambió correctamente' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
