const mongoose = require('mongoose');

// Bitácora de recordatorios enviados: evita enviar dos veces el resumen del mismo día
const registroEnvioSchema = new mongoose.Schema({
  tipo: { type: String, enum: ['resumen_diario', 'manual'], required: true },
  fecha: { type: String, required: true }, // día local YYYY-MM-DD
  destinatarios: [String],
  alertas: { type: Number, default: 0 },
  enviado: { type: Boolean, default: false }, // correo enviado (false si no había nada que avisar)
  push_enviados: { type: Number, default: 0 }, // dispositivos que recibieron la notificación
  ok: { type: Boolean, default: true },
  error: String,
  createdAt: { type: Date, default: Date.now }
});

registroEnvioSchema.index({ tipo: 1, fecha: 1 });

module.exports = mongoose.model('RegistroEnvio', registroEnvioSchema, 'registro_envios');
