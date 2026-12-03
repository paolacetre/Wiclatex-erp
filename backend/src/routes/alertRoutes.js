const express = require('express')
const router = express.Router()
const { calcularAlertas } = require('../services/alertas')

router.get('/', async (req, res) => {
  try {
    res.json(await calcularAlertas({ rol: req.usuario?.rol }))
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
