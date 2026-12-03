const mongoose = require('mongoose');
const { TIPOS_DOCUMENTO, normalizarDocumento } = require('../utils/documento');

const clientSchema = new mongoose.Schema({
  nombre_empresa: { type: String, required: [true, 'El nombre de la empresa es obligatorio'] },
  // Colombia: NIT (empresas) o documento de identidad (personas)
  tipo_documento: { type: String, enum: TIPOS_DOCUMENTO, default: 'NIT', required: true },
  numero_documento: { type: String, required: [true, 'El número de documento es obligatorio'], unique: true },
  digito_verificacion: String, // solo NIT; se calcula automáticamente
  contacto_principal: String,
  email: String,
  telefono: String,
  direccion: String,
  ciudad: String,
  pais: String,
  rubro: String,
  estado: { type: Boolean, default: true },
  historial_compras: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Sale' }],
  historial_servicios: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Installation' }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Normaliza el documento antes de validar (quita puntos, separa y verifica el DV del NIT)
clientSchema.pre('validate', function (next) {
  if (!this.numero_documento) return next(); // lo reporta la validación "obligatorio"
  if (!this.isModified('numero_documento') && !this.isModified('tipo_documento')) return next();
  try {
    const { numero_documento, digito_verificacion } = normalizarDocumento(this.tipo_documento, this.numero_documento);
    this.numero_documento = numero_documento;
    this.digito_verificacion = digito_verificacion;
    next();
  } catch (error) {
    this.invalidate('numero_documento', error.message);
    next();
  }
});

module.exports = mongoose.model('Client', clientSchema);
