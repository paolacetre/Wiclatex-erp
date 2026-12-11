const mongoose = require('mongoose')

// Consecutivos (p. ej. número de cotización/venta por año): { _id: 'ventas-2026', valor: 12 }
const contadorSchema = new mongoose.Schema({ _id: String, valor: { type: Number, default: 0 } }, { collection: 'contadores', versionKey: false })

contadorSchema.statics.siguiente = async function (nombre) {
  const c = await this.findOneAndUpdate({ _id: nombre }, { $inc: { valor: 1 } }, { returnDocument: 'after', upsert: true })
  return c.valor
}

module.exports = mongoose.model('Contador', contadorSchema)
