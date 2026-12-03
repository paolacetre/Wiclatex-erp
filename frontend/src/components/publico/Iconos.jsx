// Íconos e ilustraciones de la página pública (SVG propios, sin librerías)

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

// Malla de puntos de tejido (filas de "V") con los colores de la marca: decoración de la portada
export function Tejido({ columnas = 9, filas = 7 }) {
  const ancho = 26
  const alto = 22
  const COLORES = ['#F54A1B', '#0097D8', '#0FA958']
  const puntos = []
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      // Algunas puntadas de color forman una franja diagonal, el resto blancas y suaves
      const diagonal = (c + f) % 7
      const color = diagonal < 3 ? COLORES[diagonal] : '#FFFFFF'
      const opacidad = diagonal < 3 ? 0.95 : 0.22
      const x = c * ancho + 4
      const y = f * alto + 4
      puntos.push(
        <path
          key={`${f}-${c}`}
          d={`M${x} ${y} L${x + ancho / 2 - 2} ${y + alto - 4} M${x + ancho - 4} ${y} L${x + ancho / 2 + 2} ${y + alto - 4}`}
          stroke={color}
          strokeOpacity={opacidad}
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
      )
    }
  }
  return (
    <svg className="pub-tejido" viewBox={`0 0 ${columnas * ancho + 8} ${filas * alto + 8}`} aria-hidden="true" focusable="false">
      {puntos}
    </svg>
  )
}

// Sin foto: la "W" de la marca sobre fondo suave
export function SinFoto() {
  return (
    <div className="pub-sin-foto" aria-label="Producto sin foto" role="img">
      <svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true">
        <polyline points="10,14 17,33 24,20 31,33 38,14" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>Foto próximamente</span>
    </div>
  )
}
