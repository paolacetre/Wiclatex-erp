require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true })
// Fechas y recordatorios en hora de Colombia, también cuando el servidor está en internet (que usa UTC)
process.env.TZ = process.env.TZ || 'America/Bogota'
const path = require('path')
const fs = require('fs')
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')

// Sin la clave que firma las sesiones el servidor no arranca: con una clave por defecto
// cualquiera podría fabricar una sesión de administrador.
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('✗ Falta JWT_SECRET en backend/.env o es muy corta (mínimo 32 caracteres).')
  console.error('  Genera una con: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"')
  process.exit(1)
}

const app = express()

// Middleware
// Detrás del proxy del hosting (Railway/Render): req.ip es la IP real del visitante
app.set('trust proxy', 1)
app.disable('x-powered-by')

// Cabeceras de seguridad básicas para la API y la página
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self'")
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  // Solo con https (en el hosting): el navegador recuerda usar siempre https
  if (req.secure) res.setHeader('Strict-Transport-Security', 'max-age=15552000')
  next()
})

// La página y la API salen del mismo servidor (en desarrollo, Vite reenvía /api), así que no hace falta
// abrir la API a otros sitios: solo se permite la dirección propia y, en desarrollo, la de Vite.
const origenesPermitidos = [
  process.env.FRONTEND_URL,
  ...(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173'])
].filter(Boolean).map((o) => o.replace(/\/$/, ''))
app.use(cors({ origin: origenesPermitidos }))

// El upload usa su propio parser con límite mayor
app.use((req, res, next) => (req.path.startsWith('/api/upload') ? next() : express.json()(req, res, next)))
app.use(express.urlencoded({ limit: '1mb', extended: true }))

// MongoDB Connection con reintentos
let mongoConnected = false

const connectDB = async () => {
  const maxRetries = 5
  let retryCount = 0

  const attemptConnection = async () => {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      })
      console.log(`✓ MongoDB conectado: ${conn.connection.host}`)
      mongoConnected = true
      return true
    } catch (error) {
      retryCount++
      if (retryCount < maxRetries) {
        console.log(`⚠ Intento de conexión ${retryCount}/${maxRetries} falló, reintentando en 2s...`)
        await new Promise(resolve => setTimeout(resolve, 2000))
        return attemptConnection()
      } else {
        console.warn(`⚠ No se pudo conectar a MongoDB. Ejecutando en modo demo.`)
        console.log(`  Para usar MongoDB localmente, instala MongoDB Community`)
        return false
      }
    }
  }

  await attemptConnection()
}

const { autenticar, permitirRoles, soloAdminEliminar } = require('./middleware/auth')
const { correoConfigurado } = require('./utils/correo')
const { iniciarRecordatorios } = require('./services/recordatorios')
const { iniciarCopias } = require('./services/copias')
const { paginaHtml, robots, sitemap } = require('./services/seo')
const { pushConfigurado } = require('./utils/push')

// Routes
app.use('/api/upload', autenticar, require('./routes/uploadRoutes'))
app.use('/api/auth', require('./routes/authRoutes'))
const User = require('./models/User')

