import { useState } from 'react'
import ModuleCrud from '../components/common/ModuleCrud'
import MantenimientosModal from '../components/installations/MantenimientosModal'
import BotonIcono from '../components/common/BotonIcono'
import { IconoMantenimiento } from '../components/common/IconosAcciones'
import { fecha, diasHasta } from '../utils/formato'

const campos = [
  { name: 'numero_instalacion', label: 'N° de instalación', type: 'text', required: true },
  { name: 'cliente', label: 'Cliente', type: 'relation', endpoint: '/clients', etiqueta: (c) => c.nombre_empresa, required: true },
  { name: 'producto', label: 'Producto', type: 'relation', endpoint: '/products', etiqueta: (p) => p.nombre, required: true },
  { name: 'tecnico_asignado', label: 'Técnico asignado', type: 'relation', endpoint: '/staff', etiqueta: (u) => `${u.nombre} (${u.rol})` },
  { name: 'fecha_instalacion', label: 'Fecha de instalación', type: 'date', required: true },
  { name: 'estado', label: 'Estado', type: 'select', options: ['Programada', 'En Proceso', 'Completada', 'Pendiente'], defecto: 'Programada' },
  { name: 'ubicacion', label: 'Ubicación', type: 'text' },
  { name: 'fecha_proximo_mantenimiento', label: 'Próximo mantenimiento', type: 'date' },
  { name: 'observaciones', label: 'Observaciones', type: 'textarea' }
]

function proximoMantenimiento(r) {
  if (!r.fecha_proximo_mantenimiento) return null
  const dias = diasHasta(r.fecha_proximo_mantenimiento)
  const texto = fecha(r.fecha_proximo_mantenimiento)
  if (dias < 0) return <span className="nivel nivel-critica">⛔ {texto} (vencido)</span>
  if (dias <= 7) return <span className="nivel nivel-advertencia">⚠ {texto}</span>
  return texto
}

const columnas = [
  { label: 'N°', render: (r) => r.numero_instalacion, nowrap: true },
  { label: 'Cliente', render: (r) => r.cliente?.nombre_empresa },
  { label: 'Producto', render: (r) => r.producto?.nombre },
  { label: 'Técnico', render: (r) => r.tecnico_asignado?.nombre },
  { label: 'Fecha', render: (r) => fecha(r.fecha_instalacion), nowrap: true },
  { label: 'Estado', render: (r) => r.estado },
  { label: 'Mant.', render: (r) => r.historial_mantenimientos?.length || 0 },
  { label: 'Próx. mantenimiento', render: proximoMantenimiento, nowrap: true }
]

export default function InstallationsPage() {
  const [mantenimientos, setMantenimientos] = useState(null)

  return (
    <>
      <ModuleCrud
        titulo="Instalaciones"
        singular="instalación"
        femenino
        endpoint="/installations"
        campos={campos}
        columnas={columnas}
        valoresIniciales={() => ({ numero_instalacion: `I-${Date.now().toString().slice(-8)}` })}
        accionesExtra={(registro, recargar) => (
          <BotonIcono
            icono={<IconoMantenimiento />}
            etiqueta="Mantenimientos"
            tono="azul"
            onClick={() => setMantenimientos({ registro, recargar })}
          />
        )}
      />
      {mantenimientos && (
        <MantenimientosModal
          instalacion={mantenimientos.registro}
          onCerrar={() => setMantenimientos(null)}
          onCambio={mantenimientos.recargar}
        />
      )}
    </>
  )
}
