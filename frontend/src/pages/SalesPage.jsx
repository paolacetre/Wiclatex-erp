import ModuleCrud from '../components/common/ModuleCrud'
import AccionesCotizacion from '../components/sales/AccionesCotizacion'
import { fecha, dinero } from '../utils/formato'

const ESTADOS = ['Cotización', 'Pedido', 'En Proceso', 'Completado', 'Cancelado']
const IVA = [
  { value: '19', label: '19 % (general)' },
  { value: '5', label: '5 %' },
  { value: '0', label: '0 % (exento / excluido)' }
]

const campos = [
  { name: 'numero_venta', label: 'N° de venta', type: 'text', placeholder: 'Automático (ej.: 2026-0001)' },
  { name: 'cliente', label: 'Cliente', type: 'relation', endpoint: '/clients', etiqueta: (c) => c.nombre_empresa, required: true },
  { name: 'estado', label: 'Estado', type: 'select', options: ESTADOS, defecto: 'Cotización' },
  { name: 'fecha_entrega_estimada', label: 'Entrega estimada', type: 'date' },
  { name: 'iva_porcentaje', label: 'IVA', type: 'select', options: IVA, defecto: '19', required: true },
  { name: 'productos', label: 'Productos (precios sin IVA)', type: 'lines', endpoint: '/products', iva: 'iva_porcentaje' },
  { name: 'notas', label: 'Notas (aparecen en el PDF como observaciones)', type: 'textarea', ancho: true }
]

const columnas = [
  { label: 'N°', render: (r) => r.numero_venta, nowrap: true },
  { label: 'Cliente', render: (r) => r.cliente?.nombre_empresa },
  { label: 'Productos', render: (r) => r.productos?.length },
  { label: 'Total', render: (r) => dinero(r.total), nowrap: true },
  { label: 'Estado', render: (r) => r.estado },
  { label: 'Fecha', render: (r) => fecha(r.fecha_venta) }
]

export default function SalesPage() {
  return (
    <ModuleCrud
      titulo="Ventas y cotizaciones"
      singular="venta"
      endpoint="/sales"
      campos={campos}
      columnas={columnas}
      preparar={(d) => ({ ...d, iva_porcentaje: Number(d.iva_porcentaje ?? 19) })}
      accionesExtra={(r) => <AccionesCotizacion venta={r} cliente={r.cliente} compacta />}
    />
  )
}
