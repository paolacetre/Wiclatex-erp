const jwt = require('jsonwebtoken')

const autenticar = (req, res, next) => {
  const header = req.headers.authorization || ''
  const [esquema, token] = header.split(' ')

  if (esquema !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Autenticación requerida' })
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET || 'secret_key')
    next()
  } catch (error) {
    res.status(401).json({ error: 'Token inválido o expirado' })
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

module.exports = { autenticar, permitirRoles, soloAdminEliminar }
