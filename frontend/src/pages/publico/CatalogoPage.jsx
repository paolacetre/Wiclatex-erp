import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTitulo } from '../../hooks/useTitulo'
import { obtenerCatalogo, textoErrorPublico } from '../../services/publico'
import TarjetaProducto from '../../components/publico/TarjetaProducto'

const TIPOS = [
  ['', 'Todos'],
  ['Máquina', 'Máquinas'],
  ['Accesorio', 'Accesorios']
]

// Búsqueda sin tildes ni mayúsculas: "maquina" encuentra "Máquina"
const normalizar = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function CatalogoPage() {
  useTitulo('Catálogo')
  const [params, setParams] = useSearchParams()
  const [productos, setProductos] = useState(null)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  const tipo = params.get('tipo') || ''
  // Tipo de accesorio (Agujas, Hilos…): solo cuenta dentro de "Accesorios"
  const categoria = tipo === 'Accesorio' ? params.get('categoria') || '' : ''
  // El texto vive en la página (escribir rápido no pierde letras) y se copia a la URL para poder compartirla
  const [q, setQ] = useState(() => params.get('q') || '')

  useEffect(() => {
    obtenerCatalogo()
      .then((p) => {
        setProductos(p)
        setError('')
      })
      .catch((e) => setError(textoErrorPublico(e, 'No se pudo cargar el catálogo')))
  }, [intento])

  const buscar = (valor) => {
    setQ(valor)
    cambiar('q', valor.trim())
  }

  const verTodos = () => {
    setQ('')
    setParams({}, { replace: true })
  }

  const cambiar = (clave, valor) => {
    const nuevos = new URLSearchParams(params)
    if (valor) nuevos.set(clave, valor)
    else nuevos.delete(clave)
    // Al cambiar entre Máquinas / Accesorios se quita el tipo de accesorio elegido
    if (clave === 'tipo') nuevos.delete('categoria')
    setParams(nuevos, { replace: true })
  }

  const categorias = useMemo(
    () =>
      [...new Set((productos || []).filter((p) => p.tipo === 'Accesorio' && p.categoria).map((p) => p.categoria))].sort((a, b) =>
        a.localeCompare(b, 'es')
      ),
    [productos]
  )

  const visibles = useMemo(() => {
    if (!productos) return []
    const busqueda = normalizar(q.trim())
    return productos.filter(
      (p) =>
        (!tipo || p.tipo === tipo) &&
        (!categoria || p.categoria === categoria) &&
        (!busqueda || normalizar(`${p.nombre} ${p.descripcion} ${p.codigo_producto} ${p.tipo} ${p.categoria || ''}`).includes(busqueda))
    )
  }, [productos, q, tipo, categoria])

  const cuenta = (t) => (productos || []).filter((p) => !t || p.tipo === t).length
  const cuentaCategoria = (c) => (productos || []).filter((p) => p.tipo === 'Accesorio' && (!c || p.categoria === c)).length

  return (
    <div className="pub-contenedor pub-pagina">
      <h1 className="pub-titulo-pagina">Catálogo</h1>
      <p className="pub-intro">Elige los productos que te interesan y agrégalos a tu cotización.</p>

      <div className="pub-filtros">
        <label className="pub-buscar">
          <span className="sr-only">Buscar en el catálogo</span>
          <input type="search" placeholder="Buscar por nombre o código…" value={q} onChange={(e) => buscar(e.target.value)} />
        </label>
        <div className="pub-chips" role="group" aria-label="Filtrar por tipo">
          {TIPOS.map(([valor, texto]) => (
            <button
              key={texto}
              type="button"
              className={`pub-chip ${tipo === valor ? 'activo' : ''}`}
              aria-pressed={tipo === valor}
              onClick={() => cambiar('tipo', valor)}
            >
              {texto} {productos && <span className="pub-chip-cuenta">{cuenta(valor)}</span>}
            </button>
          ))}
        </div>
      </div>

      {tipo === 'Accesorio' && categorias.length > 0 && (
        <div className="pub-chips pub-chips-sub" role="group" aria-label="Filtrar por tipo de accesorio">
          <span className="pub-chips-titulo">Tipo de accesorio:</span>
          {[['', 'Todos'], ...categorias.map((c) => [c, c])].map(([valor, texto]) => (
            <button
              key={texto}
              type="button"
              className={`pub-chip ${categoria === valor ? 'activo' : ''}`}
              aria-pressed={categoria === valor}
              onClick={() => cambiar('categoria', valor)}
            >
              {texto} <span className="pub-chip-cuenta">{cuentaCategoria(valor)}</span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="pub-aviso pub-aviso-error" role="alert">
          <p>{error}</p>
          <button type="button" className="pub-boton pub-boton-secundario" onClick={() => setIntento((n) => n + 1)}>↻ Reintentar</button>
        </div>
      )}

      {!productos && !error && <p className="pub-cargando">Cargando productos…</p>}

      {productos && productos.length === 0 && (
        <div className="pub-aviso">
          <p>Estamos actualizando nuestro catálogo.</p>
          <p>Cuéntanos qué necesitas y te enviamos una cotización.</p>
          <Link to="/cotizar" className="pub-boton pub-boton-primario">Solicitar cotización</Link>
        </div>
      )}

      {productos && productos.length > 0 && visibles.length === 0 && (
        <div className="pub-aviso">
          <p>
            No encontramos {q ? `productos con “${q}”` : 'productos'}
            {tipo ? ` en ${categoria ? categoria.toLowerCase() : tipo === 'Máquina' ? 'máquinas' : 'accesorios'}` : ''}.
          </p>
          <button type="button" className="pub-boton pub-boton-secundario" onClick={verTodos}>Ver todos</button>
        </div>
      )}

      {visibles.length > 0 && (
        <>
          <p className="pub-resultados" aria-live="polite">
            {visibles.length === 1 ? '1 producto' : `${visibles.length} productos`}
          </p>
          <div className="pub-grilla">
            {visibles.map((p) => <TarjetaProducto key={p._id} producto={p} />)}
          </div>
        </>
      )}
    </div>
  )
}
