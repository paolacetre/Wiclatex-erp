const express = require('express')
const mongoose = require('mongoose')
const router = express.Router()
const Client = require('../models/Client')
const Sale = require('../models/Sale')
const { resumenPago } = require('../models/Sale')
const Installation = require('../models/Installation')
const { VENTAS_CONFIRMADAS } = require('../utils/constantes')

// Campos que no se editan desde el formulario
const PROTEGIDOS = ['_id', 'estado', 'historial_compras', 'historial_servicios', 'createdAt', 'digito_verificacion']
const datosEditables = (cuerpo) =>
  Object.fromEntries(Object.entries(cuerpo || {}).filter(([k]) => !PROTEGIDOS.includes(k)))

// Mensajes claros para el usuario en vez del texto técnico de MongoDB
async function responderError(res, error, datos = {}) {
  if (error.code === 11000) {
    const existente = await Client.findOne({ numero_documento: error.keyValue?.numero_documento }).catch(() => null)
    const extra = existente && !existente.estado ? ' (está desactivado)' : ''
    return res.status(400).json({
      error: `Ya existe un cliente con el documento ${datos.numero_documento || error.keyValue?.numero_documento}${extra}`
    })
  }
  if (error.name === 'ValidationError') {
    const mensajes = error.errors ? Object.values(error.errors).map((e) => e.message) : [error.message]
    return res.status(400).json({ error: mensajes.join('. ') })
  }
  if (error.name === 'CastError') return res.status(404).json({ error: 'Cliente no encontrado' })
  res.status(500).json({ error: error.message })
}

// Crear cliente
router.post('/', async (req, res) => {
  try {
    const nuevoCliente = new Client(datosEditables(req.body))
    await nuevoCliente.save()
    res.status(201).json(nuevoCliente)
  } catch (error) {
    responderError(res, error, req.body)
  }
})

// Obtener todos los clientes
router.get('/', async (req, res) => {
  try {
    const clientes = await Client.find({ estado: true })
    res.json(clientes)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Historial completo del cliente: compras, instalaciones y mantenimientos
router.get('/:id/historial', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Cliente no encontrado' })
    }
    const cliente = await Client.findById(req.params.id)
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' })

    const [ventas, instalaciones] = await Promise.all([
      Sale.find({ cliente: cliente._id })
        .sort({ fecha_venta: -1 })
        .populate('productos.producto', 'nombre codigo_producto'),
      Installation.find({ cliente: cliente._id })
        .sort({ fecha_instalacion: -1 })
        .populate('producto', 'nombre codigo_producto')
        .populate('tecnico_asignado', 'nombre')
        .populate('historial_mantenimientos.tecnico', 'nombre')
    ])

    const mantenimientos = instalaciones
      .flatMap((i) =>
        i.historial_mantenimientos.map((m) => ({
          _id: m._id,
          fecha: m.fecha,
          tipo: m.tipo,
          descripcion: m.descripcion,
          tecnico: m.tecnico,
          instalacion: { _id: i._id, numero_instalacion: i.numero_instalacion },
          producto: i.producto
        }))
      )
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))

    const confirmadas = ventas.filter((v) => VENTAS_CONFIRMADAS.includes(v.estado))
    const cotizaciones = ventas.filter((v) => v.estado === 'Cotización')

    res.json({
      cliente,
      ventas,
      instalaciones,
      mantenimientos,
      resumen: {
        total_comprado: confirmadas.reduce((s, v) => s + (v.total || 0), 0),
        ventas_confirmadas: confirmadas.length,
        cotizaciones_abiertas: cotizaciones.length,
        cotizaciones_monto: cotizaciones.reduce((s, v) => s + (v.total || 0), 0),
        instalaciones: instalaciones.length,
        mantenimientos: mantenimientos.length,
        ultima_compra: confirmadas[0]?.fecha_venta || null,
        saldo_pendiente: Math.round(confirmadas.reduce((s, v) => s + resumenPago(v).saldo, 0) * 100) / 100,
        ventas_con_saldo: confirmadas.filter((v) => resumenPago(v).saldo > 0).length
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Obtener cliente por ID
router.get('/:id', async (req, res) => {
  try {
    const cliente = await Client.findById(req.params.id)
      .populate('historial_compras')
      .populate('historial_servicios')
    
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' })
    }
    res.json(cliente)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Actualizar cliente (con save() para que se validen el documento y el DV)
router.put('/:id', async (req, res) => {
  try {
    const cliente = await Client.findById(req.params.id)
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' })
    }
    cliente.set({ ...datosEditables(req.body), updatedAt: Date.now() })
    await cliente.save()
    res.json(cliente)
  } catch (error) {
    responderError(res, error, req.body)
  }
})

// Desactivar cliente
router.delete('/:id', async (req, res) => {
  try {
    const cliente = await Client.findByIdAndUpdate(
      req.params.id,
      { estado: false, updatedAt: Date.now() },
      { returnDocument: 'after' }
    )
    
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' })
    }
    res.json({ message: 'Cliente desactivado exitosamente' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
