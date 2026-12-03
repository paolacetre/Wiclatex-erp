import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Marca from '../common/Marca'
import PublicoProvider from './PublicoProvider'
import { usePublico } from '../../hooks/usePublico'
import { useAuth } from '../../hooks/useAuth'
import { enlaceWhatsApp, enlaceLlamar, enlaceMapa } from '../../utils/contacto'
import { IconoChat } from './Iconos'
import './Publico.css'

const REDES = [
  ['facebook', 'Facebook'],
  ['instagram', 'Instagram'],
  ['tiktok', 'TikTok'],
  ['youtube', 'YouTube']
]

function Encabezado() {
  const { totalUnidades } = usePublico()
  const { autenticado } = useAuth()
  const [abierto, setAbierto] = useState(false)
  const location = useLocation()

  useEffect(() => setAbierto(false), [location.pathname])

  return (
    <header className="pub-header">
      <div className="pub-contenedor pub-header-fila">
        <Link to="/" className="pub-logo" aria-label="WICLATEX, ir al inicio">
          <Marca variante="oscura" />
        </Link>
        <button
          className="pub-menu-boton"
          aria-expanded={abierto}
          aria-controls="pub-nav"
          onClick={() => setAbierto((a) => !a)}
        >
          <span aria-hidden="true">{abierto ? '✕' : '☰'}</span> Menú
        </button>
        <nav id="pub-nav" className={`pub-nav ${abierto ? 'abierto' : ''}`} aria-label="Principal">
          <NavLink to="/" end>Inicio</NavLink>
          <NavLink to="/catalogo">Catálogo</NavLink>
          <a href="#contacto">Contacto</a>
          <NavLink to={autenticado ? '/dashboard' : '/login'} className="pub-nav-ingresar">
            {autenticado ? 'Ir al sistema' : 'Ingresar'}
          </NavLink>
          <NavLink to="/cotizar" className="pub-boton pub-boton-primario pub-nav-cotizar">
            Mi cotización
            {totalUnidades > 0 && <span className="pub-contador" aria-label={`${totalUnidades} productos`}>{totalUnidades}</span>}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

function Pie() {
  const { sitio } = usePublico()
  const e = sitio.empresa || {}
  const redes = REDES.filter(([clave]) => sitio.redes?.[clave])
  const whatsapp = enlaceWhatsApp(e.whatsapp, 'Hola, quiero información sobre sus productos y servicios.')
  const mapa = enlaceMapa(e.direccion, e.ciudad)
  const hayContacto = e.telefono || whatsapp || e.email || e.direccion || e.ciudad || e.horario

  return (
    <footer className="pub-pie" id="contacto">
      <div className="pub-contenedor pub-pie-columnas">
        <div>
          <Marca lema />
          {e.razon_social && <p className="pub-pie-texto">{e.razon_social}</p>}
          {e.nit && <p className="pub-pie-texto">NIT {e.nit}</p>}
        </div>

        <div>
          <h2>Contacto</h2>
          {hayContacto ? (
            <ul className="pub-pie-lista">
              {e.telefono && <li><a href={enlaceLlamar(e.telefono) || undefined}>📞 {e.telefono}</a></li>}
              {whatsapp && <li><a href={whatsapp} target="_blank" rel="noopener noreferrer">💬 WhatsApp {e.whatsapp}</a></li>}
              {e.email && <li><a href={`mailto:${e.email}`}>✉️ {e.email}</a></li>}
              {(e.direccion || e.ciudad) && (
                <li>
                  <a href={mapa || undefined} target="_blank" rel="noopener noreferrer">📍 {[e.direccion, e.ciudad].filter(Boolean).join(', ')}</a>
                </li>
              )}
              {e.horario && <li>🕘 {e.horario}</li>}
            </ul>
          ) : (
            <p className="pub-pie-texto">
              Escríbenos desde el formulario de <Link to="/cotizar">cotización</Link> y te contactamos.
            </p>
          )}
        </div>

        <div>
          <h2>Navegación</h2>
          <ul className="pub-pie-lista">
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/catalogo">Catálogo de productos</Link></li>
            <li><Link to="/cotizar">Solicitar cotización</Link></li>
            <li><Link to="/login">Ingreso al sistema</Link></li>
          </ul>
        </div>

        {redes.length > 0 && (
          <div>
            <h2>Síguenos</h2>
            <ul className="pub-pie-lista">
              {redes.map(([clave, nombre]) => (
                <li key={clave}>
                  <a href={sitio.redes[clave]} target="_blank" rel="noopener noreferrer">{nombre}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="pub-pie-final">
        <div className="pub-contenedor">© {new Date().getFullYear()} {e.nombre || 'WICLATEX'}. Todos los derechos reservados.</div>
      </div>
    </footer>
  )
}

function BotonWhatsApp() {
  const { sitio, mensajeWhatsApp } = usePublico()
  const enlace = enlaceWhatsApp(sitio.empresa?.whatsapp, mensajeWhatsApp || 'Hola, quiero información sobre sus productos y servicios.')
  if (!enlace) return null
  return (
    <a className="pub-whatsapp-flotante" href={enlace} target="_blank" rel="noopener noreferrer" aria-label="Escríbenos por WhatsApp">
      <IconoChat />
      <span>WhatsApp</span>
    </a>
  )
}

export default function PublicLayout() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])

  return (
    <PublicoProvider>
      <div className="pub">
        <a className="pub-saltar" href="#pub-contenido">Saltar al contenido</a>
        <Encabezado />
        <main id="pub-contenido" className="pub-main">
          <Outlet />
        </main>
        <Pie />
        <BotonWhatsApp />
      </div>
    </PublicoProvider>
  )
}
