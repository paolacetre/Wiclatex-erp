const express = require('express')
const router = express.Router()
const Client = require('../models/Client')
const Product = require('../models/Product')
const Sale = require('../models/Sale')
const Installation = require('../models/Installation')
const Training = require('../models/Training')
const { ESTADOS_VENTA, VENTAS_CONFIRMADAS, ESTADOS_INSTALACION } = require('../utils/constantes')

// Zona horaria del servidor, para agrupar las ventas por mes calendario local
const ZONA = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

const claveMes = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

router.get('/dashboard', async (req, res) => {
  try {
    const ahora = new Date()
    const desde = new Date(ahora.getFullYear(), ahora.getMonth() - 11, 1)

    const [clientes, productos, porEstado, porMes, topProductos, instPorEstado, capacitaciones, cartera] = await Promise.all([
      Client.countDocuments({ estado: true }),
      Product.countDocuments({ estado: true }),
      Sale.aggregate([
        { $group: { _id: '$estado', ventas: { $sum: 1 }, monto: { $sum: '$total' } } }
      ]),
      Sale.aggregate([
        { $match: { estado: { $in: VENTAS_CONFIRMADAS }, fecha_venta: { $gte: desde } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$fecha_venta', timezone: ZONA } },
            monto: { $sum: '$total' },
            ventas: { $sum: 1 }
          }
        }
      ]),
      Sale.aggregate([
        { $match: { estado: { $in: VENTAS_CONFIRMADAS } } },
        { $unwind: '$productos' },
        {
          $group: {
            _id: '$productos.producto',
            unidades: { $sum: '$productos.cantidad' },
            monto: { $sum: '$productos.subtotal' }
          }
        },
        { $sort: { unidades: -1, monto: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'p' } },
        {
          $project: {
            _id: 0,
            producto: '$_id',
            nombre: { $ifNull: [{ $arrayElemAt: ['$p.nombre', 0] }, 'Producto eliminado'] },
            unidades: 1,
            monto: 1
          }
        }
      ]),
      Installation.aggregate([{ $group: { _id: '$estado', cantidad: { $sum: 1 } } }]),
      Training.countDocuments({ estado: 'Programada' }),
      // Cartera: saldo pendiente (total − pagos) de las ventas en firme
      Sale.aggregate([
        { $match: { estado: { $in: VENTAS_CONFIRMADAS } } },
        { $project: { saldo: { $max: [{ $subtract: ['$total', { $sum: '$pagos.valor' }] }, 0] } } },
        { $match: { saldo: { $gte: 0.01 } } },
        { $group: { _id: null, saldo: { $sum: '$saldo' }, ventas: { $sum: 1 } } }
      ])
    ])

    const estadoMap = Object.fromEntries(porEstado.map((e) => [e._id, e]))
    const ventas_por_estado = ESTADOS_VENTA.map((estado) => ({
      estado,
      ventas: estadoMap[estado]?.ventas || 0,
      monto: estadoMap[estado]?.monto || 0
    }))

    const mesMap = Object.fromEntries(porMes.map((m) => [m._id, m]))
    const ventas_por_mes = Array.from({ length: 12 }, (_, i) => {
      const clave = claveMes(new Date(ahora.getFullYear(), ahora.getMonth() - 11 + i, 1))
      return { mes: clave, monto: mesMap[clave]?.monto || 0, ventas: mesMap[clave]?.ventas || 0 }
    })

    const instMap = Object.fromEntries(instPorEstado.map((e) => [e._id, e.cantidad]))
    const instalaciones_por_estado = ESTADOS_INSTALACION.map((estado) => ({ estado, cantidad: instMap[estado] || 0 }))

    const confirmadas = ventas_por_estado.filter((e) => VENTAS_CONFIRMADAS.includes(e.estado))
    const cotizaciones = estadoMap['Cotización'] || { ventas: 0, monto: 0 }

    res.json({
      kpis: {
        clientes,
        productos,
        ventas_confirmadas_monto: confirmadas.reduce((s, e) => s + e.monto, 0),
        ventas_confirmadas: confirmadas.reduce((s, e) => s + e.ventas, 0),
        cotizaciones_abiertas: cotizaciones.ventas,
        cotizaciones_monto: cotizaciones.monto,
        instalaciones_programadas: instMap.Programada || 0,
        capacitaciones_programadas: capacitaciones,
        por_cobrar: Math.round((cartera[0]?.saldo || 0) * 100) / 100,
        ventas_con_saldo: cartera[0]?.ventas || 0
      },
      ventas_por_mes,
      ventas_por_estado,
      top_productos: topProductos,
      instalaciones_por_estado
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
