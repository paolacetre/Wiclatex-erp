import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useApp } from '../../hooks/useApp'
import apiClient from '../../services/apiClient'
import Marca from '../common/Marca'
import BotonTema from '../common/BotonTema'
import { desactivarPush } from '../../services/notificacionesPush'
import './Header.css'

const CINCO_MINUTOS = 5 * 60 * 1000
const TREINTA_SEGUNDOS = 30 * 1000

const iniciales = (nombre = '') =>
  nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || '?'

// menuAbierto / onAlternarMenu: botón ☰ que abre y cierra el menú lateral (lo controla Layout)
export default function Header({ menuAbierto = true, onAlternarMenu }) {
  const { usuario, logout } = useAuth()
  const { agregarNotificacion } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [resumen, setResumen] = useState(null)
  const [sinConexion, setSinConexion] = useState(false)

  // Se actualiza al cambiar de página (p. ej. tras editar stock) y cada 5 minutos;
  // si el backend no responde, se reintenta cada 30 s y se muestra el aviso "Sin conexión".
  useEffect(() => {
    let activo = true
    const cargar = () =>
      apiClient
        .get('/alerts')
        .then((r) => {
          if (!activo) return
          setResumen(r.resumen)
          setSinConexion(false)
        })
        .catch((err) => activo && setSinConexion(Boolean(err.sinConexion)))
    cargar()
    const intervalo = setInterval(cargar, sinConexion ? TREINTA_SEGUNDOS : CINCO_MINUTOS)
    return () => {
      activo = false
      clearInterval(intervalo)
    }
  }, [location.pathname, sinConexion])

  async function handleLogout() {
    // Al cerrar sesión este dispositivo deja de recibir las notificaciones de este usuario
    await desactivarPush().catch(() => {})
    logout()
    agregarNotificacion('Sesión cerrada', 'info')
    navigate('/login')
  }

  const total = resumen?.total || 0
  const criticas = resumen?.critica || 0

  return (
    <header className="header">
      <div className="header-left">
        {onAlternarMenu && (
          <button
            type="button"
            className={`boton-menu${menuAbierto ? ' abierto' : ''}`}
            onClick={onAlternarMenu}
            aria-label={menuAbierto ? 'Cerrar el menú' : 'Abrir el menú'}
            aria-expanded={menuAbierto}
            aria-controls="menu-lateral"
            title={menuAbierto ? 'Cerrar el menú' : 'Abrir el menú'}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        )}
        <Link to="/dashboard" className="header-marca" aria-label="Ir al inicio">
          <Marca compacta />
        </Link>
      </div>

      <div className="header-right">
        {sinConexion && (
          <span className="header-sin-conexion" role="status" title="El backend (puerto 3003) no responde. Se reintenta cada 30 segundos.">
            <span aria-hidden="true">⚠️</span> Sin conexión<span className="sin-conexion-detalle"> con el servidor</span>
          </span>
        )}
        <BotonTema />
        <Link
          to="/alerts"
          className="header-alertas"
          title={total ? `${total} alertas (${criticas} críticas)` : 'Sin alertas'}
          aria-label={`Alertas: ${total}${criticas ? `, ${criticas} críticas` : ''}`}
        >
          <span aria-hidden="true">🔔</span>
          {total > 0 && (
            <span className={`header-badge ${criticas ? 'header-badge-critica' : ''}`}>{total}</span>
          )}
        </Link>
        <Link
          to="/profile"
          className={`header-perfil ${location.pathname === '/profile' ? 'activo' : ''}`}
          title="Mi perfil"
        >
          <span className="header-avatar" aria-hidden="true">{iniciales(usuario?.nombre)}</span>
          <span className="user-info">
            <span className="user-nombre">{usuario?.nombre}</span>
            <span className="user-rol">{usuario?.rol}</span>
          </span>
        </Link>
        <button onClick={handleLogout} className="logout-btn" aria-label="Cerrar sesión" title="Cerrar sesión">
          {/* En celulares angostos solo se ve el ícono (ver Header.css) */}
          <svg className="logout-icono" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 16l4-4-4-4M19 12H9"fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="logout-texto">Cerrar Sesión</span>
        </button>
      </div>
    </header>
  )
}
