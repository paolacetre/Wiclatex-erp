import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePublico } from '../../hooks/usePublico'
import { useTitulo } from '../../hooks/useTitulo'
import { enviarSolicitud, textoErrorPublico } from '../../services/publico'
import { enlaceWhatsApp } from '../../utils/contacto'
import { SinFoto } from '../../components/publico/Iconos'

const TIPOS_DOCUMENTO = ['NIT', 'Cédula de ciudadanía', 'Cédula de extranjería', 'Pasaporte']
const VACIO = {
  nombre: '',
  empresa: '',
  tipo_documento: 'NIT',
  numero_documento: '',
  telefono: '',
  email: '',
  ciudad: '',
  mensaje: '',
  acepta_datos: false,
  sitio_web: '' // trampa para robots (invisible)
}

function validar(f, hayProductos) {
  if (f.nombre.trim().length < 2) return 'Escribe tu nombre'
  if (f.telefono.replace(/\D/g, '').length < 7) return 'Escribe un celular o teléfono válido'
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return 'El correo no es válido'
  if (!hayProductos && f.mensaje.trim().length < 5) return 'Cuéntanos qué necesitas o agrega productos desde el catálogo'
  if (!f.acepta_datos) return 'Debes autorizar el tratamiento de tus datos para que podamos responderte'
  return ''
}

