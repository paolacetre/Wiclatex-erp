const mongoose = require('mongoose');

// Un dispositivo (celular o navegador) que aceptó recibir notificaciones push
const suscripcionPushSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  endpoint: { type: String, required: true, unique: true },
  keys: {
    p256dh: { type: String, required: true },
    auth: { type: String, required: true }
  },
  dispositivo: String, // descripción corta, p. ej. "Android · Chrome"
  ultimo_envio: Date,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SuscripcionPush', suscripcionPushSchema, 'suscripciones_push');
