# 📦 Sistema de Gestión de Productos - WiclaTeX ERP

## 🎯 Características Implementadas

### Backend

#### Modelo de Producto Mejorado (`Product.js`)
- ✅ **Información básica**: tipo, nombre, referencia, categoría
- ✅ **Detalles técnicos**: modelo, especificaciones, descripción
- ✅ **Precio e inventario**: precio, stock, stockMinimo
- ✅ **Gestión de imágenes**: imagenURL, array de imágenes con Cloudinary
- ✅ **Variantes**: tallas y colores para productos textiles
- ✅ **Estados**: activo, inactivo, agotado
- ✅ **Disponibilidad automática**: disponible, bajo_stock, agotado
- ✅ **Métricas**: ventasTotales
- ✅ **Auditoría**: creadoPor, actualizadoPor, timestamps
- ✅ **Virtual para código**: generación automática si no hay referencia
- ✅ **Índices optimizados**: búsqueda de texto, categoría, tipo
- ✅ **Métodos**: actualizarStock(), registrarVenta()

#### Controlador Mejorado (`productController.js`)
- ✅ **list()**: Listado con filtros opcionales (categoría, tipo, estado, disponibilidad, búsqueda)
- ✅ **getById()**: Obtener producto con populate de auditoría
- ✅ **create()**: Crear producto con validaciones completas
- ✅ **update()**: Actualizar con validaciones y auditoría
- ✅ **remove()**: Eliminar producto
- ✅ **updateStock()**: Actualizar stock (sumar/restar)
- ✅ **getLowStock()**: Obtener productos con stock bajo
- ✅ **Manejo de errores**: Validación Mongoose, duplicados, errores genéricos

#### Rutas (`productRoutes.js`)
```
GET    /api/products              - Listar todos los productos (con filtros)
GET    /api/products/low-stock    - Productos con stock bajo
GET    /api/products/:id          - Obtener producto por ID
POST   /api/products              - Crear nuevo producto
PUT    /api/products/:id          - Actualizar producto
PUT    /api/products/:id/stock    - Actualizar solo stock
DELETE /api/products/:id          - Eliminar producto
```

### Frontend

#### Servicio de Productos (`productService.js`)
- ✅ **getAll(filters)**: Obtener productos con filtros
- ✅ **getById(id)**: Obtener producto por ID
- ✅ **create(data)**: Crear producto
- ✅ **update(id, data)**: Actualizar producto
- ✅ **delete(id)**: Eliminar producto
- ✅ **updateStock(id, cantidad, operacion)**: Actualizar stock
- ✅ **getLowStock()**: Obtener productos con stock bajo

#### Componentes

**ProductsPage.jsx**
- ✅ Vista en Grid y Lista
- ✅ Búsqueda en tiempo real
- ✅ Filtros por categoría, estado, disponibilidad
- ✅ Paginación
- ✅ Permisos de usuario integrados
- ✅ Conexión con backend real
- ✅ Manejo de errores con SweetAlert2

**ProductModal.jsx**
- ✅ Formulario completo con validaciones
- ✅ Campos: nombre, referencia, tipo, categoría, modelo, especificaciones, precio, stock, descripción, estado
- ✅ Validación en tiempo real
- ✅ Modo crear/editar
- ✅ Placeholder para subida de imágenes (Cloudinary pendiente)
- ✅ Manejo de errores detallado

**ProductDetailModal.jsx**
- ✅ Vista detallada del producto
- ✅ Información completa: básica, inventario, variantes, descripción
- ✅ Estados visuales con colores
- ✅ Métricas de ventas
- ✅ Información de auditoría
- ✅ Botón de edición integrado

## 🚀 Uso

### Backend

#### 1. Poblar Base de Datos con Productos de Ejemplo
```bash
cd backend
node scripts/poblar_productos.js
```

