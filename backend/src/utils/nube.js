// Cloudinary configurado una sola vez (fotos de productos y copias de seguridad)
const cloudinary = require('cloudinary').v2

const nubeConfigurada = () =>
  ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].every(
    (k) => process.env[k] && !/^(tu_|pega)/i.test(process.env[k])
  )

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
})

module.exports = { cloudinary, nubeConfigurada }
