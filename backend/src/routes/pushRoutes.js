const express = require('express')
const router = express.Router()
const SuscripcionPush = require('../models/SuscripcionPush')
const { pushConfigurado, clavePublica, enviarAUsuario } = require('../utils/push')

// Clave pública VAPID que el navegador necesita para suscribirse
router.get('/clave', (req, res) => {
  res.json({ configurado: pushConfigurado(), clave: clavePublica() })
})

// Dispositivos del usuario con notificaciones activas
router.get('/dispositivos', async (req, res) => {
  try {
    const lista = await SuscripcionPush.find({ usuario: req.usuario.id })
      .select('endpoint dispositivo createdAt ultimo_envio')
      .sort({ createdAt: -1 })
      .lean()
    res.json(lista)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/suscribir', async (req, res) => {
  try {
    if (!pushConfigurado()) return res.status(503).json({ error: 'Las notificaciones push no están configuradas en el servidor' })
    const { suscripcion, dispositivo } = req.body || {}
    const endpoint = suscripcion?.endpoint
    const keys = suscripcion?.keys
    if (!endpoint || !/^https:\/\//.test(endpoint) || !keys?.p256dh || !keys?.auth) {
      return res.status(400).json({ error: 'Suscripción inválida' })
    }
    // Si el mismo navegador ya estaba registrado (p. ej. con otro usuario), se reasigna
    const guardada = await SuscripcionPush.findOneAndUpdate(
      { endpoint },
      { usuario: req.usuario.id, keys, dispositivo: String(dispositivo || '').slice(0, 80) },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    )
    res.status(201).json({ message: 'Notificaciones activadas en este dispositivo', id: guardada._id })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/desuscribir', async (req, res) => {
  try {
    const { endpoint } = req.body || {}
    if (!endpoint) return res.status(400).json({ error: 'Falta el endpoint' })
    await SuscripcionPush.deleteOne({ endpoint, usuario: req.usuario.id })
    res.json({ message: 'Notificaciones desactivadas en este dispositivo' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Notificación de prueba a los dispositivos del usuario
router.post('/probar', async (req, res) => {
  try {
    if (!pushConfigurado()) return res.status(503).json({ error: 'Las notificaciones push no están configuradas en el servidor' })
    const r = await enviarAUsuario(req.usuario.id, {
      titulo: 'WICLATEX ERP',
      cuerpo: '✅ Las notificaciones funcionan en este dispositivo.',
      url: '/agenda',
      etiqueta: 'prueba'
    })
    if (!r.enviados) {
      return res.status(400).json({ error: 'No hay dispositivos con notificaciones activas para tu usuario', ...r })
    }
    res.json({ message: `Notificación enviada a ${r.enviados} dispositivo${r.enviados === 1 ? '' : 's'}`, ...r })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
