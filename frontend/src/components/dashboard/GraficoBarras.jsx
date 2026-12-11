import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LabelList } from 'recharts'
import './GraficoBarras.css'

// Una sola serie → un solo color (azul corporativo). Texto siempre en tonos de texto, nunca en el color de la barra.
// Colores del tema (variables CSS de App.css): cambian solos en el modo oscuro
const AZUL = 'var(--wx-azul)'
const GRILLA = 'var(--wx-grilla)'
const EJE = 'var(--wx-texto-2)'
const TEXTO = 'var(--wx-texto)'

const identidad = (v) => v

function Detalle({ active, payload, label, etiquetaValor, formatoValor, formatoTitulo, extra }) {
  if (!active || !payload?.length) return null
  const fila = payload[0].payload
  return (
    <div className="graf-tooltip">
      <div className="graf-tooltip-titulo">{formatoTitulo(label)}</div>
      <div className="graf-tooltip-fila">
        <span className="graf-muestra" aria-hidden="true" />
        {etiquetaValor}: <strong>{formatoValor(payload[0].value)}</strong>
      </div>
      {extra && <div className="graf-tooltip-extra">{extra(fila)}</div>}
    </div>
  )
}

export default function GraficoBarras({
  titulo,
  subtitulo,
  datos,
  categoria,
  valor,
  etiquetaCategoria,
  etiquetaValor,
  formatoValor = identidad,
  formatoEje,
  formatoCategoria = identidad, // texto corto para el eje
  formatoTitulo, // texto completo para el tooltip y la tabla
  horizontal = false,
  extra,
  vacio = 'Todavía no hay datos para mostrar.',
  className = ''
}) {
  const titulo_ = formatoTitulo || formatoCategoria
  const hayDatos = datos.some((d) => Number(d[valor]) > 0)
  const alto = horizontal ? Math.max(150, datos.length * 40 + 20) : 260
  const descripcion = `${titulo}. ${datos.map((d) => `${titulo_(d[categoria])}: ${formatoValor(d[valor])}`).join('; ')}`

  const tooltip = (
    <Tooltip
      cursor={{ fill: 'rgba(0, 151, 216, 0.08)' }}
      content={
        <Detalle etiquetaValor={etiquetaValor} formatoValor={formatoValor} formatoTitulo={titulo_} extra={extra} />
      }
    />
  )

  return (
    <section className={`panel grafico ${className}`}>
      <h2>{titulo}</h2>
      {subtitulo && <p className="grafico-sub">{subtitulo}</p>}

      {!hayDatos ? (
        <div className="grafico-vacio" style={{ height: alto }}>{vacio}</div>
      ) : (
        <div role="img" aria-label={descripcion}>
          <ResponsiveContainer width="100%" height={alto}>
            {horizontal ? (
              <BarChart data={datos} layout="vertical" margin={{ top: 4, right: 64, bottom: 4, left: 4 }}>
                <XAxis type="number" hide domain={[0, 'dataMax']} />
                <YAxis
                  type="category"
                  dataKey={categoria}
                  width={165}
                  tickLine={false}
                  axisLine={{ stroke: GRILLA }}
                  tick={{ fill: EJE, fontSize: 12 }}
                  tickFormatter={formatoCategoria}
                />
                {tooltip}
                <Bar dataKey={valor} fill={AZUL} radius={[0, 4, 4, 0]} maxBarSize={24} isAnimationActive={false}>
                  <LabelList dataKey={valor} position="right" formatter={formatoValor} fill={TEXTO} fontSize={12} />
                </Bar>
              </BarChart>
            ) : (
              <BarChart data={datos} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke={GRILLA} />
                <XAxis
                  dataKey={categoria}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--wx-borde-fuerte)' }}
                  tick={{ fill: EJE, fontSize: 12 }}
                  tickFormatter={formatoCategoria}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: EJE, fontSize: 12 }}
                  tickFormatter={formatoEje || formatoValor}
                  width={72}
                  allowDecimals={false}
                />
                {tooltip}
                <Bar dataKey={valor} fill={AZUL} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}

      <details className="grafico-datos">
        <summary>Ver datos en tabla</summary>
        <table className="tabla">
          <thead>
            <tr>
              <th>{etiquetaCategoria}</th>
              <th className="num">{etiquetaValor}</th>
              {extra && <th className="num">Detalle</th>}
            </tr>
          </thead>
          <tbody>
            {datos.map((d) => (
              <tr key={d[categoria]}>
                <td>{titulo_(d[categoria])}</td>
                <td className="num">{formatoValor(d[valor])}</td>
                {extra && <td className="num">{extra(d)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
