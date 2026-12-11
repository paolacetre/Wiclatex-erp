const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const User = require('../models/User')

// La clave que firma las sesiones. index.js no deja arrancar el servidor sin ella:
// con una clave conocida, cualquiera podría fabricar una sesión de administrador.
const secretoJwt = () => {
  const secreto = process.env.JWT_SECRET
  if (!secreto) throw new Error('Falta JWT_SECRET en backend/.env')
  return secreto
}

const firmarToken = (id, rol) => jwt.sign({ id, rol }, secretoJwt(), { expiresIn: '7d' })

const autenticar = async (req, res, next) => {
  const header = req.headers.authorization || ''
  const [esquema, token] = header.split(' ')

  if (esquema !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Autenticación requerida' })
  }

  let datos
  try {
    datos = jwt.verify(token, secretoJwt())
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido o expirado' })
  }

  // Sin base de datos solo se aceptan las sesiones del modo de práctica (USUARIOS_DEMO=si)
  if (mongoose.connection.readyState !== 1) {
    if (process.env.USUARIOS_DEMO === 'si') {
      req.usuario = datos
      return next()
    }
    return res.status(503).json({ error: 'No hay conexión con la base de datos. Intenta de nuevo en unos minutos.' })
  }

  // La sesión dura 7 días: se revisa en cada petición que la cuenta siga activa y se usa su rol actual,
  // para que desactivar a alguien o cambiarle el rol surta efecto de inmediato.
  try {
    const usuario = mongoose.isValidObjectId(datos.id)
      ? await User.findById(datos.id).select('rol estado').lean()
      : null
    if (!usuario || !usuario.estado) {
      return res.status(401).json({ error: 'Tu cuenta no está activa. Habla con el administrador.' })
    }
    req.usuario = { ...datos, id: String(usuario._id), rol: usuario.rol }
    next()
  } catch (error) {
    res.status(503).json({ error: 'No se pudo verificar la sesión. Intenta de nuevo en unos minutos.' })
  }
}

const permitirRoles = (...roles) => (req, res, next) => {
  if (!req.usuario || !roles.includes(req.usuario.rol)) {
    return res.status(403).json({ error: 'No tienes permisos para esta acción' })
  }
  next()
}

// Solo los administradores pueden eliminar o desactivar registros
const soloAdminEliminar = (req, res, next) =>
  req.method === 'DELETE' ? permitirRoles('Administrador')(req, res, next) : next()

module.exports = { autenticar, permitirRoles, soloAdminEliminar, firmarToken }
