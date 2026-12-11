import { useState } from 'react'
import ModuleCrud from '../components/common/ModuleCrud'
import AccionesCotizacion from '../components/sales/AccionesCotizacion'
import PagosModal from '../components/sales/PagosModal'
import BotonIcono from '../components/common/BotonIcono'
import { IconoPagos } from '../components/common/IconosAcciones'
import { useAuth } from '../hooks/useAuth'
import { GENERA_CARTERA, ROLES_CARTERA, etiquetaPago } from '../services/cartera'
import { fecha, dinero, pesos } from '../utils/formato'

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
  { name: 'fecha_limite_pago', label: 'Fecha límite de pago (opcional)', type: 'date' },
  { name: 'iva_porcentaje', label: 'IVA', type: 'select', options: IVA, defecto: '19', required: true },
  { name: 'productos', label: 'Productos (precios sin IVA)', type: 'lines', endpoint: '/products', iva: 'iva_porcentaje' },
  { name: 'notas', label: 'Notas (aparecen en el PDF como observaciones)', type: 'textarea', ancho: true }
]

// Saldo pendiente con su estado (Pendiente / Abonado / Vencido / Pagado); "—" si es cotización o cancelada
function Saldo({ venta }) {
  const etiqueta = etiquetaPago(venta)
  if (!etiqueta) return '—'
  return (
    <span className="saldo-venta">
      {venta.saldo > 0 && <span>{pesos(venta.saldo)}</span>}
      <span className={`nivel ${etiqueta.clase}`}>
        <span aria-hidden="true">{etiqueta.icono}</span> {etiqueta.texto}
      </span>
    </span>
  )
}

const columnas = [
  { label: 'N°', render: (r) => r.numero_venta, nowrap: true },
  { label: 'Cliente', render: (r) => r.cliente?.nombre_empresa },
  { label: 'Productos', render: (r) => r.productos?.length },
  { label: 'Total', render: (r) => dinero(r.total), nowrap: true },
  { label: 'Saldo', render: (r) => <Saldo venta={r} /> },
  { label: 'Estado', render: (r) => r.estado },
  { label: 'Fecha', render: (r) => fecha(r.fecha_venta) }
]

export default function SalesPage() {
  const { usuario } = useAuth()
  const puedeCobrar = ROLES_CARTERA.includes(usuario?.rol)
  const [pagos, setPagos] = useState(null)

  return (
    <>
      <ModuleCrud
        titulo="Ventas y cotizaciones"
        singular="venta"
        femenino
        endpoint="/sales"
        campos={campos}
        columnas={columnas}
        preparar={(d) => ({ ...d, iva_porcentaje: Number(d.iva_porcentaje ?? 19) })}
        accionesExtra={(r, recargar) => (
          <>
            <AccionesCotizacion venta={r} cliente={r.cliente} compacta />
            {/* Las cotizaciones no tienen pagos: queda el espacio para que los demás íconos no se corran */}
            {puedeCobrar &&
              (GENERA_CARTERA.includes(r.estado) ? (
                <BotonIcono icono={<IconoPagos />} etiqueta="Pagos y saldo" tono="verde" onClick={() => setPagos({ venta: r, recargar })} />
              ) : (
                <span className="btn-icono-hueco" aria-hidden="true" />
              ))}
          </>
        )}
      />
      {pagos && (
        <PagosModal venta={pagos.venta} onCerrar={() => setPagos(null)} onCambio={pagos.recargar} />
      )}
    </>
  )
}
