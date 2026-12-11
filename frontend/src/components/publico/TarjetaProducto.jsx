import { Link } from 'react-router-dom'
import { usePublico } from '../../hooks/usePublico'
import { pesos } from '../../utils/formato'
import { textoTipoProducto } from '../../utils/categorias'
import { SinFoto } from './Iconos'

export function Precio({ producto }) {
  if (producto.precio == null) return <span className="pub-precio pub-precio-consultar">Precio a consultar</span>
  return <span className="pub-precio">{pesos(producto.precio)}</span>
}

export function Disponibilidad({ producto }) {
  return producto.disponible ? (
    <span className="pub-disponible"><span className="pub-punto" aria-hidden="true" /> Disponible</span>
  ) : (
    <span className="pub-disponible pub-consultar"><span className="pub-punto" aria-hidden="true" /> Consultar disponibilidad</span>
  )
}

export default function TarjetaProducto({ producto }) {
  const { agregar, enLista } = usePublico()
  const agregado = enLista(producto._id)
  const foto = producto.imagenes?.[0]

  return (
    <article className="pub-tarjeta">
      <Link to={`/catalogo/${producto._id}`} className="pub-tarjeta-foto" tabIndex={-1} aria-hidden="true">
        {foto ? <img src={foto} alt="" loading="lazy" /> : <SinFoto />}
        {producto.destacado && <span className="pub-etiqueta-destacado">★ Destacado</span>}
      </Link>
      <div className="pub-tarjeta-cuerpo">
        <span className="pub-tipo">{textoTipoProducto(producto)}</span>
        <h3>
          <Link to={`/catalogo/${producto._id}`}>{producto.nombre}</Link>
        </h3>
        {producto.descripcion && <p className="pub-tarjeta-descripcion">{producto.descripcion}</p>}
        <div className="pub-tarjeta-pie">
          <div>
            <Precio producto={producto} />
            <Disponibilidad producto={producto} />
          </div>
          <button
            type="button"
            className={`pub-boton ${agregado ? 'pub-boton-agregado' : 'pub-boton-secundario'}`}
            onClick={() => agregar(producto)}
            aria-label={agregado ? `${producto.nombre} ya está en tu cotización; agregar otra unidad` : `Agregar ${producto.nombre} a mi cotización`}
          >
            {agregado ? '✓ En cotización' : '+ Cotizar'}
          </button>
        </div>
      </div>
    </article>
  )
}
