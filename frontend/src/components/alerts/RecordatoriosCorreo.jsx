import { useCallback, useEffect, useState } from 'react'
import apiClient, { textoError } from '../../services/apiClient'
import { useApp } from '../../hooks/useApp'

const fechaHora = (v) =>
  v ? new Date(v).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : null

// Estado del resumen diario por correo y botón para enviarlo ahora (solo Administrador)
export default function RecordatoriosCorreo() {
  const { agregarNotificacion } = useApp()
  const [estado, setEstado] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const cargar = useCallback(() => {
    apiClient.get('/notifications/estado').then(setEstado).catch(() => setEstado(null))
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function enviarAhora() {
    setEnviando(true)
    try {
      const r = await apiClient.post('/notifications/enviar-resumen')
      agregarNotificacion(r.message, 'success', 6000)
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo enviar el resumen'), 'error', 9000)
    } finally {
      setEnviando(false)
      cargar()
    }
  }

  if (!estado) return null

  const ultimo = estado.ultimo_intento
  const hora = `${estado.hora}:00`

  return (
    <section className="panel recordatorios">
      <div className="recordatorios-cabecera">
        <div>
          <h2>📧 Recordatorios por correo</h2>
          {estado.configurado ? (
            <p>
              <span className="nivel nivel-info">✔ Activo</span>{' '}
              Cada día desde las <strong>{hora}</strong> se envía el resumen de pendientes a{' '}
              <strong>{estado.destinatarios.join(', ')}</strong> (solo si hay algo que avisar).
            </p>
          ) : (
            <p>
              <span className="nivel nivel-advertencia">⚠ Inactivo</span>{' '}
              Falta la contraseña de aplicación de Gmail
              {estado.remitente ? <> de <strong>{estado.remitente}</strong></> : null} en <code>backend/.env</code> (EMAIL_PASS).
              Después de ponerla, reinicia el servidor y prueba con <code>npm run probar-correo</code>.
            </p>
          )}
          {ultimo && (
            <p className="texto-secundario recordatorios-ultimo">
              Último intento: {fechaHora(ultimo.createdAt)} —{' '}
              {ultimo.ok
                ? ultimo.enviado
                  ? `enviado con ${ultimo.alertas} pendiente${ultimo.alertas === 1 ? '' : 's'}`
                  : 'sin pendientes, no se envió correo'
                : `falló: ${ultimo.error}`}
            </p>
          )}
        </div>
        <button className="btn btn-primary" onClick={enviarAhora} disabled={!estado.configurado || enviando}>
          {enviando ? 'Enviando…' : 'Enviar resumen ahora'}
        </button>
      </div>
    </section>
  )
}
