const mongoose = require('mongoose')
const { TIPOS_DOCUMENTO } = require('../utils/documento')

// Solicitudes de cotización/contacto que llegan desde la página web pública
const ESTADOS_SOLICITUD = ['Nueva', 'En contacto', 'Convertida', 'Descartada']

const solicitudSchema = new mongoose.Schema(
  {
    nombre: { type: String, trim: true, required: [true, 'Escribe tu nombre'], maxlength: 120 },
    empresa: { type: String, trim: true, maxlength: 160 },
    tipo_documento: { type: String, enum: TIPOS_DOCUMENTO },
    numero_documento: { type: String, trim: true, maxlength: 30 },
    telefono: { type: String, trim: true, required: [true, 'Escribe un número de celular o teléfono'], maxlength: 30 },
    email: { type: String, trim: true, lowercase: true, maxlength: 160 },
    ciudad: { type: String, trim: true, maxlength: 80 },
    mensaje: { type: String, trim: true, maxlength: 2000 },
    productos: [
      {
        _id: false,
        producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        nombre: String, // copia, por si luego el producto cambia o se desactiva
        cantidad: { type: Number, min: 1, max: 9999, default: 1 }
      }
    ],
    // Autorización de tratamiento de datos (Ley 1581 de 2012)
    acepta_datos: { type: Boolean, required: true },
    estado: { type: String, enum: ESTADOS_SOLICITUD, default: 'Nueva' },
    notas: { type: String, trim: true, maxlength: 2000 }, // internas, no las ve el cliente
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
    venta: { type: mongoose.Schema.Types.ObjectId, ref: 'Sale' },
    atendida_por: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    atendida_en: Date
  },
  { timestamps: true, collection: 'solicitudes' }
)

solicitudSchema.index({ estado: 1, createdAt: -1 })

module.exports = mongoose.model('Solicitud', solicitudSchema)
module.exports.ESTADOS_SOLICITUD = ESTADOS_SOLICITUD
