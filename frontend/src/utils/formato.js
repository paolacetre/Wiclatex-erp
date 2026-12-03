const LOCALE = 'es-CO'
const DIA = 24 * 60 * 60 * 1000

// Las fechas de formulario (sin hora) se guardan como medianoche UTC.
// Si se muestran en hora local (UTC-5) salen con un día menos, por eso esas se muestran en UTC.
const esSoloFecha = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) || /T00:00:00(\.000)?Z$/.test(s)

export function fecha(v, opciones = {}) {
  if (!v) return null
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString(LOCALE, { ...(esSoloFecha(String(v)) ? { timeZone: 'UTC' } : {}), ...opciones })
}

export const dinero = (v) =>
  `$${Number(v || 0).toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const numero = (v) => Number(v || 0).toLocaleString(LOCALE)

// 1.250.000 → "1,3 M" (para ejes y tarjetas)
export const compacto = (v) =>
  Number(v || 0).toLocaleString(LOCALE, { notation: 'compact', maximumFractionDigits: 1 })

export const dineroCompacto = (v) => (Math.abs(Number(v || 0)) < 10000 ? dinero(v) : `$${compacto(v)}`)

// Días desde hoy hasta una fecha de formulario (negativo = ya pasó)
export function diasHasta(v) {
  const d = new Date(v)
  const n = new Date()
  const hoy = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())
  const objetivo = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  return Math.round((objetivo - hoy) / DIA)
}

export function textoDias(dias) {
  if (dias === 0) return 'hoy'
  if (dias === 1) return 'mañana'
  if (dias === -1) return 'ayer'
  return dias > 0 ? `en ${dias} días` : `hace ${-dias} días`
}

// Fecha local de hoy en formato de <input type="date">
export function hoyISO() {
  const n = new Date()
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`
}

// "2026-12" → "dic 26"
export function mesCorto(clave) {
  const [y, m] = clave.split('-').map(Number)
  const mes = new Date(y, m - 1, 1).toLocaleDateString(LOCALE, { month: 'short' }).replace('.', '')
  return `${mes} ${String(y).slice(2)}`
}

// "2026-05" → "Mayo de 2026"
export function mesLargo(clave) {
  const [y, m] = clave.split('-').map(Number)
  const texto = new Date(y, m - 1, 1).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

const SIGLAS_DOCUMENTO = {
  NIT: 'NIT',
  'Cédula de ciudadanía': 'CC',
  'Cédula de extranjería': 'CE',
  Pasaporte: 'Pasaporte'
}

// { tipo_documento: 'NIT', numero_documento: '900123456', digito_verificacion: '7' } → "NIT 900.123.456-7"
export function documento(c) {
  if (!c?.numero_documento) return null
  const sigla = SIGLAS_DOCUMENTO[c.tipo_documento] || c.tipo_documento || ''
  const numero = /^\d+$/.test(c.numero_documento)
    ? Number(c.numero_documento).toLocaleString(LOCALE)
    : c.numero_documento
  return `${sigla} ${numero}${c.digito_verificacion ? `-${c.digito_verificacion}` : ''}`.trim()
}

// Para ejes: "$0", "$25 M", "$1,5 mil"
export const ejeDinero = (v) => `$${compacto(v)}`

// Pesos colombianos sin decimales cuando son enteros: 4500000 → "$4.500.000"
export function pesos(v) {
  const n = Number(v || 0)
  const dec = Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2
  return `$${n.toLocaleString(LOCALE, { minimumFractionDigits: dec, maximumFractionDigits: dec })}`
}
