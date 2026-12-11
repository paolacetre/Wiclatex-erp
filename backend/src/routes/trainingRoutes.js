const express = require('express')
const router = express.Router()
const Training = require('../models/Training')

// Crear capacitación
router.post('/', async (req, res) => {
  try {
    const nuevaCapacitacion = new Training(req.body)
    await nuevaCapacitacion.save()
    res.status(201).json(nuevaCapacitacion)
  } catch (error) {
    const status = error.name === 'ValidationError' || error.code === 11000 ? 400 : 500
    res.status(status).json({ error: error.message })
  }
})

// Obtener todas las capacitaciones
router.get('/', async (req, res) => {
  try {
    const capacitaciones = await Training.find()
      .populate('instructor')
      .populate('participantes')
    res.json(capacitaciones)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Obtener capacitación por ID
router.get('/:id', async (req, res) => {
  try {
    const capacitacion = await Training.findById(req.params.id)
      .populate('instructor')
      .populate('participantes')
    
    if (!capacitacion) {
      return res.status(404).json({ error: 'Capacitación no encontrada' })
    }
    res.json(capacitacion)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Actualizar capacitación
router.put('/:id', async (req, res) => {
  try {
    const capacitacion = await Training.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { returnDocument: 'after' }
    ).populate('instructor').populate('participantes')
    
    if (!capacitacion) {
      return res.status(404).json({ error: 'Capacitación no encontrada' })
    }
    res.json(capacitacion)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Eliminar capacitación
router.delete('/:id', async (req, res) => {
  try {
    const capacitacion = await Training.findByIdAndDelete(req.params.id)
    if (!capacitacion) return res.status(404).json({ error: 'Capacitación no encontrada' })
    res.json({ message: 'Capacitación eliminada' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
