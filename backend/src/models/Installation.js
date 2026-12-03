const mongoose = require('mongoose');

const installationSchema = new mongoose.Schema({
  numero_instalacion: { type: String, unique: true, required: true },
  cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  tecnico_asignado: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  fecha_instalacion: { type: Date, required: true },
  ubicacion: String,
  estado: { 
    type: String, 
    enum: ['Programada', 'En Proceso', 'Completada', 'Pendiente'],
    default: 'Programada'
  },
  observaciones: String,
  fecha_proximo_mantenimiento: Date,
  historial_mantenimientos: [{
    fecha: { type: Date, required: true },
    tipo: { type: String, enum: ['Preventivo', 'Correctivo', 'Revisión'], default: 'Preventivo' },
    descripcion: { type: String, required: true },
    tecnico: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    registrado_por: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Installation', installationSchema);
