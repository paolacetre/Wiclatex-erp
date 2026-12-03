const mongoose = require('mongoose');
const Contador = require('./Contador');

const ESTADOS_VENTA = ['Cotización', 'Pedido', 'En Proceso', 'Completado', 'Cancelado'];
// Solo los pedidos en firme descuentan inventario (una cotización todavía no compromete stock)
const MUEVE_STOCK = ['Pedido', 'En Proceso', 'Completado'];

const redondear = (v) => Math.round((Number(v) || 0) * 100) / 100;

const saleSchema = new mongoose.Schema({
  // Si llega vacío se asigna el consecutivo del año: 2026-0001, 2026-0002...
  numero_venta: { type: String, unique: true, trim: true },
  cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: [true, 'Selecciona el cliente'] },
  productos: [{
    producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: [true, 'Selecciona el producto'] },
    cantidad: { type: Number, min: [1, 'La cantidad mínima es 1'], required: true },
    precio_unitario: { type: Number, min: [0, 'El precio no puede ser negativo'], required: true },
    subtotal: Number
  }],
  // Los totales se calculan aquí (no se confía en lo que envía el navegador)
  subtotal: { type: Number, default: 0 },
  iva_porcentaje: { type: Number, default: 19, min: 0, max: 100 },
  iva: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  estado: {
    type: String,
    enum: ESTADOS_VENTA,
    default: 'Cotización'
  },
  fecha_venta: { type: Date, default: Date.now },
  fecha_entrega_estimada: Date,
  fecha_entrega_real: Date,
  notas: String,
  solicitud: { type: mongoose.Schema.Types.ObjectId, ref: 'Solicitud' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

saleSchema.pre('validate', async function () {
  let subtotal = 0;
  for (const l of this.productos) {
    l.subtotal = redondear(Number(l.cantidad || 0) * Number(l.precio_unitario || 0));
    subtotal += l.subtotal;
  }
  this.subtotal = redondear(subtotal);
  this.iva = redondear((this.subtotal * Number(this.iva_porcentaje ?? 19)) / 100);
  this.total = redondear(this.subtotal + this.iva);

  if (!this.numero_venta) {
    const anio = new Date().getFullYear();
    const n = await Contador.siguiente(`ventas-${anio}`);
    this.numero_venta = `${anio}-${String(n).padStart(4, '0')}`;
  }
});

saleSchema.methods.mueveStock = function () {
  return MUEVE_STOCK.includes(this.estado);
};

module.exports = mongoose.model('Sale', saleSchema);
module.exports.ESTADOS_VENTA = ESTADOS_VENTA;
module.exports.MUEVE_STOCK = MUEVE_STOCK;
