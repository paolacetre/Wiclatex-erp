const express = require('express')
const router = express.Router()
const Design = require('../models/Design')

router.post('/', async (req, res) => {
  try {
    const nuevoDiseno = new Design(req.body)
    await nuevoDiseno.save()
    await nuevoDiseno.populate('diseñador')
    res.status(201).json(nuevoDiseno)
  } catch (error) {
    const status = error.name === 'ValidationError' || error.code === 11000 ? 400 : 500
    res.status(status).json({ error: error.message })
  }
})

router.get('/', async (req, res) => {
  try {
    const disenos = await Design.find({ estado: { $ne: 'Descontinuado' } })
      .populate('diseñador')
    res.json(disenos)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const diseno = await Design.findById(req.params.id).populate('diseñador')
    if (!diseno) {
      return res.status(404).json({ error: 'Diseño no encontrado' })
    }
    res.json(diseno)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const diseno = await Design.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { returnDocument: 'after' }
    ).populate('diseñador')
    
    if (!diseno) {
      return res.status(404).json({ error: 'Diseño no encontrado' })
    }
    res.json(diseno)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Descontinuar diseño
router.delete('/:id', async (req, res) => {
  try {
    const diseno = await Design.findByIdAndUpdate(
      req.params.id,
      { estado: 'Descontinuado', updatedAt: Date.now() },
      { returnDocument: 'after' }
    )
    if (!diseno) return res.status(404).json({ error: 'Diseño no encontrado' })
    res.json({ message: 'Diseño descontinuado' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
