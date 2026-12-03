require('dotenv').config()
const mongoose = require('mongoose')
const User = require('./models/User')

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
