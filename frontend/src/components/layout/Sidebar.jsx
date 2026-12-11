import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import apiClient from '../../services/apiClient'
import './Sidebar.css'

const ROLES_SOLICITUDES = ['Administrador', 'Representante']
const ROLES_CARTERA = ['Administrador', 'Representante']

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/agenda', label: 'Agenda', icon: '📅' },
  { path: '/alerts', label: 'Alertas', icon: '🔔' },
  { path: '/solicitudes', label: 'Solicitudes web', icon: '📥', roles: ROLES_SOLICITUDES },
  { path: '/clients', label: 'Clientes', icon: '👥' },
  { path: '/products', label: 'Productos', icon: '📦' },
  { path: '/sales', label: 'Ventas', icon: '🛒' },
  { path: '/cartera', label: 'Cartera', icon: '💰', roles: ROLES_CARTERA },
  { path: '/installations', label: 'Instalaciones', icon: '🔧' },
  { path: '/trainings', label: 'Capacitaciones', icon: '📚' },
  { path: '/designs', label: 'Diseños', icon: '🎨', roles: ['Administrador'] },
  { path: '/users', label: 'Usuarios', icon: '🔑', roles: ['Administrador'] },
  { path: '/configuracion', label: 'Configuración', icon: '⚙️', roles: ['Administrador'] },
  { path: '/profile', label: 'Mi perfil', icon: '👤' }
]

export default function Sidebar() {
  const location = useLocation()
  const { usuario } = useAuth()
  const [nuevas, setNuevas] = useState(0)
  const veSolicitudes = ROLES_SOLICITUDES.includes(usuario?.rol)

  // Número de solicitudes nuevas de la web (se actualiza al cambiar de página)
  useEffect(() => {
    if (!veSolicitudes) return
    let activo = true
    apiClient
      .get('/solicitudes/resumen')
      .then((r) => activo && setNuevas(r.nuevas || 0))
      .catch(() => {})
    return () => {
      activo = false
    }
  }, [veSolicitudes, location.pathname])

  const visibles = menuItems.filter((item) => !item.roles || item.roles.includes(usuario?.rol))
  // /clients/123 también marca "Clientes" como activo
  const activo = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`)

  return (
    <aside className="sidebar">
      <nav className="nav-menu">
        {visibles.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${activo(item.path) ? 'active' : ''}`}
            aria-current={activo(item.path) ? 'page' : undefined}
          >
            <span className="icon" aria-hidden="true">{item.icon}</span>
            <span className="label">{item.label}</span>
            {item.path === '/solicitudes' && nuevas > 0 && (
              <span className="nav-contador" aria-label={`${nuevas} nuevas`}>{nuevas}</span>
            )}
          </Link>
        ))}
        <a className="nav-item nav-externo" href="/" target="_blank" rel="noopener noreferrer">
          <span className="icon" aria-hidden="true">🌐</span>
          <span className="label">Ver página web ↗</span>
        </a>
      </nav>
    </aside>
  )
}
