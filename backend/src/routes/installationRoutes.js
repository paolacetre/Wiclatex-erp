const express = require('express')
const mongoose = require('mongoose')
const router = express.Router()
const Installation = require('../models/Installation')

// Del usuario solo se exponen datos públicos (nunca el hash de la contraseña)
const DATOS_USUARIO = 'nombre rol email'

const poblar = (consulta) =>
  consulta
    .populate('cliente')
    .populate('producto')
    .populate('tecnico_asignado', DATOS_USUARIO)
    .populate('historial_mantenimientos.tecnico', DATOS_USUARIO)

const statusDe = (error) => (error.name === 'ValidationError' || error.name === 'CastError' || error.code === 11000 ? 400 : 500)

// Crear instalación
router.post('/', async (req, res) => {
  try {
    const { historial_mantenimientos: _omit, ...datos } = req.body
    const nuevaInstalacion = new Installation(datos)
    await nuevaInstalacion.save()
    res.status(201).json(nuevaInstalacion)
  } catch (error) {
    res.status(statusDe(error)).json({ error: error.message })
  }
})

// Obtener todas las instalaciones
router.get('/', async (req, res) => {
  try {
    const instalaciones = await poblar(Installation.find())
    res.json(instalaciones)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Obtener instalación por ID
router.get('/:id', async (req, res) => {
  try {
    const instalacion = await poblar(Installation.findById(req.params.id))
    if (!instalacion) {
      return res.status(404).json({ error: 'Instalación no encontrada' })
    }
    res.json(instalacion)
  } catch (error) {
    res.status(statusDe(error)).json({ error: error.message })
  }
})

// Actualizar instalación (el historial de mantenimientos se gestiona con sus propias rutas)
router.put('/:id', async (req, res) => {
  try {
    const { historial_mantenimientos: _omit, ...datos } = req.body
    const instalacion = await poblar(Installation.findByIdAndUpdate(
      req.params.id,
      { ...datos, updatedAt: Date.now() },
      { returnDocument: 'after', runValidators: true }
    ))
    if (!instalacion) {
      return res.status(404).json({ error: 'Instalación no encontrada' })
    }
    res.json(instalacion)
  } catch (error) {
    res.status(statusDe(error)).json({ error: error.message })
  }
})

// Eliminar instalación
router.delete('/:id', async (req, res) => {
  try {
    const instalacion = await Installation.findByIdAndDelete(req.params.id)
    if (!instalacion) return res.status(404).json({ error: 'Instalación no encontrada' })
    res.json({ message: 'Instalación eliminada' })
  } catch (error) {
    res.status(statusDe(error)).json({ error: error.message })
  }
})

// Registrar un mantenimiento realizado.
// Si se indica "proximo_mantenimiento", también se reprograma la fecha del siguiente.
router.post('/:id/mantenimientos', async (req, res) => {
  try {
    const { fecha, tipo, descripcion, tecnico, proximo_mantenimiento } = req.body
    if (!fecha || !String(descripcion || '').trim()) {
      return res.status(400).json({ error: 'La fecha y la descripción son obligatorias' })
    }

    const instalacion = await Installation.findById(req.params.id)
    if (!instalacion) return res.status(404).json({ error: 'Instalación no encontrada' })

    const idUsuario = mongoose.isValidObjectId(req.usuario?.id) ? req.usuario.id : undefined
    instalacion.historial_mantenimientos.push({
      fecha,
      tipo: tipo || undefined,
      descripcion: String(descripcion).trim(),
      tecnico: tecnico || idUsuario,
      registrado_por: idUsuario
    })
    if (proximo_mantenimiento) instalacion.fecha_proximo_mantenimiento = proximo_mantenimiento
    instalacion.updatedAt = Date.now()
    await instalacion.save()

    res.status(201).json(await poblar(Installation.findById(instalacion._id)))
  } catch (error) {
    res.status(statusDe(error)).json({ error: error.message })
  }
})

// Borrar un mantenimiento del historial (solo Administrador, por el middleware soloAdminEliminar)
router.delete('/:id/mantenimientos/:mantenimientoId', async (req, res) => {
  try {
    const instalacion = await Installation.findById(req.params.id)
    if (!instalacion) return res.status(404).json({ error: 'Instalación no encontrada' })

    const mantenimiento = instalacion.historial_mantenimientos.id(req.params.mantenimientoId)
    if (!mantenimiento) return res.status(404).json({ error: 'Mantenimiento no encontrado' })

    mantenimiento.deleteOne()
    instalacion.updatedAt = Date.now()
    await instalacion.save()

    res.json(await poblar(Installation.findById(instalacion._id)))
  } catch (error) {
    res.status(statusDe(error)).json({ error: error.message })
  }
})

module.exports = router
