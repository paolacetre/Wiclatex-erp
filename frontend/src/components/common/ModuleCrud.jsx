import { useCallback, useEffect, useMemo, useState } from 'react'
import apiClient from '../../services/apiClient'
import { useApp } from '../../hooks/useApp'
import { useAuth } from '../../hooks/useAuth'
import { pesos } from '../../utils/formato'
import { confirmar } from '../../utils/confirmar'
import { useTeclaEscape } from '../../hooks/useTeclaEscape'
import BotonIcono from './BotonIcono'
import { IconoVer, IconoEditar, IconoEliminar, IconoDesactivar } from './IconosAcciones'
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

// Campo con condición (p. ej. "Tipo de accesorio" solo si el producto es un accesorio)
const seMuestra = (c, valores) => !c.mostrarSi || c.mostrarSi(valores || {})

// En el detalle no se muestran los datos vacíos (un "Sí/No" nunca está vacío)
function estaVacio(c, r) {
  const v = r[c.name]
  if (c.type === 'checkbox') return false
  if (c.type === 'images') return !(v?.length || r.imagen_url)
  return v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)
}

// En el detalle, el nombre del dato sin la ayuda del formulario entre paréntesis:
// "Notas (aparecen en el PDF como observaciones)" → "Notas". Con etiquetaCorta se elige otro.
const etiquetaVista = (c) => c.etiquetaCorta || c.label.replace(/\s*\([^)]*\)\s*$/, '')

