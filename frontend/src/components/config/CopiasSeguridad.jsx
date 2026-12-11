import { useCallback, useEffect, useState } from 'react'
import apiClient, { textoError } from '../../services/apiClient'
import { useApp } from '../../hooks/useApp'
import { obtenerArchivo, descargar } from '../../utils/descargas'
import './CopiasSeguridad.css'

const fechaHora = (v) =>
  new Date(v).toLocaleString('es-CO', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

function hace(v) {
  const min = Math.round((Date.now() - new Date(v).getTime()) / 60000)
  if (min < 1) return 'hace un momento'
  if (min < 60) return `hace ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `hace ${h} ${h === 1 ? 'hora' : 'horas'}`
  const d = Math.round(h / 24)
  return `hace ${d} ${d === 1 ? 'día' : 'días'}`
}

const tamano = (b) =>
  b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toLocaleString('es-CO', { maximumFractionDigits: 1 })} MB`

// Copias de seguridad de la base de datos (solo Administrador)
export default function CopiasSeguridad() {
  const { agregarNotificacion } = useApp()
  const [estado, setEstado] = useState(null)
  const [error, setError] = useState('')
  const [creando, setCreando] = useState(false)
  const [bajando, setBajando] = useState(null)

  const cargar = useCallback(() => {
    apiClient
      .get('/copias')
      .then((e) => {
        setEstado(e)
        setError('')
      })
      .catch((err) => setError(textoError(err, 'No se pudo consultar las copias de seguridad')))
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function hacerAhora() {
    setCreando(true)
    try {
      const r = await apiClient.post('/copias')
      agregarNotificacion(r.message, 'success', 5000)
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo hacer la copia de seguridad'), 'error', 9000)
    } finally {
      setCreando(false)
      cargar()
    }
  }

  async function bajar(copia) {
    setBajando(copia.nombre)
    try {
      descargar(await obtenerArchivo(`/copias/${encodeURIComponent(copia.nombre)}`), `wiclatex-copia-${copia.nombre}`)
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo descargar la copia'), 'error', 7000)
    } finally {
      setBajando(null)
    }
  }

  return (
    <section className="panel cfg-seccion copias" aria-labelledby="copias-titulo">
      <div className="copias-cabecera">
        <div>
          <h2 id="copias-titulo">🗄️ Copias de seguridad</h2>
          <p className="cfg-ayuda">
            Una copia completa de la base de datos (clientes, productos, ventas, pagos, usuarios…). El plan gratis de MongoDB Atlas no hace
            copias, así que las hace el sistema.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={hacerAhora} disabled={creando || !estado}>
          {creando ? 'Haciendo copia…' : 'Hacer copia ahora'}
        </button>
      </div>

      {error && <p className="copias-error" role="alert">⚠ {error}</p>}

      {estado && (
        <>
          <ul className="copias-estado">
            <li>
              {estado.automaticas ? (
                <>
                  <span className="nivel nivel-exito"><span aria-hidden="true">✅</span> Automáticas</span> Una copia al día mientras el
                  sistema esté encendido; se guardan las últimas <strong>{estado.conservar}</strong>.
                </>
              ) : (
                <>
                  <span className="nivel nivel-advertencia"><span aria-hidden="true">⚠</span> Desactivadas</span> En{' '}
                  <code>backend/.env</code> está <code>COPIAS_AUTOMATICAS=no</code>. Solo se hacen con el botón.
                </>
              )}
            </li>
            <li>
              {estado.destino === 'nube' ? (
                <>
                  <span className="nivel nivel-info"><span aria-hidden="true">🔒</span> Privadas en Cloudinary</span> Fuera de este
                  computador; solo se pueden descargar desde aquí.
                </>
              ) : (
                <>
                  <span className="nivel nivel-advertencia"><span aria-hidden="true">⚠</span> Solo en este computador</span> Se guardan en{' '}
                  <code>backend/copias</code>. Configura Cloudinary en <code>backend/.env</code> para guardarlas fuera del computador.
                </>
              )}
            </li>
            <li>
              {estado.ultima_ok ? (
                <>Última copia: <strong>{fechaHora(estado.ultima_ok)}</strong> ({hace(estado.ultima_ok)})</>
              ) : (
                'Todavía no hay copias.'
              )}
            </li>
          </ul>

          {estado.ultimo_error && (
            <p className="nivel nivel-critica copias-falla" role="alert">
              <span aria-hidden="true">⛔</span> La última copia falló ({fechaHora(estado.ultimo_error.fecha)}): {estado.ultimo_error.mensaje}
            </p>
          )}
          {estado.error_lista && <p className="copias-error" role="alert">⚠ No se pudo consultar las copias guardadas: {estado.error_lista}</p>}

          {estado.copias.length > 0 && (
            <div className="copias-tabla">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Copia</th>
                    <th className="num">Tamaño</th>
                    <th aria-label="Descargar" />
                  </tr>
                </thead>
                <tbody>
                  {estado.copias.map((c) => (
                    <tr key={c.nombre}>
                      <td>{fechaHora(c.creada)}</td>
                      <td className="num">{tamano(c.bytes)}</td>
                      <td>
                        <button type="button" className="btn" onClick={() => bajar(c)} disabled={bajando === c.nombre}>
                          {bajando === c.nombre ? 'Descargando…' : '⬇ Descargar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="cfg-ayuda">
            💡 Una vez al mes, descarga una copia y guárdala en tu Google Drive o en una memoria USB. El archivo tiene datos de clientes y
            usuarios: guárdalo en un lugar privado y no lo compartas.
          </p>
        </>
      )}
    </section>
  )
}
