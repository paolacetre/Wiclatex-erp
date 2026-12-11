import ModuleCrud from '../components/common/ModuleCrud'
import { dinero } from '../utils/formato'
import { categoriasConocidas, normalizarCategoria } from '../utils/categorias'

const STOCK_MINIMO = 1

const campos = [
  { name: 'nombre', label: 'Nombre', type: 'text', required: true, ancho: true },
  { name: 'codigo_producto', label: 'Código', type: 'text' },
  { name: 'tipo', label: 'Tipo', type: 'select', options: ['Máquina', 'Accesorio'], required: true },
  {
    name: 'categoria',
    label: 'Tipo de accesorio',
    type: 'text',
    required: true,
    mostrarSi: (v) => v.tipo === 'Accesorio',
    sugerencias: categoriasConocidas,
    placeholder: 'Elige o escribe: Agujas, Hilos, Tornillos…'
  },
  { name: 'precio', label: 'Precio (sin IVA)', etiquetaCorta: 'Precio sin IVA', type: 'number', required: true },
  { name: 'stock', label: 'Stock', type: 'number', defecto: 0 },
  { name: 'stock_minimo', label: 'Stock mínimo (avisar al llegar a)', type: 'number', defecto: STOCK_MINIMO },
  { name: 'proveedor', label: 'Proveedor', type: 'text' },
  { name: 'visible_web', label: 'Mostrar en la página web', type: 'checkbox', defecto: true },
  { name: 'destacado', label: 'Destacado en la portada de la web', type: 'checkbox', defecto: false },
  { name: 'imagenes', label: 'Fotos', type: 'images' },
  { name: 'descripcion', label: 'Descripción', type: 'textarea', ancho: true },
  {
    name: 'especificaciones',
    label: 'Ficha técnica (una por línea: "Nombre: valor")',
    type: 'specs',
    placeholder: 'Diámetro: 30"\nGalga: 28\nAlimentadores: 90'
  }
]

function stock(r) {
  const minimo = r.stock_minimo ?? STOCK_MINIMO
  if ((r.stock ?? 0) <= minimo) {
    return (
      <span className="stock-bajo" title={`Stock mínimo: ${minimo}`}>
        <span aria-hidden="true">⚠</span> {r.stock ?? 0} <span className="texto-secundario">(mín. {minimo})</span>
      </span>
    )
  }
  return r.stock
}

// Accesorio con su tipo (Agujas, Hilos…) para reconocerlo de un vistazo
function tipo(r) {
  if (r.tipo !== 'Accesorio') return r.tipo
  return (
    <>
      Accesorio
      {r.categoria ? (
        <span className="mc-etiqueta">{r.categoria}</span>
      ) : (
        <span className="mc-etiqueta tenue" title="Edita el producto para indicar si son agujas, hilos, tornillos…">Sin tipo</span>
      )}
    </>
  )
}

// Botones sobre la tabla: Máquinas / Accesorios y, debajo, cada tipo de accesorio que exista
function filtros(registros) {
  const accesorios = registros.filter((r) => r.tipo === 'Accesorio')
  const tipos = [...new Set(accesorios.map((r) => r.categoria).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'))
  return [
    {
      opciones: [
        { clave: 'Máquina', etiqueta: 'Máquinas', aplica: (r) => r.tipo === 'Máquina' },
        { clave: 'Accesorio', etiqueta: 'Accesorios', aplica: (r) => r.tipo === 'Accesorio' }
      ]
    },
    {
      titulo: 'Accesorios por tipo:',
      opciones: [
        ...tipos.map((t) => ({ clave: `tipo:${t}`, etiqueta: t, aplica: (r) => r.tipo === 'Accesorio' && r.categoria === t })),
        ...(accesorios.some((r) => !r.categoria)
          ? [{ clave: 'tipo:', etiqueta: 'Sin tipo', aplica: (r) => r.tipo === 'Accesorio' && !r.categoria }]
          : [])
      ]
    }
  ]
}

const columnas = [
  { label: 'Imagen', render: (r) => (r.imagen_url ? <img src={r.imagen_url} alt="" style={{ height: 36 }} /> : null) },
  { label: 'Código', render: (r) => r.codigo_producto, nowrap: true },
  { label: 'Nombre', render: (r) => r.nombre },
  { label: 'Tipo', render: tipo, nowrap: true },
  { label: 'Precio', render: (r) => dinero(r.precio), nowrap: true },
  { label: 'Stock', render: stock, nowrap: true },
  {
    label: 'Web',
    render: (r) =>
      r.visible_web === false ? (
        <span className="texto-secundario">Oculto</span>
      ) : (
        <span title={r.destacado ? 'Visible y destacado en la portada' : 'Visible en el catálogo'}>
          🌐 Visible{r.destacado ? ' · ★' : ''}
        </span>
      ),
    nowrap: true
  },
  { label: 'Proveedor', render: (r) => r.proveedor }
]

export default function ProductsPage() {
  return (
    <ModuleCrud
      titulo="Productos"
      singular="producto"
      endpoint="/products"
      campos={campos}
      columnas={columnas}
      filtros={filtros}
      // Vacío ('') = quitar el código o la foto: el modelo lo convierte en "sin valor".
      // El tipo de accesorio se escribe igual que uno existente ("aguja" → "Agujas") para no duplicarlo
      preparar={(d, { registros }) => ({
        ...d,
        codigo_producto: d.codigo_producto || '',
        imagen_url: d.imagenes?.[0] || '',
        categoria: d.tipo === 'Accesorio' ? normalizarCategoria(d.categoria, categoriasConocidas(registros)) : ''
      })}
    />
  )
}
