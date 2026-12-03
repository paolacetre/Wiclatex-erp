import { useCallback, useEffect, useMemo, useState } from 'react'
import apiClient from '../../services/apiClient'
import { useApp } from '../../hooks/useApp'
import { useAuth } from '../../hooks/useAuth'
import { pesos } from '../../utils/formato'
import './ModuleCrud.css'

const idDe = (v) => (v && typeof v === 'object' ? v._id : v) || ''
const fechaInput = (v) => (v ? String(v).slice(0, 10) : '')

const MAX_FOTOS = 8
const ANCHOS = ['lines', 'images', 'specs']

// Opciones de un select: 'Texto' o { value, label }
const opcion = (o) => (typeof o === 'object' ? o : { value: o, label: o })

// Ficha técnica: [{ nombre, valor }] ⇄ líneas "Nombre: valor"
const specsATexto = (v) => (Array.isArray(v) ? v.map((e) => `${e.nombre}: ${e.valor}`).join('\n') : '')
function textoASpecs(t) {
  return String(t || '')
    .split('\n')
    .map((l) => {
      const i = l.indexOf(':')
      return i > 0 ? { nombre: l.slice(0, i).trim(), valor: l.slice(i + 1).trim() } : null
    })
    .filter((e) => e && e.nombre && e.valor)
}

function valorInicial(campo) {
  if (campo.type === 'checkbox') return campo.defecto ?? true
  if (campo.type === 'lines' || campo.type === 'multirelation' || campo.type === 'images') return []
  return campo.defecto ?? ''
}

function desdeRegistro(campos, registro) {
  const valores = {}
  campos.forEach((c) => {
    const v = registro[c.name]
    if (c.type === 'password') valores[c.name] = ''
    else if (c.type === 'relation') valores[c.name] = idDe(v)
    else if (c.type === 'multirelation') valores[c.name] = (v || []).map(idDe)
    else if (c.type === 'date') valores[c.name] = fechaInput(v)
    else if (c.type === 'tags') valores[c.name] = (v || []).join(', ')
    else if (c.type === 'images') valores[c.name] = v?.length ? [...v] : registro.imagen_url ? [registro.imagen_url] : []
    else if (c.type === 'specs') valores[c.name] = specsATexto(v)
    else if (c.type === 'select' && v != null) valores[c.name] = String(v)
    else if (c.type === 'lines') {
      valores[c.name] = (v || []).map((l) => ({
        producto: idDe(l.producto),
        cantidad: l.cantidad,
        precio_unitario: l.precio_unitario
      }))
    } else valores[c.name] = v ?? valorInicial(c)
  })
  return valores
}

function aPayload(campos, valores) {
  const datos = {}
  campos.forEach((c) => {
    const v = valores[c.name]
    if (c.type === 'number') datos[c.name] = v === '' ? undefined : Number(v)
    else if (c.type === 'tags') datos[c.name] = v.split(',').map((t) => t.trim()).filter(Boolean)
    else if (c.type === 'specs') datos[c.name] = textoASpecs(v)
    else if (c.type === 'lines') {
      datos[c.name] = v.map((l) => ({
        producto: l.producto,
        cantidad: Number(l.cantidad),
        precio_unitario: Number(l.precio_unitario),
        subtotal: Number(l.cantidad) * Number(l.precio_unitario)
      }))
    } else if (v === '' && (c.type === 'relation' || c.type === 'date' || c.type === 'select' || c.type === 'password')) {
      datos[c.name] = undefined
    } else datos[c.name] = v
  })
  return datos
}

