// Íconos e ilustraciones de la página pública (SVG propios, sin librerías)
import Simbolo from '../common/Simbolo'

export function IconoChat({ tamano = 22 }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 2.5c-5.25 0-9.5 3.86-9.5 8.62 0 2.55 1.22 4.84 3.17 6.42L5 21.5l4.2-2.1c.9.22 1.84.34 2.8.34 5.25 0 9.5-3.86 9.5-8.62S17.25 2.5 12 2.5Zm-4 9.9a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z"
      />
    </svg>
  )
}

// Sin foto: el símbolo del logo en tono suave
export function SinFoto() {
  return (
    <div className="pub-sin-foto" aria-label="Producto sin foto" role="img">
      <Simbolo monocromo />
      <span>Foto próximamente</span>
    </div>
  )
}
