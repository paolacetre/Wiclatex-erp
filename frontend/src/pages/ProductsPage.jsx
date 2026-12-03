import ModuleCrud from '../components/common/ModuleCrud'
import { dinero } from '../utils/formato'

const STOCK_MINIMO = 1

const campos = [
  { name: 'nombre', label: 'Nombre', type: 'text', required: true },
  { name: 'codigo_producto', label: 'Código', type: 'text' },
  { name: 'tipo', label: 'Tipo', type: 'select', options: ['Máquina', 'Accesorio'], required: true },
  { name: 'precio', label: 'Precio (sin IVA)', type: 'number', required: true },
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

const columnas = [
  { label: 'Imagen', render: (r) => (r.imagen_url ? <img src={r.imagen_url} alt="" style={{ height: 36 }} /> : null) },
  { label: 'Código', render: (r) => r.codigo_producto, nowrap: true },
  { label: 'Nombre', render: (r) => r.nombre },
  { label: 'Tipo', render: (r) => r.tipo },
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
      // Vacío ('') = quitar el código o la foto: el modelo lo convierte en "sin valor"
      preparar={(d) => ({ ...d, codigo_producto: d.codigo_producto || '', imagen_url: d.imagenes?.[0] || '' })}
    />
  )
}