export default function ModuleCrud({
  titulo,
  singular,
  endpoint,
  campos,
  columnas,
  valoresIniciales = () => ({}),
  preparar = (d) => d,
  eliminarEtiqueta = 'Eliminar',
  // (registro, recargar) => botones adicionales para cada fila
  accionesExtra = null
}) {
  const { agregarNotificacion } = useApp()
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'Administrador'

  const [registros, setRegistros] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [formulario, setFormulario] = useState(null)
  const [editandoId, setEditandoId] = useState(null)
  const [viendo, setViendo] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [opciones, setOpciones] = useState({})

  const mensajeError = (err) => err.response?.data?.error || err.message || 'Error inesperado'

  const cargar = useCallback(async () => {
    setCargando(true)
    try {
      const lista = await apiClient.get(endpoint)
      // Nunca romper la tabla: si no llega una lista, se muestra vacía con un aviso
      if (!Array.isArray(lista)) throw new Error('El servidor respondió algo inesperado. Recarga la página.')
      setRegistros(lista)
    } catch (err) {
      setRegistros([])
      agregarNotificacion(mensajeError(err), 'error', 8000)
    } finally {
      setCargando(false)
    }
  }, [endpoint, agregarNotificacion])

  useEffect(() => {
    cargar()
  }, [cargar])

  useEffect(() => {
    const endpoints = [...new Set(campos.filter((c) => c.endpoint).map((c) => c.endpoint))]
    endpoints.forEach(async (ep) => {
      try {
        const lista = await apiClient.get(ep)
        setOpciones((o) => ({ ...o, [ep]: Array.isArray(lista) ? lista : [] }))
      } catch {
        setOpciones((o) => ({ ...o, [ep]: [] }))
      }
    })
  }, [campos])

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    if (!q) return registros
    return registros.filter((r) => JSON.stringify(r).toLowerCase().includes(q))
  }, [registros, busqueda])

  function nuevo() {
    const base = {}
    campos.forEach((c) => { base[c.name] = valorInicial(c) })
    setFormulario({ ...base, ...valoresIniciales({ registros, usuario }) })
    setEditandoId(null)
  }

  function editar(registro) {
    setFormulario(desdeRegistro(campos, registro))
    setEditandoId(registro._id)
  }

  function cambiar(nombre, valor) {
    setFormulario((f) => ({ ...f, [nombre]: valor }))
  }

  async function guardar(e) {
    e.preventDefault()
    setGuardando(true)
    try {
      const datos = preparar(aPayload(campos, formulario), { usuario, editando: !!editandoId })
      if (editandoId) await apiClient.put(`${endpoint}/${editandoId}`, datos)
      else await apiClient.post(endpoint, datos)
      agregarNotificacion(`${singular} guardado correctamente`, 'success')
      setFormulario(null)
      cargar()
    } catch (err) {
      agregarNotificacion(mensajeError(err), 'error')
    } finally {
      setGuardando(false)
    }
  }

  async function eliminar(registro) {
    if (!window.confirm(`¿${eliminarEtiqueta} este registro?`)) return
    try {
      await apiClient.delete(`${endpoint}/${registro._id}`)
      agregarNotificacion('Operación realizada', 'success')
      cargar()
    } catch (err) {
      agregarNotificacion(mensajeError(err), 'error')
    }
  }

  async function subirArchivo(archivo) {
    if (archivo.size > 5 * 1024 * 1024) throw new Error(`"${archivo.name}" supera 5 MB`)
    const imagen = await new Promise((resolve, reject) => {
      const lector = new FileReader()
      lector.onload = () => resolve(lector.result)
      lector.onerror = reject
      lector.readAsDataURL(archivo)
    })
    const { url } = await apiClient.post('/upload', { imagen })
    return url
  }

  async function subirImagen(nombre, archivo) {
    if (!archivo) return
    setGuardando(true)
    try {
      cambiar(nombre, await subirArchivo(archivo))
    } catch (err) {
      agregarNotificacion(mensajeError(err), 'error')
    } finally {
      setGuardando(false)
    }
  }

  // Varias fotos: se suben una por una y se agregan al final
  async function subirFotos(nombre, archivos) {
    const lista = Array.from(archivos || [])
    if (!lista.length) return
    const libres = MAX_FOTOS - (formulario[nombre] || []).length
    if (lista.length > libres) agregarNotificacion(`Máximo ${MAX_FOTOS} fotos por producto`, 'error')
    setGuardando(true)
    try {
      for (const archivo of lista.slice(0, Math.max(libres, 0))) {
        const url = await subirArchivo(archivo)
        setFormulario((f) => ({ ...f, [nombre]: [...(f[nombre] || []), url] }))
      }
    } catch (err) {
      agregarNotificacion(mensajeError(err), 'error')
    } finally {
      setGuardando(false)
    }
  }

  function textoVista(c, r) {
    const v = r[c.name]
    if (v === undefined || v === null || v === '') return '—'
    const etiquetaDe = (x) => {
      const o = (opciones[c.endpoint] || []).find((p) => p._id === idDe(x))
      return o ? c.etiqueta(o) : (x && typeof x === 'object' ? (x.nombre || x.nombre_empresa || x.numero_venta || idDe(x)) : x)
    }
    if (c.type === 'relation') return etiquetaDe(v)
    if (c.type === 'multirelation') return v.length ? v.map(etiquetaDe).join(', ') : '—'
    if (c.type === 'date') return fechaInput(v)
    if (c.type === 'checkbox') return v ? 'Sí' : 'No'
    if (c.type === 'tags') return v.length ? v.join(', ') : '—'
    if (c.type === 'image') return <img src={v} alt="" style={{ maxWidth: 200, maxHeight: 200 }} />
    if (c.type === 'images') {
      const fotos = v.length ? v : r.imagen_url ? [r.imagen_url] : []
      return fotos.length ? (
        <div className="mc-fotos">{fotos.map((f) => <img key={f} src={f} alt="" />)}</div>
      ) : '—'
    }
    if (c.type === 'specs') {
      return v.length ? <ul>{v.map((e) => <li key={e.nombre}><strong>{e.nombre}:</strong> {e.valor}</li>)}</ul> : '—'
    }
    if (c.type === 'select') {
      const o = (c.options || []).map(opcion).find((x) => String(x.value) === String(v))
      return o ? o.label : String(v)
    }
    if (c.type === 'lines') {
      return (
        <ul>
          {v.map((l, i) => {
            const p = (opciones[c.endpoint] || []).find((x) => x._id === idDe(l.producto))
            const nombre = p?.nombre || l.producto?.nombre || idDe(l.producto)
            return <li key={i}>{nombre} — {l.cantidad} × {pesos(l.precio_unitario)} = {pesos(l.subtotal ?? l.cantidad * l.precio_unitario)}</li>
          })}
        </ul>
      )
    }
    return String(v)
  }

  function renderCampo(c) {
    const valor = formulario[c.name]
    const comunes = { id: c.name, required: c.required, disabled: guardando }

    if (c.type === 'textarea') {
      return <textarea {...comunes} rows={3} value={valor} onChange={(e) => cambiar(c.name, e.target.value)} />
    }
    if (c.type === 'checkbox') {
      return <input {...comunes} type="checkbox" checked={!!valor} onChange={(e) => cambiar(c.name, e.target.checked)} />
    }
    if (c.type === 'select') {
      return (
        <select {...comunes} value={valor} onChange={(e) => cambiar(c.name, e.target.value)}>
          <option value="">Seleccionar...</option>
          {c.options.map(opcion).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )
    }
    if (c.type === 'relation') {
      const lista = opciones[c.endpoint] || []
      return (
        <select {...comunes} value={valor} onChange={(e) => cambiar(c.name, e.target.value)}>
          <option value="">Seleccionar...</option>
          {lista.map((o) => <option key={o._id} value={o._id}>{c.etiqueta(o)}</option>)}
        </select>
      )
    }
    if (c.type === 'image') {
      return (
        <div className="mc-image">
          {valor && <img src={valor} alt="Vista previa" style={{ maxWidth: 120, maxHeight: 120, display: 'block', marginBottom: 6 }} />}
          <input
            id={c.name}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            disabled={guardando}
            onChange={(e) => subirImagen(c.name, e.target.files[0])}
          />
          {valor && <button type="button" onClick={() => cambiar(c.name, '')}>Quitar imagen</button>}
        </div>
      )
    }
    if (c.type === 'images') {
      const fotos = valor || []
      const mover = (i) => cambiar(c.name, [fotos[i], ...fotos.filter((_, j) => j !== i)])
      return (
        <div className="mc-fotos-editor">
          {fotos.length > 0 && (
            <div className="mc-fotos">
              {fotos.map((f, i) => (
                <figure key={f} className={i === 0 ? 'principal' : ''}>
                  <img src={f} alt={`Foto ${i + 1}`} />
                  <figcaption>
                    {i === 0 ? <span className="mc-foto-principal">Principal</span> : (
                      <button type="button" onClick={() => mover(i)} disabled={guardando} title="Usar como foto principal">★</button>
                    )}
                    <button type="button" onClick={() => cambiar(c.name, fotos.filter((_, j) => j !== i))} disabled={guardando} aria-label={`Quitar foto ${i + 1}`}>✕</button>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {fotos.length < MAX_FOTOS && (
            <input
              id={c.name}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif"
              disabled={guardando}
              onChange={(e) => {
                subirFotos(c.name, e.target.files)
                e.target.value = ''
              }}
            />
          )}
          <small className="mc-ayuda">{guardando ? 'Subiendo…' : `Hasta ${MAX_FOTOS} fotos de máx. 5 MB. La primera es la principal.`}</small>
        </div>
      )
    }
    if (c.type === 'specs') {
      return <textarea {...comunes} rows={4} value={valor} placeholder={c.placeholder} onChange={(e) => cambiar(c.name, e.target.value)} />
    }
    if (c.type === 'multirelation') {
      const lista = opciones[c.endpoint] || []
      return (
        <select
          {...comunes}
          multiple
          value={valor}
          onChange={(e) => cambiar(c.name, Array.from(e.target.selectedOptions, (o) => o.value))}
        >
          {lista.map((o) => <option key={o._id} value={o._id}>{c.etiqueta(o)}</option>)}
        </select>
      )
    }
    if (c.type === 'lines') {
      const productos = opciones[c.endpoint] || []
      const total = valor.reduce((s, l) => s + Number(l.cantidad || 0) * Number(l.precio_unitario || 0), 0)
      const cambiarLinea = (i, cambios) =>
        cambiar(c.name, valor.map((l, j) => (j === i ? { ...l, ...cambios } : l)))
      return (
        <div className="mc-lines">
          {valor.map((l, i) => (
            <div className="mc-line" key={i}>
              <select
                required
                value={l.producto}
                onChange={(e) => {
                  const p = productos.find((x) => x._id === e.target.value)
                  cambiarLinea(i, { producto: e.target.value, precio_unitario: p ? p.precio : 0 })
                }}
              >
                <option value="">Producto...</option>
                {productos.map((p) => <option key={p._id} value={p._id}>{p.nombre} (stock {p.stock})</option>)}
              </select>
              <input type="number" min="1" required value={l.cantidad} onChange={(e) => cambiarLinea(i, { cantidad: e.target.value })} />
              <input type="number" min="0" step="0.01" required value={l.precio_unitario} onChange={(e) => cambiarLinea(i, { precio_unitario: e.target.value })} />
              <span>{pesos(Number(l.cantidad || 0) * Number(l.precio_unitario || 0))}</span>
              <button type="button" onClick={() => cambiar(c.name, valor.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <button type="button" onClick={() => cambiar(c.name, [...valor, { producto: '', cantidad: 1, precio_unitario: 0 }])}>
            + Agregar producto
          </button>
          {c.iva && formulario[c.iva] !== undefined && formulario[c.iva] !== '' ? (
            <div className="mc-totales">
              <span>Subtotal</span><span>{pesos(total)}</span>
              <span>IVA {formulario[c.iva]} %</span><span>{pesos(Math.round(total * Number(formulario[c.iva])) / 100)}</span>
              <strong>Total</strong><strong>{pesos(total + Math.round(total * Number(formulario[c.iva])) / 100)}</strong>
            </div>
          ) : (
            <strong>Total: {pesos(total)}</strong>
          )}
        </div>
      )
    }
    const tipo = c.type === 'number' ? 'number' : c.type === 'date' ? 'date' : c.type === 'email' ? 'email' : c.type === 'password' ? 'password' : 'text'
    return (
      <input
        {...comunes}
        required={c.type === 'password' ? !editandoId : c.required}
        placeholder={c.type === 'password' && editandoId ? 'Dejar vacío para no cambiar' : c.placeholder}
        autoComplete={c.type === 'password' ? 'new-password' : undefined}
        type={tipo}
        step={c.type === 'number' ? 'any' : undefined}
        min={c.type === 'number' ? 0 : undefined}
        value={valor}
        onChange={(e) => cambiar(c.name, e.target.value)}
      />
    )
  }

  return (
    <div className="mc-page">
      <div className="mc-header">
        <h1>{titulo}</h1>
        <div className="mc-actions">
          <input
            className="mc-search"
            placeholder="Buscar..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <button className="mc-primary" onClick={nuevo}>+ Nuevo</button>
        </div>
      </div>

      {cargando && <p>Cargando...</p>}
      {!cargando && filtrados.length === 0 && <p>No hay registros.</p>}

      {!cargando && filtrados.length > 0 && (
        <div className="mc-table-wrap">
        <table className="mc-table">
          <thead>
            <tr>
              {columnas.map((c) => <th key={c.label}>{c.label}</th>)}
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((r) => (
              <tr key={r._id}>
                {columnas.map((c) => (
                  <td key={c.label} className={c.nowrap ? 'mc-nowrap' : undefined}>{c.render(r) ?? '—'}</td>
                ))}
                <td>
                  <div className="mc-row-actions">
                    {accionesExtra && accionesExtra(r, cargar)}
                    <button onClick={() => setViendo(r)}>Ver</button>
                    <button onClick={() => editar(r)}>Editar</button>
                    {esAdmin && <button className="mc-danger" onClick={() => eliminar(r)}>{eliminarEtiqueta}</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}

      {viendo && (
        <div className="mc-overlay" onClick={() => setViendo(null)}>
          <div className="mc-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Detalle de {singular}</h2>
            {campos.filter((c) => c.type !== 'password').map((c) => (
              <div className={`mc-field ${ANCHOS.includes(c.type) || c.ancho ? 'mc-wide' : ''}`} key={c.name}>
                <label>{c.label}</label>
                <div className="mc-view-value">{textoVista(c, viendo)}</div>
              </div>
            ))}
            <div className="mc-footer">
              <button type="button" onClick={() => setViendo(null)}>Cerrar</button>
              <button type="button" className="mc-primary" onClick={() => { editar(viendo); setViendo(null) }}>Editar</button>
            </div>
          </div>
        </div>
      )}

      {formulario && (
        <div className="mc-overlay" onClick={() => !guardando && setFormulario(null)}>
          <form className="mc-modal" onClick={(e) => e.stopPropagation()} onSubmit={guardar}>
            <h2>{editandoId ? 'Editar' : 'Nuevo'} {singular}</h2>
            {campos.map((c) => (
              <div className={`mc-field ${ANCHOS.includes(c.type) || c.ancho ? 'mc-wide' : ''}`} key={c.name}>
                <label htmlFor={c.name}>{c.label}{c.required ? ' *' : ''}</label>
                {renderCampo(c)}
              </div>
            ))}
            <div className="mc-footer">
              <button type="button" onClick={() => setFormulario(null)} disabled={guardando}>Cancelar</button>
              <button type="submit" className="mc-primary" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
