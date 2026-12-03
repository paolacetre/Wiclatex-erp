const mongoose = require('mongoose');

const trainingSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  descripcion: String,
  duracion_horas: { type: Number, required: true },
  material_url: String,
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  participantes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  fecha_inicio: { type: Date, required: true },
  fecha_fin: Date,
  estado: { 
    type: String, 
    enum: ['Programada', 'En Curso', 'Completada', 'Cancelada'],
    default: 'Programada'
  },
  tema: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Training', trainingSchema);
