import ModuleCrud from '../components/common/ModuleCrud'
import { dinero } from '../utils/formato'

const campos = [
  { name: 'nombre', label: 'Nombre', type: 'text', required: true },
  { name: 'estado', label: 'Estado', type: 'select', options: ['Borrador', 'Revisión', 'Aprobado', 'Publicado', 'Descontinuado'], defecto: 'Borrador' },
  { name: 'tipo_licencia', label: 'Licencia', type: 'select', options: ['Libre', 'Comercial', 'Exclusiva'], defecto: 'Libre' },
  { name: 'precio_licencia', label: 'Precio de licencia', type: 'number' },
  { name: 'archivo_url', label: 'URL del archivo', type: 'text' },
  { name: 'tags', label: 'Etiquetas (separadas por coma)', type: 'tags' },
  { name: 'descripcion', label: 'Descripción', type: 'textarea' }
]

const columnas = [
  { label: 'Nombre', render: (r) => r.nombre },
  { label: 'Diseñador', render: (r) => r['diseñador']?.nombre },
  { label: 'Estado', render: (r) => r.estado },
  { label: 'Licencia', render: (r) => r.tipo_licencia },
  { label: 'Precio', render: (r) => (r.precio_licencia != null ? dinero(r.precio_licencia) : null) },
  { label: 'Etiquetas', render: (r) => r.tags?.join(', ') }
]

export default function DesignsPage() {
  return (
    <ModuleCrud
      titulo="Diseños"
      singular="diseño"
      endpoint="/designs"
      campos={campos}
      columnas={columnas}
      eliminarEtiqueta="Descontinuar"
      preparar={(d, { usuario, editando }) => (editando ? d : { ...d, 'diseñador': usuario?.id })}
    />
  )
}
