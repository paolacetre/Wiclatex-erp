import { useEffect, useState } from 'react'
import apiClient from '../../services/apiClient'
import { useApp } from '../../hooks/useApp'
import { useAuth } from '../../hooks/useAuth'
import { fecha, hoyISO } from '../../utils/formato'
import { confirmar } from '../../utils/confirmar'
import { useTeclaEscape } from '../../hooks/useTeclaEscape'
import BotonIcono from '../common/BotonIcono'
import { IconoEliminar } from '../common/IconosAcciones'
import './MantenimientosModal.css'

const TIPOS = ['Preventivo', 'Correctivo', 'Revisión']
const idDe = (v) => (v && typeof v === 'object' ? v._id : v) || ''

// Historial técnico de una instalación + formulario para registrar un mantenimiento
export default function MantenimientosModal({ instalacion: inicial, onCerrar, onCambio }) {
  const { agregarNotificacion } = useApp()
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'Administrador'

  const [instalacion, setInstalacion] = useState(inicial)
  const [personal, setPersonal] = useState([])
  const [guardando, setGuardando] = useState(false)
  useTeclaEscape(!guardando, onCerrar)
  const [form, setForm] = useState({
    fecha: hoyISO(),
    tipo: 'Preventivo',
    tecnico: idDe(inicial.tecnico_asignado),
    descripcion: '',
    proximo_mantenimiento: ''
  })

  useEffect(() => {
    apiClient.get('/staff').then(setPersonal).catch(() => setPersonal([]))
  }, [])

  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }))
  const error = (err) => agregarNotificacion(err.response?.data?.error || err.message, 'error')

  async function registrar(e) {
    e.preventDefault()
    setGuardando(true)
    try {
      const actualizada = await apiClient.post(`/installations/${instalacion._id}/mantenimientos`, {
        ...form,
        tecnico: form.tecnico || undefined,
        proximo_mantenimiento: form.proximo_mantenimiento || undefined
      })
      setInstalacion(actualizada)
      setForm((f) => ({ ...f, descripcion: '', proximo_mantenimiento: '' }))
      agregarNotificacion('Mantenimiento registrado', 'success')
      onCambio()
    } catch (err) {
      error(err)
    } finally {
      setGuardando(false)
    }
  }

  async function borrar(m) {
    const ok = await confirmar(`¿Eliminar el mantenimiento del ${fecha(m.fecha)}?`, { titulo: 'Eliminar mantenimiento', aceptar: 'Eliminar', peligro: true })
    if (!ok) return
    try {
      setInstalacion(await apiClient.delete(`/installations/${instalacion._id}/mantenimientos/${m._id}`))
      agregarNotificacion('Mantenimiento eliminado', 'success')
      onCambio()
    } catch (err) {
      error(err)
    }
  }

  const historial = [...(instalacion.historial_mantenimientos || [])].sort(
    (a, b) => new Date(b.fecha) - new Date(a.fecha)
  )

  return (
    <div className="mc-overlay" onClick={() => !guardando && onCerrar()}>
      <div className="mt-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="mt-titulo">
        <div className="mt-cabecera">
          <div>
            <h2 id="mt-titulo">Mantenimientos · {instalacion.numero_instalacion}</h2>
            <p className="texto-secundario">
              {instalacion.cliente?.nombre_empresa} · {instalacion.producto?.nombre}
            </p>
          </div>
          <div className="mt-proximo">
            <span className="texto-secundario">Próximo mantenimiento</span>
            <strong>{fecha(instalacion.fecha_proximo_mantenimiento) || 'Sin programar'}</strong>
          </div>
        </div>

        <form className="mt-form" onSubmit={registrar}>
          <h3>Registrar mantenimiento realizado</h3>
          <label>
            Fecha *
            <input type="date" required value={form.fecha} max={hoyISO()} onChange={(e) => cambiar('fecha', e.target.value)} />
          </label>
          <label>
            Tipo
            <select value={form.tipo} onChange={(e) => cambiar('tipo', e.target.value)}>
              {TIPOS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>
            Técnico
            <select value={form.tecnico} onChange={(e) => cambiar('tecnico', e.target.value)}>
              <option value="">Yo ({usuario?.nombre})</option>
              {personal.map((p) => (
                <option key={p._id} value={p._id}>{p.nombre} ({p.rol})</option>
              ))}
            </select>
          </label>
          <label>
            Programar el siguiente para
            <input
              type="date"
              value={form.proximo_mantenimiento}
              min={form.fecha}
              onChange={(e) => cambiar('proximo_mantenimiento', e.target.value)}
            />
          </label>
          <label className="mt-ancho">
            Trabajo realizado *
            <textarea
              required
              rows={3}
              value={form.descripcion}
              placeholder="Ej.: lubricación, cambio de agujas, ajuste de tensión del hilo…"
              onChange={(e) => cambiar('descripcion', e.target.value)}
            />
          </label>
          <div className="mt-ancho mt-acciones">
            <button type="button" className="btn" onClick={onCerrar} disabled={guardando}>Cerrar</button>
            <button type="submit" className="btn btn-primary" disabled={guardando}>
              {guardando ? 'Guardando...' : 'Registrar'}
            </button>
          </div>
        </form>

        <h3>Historial técnico ({historial.length})</h3>
        {historial.length === 0 ? (
          <p className="vacio">Todavía no hay mantenimientos registrados para esta instalación.</p>
        ) : (
          <table className="tabla tabla-apilable">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Técnico</th>
                <th>Trabajo realizado</th>
                {esAdmin && <th aria-label="Acciones" />}
              </tr>
            </thead>
            <tbody>
              {historial.map((m) => (
                <tr key={m._id}>
                  <td data-titulo="Fecha">{fecha(m.fecha)}</td>
                  <td data-titulo="Tipo">{m.tipo}</td>
                  <td data-titulo="Técnico" className={m.tecnico?.nombre ? undefined : 'celda-vacia'}>{m.tecnico?.nombre || '—'}</td>
                  <td data-titulo="Trabajo realizado">{m.descripcion}</td>
                  {esAdmin && (
                    <td className="tabla-acciones">
                      <BotonIcono icono={<IconoEliminar />} etiqueta="Eliminar mantenimiento" tono="peligro" onClick={() => borrar(m)} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
