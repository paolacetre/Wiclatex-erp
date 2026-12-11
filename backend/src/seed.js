require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true })
const mongoose = require('mongoose')
const User = require('./models/User')

// Crea usuarios de prueba con contraseñas conocidas: solo para una base de práctica.
// En la base real eso dejaría una puerta abierta, por eso exige USUARIOS_DEMO=si.
if (process.env.USUARIOS_DEMO !== 'si') {
  console.error('✗ seed.js crea usuarios con contraseñas públicas y solo se usa en una base de práctica.')
  console.error('  Para crear usuarios reales entra como administrador al sistema → Usuarios.')
  process.exit(1)
}

const usuarios = [
  { nombre: 'Admin User', email: 'admin@wiclatex.com', password: 'admin123', rol: 'Administrador' },
  { nombre: 'Test User', email: 'user@wiclatex.com', password: 'user123', rol: 'Representante' }
]

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI)
  for (const u of usuarios) {
    if (await User.findOne({ email: u.email })) {
      console.log(`Ya existe: ${u.email}`)
    } else {
      await User.create(u)
      console.log(`Creado: ${u.email}`)
    }
  }
  await mongoose.disconnect()
}

run().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
