import ModuleCrud from '../components/common/ModuleCrud'
import { MIN_PASSWORD } from '../services/authService'

const ROLES = ['Administrador', 'Representante', 'Técnico', 'Diseñador']

const campos = [
  { name: 'nombre', label: 'Nombre', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'rol', label: 'Rol', type: 'select', options: ROLES, required: true, defecto: 'Representante' },
  { name: 'password', label: 'Contraseña', type: 'password', placeholder: `Mínimo ${MIN_PASSWORD} caracteres` }
]

const columnas = [
  { label: 'Nombre', render: (r) => r.nombre },
  { label: 'Email', render: (r) => r.email },
  { label: 'Rol', render: (r) => r.rol }
]

export default function UsersPage() {
  return (
    <ModuleCrud
      titulo="Usuarios"
      singular="usuario"
      endpoint="/users"
      campos={campos}
      columnas={columnas}
      eliminarEtiqueta="Desactivar"
    />
  )
}