Este script:
- Conecta a MongoDB
- Pregunta si desea limpiar la colección
- Inserta 15 productos de ejemplo:
  - Máquinas industriales (9)
  - Accesorios (5)
  - Repuestos (1)
- Muestra estadísticas detalladas

#### 2. Iniciar Servidor
```bash
cd backend
node index.js
```

### Frontend

#### 1. Acceder a la Página de Productos
```
http://localhost:5173/products
```

#### 2. Funcionalidades Disponibles

**Crear Producto:**
1. Clic en "Nuevo Producto"
2. Llenar formulario (campos marcados con * son obligatorios)
3. Guardar

**Editar Producto:**
1. Clic en ícono de editar (lápiz) o en "Editar" en vista detallada
2. Modificar campos
3. Actualizar

**Ver Detalles:**
- Clic en ícono de ojo o en la tarjeta del producto

**Eliminar Producto:**
1. Clic en ícono de papelera
2. Confirmar eliminación

**Filtrar:**
- Búsqueda por texto: nombre, código, categoría
- Filtros por: categoría, estado, disponibilidad
- Cambiar vista: Grid/Lista

## 📊 Modelo de Datos

### Esquema Product

```javascript
{
  tipo: String,              // "maquina" | "accesorio"
  nombre: String,            // Nombre del producto
  referencia: String,        // Referencia única (opcional)
  categoria: String,         // "textil" | "accesorio" | "repuesto" | "otro"
  
  modelo: String,            // Modelo del producto
  especificaciones: String,  // Especificaciones técnicas
  descripcion: String,       // Descripción detallada
  
  precio: Number,            // Precio del producto
  stock: Number,             // Stock actual
  stockMinimo: Number,       // Stock mínimo para alerta
  
  imagenURL: String,         // URL de imagen principal
  imagenes: [{               // Array de imágenes
    url: String,
    publicId: String,
    esPrincipal: Boolean
  }],
  
  tallas: [String],          // Tallas disponibles
  colores: [String],         // Colores disponibles
  
  estado: String,            // "activo" | "inactivo" | "agotado"
  disponibilidad: String,    // "disponible" | "bajo_stock" | "agotado" (auto)
  
  ventasTotales: Number,     // Total de ventas
  
  creadoPor: ObjectId,       // Referencia a User
  actualizadoPor: ObjectId,  // Referencia a User
  
  timestamps: true           // createdAt, updatedAt
}
```

### Virtuals

- **codigo**: Genera código automático si no hay referencia
  - Formato: `{TIPO}-{ID}` (ej: `MAQ-5F8E2A`, `ACC-3B4C1D`)

### Middleware Pre-save

Actualiza automáticamente `disponibilidad` basado en `stock`:
- `stock === 0` → `"agotado"`
- `stock <= stockMinimo` → `"bajo_stock"`
- `stock > stockMinimo` → `"disponible"`

## 🔍 Ejemplos de Uso de la API

### Listar Productos con Filtros
```javascript
GET /api/products?categoria=textil&estado=activo&search=máquina

Response:
{
  success: true,
  data: [...],
  total: 10
}
```

### Crear Producto
```javascript
POST /api/products
{
  "nombre": "Máquina de Coser Industrial",
  "tipo": "maquina",
  "categoria": "textil",
  "precio": 2500000,
  "stock": 15,
  "stockMinimo": 5,
  "descripcion": "Máquina profesional para trabajos pesados"
}

Response:
{
  success: true,
  message: "Producto creado exitosamente",
  data: { ... }
}
```

### Actualizar Stock
```javascript
PUT /api/products/:id/stock
{
  "cantidad": 5,
  "operacion": "sumar"  // o "restar"
}

Response:
{
  success: true,
  message: "Stock actualizado exitosamente",
  data: { ... }
}
```

### Obtener Productos con Stock Bajo
```javascript
GET /api/products/low-stock

Response:
{
  success: true,
  data: [...],
  total: 3
}
```

## ⚠️ Validaciones

