// Logotipo en texto de Grupo Empresarial WICLATEX.
// variante "clara" = texto blanco (sobre morado); "oscura" = texto morado (sobre blanco).
export default function Marca({ variante = 'clara', compacta = false, lema = false }) {
  return (
    <div className={`marca marca-${variante} ${compacta ? 'marca-compacta' : ''}`}>
      {!compacta && <span className="marca-grupo">Grupo Empresarial</span>}
      <span className="marca-nombre">
        WICLATEX{compacta && <small className="marca-erp">ERP</small>}
      </span>
      {lema && <span className="marca-lema">Innovación en telas de punto</span>}
      <span className="marca-franja" aria-hidden="true" />
    </div>
  )
}
