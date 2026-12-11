const express = require('express')
const router = express.Router()
const User = require('../models/User')
const { MIN_PASSWORD } = require('../utils/constantes')

// Obtener todos los usuarios
router.get('/', async (req, res) => {
  try {
    const usuarios = await User.find({ estado: true }).select('-password')
    res.json(usuarios)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Obtener usuario por ID
router.get('/:id', async (req, res) => {
  try {
    const usuario = await User.findById(req.params.id).select('-password')
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }
    res.json(usuario)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Crear usuario
router.post('/', async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body
    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'Nombre, email y contraseña son requeridos' })
    }
    if (String(password).length < MIN_PASSWORD) {
      return res.status(400).json({ error: `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres` })
    }
    const existe = await User.findOne({ email: String(email).toLowerCase() })
    if (existe) {
      return res.status(400).json({ error: 'Ya existe un usuario con ese email' })
    }
    const usuario = await User.create({ nombre, email, password, rol })
    const { password: _omit, ...datos } = usuario.toObject()
    res.status(201).json(datos)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// Actualizar usuario (la contraseña es opcional)
router.put('/:id', async (req, res) => {
  try {
    const { nombre, email, rol, password } = req.body
    const usuario = await User.findById(req.params.id)
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }
    if (String(usuario._id) === String(req.usuario?.id) && rol && rol !== usuario.rol) {
      return res.status(400).json({ error: 'No puedes cambiar tu propio rol' })
    }
    if (nombre) usuario.nombre = nombre
    if (email) usuario.email = email
    if (rol) usuario.rol = rol
    if (password) {
      if (String(password).length < MIN_PASSWORD) {
        return res.status(400).json({ error: `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres` })
      }
      usuario.password = password
    }
    usuario.updatedAt = Date.now()
    await usuario.save()
    const { password: _omit, ...datos } = usuario.toObject()
    res.json(datos)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// Desactivar usuario
router.delete('/:id', async (req, res) => {
  try {
    if (String(req.params.id) === String(req.usuario?.id)) {
      return res.status(400).json({ error: 'No puedes desactivar tu propio usuario' })
    }
    const usuario = await User.findByIdAndUpdate(
      req.params.id,
      { estado: false, updatedAt: Date.now() },
      { returnDocument: 'after' }
    )
    
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }
    res.json({ message: 'Usuario desactivado exitosamente' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
