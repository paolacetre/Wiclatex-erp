import { useEffect, useMemo, useState } from 'react'
import apiClient, { textoError } from '../../services/apiClient'
import { useApp } from '../../hooks/useApp'
import { pesos, documento } from '../../utils/formato'
import { useTeclaEscape } from '../../hooks/useTeclaEscape'
import AccionesCotizacion from '../sales/AccionesCotizacion'

const TIPOS_DOCUMENTO = ['NIT', 'Cédula de ciudadanía', 'Cédula de extranjería', 'Pasaporte']
const OPCIONES_IVA = [19, 5, 0]

// Crea el cliente (o usa uno existente) y la cotización a partir de una solicitud de la web
export default function ConvertirModal({ solicitudId, alCerrar, alConvertir }) {
  const { agregarNotificacion } = useApp()
  const [datos, setDatos] = useState(null)
  const [clientes, setClientes] = useState([])
  const [productos, setProductos] = useState([])
  const [error, setError] = useState('')
  const [modo, setModo] = useState('nuevo')
  const [clienteId, setClienteId] = useState('')
  const [nuevo, setNuevo] = useState(null)
  const [lineas, setLineas] = useState([])
  const [iva, setIva] = useState(19)
  const [notas, setNotas] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [creada, setCreada] = useState(null)

  useEffect(() => {
    Promise.all([apiClient.get(`/solicitudes/${solicitudId}`), apiClient.get('/clients'), apiClient.get('/products')])
      .then(([d, cl, pr]) => {
        const s = d.solicitud
        setDatos(d)
        setClientes(Array.isArray(cl) ? cl : [])
        setProductos(Array.isArray(pr) ? pr : [])
        setIva(d.iva_porcentaje ?? 19)
        if (d.posibles_clientes.length) {
          setModo('existente')
          setClienteId(d.posibles_clientes[0]._id)
        }
        setNuevo({
          nombre_empresa: s.empresa || s.nombre,
          tipo_documento: s.tipo_documento || (s.empresa ? 'NIT' : 'Cédula de ciudadanía'),
          numero_documento: s.numero_documento || '',
          contacto_principal: s.nombre,
          telefono: s.telefono || '',
          email: s.email || '',
          ciudad: s.ciudad || '',
          direccion: ''
        })
        setLineas(
          (s.productos || [])
            .filter((l) => l.producto && l.producto.estado !== false)
            .map((l) => ({ producto: l.producto._id, cantidad: l.cantidad, precio_unitario: l.producto.precio ?? 0 }))
        )
      })
      .catch((err) => setError(textoError(err, 'No se pudo cargar la solicitud')))
  }, [solicitudId])

  const subtotal = useMemo(() => lineas.reduce((s, l) => s + Number(l.cantidad || 0) * Number(l.precio_unitario || 0), 0), [lineas])
  const valorIva = Math.round(subtotal * Number(iva)) / 100
  const cambiarLinea = (i, cambios) => setLineas((ls) => ls.map((l, j) => (j === i ? { ...l, ...cambios } : l)))
  const campoNuevo = (nombre) => (e) => setNuevo((n) => ({ ...n, [nombre]: e.target.value }))

  async function crear(e) {
    e.preventDefault()
    setError('')
    if (!lineas.length) return setError('Agrega al menos un producto')
    if (modo === 'existente' && !clienteId) return setError('Elige el cliente')
    setGuardando(true)
    try {
      const r = await apiClient.post(`/solicitudes/${solicitudId}/convertir`, {
        ...(modo === 'existente' ? { cliente_id: clienteId } : { cliente: nuevo }),
        productos: lineas.map((l) => ({ producto: l.producto, cantidad: Number(l.cantidad), precio_unitario: Number(l.precio_unitario) })),
        iva_porcentaje: Number(iva),
        notas: notas.trim() || undefined
      })
      agregarNotificacion(r.message, 'success', 5000)
      const cliente = modo === 'existente' ? clientes.find((c) => c._id === clienteId) || r.cliente : { ...r.cliente, contacto_principal: nuevo.contacto_principal }
      setCreada({ venta: { ...r.venta, estado: 'Cotización' }, cliente })
      alConvertir?.()
    } catch (err) {
      setError(textoError(err, 'No se pudo crear la cotización'))
    } finally {
      setGuardando(false)
    }
  }

  const cerrar = () => !guardando && alCerrar()
  useTeclaEscape(true, cerrar)

  if (creada) {
    return (
      <div className="mc-overlay" onClick={cerrar}>
        <div className="cot-modal sol-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="sol-creada">
          <div className="sol-creada">
            <div className="sol-creada-icono" aria-hidden="true">✓</div>
            <h2 id="sol-creada">Cotización N° {creada.venta.numero_venta} creada</h2>
            <p className="texto-secundario">
              {creada.cliente?.nombre_empresa} · Total {pesos(creada.venta.total)} (IVA incluido)
            </p>
            <p>Envíasela al cliente:</p>
            <AccionesCotizacion venta={creada.venta} cliente={creada.cliente} />
          </div>
          <div className="cot-modal-pie">
            <button type="button" className="btn btn-primary" onClick={alCerrar}>Listo</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mc-overlay" onClick={cerrar}>
      <form className="cot-modal sol-modal" onClick={(e) => e.stopPropagation()} onSubmit={crear} role="dialog" aria-modal="true" aria-labelledby="sol-convertir">
        <h2 id="sol-convertir">Crear cotización</h2>
        {!datos && !error && <p className="texto-secundario">Cargando…</p>}
        {datos && nuevo && (
          <>
            <p className="texto-secundario">
              Solicitud de <strong>{datos.solicitud.nombre}</strong>
              {datos.solicitud.empresa ? ` (${datos.solicitud.empresa})` : ''} · {datos.solicitud.telefono}
            </p>

            <fieldset className="sol-bloque">
              <legend>1. Cliente</legend>
              <div className="sol-opciones" role="radiogroup">
                <label>
                  <input type="radio" name="modo" checked={modo === 'nuevo'} onChange={() => setModo('nuevo')} /> Cliente nuevo
                </label>
                <label>
                  <input type="radio" name="modo" checked={modo === 'existente'} onChange={() => setModo('existente')} /> Cliente existente
                </label>
              </div>

              {datos.posibles_clientes.length > 0 && (
                <p className="sol-coincide">
                  ℹ️ Ya hay {datos.posibles_clientes.length === 1 ? 'un cliente que coincide' : 'clientes que coinciden'}:{' '}
                  {datos.posibles_clientes.map((c) => `${c.nombre_empresa} (por ${c.motivos.join(', ')})`).join('; ')}
                </p>
              )}

              {modo === 'existente' ? (
                <>
                  <label htmlFor="sol-cliente">Cliente</label>
                  <select id="sol-cliente" value={clienteId} onChange={(e) => setClienteId(e.target.value)} required>
                    <option value="">Seleccionar…</option>
                    {clientes.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.nombre_empresa} · {documento(c)}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <div className="sol-grilla">
                  <div className="sol-ancho">
                    <label htmlFor="sol-nombre">Nombre o razón social *</label>
                    <input id="sol-nombre" value={nuevo.nombre_empresa} onChange={campoNuevo('nombre_empresa')} required />
                  </div>
                  <div>
                    <label htmlFor="sol-tipo">Tipo de documento</label>
                    <select id="sol-tipo" value={nuevo.tipo_documento} onChange={campoNuevo('tipo_documento')}>
                      {TIPOS_DOCUMENTO.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="sol-doc">Número *</label>
                    <input id="sol-doc" value={nuevo.numero_documento} onChange={campoNuevo('numero_documento')} required placeholder={nuevo.tipo_documento === 'NIT' ? 'Ej.: 900123456-7' : ''} />
                  </div>
                  <div>
                    <label htmlFor="sol-contacto">Contacto</label>
                    <input id="sol-contacto" value={nuevo.contacto_principal} onChange={campoNuevo('contacto_principal')} />
                  </div>
                  <div>
                    <label htmlFor="sol-tel">Celular</label>
                    <input id="sol-tel" value={nuevo.telefono} onChange={campoNuevo('telefono')} />
                  </div>
                  <div>
                    <label htmlFor="sol-email">Correo</label>
                    <input id="sol-email" type="email" value={nuevo.email} onChange={campoNuevo('email')} />
                  </div>
                  <div>
                    <label htmlFor="sol-ciudad">Ciudad</label>
                    <input id="sol-ciudad" value={nuevo.ciudad} onChange={campoNuevo('ciudad')} />
                  </div>
                  <div className="sol-ancho">
                    <label htmlFor="sol-dir">Dirección</label>
                    <input id="sol-dir" value={nuevo.direccion} onChange={campoNuevo('direccion')} />
                  </div>
                </div>
              )}
            </fieldset>

            <fieldset className="sol-bloque">
              <legend>2. Productos</legend>
              {lineas.length === 0 && <p className="texto-secundario">La solicitud no trae productos: agrégalos según lo que pidió el cliente.</p>}
              {lineas.map((l, i) => (
                <div className="sol-linea" key={i}>
                  <select
                    aria-label="Producto"
                    required
                    value={l.producto}
                    onChange={(e) => {
                      const p = productos.find((x) => x._id === e.target.value)
                      cambiarLinea(i, { producto: e.target.value, precio_unitario: p ? p.precio : 0 })
                    }}
                  >
                    <option value="">Producto…</option>
                    {productos.map((p) => <option key={p._id} value={p._id}>{p.nombre}</option>)}
                  </select>
                  <input aria-label="Cantidad" type="number" min="1" required value={l.cantidad} onChange={(e) => cambiarLinea(i, { cantidad: e.target.value })} />
                  <input aria-label="Precio unitario" type="number" min="0" step="any" required value={l.precio_unitario} onChange={(e) => cambiarLinea(i, { precio_unitario: e.target.value })} />
                  <span className="sol-linea-total">{pesos(Number(l.cantidad || 0) * Number(l.precio_unitario || 0))}</span>
                  <button type="button" className="btn" aria-label="Quitar producto" onClick={() => setLineas((ls) => ls.filter((_, j) => j !== i))}>✕</button>
                </div>
              ))}
              <button type="button" className="btn" onClick={() => setLineas((ls) => [...ls, { producto: '', cantidad: 1, precio_unitario: 0 }])}>
                + Agregar producto
              </button>

              <div className="sol-totales">
                <span>Subtotal</span><strong>{pesos(subtotal)}</strong>
                <label htmlFor="sol-iva">IVA</label>
                <span className="sol-iva">
                  <select id="sol-iva" value={iva} onChange={(e) => setIva(Number(e.target.value))}>
                    {[...new Set([Number(datos.iva_porcentaje ?? 19), ...OPCIONES_IVA])].map((v) => <option key={v} value={v}>{v} %</option>)}
                  </select>
                  <strong>{pesos(valorIva)}</strong>
                </span>
                <span className="sol-total">Total</span><strong className="sol-total">{pesos(subtotal + valorIva)}</strong>
              </div>
            </fieldset>

            <label htmlFor="sol-notas">Observaciones en la cotización <span className="texto-secundario">(opcional)</span></label>
            <textarea id="sol-notas" rows={2} value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Ej.: incluye instalación y capacitación de 4 horas." />
          </>
        )}

        {error && <p className="cot-error" role="alert">⚠ {error}</p>}

        <div className="cot-modal-pie">
          <button type="button" className="btn" onClick={alCerrar} disabled={guardando}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={guardando || !datos}>
            {guardando ? 'Creando…' : '📄 Crear cotización'}
          </button>
        </div>
      </form>
    </div>
  )
}
