import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import apiClient from '../../services/apiClient'
import './Sidebar.css'

const ROLES_SOLICITUDES = ['Administrador', 'Representante']
const ROLES_CARTERA = ['Administrador', 'Representante']
const SOLO_ADMIN = ['Administrador']

// Menú en acordeón: al abrir una sección se cierran las demás
const GRUPOS = [
  {
    id: 'inicio',
    label: 'Inicio',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: '📊' },
      { path: '/agenda', label: 'Agenda', icon: '📅' },
      { path: '/alerts', label: 'Alertas', icon: '🔔' }
    ]
  },
  {
    id: 'comercial',
    label: 'Comercial',
    items: [
      { path: '/solicitudes', label: 'Solicitudes web', icon: '📥', roles: ROLES_SOLICITUDES },
      { path: '/clients', label: 'Clientes', icon: '👥' },
      { path: '/products', label: 'Productos', icon: '📦' },
      { path: '/sales', label: 'Ventas', icon: '🛒' },
      { path: '/cartera', label: 'Cartera', icon: '💰', roles: ROLES_CARTERA },
      { path: '/designs', label: 'Diseños', icon: '🎨', roles: SOLO_ADMIN }
    ]
  },
  {
    id: 'servicio',
    label: 'Servicio técnico',
    items: [
      { path: '/installations', label: 'Instalaciones', icon: '🔧' },
      { path: '/trainings', label: 'Capacitaciones', icon: '📚' }
    ]
  },
  {
    id: 'ajustes',
    label: 'Cuenta y ajustes',
    items: [
      { path: '/users', label: 'Usuarios', icon: '🔑', roles: SOLO_ADMIN },
      { path: '/configuracion', label: 'Configuración', icon: '⚙️', roles: SOLO_ADMIN },
      { path: '/profile', label: 'Mi perfil', icon: '👤' }
    ]
  }
]

function Flecha() {
  return (
    <svg className="nav-flecha" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// abierto: si el menú lateral se ve (lo abre y cierra el botón ☰ de la barra superior)
// onNavegar: en el celular cierra el menú al elegir una página
export default function Sidebar({ abierto = true, onNavegar }) {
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

  // /clients/123 también marca "Clientes" como activo
  const activo = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`)
  const grupos = GRUPOS.map((g) => ({ ...g, items: g.items.filter((i) => !i.roles || i.roles.includes(usuario?.rol)) })).filter(
    (g) => g.items.length
  )
  const grupoDeLaPagina = grupos.find((g) => g.items.some((i) => activo(i.path)))?.id

  // Al cambiar de página se abre la sección donde está esa página
  const [grupoAbierto, setGrupoAbierto] = useState(grupoDeLaPagina || 'inicio')
  const [rutaVista, setRutaVista] = useState(location.pathname)
  if (rutaVista !== location.pathname) {
    setRutaVista(location.pathname)
    if (grupoDeLaPagina) setGrupoAbierto(grupoDeLaPagina)
  }

  const contador = (path) => (path === '/solicitudes' ? nuevas : 0)

  return (
    <aside id="menu-lateral" className="sidebar" inert={!abierto} aria-label="Menú del sistema">
      <nav className="nav-menu">
        {grupos.map((g) => {
          const expandido = grupoAbierto === g.id
          const pendientes = g.items.reduce((s, i) => s + contador(i.path), 0)
          return (
            <div key={g.id} className={`nav-grupo${expandido ? ' abierto' : ''}${grupoDeLaPagina === g.id ? ' con-activo' : ''}`}>
              <button
                type="button"
                className="nav-grupo-titulo"
                aria-expanded={expandido}
                aria-controls={`menu-${g.id}`}
                onClick={() => setGrupoAbierto(expandido ? null : g.id)}
              >
                <span>{g.label}</span>
                {!expandido && pendientes > 0 && (
                  <span className="nav-contador" aria-label={`${pendientes} nuevas`}>{pendientes}</span>
                )}
                <Flecha />
              </button>
              <div className="nav-grupo-cuerpo" id={`menu-${g.id}`} inert={!expandido}>
                <div className="nav-grupo-items">
                  {g.items.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onNavegar}
                      className={`nav-item ${activo(item.path) ? 'active' : ''}`}
                      aria-current={activo(item.path) ? 'page' : undefined}
                    >
                      <span className="icon" aria-hidden="true">{item.icon}</span>
                      <span className="label">{item.label}</span>
                      {contador(item.path) > 0 && (
                        <span className="nav-contador" aria-label={`${contador(item.path)} nuevas`}>{contador(item.path)}</span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
        <a className="nav-item nav-externo" href="/" target="_blank" rel="noopener noreferrer" onClick={onNavegar}>
          <span className="icon" aria-hidden="true">🌐</span>
          <span className="label">Ver página web ↗</span>
        </a>
      </nav>
    </aside>
  )
}
