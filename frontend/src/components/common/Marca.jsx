import Simbolo from './Simbolo'

// Logotipo de Grupo Empresarial WICLATEX: símbolo de colores + nombre (+ lema), como el logo oficial.
// variante "clara" = texto blanco (sobre morado); "oscura" = texto morado (sobre blanco).
// vertical: símbolo arriba y el texto centrado debajo (igual que el logo); si no, símbolo a la izquierda.
// compacta: solo "WICLATEX ERP" junto al símbolo (barra superior del sistema).
// El tamaño se controla con font-size en el contenedor: todo está medido en em.
export default function Marca({ variante = 'clara', vertical = false, compacta = false, lema = false }) {
  const clases = ['marca', `marca-${variante}`, vertical ? 'marca-vertical' : 'marca-horizontal', compacta && 'marca-compacta']
    .filter(Boolean)
    .join(' ')

  return (
    <span className={clases}>
      <Simbolo className="marca-simbolo" />
      <span className="marca-texto">
        {!compacta && <span className="marca-grupo">Grupo Empresarial</span>}
        <span className="marca-nombre">
          WICLATEX{compacta && <small className="marca-erp">ERP</small>}
        </span>
        {lema && <span className="marca-lema">Innovación en telas de punto</span>}
      </span>
    </span>
  )
}
