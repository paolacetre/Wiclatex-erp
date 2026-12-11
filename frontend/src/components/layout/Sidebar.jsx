import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import apiClient from '../../services/apiClient'
import './Sidebar.css'

const ROLES_SOLICITUDES = ['Administrador', 'Representante']
const ROLES_CARTERA = ['Administrador', 'Representante']
const SOLO_ADMIN = ['Administrador']

// Menú en acordeón: cada sección tiene su ícono; sus páginas van debajo, solo con texto.
// Al abrir una sección se cierran las demás.
const GRUPOS = [
  {
    id: 'inicio',
    label: 'Inicio',
    icon: '🏠',
    items: [
      { path: '/dashboard', label: 'Dashboard' },
      { path: '/agenda', label: 'Agenda' },
      { path: '/alerts', label: 'Alertas' }
    ]
  },
  {
    id: 'comercial',
    label: 'Comercial',
    icon: '💼',
    items: [
      { path: '/solicitudes', label: 'Solicitudes web', roles: ROLES_SOLICITUDES },
      { path: '/clients', label: 'Clientes' },
      { path: '/products', label: 'Productos' },
      { path: '/sales', label: 'Ventas' },
      { path: '/cartera', label: 'Cartera', roles: ROLES_CARTERA },
      { path: '/designs', label: 'Diseños', roles: SOLO_ADMIN }
    ]
  },
  {
    id: 'servicio',
    label: 'Servicio técnico',
    icon: '🛠️',
    items: [
      { path: '/installations', label: 'Instalaciones' },
      { path: '/trainings', label: 'Capacitaciones' }
    ]
  },
  {
    id: 'ajustes',
    label: 'Cuenta y ajustes',
    icon: '⚙️',
    items: [
      { path: '/users', label: 'Usuarios', roles: SOLO_ADMIN },
      { path: '/configuracion', label: 'Configuración', roles: SOLO_ADMIN },
      { path: '/profile', label: 'Mi perfil' }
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

function TresRayas() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

// abierto: menú desplegado o reducido a una franja con las tres rayas
// onAlternar: botón ☰ (esquina derecha del menú) que lo abre y cierra
// onNavegar: en el celular cierra el menú al elegir una página
export default function Sidebar({ abierto = true, onAlternar, onNavegar }) {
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
    <aside className="sidebar" aria-label="Menú del sistema">
      <div className="sidebar-cabecera">
        <span className="sidebar-titulo" aria-hidden="true">Menú</span>
        {onAlternar && (
          <button
            type="button"
            className="boton-menu"
            onClick={onAlternar}
            aria-expanded={abierto}
            aria-controls="menu-opciones"
            aria-label={abierto ? 'Cerrar el menú' : 'Abrir el menú'}
            title={abierto ? 'Cerrar el menú' : 'Abrir el menú'}
          >
            <TresRayas />
          </button>
        )}
      </div>
      <nav id="menu-opciones" className="nav-menu" inert={!abierto}>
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
                <span className="icon" aria-hidden="true">{g.icon}</span>
                <span className="label">{g.label}</span>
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
                      className={`nav-subitem${activo(item.path) ? ' active' : ''}`}
                      aria-current={activo(item.path) ? 'page' : undefined}
                    >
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
        <a className="nav-grupo-titulo nav-externo" href="/" target="_blank" rel="noopener noreferrer" onClick={onNavegar}>
          <span className="icon" aria-hidden="true">🌐</span>
          <span className="label">Ver página web ↗</span>
        </a>
      </nav>
    </aside>
  )
}
