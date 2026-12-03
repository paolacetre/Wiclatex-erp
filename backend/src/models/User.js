const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  telefono: { type: String, trim: true }, // opcional; se edita en "Mi perfil"
  // select: false → nunca viaja en consultas ni en populate; el login la pide con .select('+password')
  password: { type: String, required: true, select: false },
  rol: { 
    type: String, 
    enum: ['Administrador', 'Representante', 'Técnico', 'Diseñador'], 
    default: 'Representante' 
  },
  estado: { type: Boolean, default: true },
  // Recuperación de contraseña: se guarda solo el hash del token, nunca el token
  reset_token_hash: { type: String, select: false },
  reset_expira: { type: Date, select: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Segunda barrera: aunque un documento traiga estos campos, no salen en las respuestas JSON
const ocultarPrivados = (_doc, ret) => {
  delete ret.password;
  delete ret.reset_token_hash;
  delete ret.reset_expira;
  return ret;
};
userSchema.set('toJSON', { transform: ocultarPrivados });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.compararPassword = async function(passwordIngresada) {
  return await bcryptjs.compare(passwordIngresada, this.password);
};

module.exports = mongoose.model('User', userSchema);
