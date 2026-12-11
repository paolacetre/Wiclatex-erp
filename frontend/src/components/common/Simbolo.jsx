// Símbolo del logotipo de Grupo Empresarial WICLATEX: dos trazos en forma de gancho,
// simétricos, en los cuatro colores del logo. Las mismas coordenadas están en public/favicon.svg,
// public/offline.html, los íconos de public/icons, el PDF de cotización y el logo de los correos.
const COLORES_SIMBOLO = { naranja: '#F6A21D', rojo: '#E63A2E', azul: '#1BA6D9', verde: '#2EB34B' }

// Orden de dibujo: el rojo y el azul van encima de las esquinas donde se unen
const TRAZOS = [
  ['naranja', '-27,-30 -40,-43 -40,57'],
  ['verde', '27,30 40,43 40,-57'],
  ['rojo', '-40,57 13,4'],
  ['azul', '40,-57 -13,-4']
]

// monocromo: todos los trazos en el color del texto (currentColor)
export default function Simbolo({ monocromo = false, className }) {
  return (
    <svg className={className} viewBox="-48 -65 96 130" aria-hidden="true" focusable="false">
      <g fill="none" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
        {TRAZOS.map(([color, puntos]) => (
          <polyline key={color} points={puntos} stroke={monocromo ? 'currentColor' : COLORES_SIMBOLO[color]} />
        ))}
      </g>
    </svg>
  )
}
