// Estados de venta en el orden del flujo comercial
const ESTADOS_VENTA = ['Cotización', 'Pedido', 'En Proceso', 'Completado', 'Cancelado']

// Ventas que cuentan como compra real (excluye cotizaciones y canceladas)
const VENTAS_CONFIRMADAS = ['Pedido', 'En Proceso', 'Completado']

const ESTADOS_INSTALACION = ['Programada', 'En Proceso', 'Completada', 'Pendiente']

// Stock mínimo por defecto cuando el producto no define uno
const STOCK_MINIMO = 1

// Días de anticipación para avisar de vencimientos
const DIAS_AVISO = 7

// Largo mínimo de las contraseñas nuevas (las que ya existen siguen funcionando)
const MIN_PASSWORD = 8

module.exports = { ESTADOS_VENTA, VENTAS_CONFIRMADAS, ESTADOS_INSTALACION, STOCK_MINIMO, DIAS_AVISO, MIN_PASSWORD }
