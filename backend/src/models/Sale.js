const mongoose = require('mongoose');
const Contador = require('./Contador');

const ESTADOS_VENTA = ['Cotización', 'Pedido', 'En Proceso', 'Completado', 'Cancelado'];
// Solo los pedidos en firme descuentan inventario (una cotización todavía no compromete stock)
const MUEVE_STOCK = ['Pedido', 'En Proceso', 'Completado'];
// Y solo esos se cobran: una cotización o una venta cancelada no generan cartera
const GENERA_CARTERA = MUEVE_STOCK;
const METODOS_PAGO = ['Efectivo', 'Transferencia', 'Nequi', 'Daviplata', 'Tarjeta', 'Cheque', 'Otro'];

const redondear = (v) => Math.round((Number(v) || 0) * 100) / 100;

function pesos(v) {
  const n = Number(v || 0);
  const dec = Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2;
  return `$${n.toLocaleString('es-CO', { minimumFractionDigits: dec, maximumFractionDigits: dec })}`;
}

// Cuánto se ha pagado y cuánto falta. Sirve también para documentos .lean() (sin virtuales).
// estado_pago: null si la venta no se cobra (cotización / cancelada)
function resumenPago(venta) {
  const total = redondear(venta.total);
  const pagado = redondear((venta.pagos || []).reduce((s, p) => s + (Number(p.valor) || 0), 0));
  if (!GENERA_CARTERA.includes(venta.estado)) return { pagado, saldo: 0, estado_pago: null };
  const saldo = redondear(Math.max(total - pagado, 0));
  return { pagado, saldo, estado_pago: saldo < 0.01 ? 'Pagado' : pagado > 0 ? 'Abonado' : 'Pendiente' };
}

// Abono o pago de una venta
const pagoSchema = new mongoose.Schema({
  fecha: { type: Date, required: [true, 'Indica la fecha del pago'] },
  valor: { type: Number, required: [true, 'Indica el valor del pago'], min: [0.01, 'El valor del pago debe ser mayor que cero'] },
  metodo: { type: String, enum: { values: METODOS_PAGO, message: 'Forma de pago no válida' }, default: 'Efectivo' },
  referencia: { type: String, trim: true, maxlength: [80, 'La referencia es muy larga'] },
  notas: { type: String, trim: true, maxlength: [300, 'Las notas son muy largas'] },
  registrado_por: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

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
  // Cartera: hasta cuándo tiene el cliente para pagar (opcional) y los abonos recibidos
  fecha_limite_pago: Date,
  pagos: [pagoSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// pagado, saldo y estado_pago viajan en el JSON de cada venta
saleSchema.virtual('pagado').get(function () { return resumenPago(this).pagado; });
saleSchema.virtual('saldo').get(function () { return resumenPago(this).saldo; });
saleSchema.virtual('estado_pago').get(function () { return resumenPago(this).estado_pago; });
saleSchema.set('id', false); // sin el duplicado 'id' (se usa _id)
saleSchema.set('toJSON', { virtuals: true });
saleSchema.set('toObject', { virtuals: true });

saleSchema.pre('validate', async function () {
  let subtotal = 0;
  for (const l of this.productos) {
    l.subtotal = redondear(Number(l.cantidad || 0) * Number(l.precio_unitario || 0));
    subtotal += l.subtotal;
  }
  this.subtotal = redondear(subtotal);
  this.iva = redondear((this.subtotal * Number(this.iva_porcentaje ?? 19)) / 100);
  this.total = redondear(this.subtotal + this.iva);

  // Los pagos nunca pueden pasar del total (p. ej. si se edita la venta y baja el valor)
  const { pagado } = resumenPago(this);
  if (pagado > this.total + 0.01) {
    this.invalidate('pagos', `Los pagos registrados (${pesos(pagado)}) superan el total de la venta (${pesos(this.total)})`);
  }
  if (this.pagos.length && this.estado === 'Cotización') {
    this.invalidate('estado', 'Esta venta ya tiene pagos registrados: no puede volver a ser cotización');
  }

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
module.exports.GENERA_CARTERA = GENERA_CARTERA;
module.exports.METODOS_PAGO = METODOS_PAGO;
module.exports.resumenPago = resumenPago;
module.exports.pesos = pesos;
