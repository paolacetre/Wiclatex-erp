import { useEffect, useState } from 'react'
import { alCambiarInstalable, enModoApp, instalarApp, puedeInstalar } from '../../services/appMovil'
import { useNotificacionesPush } from '../../hooks/useNotificacionesPush'
import './Movil.css'

function textoNotificaciones(estado) {
  switch (estado) {
    case 'activo':
      return 'Activas: cada mañana llega aquí el resumen de instalaciones y mantenimientos.'
    case 'inactivo':
      return 'Actívalas para recibir cada mañana el resumen de instalaciones y mantenimientos.'
    case 'bloqueado':
      return 'Bloqueadas en este navegador. Toca el candado junto a la dirección → Permisos → Notificaciones → Permitir, y recarga la página.'
    case 'no-soportado':
      return window.isSecureContext
        ? 'Este navegador no permite notificaciones. En Android usa Google Chrome.'
        : 'Se activan en la versión publicada (con https). Aquí, por la red local, no están disponibles.'
    default:
      return 'Revisando…'
  }
}

// Panel de "Mi perfil": instalar la app y activar notificaciones en ESTE celular/navegador
export default function AppEnEsteDispositivo() {
  const push = useNotificacionesPush()
  const [instalable, setInstalable] = useState(puedeInstalar())
  const instalada = enModoApp()

  useEffect(() => alCambiarInstalable(() => setInstalable(puedeInstalar())), [])

  return (
    <section className="panel app-dispositivo">
      <h2>📱 App y notificaciones en este dispositivo</h2>

      <div className="app-fila">
        <div>
          <div className="app-fila-titulo">App en la pantalla de inicio</div>
          <p className="texto-secundario">
            {instalada
              ? 'Estás usando la app instalada.'
              : instalable
                ? 'Instálala para abrir WICLATEX con un toque, como cualquier app.'
                : 'En el celular: menú ⋮ de Chrome → "Instalar app" o "Agregar a la pantalla principal".'}
          </p>
        </div>
        <div className="app-botones">
          {instalada ? (
            <span className="nivel nivel-info">✔ Instalada</span>
          ) : (
            instalable && (
              <button className="btn btn-primary" onClick={instalarApp}>
                📲 Instalar app
              </button>
            )
          )}
        </div>
      </div>

      <div className="app-fila">
        <div>
          <div className="app-fila-titulo">Notificaciones</div>
          <p className="texto-secundario">{textoNotificaciones(push.estado)}</p>
        </div>
        <div className="app-botones">
          {push.estado === 'inactivo' && (
            <button className="btn btn-primary" onClick={push.activar} disabled={push.ocupado}>
              🔔 Activar
            </button>
          )}
          {push.estado === 'activo' && (
            <>
              <span className="nivel nivel-info">✔ Activas</span>
              <button className="btn" onClick={push.probar} disabled={push.ocupado}>
                Enviar prueba
              </button>
              <button className="btn" onClick={push.desactivar} disabled={push.ocupado}>
                Desactivar
              </button>
            </>
          )}
          {push.estado === 'bloqueado' && <span className="nivel nivel-advertencia">⚠ Bloqueadas</span>}
        </div>
      </div>
    </section>
  )
}
