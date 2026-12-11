import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { textoError } from '../services/apiClient'
import { obtenerCartera, etiquetaPago, enlaceRecordarPago, estaVencida } from '../services/cartera'
import PagosModal from '../components/sales/PagosModal'
import BotonIcono from '../components/common/BotonIcono'
import { IconoPagos, IconoWhatsApp } from '../components/common/IconosAcciones'
import { fecha, pesos, dineroCompacto, diasHasta, textoDias } from '../utils/formato'
import './CarteraPage.css'

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
// 3 → "vence en 3 días", -5 → "venció hace 5 días"
function textoVence(dias) {
  if (dias === 0) return 'vence hoy'
  return dias > 0 ? `vence ${textoDias(dias)}` : `venció ${textoDias(dias)}`
}

const normalizar = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Saldo de cada cliente (suma de sus ventas con saldo), de mayor a menor
function porCliente(ventas) {
  const mapa = new Map()
  for (const v of ventas) {
    const id = v.cliente?._id || 'sin-cliente'
    const fila = mapa.get(id) || { cliente: v.cliente, saldo: 0, ventas: 0, vencidas: 0 }
    fila.saldo += v.saldo
    fila.ventas += 1
    if (estaVencida(v)) fila.vencidas += 1
    mapa.set(id, fila)
  }
  return [...mapa.values()].sort((a, b) => b.saldo - a.saldo)
}

function Etiqueta({ venta }) {
  const e = etiquetaPago(venta)
  if (!e) return null
  return (
    <span className={`nivel ${e.clase}`}>
      <span aria-hidden="true">{e.icono}</span> {e.texto}
    </span>
  )
}