// Lista básica de personal para selectores (cualquier usuario autenticado)
app.get('/api/staff', autenticar, async (req, res) => {
  try {
    const usuarios = await User.find({ estado: true }).select('nombre rol')
    res.json(usuarios)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Página web pública (sin sesión): datos del sitio, catálogo y formulario de cotización
app.use('/api/publico', require('./routes/publicoRoutes'))

app.use('/api/profile', autenticar, require('./routes/profileRoutes'))
app.use('/api/push', autenticar, require('./routes/pushRoutes'))
app.use('/api/agenda', autenticar, require('./routes/agendaRoutes'))
app.use('/api/alerts', autenticar, require('./routes/alertRoutes'))
app.use('/api/reports', autenticar, require('./routes/reportRoutes'))
app.use('/api/notifications', autenticar, permitirRoles('Administrador'), require('./routes/notificationRoutes'))
app.use('/api/configuracion', autenticar, permitirRoles('Administrador'), require('./routes/configuracionRoutes'))
app.use('/api/copias', autenticar, permitirRoles('Administrador'), require('./routes/copiaRoutes'))
app.use('/api/solicitudes', autenticar, permitirRoles('Administrador', 'Representante'), soloAdminEliminar, require('./routes/solicitudRoutes'))
app.use('/api/users', autenticar, permitirRoles('Administrador'), require('./routes/userRoutes'))
app.use('/api/clients', autenticar, soloAdminEliminar, require('./routes/clientRoutes'))
app.use('/api/products', autenticar, soloAdminEliminar, require('./routes/productRoutes'))
app.use('/api/sales', autenticar, soloAdminEliminar, require('./routes/saleRoutes'))
app.use('/api/installations', autenticar, soloAdminEliminar, require('./routes/installationRoutes'))
app.use('/api/trainings', autenticar, soloAdminEliminar, require('./routes/trainingRoutes'))
app.use('/api/designs', autenticar, soloAdminEliminar, require('./routes/designRoutes'))

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'Backend running OK', 
    database: mongoConnected ? 'connected' : 'disconnected',
    correo: correoConfigurado() ? 'configurado' : 'sin configurar',
    push: pushConfigurado() ? 'configurado' : 'sin configurar',
    timestamp: new Date()
  })
})

// En producción (Railway/Render) el mismo servidor entrega la app web ya compilada:
// una sola dirección https para la página, la API y las notificaciones.
const DIST = path.join(__dirname, '..', '..', 'frontend', 'dist')
if (fs.existsSync(path.join(DIST, 'index.html'))) {
  app.use(express.static(DIST, {
    index: false,
    setHeaders: (res, ruta) => {
      // Los archivos de /assets llevan un hash en el nombre: se pueden guardar en caché para siempre.
      // index.html, sw.js y el manifest siempre se revalidan para que las actualizaciones lleguen.
      res.setHeader('Cache-Control', /[\\/]assets[\\/]/.test(ruta) ? 'public, max-age=31536000, immutable' : 'no-cache')
    }
  }))
  // Un archivo de /assets que no existe (de una versión anterior) responde 404, no la página:
  // así la app detecta el cambio de versión y se recarga (ver utils/cargaDiferida.js)
  app.use('/assets', (req, res) => res.status(404).end())

  // Google: qué se puede revisar y mapa del sitio (ver services/seo.js)
  app.get('/robots.txt', (req, res) => {
    res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(robots(req))
  })
  app.get('/sitemap.xml', async (req, res) => {
    try {
      res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(await sitemap(req))
    } catch (error) {
      res.status(503).type('text/plain').send('Mapa del sitio no disponible')
    }
  })

  // Cada página lleva su título, descripción e imagen en el HTML (para Google, WhatsApp y Facebook)
  app.get(/^\/(?!api(\/|$)).*/, async (req, res) => {
    res.setHeader('Cache-Control', 'no-cache')
    try {
      const { estado, indexar, html } = await paginaHtml(req, path.join(DIST, 'index.html'))
      if (!indexar) res.setHeader('X-Robots-Tag', 'noindex, nofollow')
      res.status(estado).type('html').send(html)
    } catch (error) {
      console.error(`⚠ No se pudo preparar la página ${req.path}: ${error.message}`)
      res.sendFile(path.join(DIST, 'index.html'))
    }
  })
  console.log('✓ Sirviendo la app web desde frontend/dist')
}

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ 
    error: process.env.NODE_ENV === 'production' 
      ? 'Error interno del servidor' 
      : err.message 
  })
})

// Start server
connectDB()
const PORT = process.env.PORT || 3003
app.listen(PORT, () => {
  console.log(`✓ Servidor backend corriendo en puerto ${PORT}`)
  console.log(`✓ Accede a http://localhost:${PORT}/api/health`)
  console.log(correoConfigurado()
    ? `✓ Recordatorios por correo activos (${process.env.EMAIL_USER})`
    : '⚠ Correo sin configurar: falta EMAIL_PASS en backend/.env (ver: npm run probar-correo)')
  console.log(pushConfigurado() ? '✓ Notificaciones push activas' : '⚠ Notificaciones push sin configurar (faltan VAPID_* en backend/.env)')
})

// Resumen diario de instalaciones y mantenimientos por correo
iniciarRecordatorios()
iniciarCopias()
