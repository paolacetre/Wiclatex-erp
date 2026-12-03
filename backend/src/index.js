require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true })
// Fechas y recordatorios en hora de Colombia, también cuando el servidor está en internet (que usa UTC)
process.env.TZ = process.env.TZ || 'America/Bogota'
const path = require('path')
const fs = require('fs')
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')

const app = express()

// Middleware
// Detrás del proxy del hosting (Railway/Render): req.ip es la IP real del visitante
app.set('trust proxy', 1)
app.use(cors())
// El upload usa su propio parser con límite mayor
app.use((req, res, next) => (req.path.startsWith('/api/upload') ? next() : express.json()(req, res, next)))
app.use(express.urlencoded({ limit: '50mb', extended: true }))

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
  app.get(/^\/(?!api(\/|$)).*/, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(path.join(DIST, 'index.html'))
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
