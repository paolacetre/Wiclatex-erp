import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePublico } from '../../hooks/usePublico'
import { useTitulo } from '../../hooks/useTitulo'
import { obtenerProducto, textoErrorPublico } from '../../services/publico'
import { enlaceWhatsApp } from '../../utils/contacto'
import { textoTipoProducto } from '../../utils/categorias'
import { Precio, Disponibilidad } from '../../components/publico/TarjetaProducto'
import { SinFoto } from '../../components/publico/Iconos'

export default function ProductoPage() {
  const { id } = useParams()
  const { sitio, agregar, enLista, setMensajeWhatsApp } = usePublico()
  const [producto, setProducto] = useState(null)
  const [error, setError] = useState('')
  const [foto, setFoto] = useState(0)
  const [cantidad, setCantidad] = useState(1)
  const [recienAgregado, setRecienAgregado] = useState(false)
  useTitulo(producto?.nombre || 'Producto')

  useEffect(() => {
    setProducto(null)
    setError('')
    setFoto(0)
    obtenerProducto(id)
      .then(setProducto)
      .catch((e) => setError(e.response?.status === 404 ? 'Este producto ya no está disponible en el catálogo.' : textoErrorPublico(e, 'No se pudo cargar el producto')))
  }, [id])

  const mensaje = producto
    ? `Hola, me interesa: ${producto.nombre}${producto.codigo_producto ? ` (código ${producto.codigo_producto})` : ''}. ¿Me pueden dar más información?`
    : ''

  // El botón flotante de WhatsApp también pregunta por este producto
  useEffect(() => {
    setMensajeWhatsApp(mensaje)
    return () => setMensajeWhatsApp('')
  }, [mensaje, setMensajeWhatsApp])

  if (error) {
    return (
      <div className="pub-contenedor pub-pagina">
        <div className="pub-aviso" role="alert">
          <p>{error}</p>
          <Link to="/catalogo" className="pub-boton pub-boton-primario">Ver el catálogo</Link>
        </div>
      </div>
    )
  }
  if (!producto) return <div className="pub-contenedor pub-pagina"><p className="pub-cargando">Cargando producto…</p></div>

  const fotos = producto.imagenes || []
  const whatsapp = enlaceWhatsApp(sitio.empresa?.whatsapp, mensaje)
  const yaEsta = enLista(producto._id)

  function agregarALista() {
    agregar(producto, cantidad)
    setRecienAgregado(true)
  }

  return (
    <div className="pub-contenedor pub-pagina">
      <nav className="pub-migas" aria-label="Ruta">
        <Link to="/catalogo">Catálogo</Link> <span aria-hidden="true">/</span> <span aria-current="page">{producto.nombre}</span>
      </nav>

      <div className="pub-producto">
        <div className="pub-galeria">
          <div className="pub-galeria-principal">
            {fotos.length ? <img src={fotos[foto]} alt={`${producto.nombre}, foto ${foto + 1} de ${fotos.length}`} /> : <SinFoto />}
          </div>
          {fotos.length > 1 && (
            <div className="pub-miniaturas">
              {fotos.map((f, i) => (
                <button
                  key={f}
                  type="button"
                  className={i === foto ? 'activa' : ''}
                  onClick={() => setFoto(i)}
                  aria-label={`Ver foto ${i + 1}`}
                  aria-pressed={i === foto}
                >
                  <img src={f} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pub-producto-info">
          <span className="pub-tipo">{textoTipoProducto(producto)}</span>
          <h1>{producto.nombre}</h1>
          {producto.codigo_producto && <p className="pub-codigo">Código: {producto.codigo_producto}</p>}
          <div className="pub-producto-precio">
            <Precio producto={producto} />
            {producto.precio != null && <span className="pub-nota-iva">+ IVA</span>}
          </div>
          <Disponibilidad producto={producto} />

          {producto.descripcion && <p className="pub-producto-descripcion">{producto.descripcion}</p>}

          <div className="pub-producto-acciones">
            <label className="pub-cantidad">
              <span>Cantidad</span>
              <span className="pub-stepper">
                <button type="button" onClick={() => setCantidad((c) => Math.max(c - 1, 1))} aria-label="Menos">−</button>
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={cantidad}
                  onChange={(e) => setCantidad(Math.min(Math.max(parseInt(e.target.value, 10) || 1, 1), 999))}
                />
                <button type="button" onClick={() => setCantidad((c) => Math.min(c + 1, 999))} aria-label="Más">+</button>
              </span>
            </label>
            <button type="button" className="pub-boton pub-boton-primario pub-boton-grande" onClick={agregarALista}>
              Agregar a mi cotización
            </button>
            {whatsapp && (
              <a href={whatsapp} className="pub-boton pub-boton-whatsapp pub-boton-grande" target="_blank" rel="noopener noreferrer">
                Preguntar por WhatsApp
              </a>
            )}
          </div>

          {(recienAgregado || yaEsta) && (
            <p className="pub-agregado" role="status">
              ✓ {recienAgregado ? 'Agregado a tu cotización.' : 'Este producto ya está en tu cotización.'}{' '}
              <Link to="/cotizar">Ver mi cotización →</Link>
            </p>
          )}
        </div>
      </div>

      {producto.especificaciones?.length > 0 && (
        <section className="pub-ficha" aria-labelledby="titulo-ficha">
          <h2 id="titulo-ficha">Ficha técnica</h2>
          <table>
            <tbody>
              {producto.especificaciones.map((e) => (
                <tr key={e.nombre}>
                  <th scope="row">{e.nombre}</th>
                  <td>{e.valor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}
