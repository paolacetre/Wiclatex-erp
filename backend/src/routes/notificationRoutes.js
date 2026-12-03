const express = require('express')
const router = express.Router()
const { enviarResumen, estadoRecordatorios } = require('../services/recordatorios')
const { correoConfigurado } = require('../utils/correo')
const { pushConfigurado } = require('../utils/push')

// Estado de los recordatorios por correo (configuración y último envío)
router.get('/estado', async (req, res) => {
  try {
    res.json(await estadoRecordatorios())
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Enviar el resumen ahora mismo (para probar o para recibirlo fuera de horario)
router.post('/enviar-resumen', async (req, res) => {
  try {
    if (!correoConfigurado() && !pushConfigurado()) {
      return res.status(400).json({
        error: 'El correo todavía no está configurado: falta la contraseña de aplicación de Gmail en backend/.env (EMAIL_PASS).'
      })
    }
    const r = await enviarResumen({ tipo: 'manual' })
    const partes = []
    if (r.enviado) partes.push(`por correo a ${r.para.join(', ')}`)
    if (r.push) partes.push(`al celular (${r.push} dispositivo${r.push === 1 ? '' : 's'})`)
    res.json({
      ...r,
      message: partes.length
        ? `Resumen con ${r.alertas} pendiente${r.alertas === 1 ? '' : 's'} enviado ${partes.join(' y ')}.`
        : 'No se envió: no hay correo configurado ni dispositivos con notificaciones activas.'
    })
  } catch (error) {
    res.status(502).json({ error: error.message })
  }
})

module.exports = router