### Backend
- ✅ Nombre obligatorio (mín. 2 caracteres)
- ✅ Precio obligatorio (>= 0)
- ✅ Stock no negativo
- ✅ Referencia única (si se proporciona)
- ✅ Tipo válido (maquina/accesorio)
- ✅ Categoría válida (textil/accesorio/repuesto/otro)
- ✅ Estado válido (activo/inactivo/agotado)

### Frontend
- ✅ Validación en tiempo real
- ✅ Mensajes de error claros
- ✅ Campos obligatorios marcados con *
- ✅ Validación de números (precio, stock)
- ✅ Longitud mínima de caracteres

## 🎨 Características UX/UI

### ProductsPage
- ✅ Diseño responsive
- ✅ Vista Grid (tarjetas) y Lista (tabla)
- ✅ Indicadores visuales de estado
- ✅ Badges de disponibilidad con colores
- ✅ Iconos intuitivos
- ✅ Loading states
- ✅ Paginación clara
- ✅ Filtros colapsables

### ProductModal
- ✅ Formulario organizado en secciones
- ✅ Iconos en inputs
- ✅ Validación visual
- ✅ Estados de loading
- ✅ Animaciones suaves
- ✅ Responsive

### ProductDetailModal
- ✅ Layout de 2 columnas
- ✅ Imagen destacada
- ✅ Información organizada
- ✅ Métricas visuales
- ✅ Tarjetas de información
- ✅ Badges de estado
- ✅ Indicadores de stock

## 🔄 Flujo de Trabajo

### Crear Producto
1. Usuario hace clic en "Nuevo Producto"
2. Se abre ProductModal en modo crear
3. Usuario llena formulario
4. Frontend valida datos
5. Se envía POST a `/api/products`
6. Backend valida y crea producto
7. Backend calcula disponibilidad automáticamente
8. Frontend recarga lista de productos
9. Muestra mensaje de éxito

### Actualizar Stock
1. Backend recibe PUT a `/api/products/:id/stock`
2. Valida cantidad y operación
3. Actualiza stock (suma o resta)
4. Middleware pre-save actualiza disponibilidad
5. Retorna producto actualizado

### Alertas de Stock Bajo
1. Consultar GET `/api/products/low-stock`
2. Backend busca productos donde `stock <= stockMinimo`
3. Retorna lista ordenada por stock ascendente
4. Frontend puede mostrar notificaciones

## 📝 Pendientes

- [ ] Integración completa con Cloudinary para imágenes
- [ ] Sistema de historial de movimientos de stock
- [ ] Reportes de rotación de inventario
- [ ] Alertas automáticas de stock bajo
- [ ] Códigos de barras/QR
- [ ] Importación masiva desde Excel
- [ ] Exportación de reportes
- [ ] Variantes de productos (talla/color) con stock individual
- [ ] Descuentos y promociones
- [ ] Categorías personalizables

## 🐛 Solución de Problemas

### Error: "La referencia del producto ya existe"
- La referencia debe ser única
- Dejar vacío para generar código automático
- Verificar que no exista en la base de datos

### Error: "Stock insuficiente"
- Al restar stock, validar que haya suficiente
- Usar operación "sumar" para aumentar stock

### Productos no se cargan
- Verificar que el backend esté corriendo (puerto 3003)
- Verificar token de autenticación
- Revisar console.log para errores
- Verificar conexión a MongoDB

### Filtros no funcionan
- Los filtros se aplican en el backend
- Verificar que los valores coincidan con el enum del modelo
- La búsqueda es case-insensitive

## 📚 Recursos

- [Mongoose Documentation](https://mongoosejs.com/)
- [Express Routing](https://expressjs.com/en/guide/routing.html)
- [React Hooks](https://react.dev/reference/react)
- [Framer Motion](https://www.framer.com/motion/)
- [Lucide Icons](https://lucide.dev/)

---

**Desarrollado para WiclaTeX ERP** 🚀
