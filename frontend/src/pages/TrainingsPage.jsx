import ModuleCrud from '../components/common/ModuleCrud'
import { fecha } from '../utils/formato'

const campos = [
  { name: 'nombre', label: 'Nombre', type: 'text', required: true },
  { name: 'tema', label: 'Tema', type: 'text' },
  { name: 'instructor', label: 'Instructor', type: 'relation', endpoint: '/staff', etiqueta: (u) => `${u.nombre} (${u.rol})` },
  { name: 'participantes', label: 'Participantes (Ctrl+clic para varios)', type: 'multirelation', endpoint: '/staff', etiqueta: (u) => u.nombre },
  { name: 'duracion_horas', label: 'Duración (horas)', etiquetaCorta: 'Duración (horas)', type: 'number', required: true },
  { name: 'estado', label: 'Estado', type: 'select', options: ['Programada', 'En Curso', 'Completada', 'Cancelada'], defecto: 'Programada' },
  { name: 'fecha_inicio', label: 'Fecha de inicio', type: 'date', required: true },
  { name: 'fecha_fin', label: 'Fecha de fin', type: 'date' },
  { name: 'material_url', label: 'URL del material', type: 'text' },
  { name: 'descripcion', label: 'Descripción', type: 'textarea' }
]

const columnas = [
  { label: 'Nombre', render: (r) => r.nombre },
  { label: 'Tema', render: (r) => r.tema },
  { label: 'Instructor', render: (r) => r.instructor?.nombre },
  { label: 'Participantes', render: (r) => r.participantes?.length || 0 },
  { label: 'Horas', render: (r) => r.duracion_horas },
  { label: 'Inicio', render: (r) => fecha(r.fecha_inicio) },
  { label: 'Fin', render: (r) => fecha(r.fecha_fin) },
  { label: 'Estado', render: (r) => r.estado }
]

export default function TrainingsPage() {
  return (
    <ModuleCrud
      titulo="Capacitaciones"
      singular="capacitación"
      femenino
      endpoint="/trainings"
      campos={campos}
      columnas={columnas}
    />
  )
}
