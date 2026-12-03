import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePublico } from '../../hooks/usePublico'
import { useTitulo } from '../../hooks/useTitulo'
import { obtenerCatalogo } from '../../services/publico'
import { enlaceWhatsApp } from '../../utils/contacto'
import TarjetaProducto from '../../components/publico/TarjetaProducto'
import { Tejido } from '../../components/publico/Iconos'

const ICONOS_SERVICIO = ['⚙️', '🏭', '🔧', '📚', '🎨', '🚚']

export default function InicioPage() {
  useTitulo(null)
  const { sitio } = usePublico()
  const [productos, setProductos] = useState(null)

  useEffect(() => {
    obtenerCatalogo().then(setProductos).catch(() => setProductos([]))
  }, [])

  const destacados = productos ? (productos.some((p) => p.destacado) ? productos.filter((p) => p.destacado) : productos).slice(0, 4) : []
  const whatsapp = enlaceWhatsApp(sitio.empresa?.whatsapp, 'Hola, quiero una cotización.')
  const servicios = sitio.web.servicios || []

  return (
    <>
      <section className="pub-hero">
        <div className="pub-contenedor pub-hero-fila">
          <div className="pub-hero-texto">
            <p className="pub-hero-antetitulo">{sitio.empresa?.nombre || 'WICLATEX'}</p>
            <h1>{sitio.web.titulo}</h1>
            {sitio.web.subtitulo && <p className="pub-hero-subtitulo">{sitio.web.subtitulo}</p>}
            <div className="pub-hero-acciones">
              <Link to="/catalogo" className="pub-boton pub-boton-primario pub-boton-grande">Ver catálogo</Link>
              <Link to="/cotizar" className="pub-boton pub-boton-claro pub-boton-grande">Solicitar cotización</Link>
            </div>
          </div>
          <div className="pub-hero-arte">
            <Tejido />
          </div>
        </div>
      </section>

      {servicios.length > 0 && (
        <section className="pub-seccion" aria-labelledby="titulo-servicios">
          <div className="pub-contenedor">
            <h2 id="titulo-servicios" className="pub-titulo-seccion">Lo que hacemos</h2>
            <div className="pub-servicios">
              {servicios.map((s, i) => (
                <div className="pub-servicio" key={s.titulo}>
                  <span className="pub-servicio-icono" aria-hidden="true">{ICONOS_SERVICIO[i % ICONOS_SERVICIO.length]}</span>
                  <h3>{s.titulo}</h3>
                  {s.texto && <p>{s.texto}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {destacados.length > 0 && (
        <section className="pub-seccion pub-seccion-alterna" aria-labelledby="titulo-destacados">
          <div className="pub-contenedor">
            <div className="pub-seccion-cabecera">
              <h2 id="titulo-destacados" className="pub-titulo-seccion">
                {productos.some((p) => p.destacado) ? 'Productos destacados' : 'Nuestros productos'}
              </h2>
              <Link to="/catalogo" className="pub-enlace-flecha">Ver todo el catálogo →</Link>
            </div>
            <div className="pub-grilla">
              {destacados.map((p) => <TarjetaProducto key={p._id} producto={p} />)}
            </div>
          </div>
        </section>
      )}

      {sitio.web.quienes_somos && (
        <section className="pub-seccion" aria-labelledby="titulo-nosotros">
          <div className="pub-contenedor pub-nosotros">
            <h2 id="titulo-nosotros" className="pub-titulo-seccion">Quiénes somos</h2>
            <p>{sitio.web.quienes_somos}</p>
          </div>
        </section>
      )}

      <section className="pub-cta">
        <div className="pub-contenedor pub-cta-fila">
          <div>
            <h2>¿Necesitas una cotización?</h2>
            <p>Cuéntanos qué máquina o accesorio buscas y te respondemos pronto.</p>
          </div>
          <div className="pub-cta-acciones">
            <Link to="/cotizar" className="pub-boton pub-boton-primario pub-boton-grande">Solicitar cotización</Link>
            {whatsapp && (
              <a href={whatsapp} className="pub-boton pub-boton-claro pub-boton-grande" target="_blank" rel="noopener noreferrer">
                Escribir por WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
