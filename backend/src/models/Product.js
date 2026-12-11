const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  nombre: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
  descripcion: String,
  tipo: { type: String, enum: ['Máquina', 'Accesorio'], required: [true, 'El tipo es obligatorio'] },
  // Solo para accesorios: qué es (Agujas, Hilos, Tornillos…). Texto libre con sugerencias en el formulario
  categoria: { type: String, trim: true, maxlength: [40, 'El tipo de accesorio es muy largo (máx. 40 letras)'] },
  precio: { type: Number, required: [true, 'El precio es obligatorio'], min: [0, 'El precio no puede ser negativo'] },
  stock: { type: Number, default: 0 },
  // Se genera una alerta cuando el stock llega a este número o menos
  stock_minimo: { type: Number, default: 1, min: 0 },
  codigo_producto: { type: String, unique: true, sparse: true, trim: true },
  // Ficha técnica: [{ nombre: 'Diámetro', valor: '30"' }, ...]
  especificaciones: [{ _id: false, nombre: { type: String, trim: true }, valor: { type: String, trim: true } }],
  // Fotos: la primera es la principal (imagen_url siempre es igual a imagenes[0])
  imagenes: [String],
  imagen_url: String,
  proveedor: String,
  // Página web pública
  visible_web: { type: Boolean, default: true },
  destacado: { type: Boolean, default: false },
  estado: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

productSchema.pre('validate', function () {
  this.imagenes = (this.imagenes || []).filter(Boolean);
  if (!this.imagenes.length && this.imagen_url) this.imagenes = [this.imagen_url];
  this.imagen_url = this.imagenes[0] || undefined;
  this.especificaciones = (this.especificaciones || []).filter((e) => e && e.nombre && e.valor);
  if (this.codigo_producto === '') this.codigo_producto = undefined;
  // Las máquinas no llevan tipo de accesorio; en los accesorios va con mayúscula inicial ("agujas" → "Agujas")
  if (this.tipo !== 'Accesorio' || !this.categoria) this.categoria = undefined;
  else this.categoria = this.categoria.charAt(0).toLocaleUpperCase('es') + this.categoria.slice(1);
});

module.exports = mongoose.model('Product', productSchema);
// Productos que se muestran en la página web pública (catálogo, Google)
module.exports.VISIBLES_WEB = { estado: true, visible_web: { $ne: false } };
