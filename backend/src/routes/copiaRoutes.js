// Copias de seguridad de la base de datos (solo Administrador; ver services/copias.js)
const express = require('express')
const { crearLimitador, minutos } = require('../utils/limitador')
const { estadoCopias, crearCopia, leerCopia, explicar } = require('../services/copias')

const router = express.Router()
const limiteManual = crearLimitador({ ventanaMs: 60 * 60 * 1000, maximo: 6 })

router.get('/', async (req, res) => {
  try {
    res.json(await estadoCopias())
  } catch (e) {
    res.status(500).json({ error: explicar(e) })
  }
})

// Hacer una copia ahora
router.post('/', async (req, res) => {
  const clave = String(req.usuario?.id || req.ip)
  if (limiteManual.bloqueado(clave)) {
    return res.status(429).json({
      error: `Ya hiciste varias copias en la última hora. Intenta de nuevo en ${minutos(limiteManual.minutosRestantes(clave))}.`
    })
  }
  limiteManual.contar(clave)
  try {
    const copia = await crearCopia({ motivo: 'manual' })
    res.status(201).json({ ...copia, message: `Copia de seguridad guardada (${copia.documentos} registros).` })
  } catch (e) {
    res.status(500).json({ error: `No se pudo hacer la copia de seguridad: ${explicar(e)}` })
  }
})

// Descargar una copia guardada
router.get('/:nombre', async (req, res) => {
  try {
    const datos = await leerCopia(req.params.nombre)
    res.set({
      'Content-Type': 'application/gzip',
      'Content-Disposition': `attachment; filename="wiclatex-copia-${req.params.nombre}"`,
      'Cache-Control': 'no-store'
    })
    res.send(datos)
  } catch (e) {
    res.status(e.status || 500).json({ error: explicar(e) })
  }
})

module.exports = router