export default function CarteraPage() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [buscar, setBuscar] = useState('')
  const [soloVencidas, setSoloVencidas] = useState(false)
  const [pagos, setPagos] = useState(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setDatos(await obtenerCartera())
    } catch (err) {
      setError(textoError(err, 'No se pudo cargar la cartera'))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const ventas = useMemo(() => {
    const texto = normalizar(buscar.trim())
    return (datos?.ventas || []).filter(
      (v) =>
        (!soloVencidas || estaVencida(v)) &&
        (!texto || normalizar(`${v.cliente?.nombre_empresa} ${v.numero_venta}`).includes(texto))
    )
  }, [datos, buscar, soloVencidas])

  const clientes = useMemo(() => porCliente(datos?.ventas || []), [datos])
  const r = datos?.resumen

  return (
    <div className="cartera">
      <div className="cartera-cabecera">
        <div>
          <h1 className="page-title">Cartera</h1>
          <p className="page-subtitle">Lo que deben los clientes por pedidos y ventas confirmadas.</p>
        </div>
        <button className="btn" onClick={cargar} disabled={cargando}>
          {cargando ? 'Actualizando…' : '↻ Actualizar'}
        </button>
      </div>

      {error && <p className="cartera-error" role="alert">⚠ {error}</p>}

      {r && (
        <div className="stat-grid">
          <div className="stat">
            <div className="stat-label">Por cobrar</div>
            <div className="stat-value">{dineroCompacto(r.por_cobrar)}</div>
            <div className="stat-sub">
              {plural(r.ventas, 'venta', 'ventas')} · {plural(r.clientes, 'cliente', 'clientes')}
            </div>
          </div>
          <div className="stat">
            <div className="stat-label">Vencido</div>
            <div className="stat-value">{dineroCompacto(r.vencido)}</div>
            <div className="stat-sub">
              {r.ventas_vencidas ? (
                <span className="nivel nivel-critica">
                  <span aria-hidden="true">⛔</span> {plural(r.ventas_vencidas, 'venta vencida', 'ventas vencidas')}
                </span>
              ) : (
                'Nada vencido'
              )}
            </div>
          </div>
          <div className="stat">
            <div className="stat-label">Cobrado este mes</div>
            <div className="stat-value">{dineroCompacto(r.cobrado_mes)}</div>
            <div className="stat-sub">Suma de los pagos registrados</div>
          </div>
        </div>
      )}

      {datos && datos.ventas.length === 0 && (
        <p className="panel cartera-vacia">
          <span aria-hidden="true">✅</span> Ningún cliente tiene saldo pendiente. Los pagos se registran en{' '}
          <Link to="/sales">Ventas</Link> → 💰 Pagos.
        </p>
      )}

      {clientes.length > 0 && (
        <section className="panel">
          <h2>Saldo por cliente</h2>
          <div className="cartera-scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th className="num">Ventas con saldo</th>
                  <th className="num">Saldo</th>
                  <th aria-label="Estado" />
                </tr>
              </thead>
              <tbody>
                {clientes.map((c) => (
                  <tr key={c.cliente?._id || 'sin-cliente'}>
                    <td>
                      {c.cliente?._id ? <Link to={`/clients/${c.cliente._id}`}>{c.cliente.nombre_empresa}</Link> : 'Cliente eliminado'}
                    </td>
                    <td className="num">{c.ventas}</td>
                    <td className="num">{pesos(c.saldo)}</td>
                    <td>
                      {c.vencidas > 0 && (
                        <span className="nivel nivel-critica">
                          <span aria-hidden="true">⛔</span> {plural(c.vencidas, 'vencida', 'vencidas')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {datos && datos.ventas.length > 0 && (
        <section className="panel">
          <div className="cartera-filtros">
            <h2>Ventas con saldo pendiente</h2>
            <input
              type="search"
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
              placeholder="Buscar cliente o N° de venta…"
              aria-label="Buscar cliente o número de venta"
            />
            <label className="cartera-check">
              <input type="checkbox" checked={soloVencidas} onChange={(e) => setSoloVencidas(e.target.checked)} /> Solo vencidas
            </label>
          </div>

          {ventas.length === 0 ? (
            <p className="vacio">No hay ventas con ese filtro.</p>
          ) : (
            <div className="cartera-scroll">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>N°</th>
                    <th>Cliente</th>
                    <th>Fecha</th>
                    <th>Fecha límite</th>
                    <th className="num">Total</th>
                    <th className="num">Pagado</th>
                    <th className="num">Saldo</th>
                    <th>Estado</th>
                    <th aria-label="Acciones" />
                  </tr>
                </thead>
                <tbody>
                  {ventas.map((v) => {
                    const whatsapp = enlaceRecordarPago(v)
                    return (
                      <tr key={v._id}>
                        <td className="mc-nowrap">{v.numero_venta}</td>
                        <td>{v.cliente?.nombre_empresa || '—'}</td>
                        <td className="mc-nowrap">{fecha(v.fecha_venta)}</td>
                        <td className="mc-nowrap">
                          {v.fecha_limite_pago ? (
                            <>
                              {fecha(v.fecha_limite_pago)}
                              <span className="texto-secundario cartera-dias">{textoVence(diasHasta(v.fecha_limite_pago))}</span>
                            </>
                          ) : (
                            <span className="texto-secundario">Sin fecha</span>
                          )}
                        </td>
                        <td className="num">{pesos(v.total)}</td>
                        <td className="num">{pesos(v.pagado)}</td>
                        <td className="num cartera-saldo">{pesos(v.saldo)}</td>
                        <td><Etiqueta venta={v} /></td>
                        <td>
                          <span className="cartera-acciones">
                            <BotonIcono icono={<IconoPagos />} etiqueta="Registrar pago" tono="verde" onClick={() => setPagos(v)} />
                            {whatsapp && (
                              <BotonIcono
                                icono={<IconoWhatsApp />}
                                etiqueta="Recordar el pago por WhatsApp"
                                tono="whatsapp"
                                href={whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                              />
                            )}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {pagos && <PagosModal venta={pagos} onCerrar={() => setPagos(null)} onCambio={cargar} />}
    </div>
  )
}
