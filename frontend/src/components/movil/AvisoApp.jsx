import { useEffect, useState } from 'react'
import { alCambiarInstalable, enModoApp, instalarApp, puedeInstalar } from '../../services/appMovil'
import { useNotificacionesPush } from '../../hooks/useNotificacionesPush'
import './Movil.css'

const CLAVE_OCULTAR = 'wx-ocultar-instalar'
const esCelular = () => /Android|iPhone|iPad/i.test(navigator.userAgent) || enModoApp()

// Aviso arriba de la Agenda en el celular: primero "Instala la app", luego "Activa las notificaciones"
export default function AvisoApp() {
  const push = useNotificacionesPush()
  const [instalable, setInstalable] = useState(puedeInstalar())
  const [ocultarInstalar, setOcultarInstalar] = useState(() => localStorage.getItem(CLAVE_OCULTAR) === '1')

  useEffect(() => alCambiarInstalable(() => setInstalable(puedeInstalar())), [])

  if (instalable && !enModoApp() && !ocultarInstalar) {
    return (
      <div className="aviso-app" role="region" aria-label="Instalar la app">
        <span className="aviso-app-icono" aria-hidden="true">📲</span>
        <p>Instala WICLATEX en este celular para abrirlo con un toque y recibir los recordatorios.</p>
        <div className="aviso-app-botones">
          <button
            className="btn"
            onClick={() => {
              localStorage.setItem(CLAVE_OCULTAR, '1')
              setOcultarInstalar(true)
            }}
          >
            Ahora no
          </button>
          <button className="btn btn-primary" onClick={instalarApp}>
            Instalar
          </button>
        </div>
      </div>
    )
  }

  if (push.estado === 'inactivo' && esCelular()) {
    return (
      <div className="aviso-app" role="region" aria-label="Activar notificaciones">
        <span className="aviso-app-icono" aria-hidden="true">🔔</span>
        <p>Activa las notificaciones para recibir cada mañana las instalaciones y mantenimientos del día.</p>
        <div className="aviso-app-botones">
          <button className="btn btn-primary" onClick={push.activar} disabled={push.ocupado}>
            Activar
          </button>
        </div>
      </div>
    )
  }

  return null
}
