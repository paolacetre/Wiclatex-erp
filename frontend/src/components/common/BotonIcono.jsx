import './BotonIcono.css'

// Botón cuadrado con solo un ícono. El nombre aparece al pasar el mouse (o con el teclado)
// y es lo que leen los lectores de pantalla.
// tono: neutro | rojo | azul | verde | whatsapp | peligro
// href: si se pasa, es un enlace (p. ej. abrir WhatsApp) en vez de un botón
export default function BotonIcono({ icono, etiqueta, tono = 'neutro', href, ocupado = false, className = '', ...resto }) {
  const clases = `btn-icono tono-${tono}${className ? ` ${className}` : ''}`
  const contenido = ocupado ? <span className="btn-icono-giro" aria-hidden="true" /> : icono
  if (href) {
    return (
      <a className={clases} href={href} aria-label={etiqueta} data-etiqueta={etiqueta} {...resto}>
        {contenido}
      </a>
    )
  }
  return (
    <button type="button" className={clases} aria-label={etiqueta} data-etiqueta={etiqueta} aria-busy={ocupado || undefined} {...resto}>
      {contenido}
    </button>
  )
}
