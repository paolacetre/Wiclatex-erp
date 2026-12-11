// Cartera: pagos de las ventas y lo que deben los clientes
import apiClient from './apiClient'
import { enlaceWhatsApp } from '../utils/contacto'
import { diasHasta, fecha, pesos } from '../utils/formato'

// Igual que en el backend (models/Sale.js)
export const METODOS_PAGO = ['Efectivo', 'Transferencia', 'Nequi', 'Daviplata', 'Tarjeta', 'Cheque', 'Otro']
export const GENERA_CARTERA = ['Pedido', 'En Proceso', 'Completado']
export const ROLES_CARTERA = ['Administrador', 'Representante']

export const obtenerCartera = () => apiClient.get('/sales/cartera')
export const registrarPago = (venta, pago) => apiClient.post(`/sales/${venta._id}/pagos`, pago)
export const eliminarPago = (venta, pago) => apiClient.delete(`/sales/${venta._id}/pagos/${pago._id}`)

export const estaVencida = (venta) =>
  venta.saldo > 0 && Boolean(venta.fecha_limite_pago) && diasHasta(venta.fecha_limite_pago) < 0

// Etiqueta del estado de pago (ícono + texto, nunca solo color). null si la venta no se cobra.
export function etiquetaPago(venta) {
  if (!venta?.estado_pago) return null
  if (venta.estado_pago === 'Pagado') return { icono: '✅', texto: 'Pagado', clase: 'nivel-exito' }
  if (estaVencida(venta)) return { icono: '⛔', texto: 'Vencido', clase: 'nivel-critica' }
  if (venta.estado_pago === 'Abonado') return { icono: '◐', texto: 'Abonado', clase: 'nivel-info' }
  return { icono: '○', texto: 'Pendiente', clase: 'nivel-advertencia' }
}

// Chat de WhatsApp con el cliente y un recordatorio amable del saldo (null si no hay celular)
export function enlaceRecordarPago(venta) {
  const c = venta.cliente || {}
  const limite = venta.fecha_limite_pago
    ? `, con fecha límite el ${fecha(venta.fecha_limite_pago, { day: 'numeric', month: 'long' })}`
    : ''
  const texto =
    `Hola${c.contacto_principal ? ` ${c.contacto_principal}` : ''}, te escribimos de Grupo Empresarial WICLATEX. ` +
    `Te recordamos que el pedido N° ${venta.numero_venta} tiene un saldo pendiente de ${pesos(venta.saldo)}${limite}. ` +
    'Quedamos atentos. ¡Muchas gracias!'
  return enlaceWhatsApp(c.telefono, texto)
}
