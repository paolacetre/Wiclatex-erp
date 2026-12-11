// Tipos de accesorio (Agujas, Hilos, Tornillos…): se sugieren en el formulario de productos,
// pero se puede escribir uno nuevo y desde ahí también queda como sugerencia.
export const CATEGORIAS_ACCESORIO = [
  'Agujas',
  'Hilos',
  'Tornillos',
  'Platinas',
  'Levas',
  'Alimentadores',
  'Correas',
  'Lubricantes',
  'Herramientas',
  'Repuestos'
]

const clave = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

// Sugeridas + las que ya se usan en los productos, sin repetir
export function categoriasConocidas(productos = []) {
  const lista = [...CATEGORIAS_ACCESORIO]
  const usadas = []
  for (const p of productos) {
    const c = p.categoria
    if (c && ![...lista, ...usadas].some((x) => clave(x) === clave(c))) usadas.push(c)
  }
  return [...lista, ...usadas.sort((a, b) => a.localeCompare(b, 'es'))]
}

// "aguja", "AGUJAS" o "agujas " → "Agujas" (la forma que ya existe); uno nuevo queda con mayúscula inicial
export function normalizarCategoria(texto, conocidas = CATEGORIAS_ACCESORIO) {
  const limpio = String(texto || '').replace(/\s+/g, ' ').trim()
  if (!limpio) return ''
  const k = clave(limpio)
  const existente = conocidas.find((c) => {
    const kc = clave(c)
    return kc === k || kc === `${k}s` || kc === `${k}es` || k === `${kc}s` || k === `${kc}es`
  })
  return existente || limpio.charAt(0).toLocaleUpperCase('es') + limpio.slice(1)
}

// "Máquina" o "Accesorio · Agujas"
export function textoTipoProducto(producto) {
  if (!producto) return ''
  return producto.tipo === 'Accesorio' && producto.categoria ? `Accesorio · ${producto.categoria}` : producto.tipo
}
