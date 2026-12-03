const express = require('express')
const router = express.Router()
const { calcularAgenda } = require('../services/agenda')

// GET /api/agenda?dias=30  → atrasados + lo que viene en los próximos N días (máx. 90)
router.get('/', async (req, res) => {
  try {
    const dias = Math.min(Math.max(parseInt(req.query.dias, 10) || 30, 1), 90)
    res.json(await calcularAgenda({ dias }))
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
