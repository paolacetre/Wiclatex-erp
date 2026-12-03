const mongoose = require('mongoose');

const designSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  descripcion: String,
  diseñador: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  archivo_url: String,
  especificaciones_tecnicas: mongoose.Schema.Types.Mixed,
  estado: { 
    type: String, 
    enum: ['Borrador', 'Revisión', 'Aprobado', 'Publicado', 'Descontinuado'],
    default: 'Borrador'
  },
  tipo_licencia: { type: String, enum: ['Libre', 'Comercial', 'Exclusiva'], default: 'Libre' },
  precio_licencia: Number,
  ventas_licencias: Number,
  tags: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Design', designSchema);
