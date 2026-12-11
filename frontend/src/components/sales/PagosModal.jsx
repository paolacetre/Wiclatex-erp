import { useState } from 'react'
import { useApp } from '../../hooks/useApp'
import { useAuth } from '../../hooks/useAuth'
import { textoError } from '../../services/apiClient'
import { METODOS_PAGO, registrarPago, eliminarPago, etiquetaPago, enlaceRecordarPago } from '../../services/cartera'
import { fecha, hoyISO, pesos } from '../../utils/formato'
import { confirmar } from '../../utils/confirmar'
import { useTeclaEscape } from '../../hooks/useTeclaEscape'
import BotonIcono from '../common/BotonIcono'
import { IconoEliminar } from '../common/IconosAcciones'
// Misma estructura que la ventana de mantenimientos (cabecera, formulario y historial)
import '../installations/MantenimientosModal.css'
import './Pagos.css'

const formularioVacio = (saldo) => ({
  fecha: hoyISO(),
  valor: saldo > 0 ? String(saldo) : '',
  metodo: 'Efectivo',
  referencia: '',
  notas: ''
})

// Pagos de una venta: resumen (total, pagado, saldo), registrar un abono y el historial
export default function PagosModal({ venta: inicial, onCerrar, onCambio }) {
  const { agregarNotificacion } = useApp()
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'Administrador'

  const [venta, setVenta] = useState(inicial)
  const [form, setForm] = useState(() => formularioVacio(inicial.saldo))
  const [guardando, setGuardando] = useState(false)
  useTeclaEscape(!guardando, onCerrar)

  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }))
  const etiqueta = etiquetaPago(venta)
  const recordar = venta.saldo > 0 ? enlaceRecordarPago(venta) : null

  async function registrar(e) {
    e.preventDefault()
    setGuardando(true)
    try {
      const actualizada = await registrarPago(venta, { ...form, valor: Number(form.valor) })
      setVenta(actualizada)
      setForm(formularioVacio(actualizada.saldo))
      agregarNotificacion(
        actualizada.saldo > 0 ? `Pago registrado. Saldo pendiente: ${pesos(actualizada.saldo)}` : '¡Venta pagada en su totalidad!',
        'success',
        5000
      )
      onCambio?.()
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo registrar el pago'), 'error', 6000)
    } finally {
      setGuardando(false)
    }
  }

  async function borrar(p) {
    const ok = await confirmar(`¿Eliminar el pago de ${pesos(p.valor)} del ${fecha(p.fecha)}?`, {
      titulo: 'Eliminar pago',
      aceptar: 'Eliminar',
      peligro: true
    })
    if (!ok) return
    try {
      const actualizada = await eliminarPago(venta, p)
      setVenta(actualizada)
      setForm(formularioVacio(actualizada.saldo))
      agregarNotificacion('Pago eliminado', 'success')
      onCambio?.()
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo eliminar el pago'), 'error', 6000)
    }
  }

  const historial = [...(venta.pagos || [])].sort((a, b) => new Date(b.fecha) - new Date(a.fecha))

  return (
    <div className="mc-overlay" onClick={() => !guardando && onCerrar()}>
      <div className="mt-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="pg-titulo">
        <div className="mt-cabecera">
          <div>
            <h2 id="pg-titulo">Pagos · Venta {venta.numero_venta}</h2>
            <p className="texto-secundario">
              {venta.cliente?.nombre_empresa} · {venta.estado}
              {venta.fecha_limite_pago && ` · Fecha límite: ${fecha(venta.fecha_limite_pago)}`}
            </p>
          </div>
          {etiqueta && (
            <span className={`nivel ${etiqueta.clase}`}>
              <span aria-hidden="true">{etiqueta.icono}</span> {etiqueta.texto}
            </span>
          )}
        </div>

        <dl className="pg-resumen">
          <div>
            <dt>Total</dt>
            <dd>{pesos(venta.total)}</dd>
          </div>
          <div>
            <dt>Pagado</dt>
            <dd>{pesos(venta.pagado)}</dd>
          </div>
          <div className={venta.saldo > 0 ? 'pg-saldo' : 'pg-saldo pg-saldo-cero'}>
            <dt>Saldo</dt>
            <dd>{pesos(venta.saldo)}</dd>
          </div>
        </dl>

        {venta.saldo > 0 ? (
          <form className="mt-form" onSubmit={registrar}>
            <h3>Registrar abono o pago</h3>
            <label>
              Fecha *
              <input type="date" required value={form.fecha} max={hoyISO()} onChange={(e) => cambiar('fecha', e.target.value)} />
            </label>
            <label>
              Valor *
              <span className="pg-valor">
                <input
                  type="number"
                  required
                  min="0.01"
                  max={venta.saldo}
                  step="any"
                  inputMode="decimal"
                  value={form.valor}
                  onChange={(e) => cambiar('valor', e.target.value)}
                />
                <button type="button" className="btn" onClick={() => cambiar('valor', String(venta.saldo))} title="Poner el saldo completo">
                  Todo
                </button>
              </span>
            </label>
            <label>
              Forma de pago
              <select value={form.metodo} onChange={(e) => cambiar('metodo', e.target.value)}>
                {METODOS_PAGO.map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <label>
              Referencia
              <input
                value={form.referencia}
                maxLength={80}
                placeholder="N° de transferencia, recibo…"
                onChange={(e) => cambiar('referencia', e.target.value)}
              />
            </label>
            <label className="mt-ancho">
              Notas
              <input value={form.notas} maxLength={300} onChange={(e) => cambiar('notas', e.target.value)} />
            </label>
            <div className="mt-ancho mt-acciones">
              {recordar && (
                <a className="btn" href={recordar} target="_blank" rel="noopener noreferrer">💬 Recordar por WhatsApp</a>
              )}
              <button type="button" className="btn" onClick={onCerrar} disabled={guardando}>Cerrar</button>
              <button type="submit" className="btn btn-primary" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Registrar pago'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-acciones">
            <p className="pg-pagada">✅ Esta venta está pagada en su totalidad.</p>
            <button type="button" className="btn" onClick={onCerrar}>Cerrar</button>
          </div>
        )}

        <h3>Historial de pagos ({historial.length})</h3>
        {historial.length === 0 ? (
          <p className="vacio">Todavía no hay pagos registrados para esta venta.</p>
        ) : (
          <div className="pg-tabla">
            <table className="tabla tabla-apilable">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th className="num">Valor</th>
                  <th>Forma de pago</th>
                  <th>Referencia / notas</th>
                  <th>Registró</th>
                  {esAdmin && <th aria-label="Acciones" />}
                </tr>
              </thead>
              <tbody>
                {historial.map((p) => (
                  <tr key={p._id}>
                    <td data-titulo="Fecha">{fecha(p.fecha)}</td>
                    <td data-titulo="Valor" className="num">{pesos(p.valor)}</td>
                    <td data-titulo="Forma de pago">{p.metodo}</td>
                    <td data-titulo="Referencia / notas" className={p.referencia || p.notas ? undefined : 'celda-vacia'}>{[p.referencia, p.notas].filter(Boolean).join(' · ') || '—'}</td>
                    <td data-titulo="Registró" className={p.registrado_por?.nombre ? undefined : 'celda-vacia'}>{p.registrado_por?.nombre || '—'}</td>
                    {esAdmin && (
                      <td className="tabla-acciones">
                        <BotonIcono icono={<IconoEliminar />} etiqueta="Eliminar pago" tono="peligro" onClick={() => borrar(p)} />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
