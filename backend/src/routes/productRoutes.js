const express = require('express')
const router = express.Router()
const Product = require('../models/Product')

// Crear producto
router.post('/', async (req, res) => {
  try {
    const nuevoProducto = new Product(req.body)
    await nuevoProducto.save()
    res.status(201).json(nuevoProducto)
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ error: 'Ya existe un producto con ese código' })
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(error.errors || {}).map((e) => e.message).join('. ') || error.message })
    }
    res.status(500).json({ error: error.message })
  }
})

// Obtener todos los productos
router.get('/', async (req, res) => {
  try {
    const productos = await Product.find({ estado: true }).sort({ nombre: 1 })
    res.json(productos)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Obtener producto por ID
router.get('/:id', async (req, res) => {
  try {
    const producto = await Product.findById(req.params.id)
    
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' })
    }
    res.json(producto)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Actualizar producto (con save para que se apliquen las reglas del modelo: fotos, ficha técnica)
router.put('/:id', async (req, res) => {
  try {
    const producto = await Product.findById(req.params.id)
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' })
    }
    const { _id, __v, createdAt, ...datos } = req.body || {}
    producto.set({ ...datos, updatedAt: Date.now() })
    await producto.save()
    res.json(producto)
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ error: 'Ya existe un producto con ese código' })
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: Object.values(error.errors || {}).map((e) => e.message).join('. ') || error.message })
    }
    res.status(500).json({ error: error.message })
  }
})

// Desactivar producto
router.delete('/:id', async (req, res) => {
  try {
    const producto = await Product.findByIdAndUpdate(
      req.params.id,
      { estado: false, updatedAt: Date.now() },
      { returnDocument: 'after' }
    )
    
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' })
    }
    res.json({ message: 'Producto desactivado exitosamente' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