function aPayload(campos, valores) {
  const datos = {}
  campos.forEach((c) => {
    const v = valores[c.name]
    // Campo oculto por su condición: se envía vacío para que no quede un valor viejo
    if (!seMuestra(c, valores)) {
      datos[c.name] = c.type === 'number' ? undefined : ''
      return
    }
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
  // "Nueva venta", "Nueva instalación"… en vez de "Nuevo"
  femenino = false,
  // (registro, recargar) => botones adicionales para cada fila
  accionesExtra = null,
  // (registros) => [{ titulo?, opciones: [{ clave, etiqueta, aplica(registro) }] }]: botones para filtrar la tabla
  filtros = null
}) {
  const { agregarNotificacion } = useApp()
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'Administrador'

  const [registros, setRegistros] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('')
  const [formulario, setFormulario] = useState(null)
  const [editandoId, setEditandoId] = useState(null)
  const [viendo, setViendo] = useState(null)
  // Con lista de productos (ventas) la ventana es más ancha para que quepan cantidad, precio y subtotal
  const claseVentana = campos.some((c) => c.type === 'lines') ? 'mc-modal mc-modal-ancha' : 'mc-modal'
  const [guardando, setGuardando] = useState(false)
  useTeclaEscape(Boolean(viendo), () => setViendo(null))
  useTeclaEscape(Boolean(formulario) && !guardando, () => setFormulario(null))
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

  const gruposFiltro = useMemo(
    () => (filtros ? filtros(registros).filter((g) => g.opciones.length) : []),
    [filtros, registros]
  )
  // Si el filtro elegido ya no existe (p. ej. se borró el último producto de ese tipo), se ven todos
  const opcionFiltro = gruposFiltro.flatMap((g) => g.opciones).find((o) => o.clave === filtro)
  const filtroActivo = opcionFiltro ? filtro : ''

  const filtrados = useMemo(() => {
    const base = opcionFiltro ? registros.filter(opcionFiltro.aplica) : registros
    const q = busqueda.trim().toLowerCase()
    if (!q) return base
    return base.filter((r) => JSON.stringify(r).toLowerCase().includes(q))
  }, [registros, busqueda, opcionFiltro])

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
      const datos = preparar(aPayload(campos, formulario), { usuario, editando: !!editandoId, registros })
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
    const ok = await confirmar(`¿${eliminarEtiqueta} este registro?`, { titulo: `${eliminarEtiqueta} ${singular}`, aceptar: eliminarEtiqueta, peligro: true })
    if (!ok) return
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
      const suma = v.reduce((s, l) => s + Number(l.subtotal ?? l.cantidad * l.precio_unitario), 0)
      const conIva = c.iva && typeof r.total === 'number'
      return (
        <table className="mc-lineas-vista">
          <thead>
            <tr>
              <th>Producto</th>
              <th className="num">Cant.</th>
              <th className="num">Precio</th>
              <th className="num">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {v.map((l, i) => {
              const p = (opciones[c.endpoint] || []).find((x) => x._id === idDe(l.producto))
              const nombre = p?.nombre || l.producto?.nombre || 'Producto eliminado'
              return (
                <tr key={i}>
                  <td>{nombre}</td>
                  <td className="num">{l.cantidad}</td>
                  <td className="num">{pesos(l.precio_unitario)}</td>
                  <td className="num">{pesos(l.subtotal ?? l.cantidad * l.precio_unitario)}</td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            {conIva && (
              <>
                <tr>
                  <td colSpan={3}>Subtotal</td>
                  <td className="num">{pesos(r.subtotal ?? suma)}</td>
                </tr>
                <tr>
                  <td colSpan={3}>IVA {r[c.iva] ?? 0} %</td>
                  <td className="num">{pesos(r.iva ?? 0)}</td>
                </tr>
              </>
            )}
            <tr className="mc-lineas-total">
              <td colSpan={3}>Total</td>
              <td className="num">{pesos(conIva ? r.total : suma)}</td>
            </tr>
          </tfoot>
        </table>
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
          {valor.length > 0 && (
            <div className="mc-line mc-line-titulos" aria-hidden="true">
              <span>Producto</span>
              <span>Cant.</span>
              <span>Precio unitario</span>
              <span className="num">Subtotal</span>
              <span />
            </div>
          )}
          {valor.map((l, i) => (
            <div className="mc-line" key={i}>
              <select
                className="mc-line-producto"
                required
                aria-label={`Producto ${i + 1}`}
                value={l.producto}
                onChange={(e) => {
                  const p = productos.find((x) => x._id === e.target.value)
                  cambiarLinea(i, { producto: e.target.value, precio_unitario: p ? p.precio : 0 })
                }}
              >
                <option value="">Elegir producto…</option>
                {productos.map((p) => <option key={p._id} value={p._id}>{p.nombre} (stock {p.stock})</option>)}
              </select>
              <label className="mc-line-dato mc-line-cant">
                <span className="mc-line-etiqueta">Cant.</span>
                <input type="number" min="1" required aria-label={`Cantidad del producto ${i + 1}`} value={l.cantidad} onChange={(e) => cambiarLinea(i, { cantidad: e.target.value })} />
              </label>
              <label className="mc-line-dato mc-line-precio">
                <span className="mc-line-etiqueta">Precio unitario</span>
                <input type="number" min="0" step="0.01" required aria-label={`Precio unitario del producto ${i + 1}`} value={l.precio_unitario} onChange={(e) => cambiarLinea(i, { precio_unitario: e.target.value })} />
              </label>
              <span className="mc-line-subtotal num">
                <span className="mc-line-etiqueta">Subtotal</span>
                {pesos(Number(l.cantidad || 0) * Number(l.precio_unitario || 0))}
              </span>
              <BotonIcono
                icono={<IconoEliminar />}
                etiqueta="Quitar producto"
                tono="peligro"
                className="mc-line-quitar"
                onClick={() => cambiar(c.name, valor.filter((_, j) => j !== i))}
              />
            </div>
          ))}
          <button type="button" className="mc-line-agregar" onClick={() => cambiar(c.name, [...valor, { producto: '', cantidad: 1, precio_unitario: 0 }])}>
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
    // Sugerencias para escribir (se puede elegir una o escribir otra)
    const sugerencias = typeof c.sugerencias === 'function' ? c.sugerencias(registros) : c.sugerencias
    return (
      <>
      <input
        list={sugerencias ? `${c.name}-sugerencias` : undefined}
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
      {sugerencias && (
        <datalist id={`${c.name}-sugerencias`}>
          {sugerencias.map((s) => <option key={s} value={s} />)}
        </datalist>
      )}
      </>
    )
  }

  const chipFiltro = (clave, etiqueta, cantidad) => (
    <button
      key={clave || 'todos'}
      type="button"
      className={`mc-chip ${filtroActivo === clave ? 'activo' : ''}`}
      aria-pressed={filtroActivo === clave}
      onClick={() => setFiltro(clave)}
    >
      {etiqueta} <span className="mc-chip-n">{cantidad}</span>
    </button>
  )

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
      {gruposFiltro.length > 0 && registros.length > 0 && (
        <div className="mc-filtros">
          {gruposFiltro.map((g, i) => (
            <div className="mc-filtro-grupo" role="group" aria-label={g.titulo || 'Filtrar'} key={g.titulo || i}>
              {g.titulo && <span className="mc-filtro-titulo">{g.titulo}</span>}
              {i === 0 && chipFiltro('', 'Todos', registros.length)}
              {g.opciones.map((o) => chipFiltro(o.clave, o.etiqueta, registros.filter(o.aplica).length))}
            </div>
          ))}
        </div>
      )}

      {!cargando && filtrados.length === 0 && <p>No hay registros{registros.length ? ' con este filtro' : ''}.</p>}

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
                    <BotonIcono icono={<IconoVer />} etiqueta="Ver detalle" onClick={() => setViendo(r)} />
                    <BotonIcono icono={<IconoEditar />} etiqueta="Editar" onClick={() => editar(r)} />
                    {esAdmin && (
                      <BotonIcono
                        icono={eliminarEtiqueta === 'Eliminar' ? <IconoEliminar /> : <IconoDesactivar />}
                        etiqueta={eliminarEtiqueta}
                        tono="peligro"
                        onClick={() => eliminar(r)}
                      />
                    )}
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
          <div className={claseVentana} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="mc-ver-titulo">
            <h2 id="mc-ver-titulo">Detalle de {singular}</h2>
            {/* Solo los datos que tienen algo: sin filas vacías con "—" */}
            {campos.filter((c) => c.type !== 'password' && seMuestra(c, viendo) && !estaVacio(c, viendo)).map((c) => (
              <div className={`mc-field ${ANCHOS.includes(c.type) || c.ancho ? 'mc-wide' : ''}`} key={c.name}>
                <span className="mc-view-label">{etiquetaVista(c)}</span>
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
          <form className={claseVentana} onClick={(e) => e.stopPropagation()} onSubmit={guardar} role="dialog" aria-modal="true" aria-labelledby="mc-form-titulo">
            <h2 id="mc-form-titulo">{editandoId ? 'Editar' : femenino ? 'Nueva' : 'Nuevo'} {singular}</h2>
            {campos.filter((c) => seMuestra(c, formulario)).map((c) =>
              c.type === 'checkbox' ? (
                // Casilla con su texto al lado, en una sola línea
                <label className="mc-field mc-wide mc-check" key={c.name}>
                  {renderCampo(c)}
                  <span>{c.label}</span>
                </label>
              ) : (
                <div className={`mc-field ${ANCHOS.includes(c.type) || c.ancho ? 'mc-wide' : ''}`} key={c.name}>
                  <label htmlFor={c.name}>{c.label}{c.required ? ' *' : ''}</label>
                  {renderCampo(c)}
                </div>
              )
            )}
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
