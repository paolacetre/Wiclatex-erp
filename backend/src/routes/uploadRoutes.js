const express = require('express')
const cloudinary = require('cloudinary').v2

const router = express.Router()

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

// Recibe { imagen: "data:image/...;base64,..." } y devuelve { url }
router.post('/', express.json({ limit: '10mb' }), async (req, res) => {
  const { imagen } = req.body || {}
  if (typeof imagen !== 'string' || !/^data:image\/(png|jpe?g|webp|gif);base64,/.test(imagen)) {
    return res.status(400).json({ error: 'Imagen inválida (usa PNG, JPG, WEBP o GIF)' })
  }
  try {
    const r = await cloudinary.uploader.upload(imagen, { folder: 'wiclatex/productos' })
    res.status(201).json({ url: r.secure_url })
  } catch (error) {
    res.status(500).json({ error: error.message || 'No se pudo subir la imagen' })
  }
})

module.exports = router
