import { useNavigate } from 'react-router-dom'
import ModuleCrud from '../components/common/ModuleCrud'
import BotonIcono from '../components/common/BotonIcono'
import { IconoHistorial } from '../components/common/IconosAcciones'
import { documento } from '../utils/formato'

const TIPOS_DOCUMENTO = ['NIT', 'Cédula de ciudadanía', 'Cédula de extranjería', 'Pasaporte']

const campos = [
  { name: 'nombre_empresa', label: 'Empresa o nombre', type: 'text', required: true },
  { name: 'tipo_documento', label: 'Tipo de documento', type: 'select', options: TIPOS_DOCUMENTO, required: true, defecto: 'NIT' },
  {
    name: 'numero_documento',
    label: 'Número (NIT con o sin DV)',
    etiquetaCorta: 'Número de documento',
    type: 'text',
    required: true,
    placeholder: 'Ej.: 900123456-7'
  },
  { name: 'contacto_principal', label: 'Contacto', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'telefono', label: 'Teléfono / celular', type: 'text' },
  { name: 'rubro', label: 'Rubro', type: 'text' },
  { name: 'ciudad', label: 'Ciudad / municipio', type: 'text' },
  { name: 'pais', label: 'País', type: 'text', defecto: 'Colombia' },
  { name: 'direccion', label: 'Dirección', type: 'text' }
]

const columnas = [
  { label: 'Empresa', render: (r) => r.nombre_empresa },
  { label: 'Documento', render: documento, nowrap: true },
  { label: 'Contacto', render: (r) => r.contacto_principal },
  { label: 'Email', render: (r) => r.email },
  { label: 'Teléfono', render: (r) => r.telefono },
  { label: 'Ciudad', render: (r) => r.ciudad }
]

export default function ClientsPage() {
  const navigate = useNavigate()

  return (
    <ModuleCrud
      titulo="Gestión de Clientes"
      singular="cliente"
      endpoint="/clients"
      campos={campos}
      columnas={columnas}
      accionesExtra={(registro) => (
        <BotonIcono icono={<IconoHistorial />} etiqueta="Historial del cliente" tono="azul" onClick={() => navigate(`/clients/${registro._id}`)} />
      )}
    />
  )
}