export default function CotizarPage() {
  useTitulo('Solicitar cotización')
  const { sitio, lista, cambiarCantidad, quitar, vaciar } = usePublico()
  const [f, setF] = useState(VACIO)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviada, setEnviada] = useState(null)

  const empresa = sitio.empresa?.nombre || 'WICLATEX'
  const campo = (nombre) => (e) => setF((x) => ({ ...x, [nombre]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function enviar(e) {
    e.preventDefault()
    const problema = validar(f, lista.length > 0)
    if (problema) return setError(problema)
    setError('')
    setEnviando(true)
    try {
      await enviarSolicitud({
        ...f,
        numero_documento: f.numero_documento.trim(),
        productos: lista.map((x) => ({ producto: x._id, cantidad: x.cantidad }))
      })
      setEnviada({ nombre: f.nombre.trim().split(/\s+/)[0], telefono: f.telefono })
      vaciar()
      setF(VACIO)
      window.scrollTo(0, 0)
    } catch (err) {
      setError(textoErrorPublico(err, 'No se pudo enviar tu solicitud. Intenta de nuevo.'))
    } finally {
      setEnviando(false)
    }
  }

  const whatsapp = enlaceWhatsApp(sitio.empresa?.whatsapp, 'Hola, acabo de enviar una solicitud de cotización desde la página web.')

  if (enviada) {
    return (
      <div className="pub-contenedor pub-pagina">
        <div className="pub-exito" role="status">
          <div className="pub-exito-icono" aria-hidden="true">✓</div>
          <h1>¡Gracias, {enviada.nombre}! Recibimos tu solicitud</h1>
          <p>Te contactaremos pronto al <strong>{enviada.telefono}</strong> con tu cotización.</p>
          <div className="pub-exito-acciones">
            {whatsapp && (
              <a href={whatsapp} className="pub-boton pub-boton-whatsapp" target="_blank" rel="noopener noreferrer">
                ¿Es urgente? Escríbenos por WhatsApp
              </a>
            )}
            <Link to="/catalogo" className="pub-boton pub-boton-secundario">Volver al catálogo</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pub-contenedor pub-pagina">
      <h1 className="pub-titulo-pagina">Solicitar cotización</h1>
      <p className="pub-intro">Déjanos tus datos y te enviamos la cotización. No tiene ningún costo ni compromiso.</p>

      <div className="pub-cotizar">
        <section className="pub-panel" aria-labelledby="titulo-lista">
          <h2 id="titulo-lista">Productos a cotizar</h2>
          {lista.length === 0 ? (
            <div className="pub-lista-vacia">
              <p>Todavía no has agregado productos.</p>
              <p className="pub-texto-suave">Puedes elegirlos en el catálogo o simplemente contarnos qué necesitas en el mensaje.</p>
              <Link to="/catalogo" className="pub-boton pub-boton-secundario">Ir al catálogo</Link>
            </div>
          ) : (
            <>
              <ul className="pub-lista">
                {lista.map((x) => (
                  <li key={x._id}>
                    <div className="pub-lista-foto">{x.imagen ? <img src={x.imagen} alt="" /> : <SinFoto />}</div>
                    <div className="pub-lista-nombre">
                      <Link to={`/catalogo/${x._id}`}>{x.nombre}</Link>
                      {x.codigo && <span className="pub-texto-suave">Código {x.codigo}</span>}
                    </div>
                    <span className="pub-stepper pub-stepper-chico">
                      <button type="button" onClick={() => cambiarCantidad(x._id, x.cantidad - 1)} aria-label={`Menos ${x.nombre}`}>−</button>
                      <input
                        type="number"
                        min="1"
                        max="999"
                        value={x.cantidad}
                        aria-label={`Cantidad de ${x.nombre}`}
                        onChange={(e) => cambiarCantidad(x._id, e.target.value)}
                      />
                      <button type="button" onClick={() => cambiarCantidad(x._id, x.cantidad + 1)} aria-label={`Más ${x.nombre}`}>+</button>
                    </span>
                    <button type="button" className="pub-quitar" onClick={() => quitar(x._id)} aria-label={`Quitar ${x.nombre}`}>✕</button>
                  </li>
                ))}
              </ul>
              <Link to="/catalogo" className="pub-enlace-flecha">+ Agregar más productos</Link>
            </>
          )}
        </section>

        <form className="pub-panel pub-formulario" onSubmit={enviar} noValidate>
          <h2>Tus datos</h2>

          <div className="pub-campos-2">
            <div className="pub-campo">
              <label htmlFor="s-nombre">Nombre *</label>
              <input id="s-nombre" value={f.nombre} onChange={campo('nombre')} autoComplete="name" required maxLength={120} />
            </div>
            <div className="pub-campo">
              <label htmlFor="s-empresa">Empresa <span className="pub-opcional">(opcional)</span></label>
              <input id="s-empresa" value={f.empresa} onChange={campo('empresa')} autoComplete="organization" maxLength={160} />
            </div>
            <div className="pub-campo">
              <label htmlFor="s-telefono">Celular / WhatsApp *</label>
              <input id="s-telefono" type="tel" value={f.telefono} onChange={campo('telefono')} autoComplete="tel" placeholder="Ej.: 300 123 4567" required maxLength={30} />
            </div>
            <div className="pub-campo">
              <label htmlFor="s-email">Correo <span className="pub-opcional">(opcional)</span></label>
              <input id="s-email" type="email" value={f.email} onChange={campo('email')} autoComplete="email" maxLength={160} />
            </div>
            <div className="pub-campo">
              <label htmlFor="s-ciudad">Ciudad <span className="pub-opcional">(opcional)</span></label>
              <input id="s-ciudad" value={f.ciudad} onChange={campo('ciudad')} autoComplete="address-level2" maxLength={80} />
            </div>
            <div className="pub-campo">
              <label htmlFor="s-documento">NIT o cédula <span className="pub-opcional">(opcional)</span></label>
              <div className="pub-documento">
                <select aria-label="Tipo de documento" value={f.tipo_documento} onChange={campo('tipo_documento')}>
                  {TIPOS_DOCUMENTO.map((t) => <option key={t} value={t}>{t === 'Cédula de ciudadanía' ? 'CC' : t === 'Cédula de extranjería' ? 'CE' : t}</option>)}
                </select>
                <input id="s-documento" value={f.numero_documento} onChange={campo('numero_documento')} inputMode="numeric" maxLength={30} />
              </div>
            </div>
          </div>

          <div className="pub-campo">
            <label htmlFor="s-mensaje">
              {lista.length ? 'Mensaje' : '¿Qué necesitas? *'} {lista.length > 0 && <span className="pub-opcional">(opcional)</span>}
            </label>
            <textarea
              id="s-mensaje"
              rows={4}
              value={f.mensaje}
              onChange={campo('mensaje')}
              maxLength={2000}
              placeholder="Ej.: necesito una máquina circular para jersey, con instalación en Medellín."
            />
          </div>

          {/* Trampa para robots: invisible para personas */}
          <div className="pub-trampa" aria-hidden="true">
            <label htmlFor="s-sitio">No llenar este campo</label>
            <input id="s-sitio" tabIndex={-1} autoComplete="off" value={f.sitio_web} onChange={campo('sitio_web')} />
          </div>

          <label className="pub-autorizo">
            <input type="checkbox" checked={f.acepta_datos} onChange={campo('acepta_datos')} />
            <span>
              Autorizo a {empresa} a usar estos datos solo para responder mi solicitud, según la Ley 1581 de 2012 de protección de datos personales.
            </span>
          </label>

          {error && <p className="pub-error" role="alert">⚠ {error}</p>}

          <button type="submit" className="pub-boton pub-boton-primario pub-boton-grande pub-boton-ancho" disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar solicitud'}
          </button>
        </form>
      </div>
    </div>
  )
}
