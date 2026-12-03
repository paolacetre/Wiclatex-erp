# 🚀 GUÍA DE USO - NUEVOS COMPONENTES WICLATEX v2.1

## 📦 INSTALACIÓN

Si necesitas reinstalar las dependencias:

```bash
cd frontend
npm install recharts --legacy-peer-deps
```

---

## 🎨 USO DE COMPONENTES

### 1. LoadingOverlay (Mejorado)

**Ubicación:** `frontend/src/components/common/LoadingOverlay.jsx`

#### Uso Básico:
```jsx
import LoadingOverlay from '../components/common/LoadingOverlay';

function MiComponente() {
  const [loading, setLoading] = useState(false);

  return (
    <>
      <LoadingOverlay 
        isOpen={loading} 
        message="Cargando datos..." 
      />
      {/* Tu contenido */}
    </>
  );
}
```

#### Uso Avanzado con Todas las Props:
```jsx
<LoadingOverlay 
  isOpen={loading}
  message="Guardando cambios..."
  subMessage="Por favor espera un momento"
  type="success"              // default | success | error | warning | info
  fullScreen={true}           // true (fixed) | false (absolute)
  showSpinner={true}          // true | false
  minDisplayTime={500}        // ms - tiempo mínimo de visualización
  onHide={() => {             // Callback al cerrar
    console.log('Overlay cerrado');
  }}
/>
```

#### Tipos Disponibles:
```jsx
// Por defecto - Loader2 azul
<LoadingOverlay type="default" message="Cargando..." />

// Éxito - CheckCircle verde
<LoadingOverlay type="success" message="¡Guardado!" />

// Error - XCircle rojo
<LoadingOverlay type="error" message="Error al cargar" />

// Advertencia - AlertTriangle amarillo
<LoadingOverlay type="warning" message="Atención requerida" />

// Información - Info azul claro
<LoadingOverlay type="info" message="Información importante" />
```

#### Ejemplo Completo en una Página:
```jsx
import { useState } from 'react';
import LoadingOverlay from '../components/common/LoadingOverlay';
import api from '../services/api';

function ProductsPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      await api.getProducts();
    } finally {
      setLoading(false);
    }
  };

  const saveProduct = async (product) => {
    setSaving(true);
    try {
      await api.saveProduct(product);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id) => {
    setDeleting(true);
    try {
      await api.deleteProduct(id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      {/* Loading overlay para carga inicial */}
      <LoadingOverlay 
        isOpen={loading} 
        message="Cargando productos..." 
        subMessage="Obteniendo inventario actualizado"
      />

      {/* Saving overlay con tipo success */}
      <LoadingOverlay 
        isOpen={saving}
        message={editingProduct ? "Actualizando producto..." : "Creando producto..."}
        type="success"
        minDisplayTime={800}
        onHide={() => console.log('Producto guardado!')}
      />

      {/* Delete overlay con tipo error */}
      <LoadingOverlay 
        isOpen={deleting}
        message="Eliminando producto..."
        type="error"
      />

      {/* Tu contenido */}
    </>
  );
}
```

---

### 2. DashboardCharts

**Ubicación:** `frontend/src/components/dashboard/DashboardCharts.jsx`

#### Uso Básico:
```jsx
import DashboardCharts from '../components/dashboard/DashboardCharts';

function Dashboard() {
  return (
    <div>
      {/* Tu contenido existente */}
      
      {/* Agregar gráficos */}
      <DashboardCharts />
    </div>
  );
}
```

#### Personalizar Datos (Editar el componente):
```jsx
// Dentro de DashboardCharts.jsx
const ventasMensuales = [
  { mes: 'Ene', ventas: 4200, productos: 12, clientes: 8 },
  // ... más meses
];

const productosTop = [
  { nombre: 'Producto A', ventas: 145 },
  // ... más productos
];
```

#### Conectar con API (Futuro):
```jsx
import { useState, useEffect } from 'react';
import api from '../../services/api';

function DashboardCharts() {
  const [ventasData, setVentasData] = useState([]);
  const [productosData, setProductosData] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const ventas = await api.getVentasMensuales();
      const productos = await api.getProductosTop();
      setVentasData(ventas);
      setProductosData(productos);
    };
    loadData();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* LineChart con datos reales */}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={ventasData}>
          {/* ... */}
        </LineChart>
      </ResponsiveContainer>

      {/* BarChart con datos reales */}
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={productosData}>
          {/* ... */}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

---

### 3. AnimatedBackground

**Ubicación:** `frontend/src/components/dashboard/AnimatedBackground.jsx`

#### Uso en Dashboard:
```jsx
import AnimatedBackground from '../components/dashboard/AnimatedBackground';

function Dashboard() {
  return (
    <>
      {/* Fondo animado - SIEMPRE primero */}
      <AnimatedBackground />
      
      {/* Contenido del dashboard con z-index mayor */}
      <div className="relative z-10">
        {/* Tu contenido */}
      </div>
    </>
  );
}
```

#### Uso en Otras Páginas:
```jsx
// Puedes usar el fondo en cualquier página
import AnimatedBackground from '../components/dashboard/AnimatedBackground';

function MiPagina() {
  return (
    <>
      <AnimatedBackground />
      <div className="relative z-10">
        <h1>Mi Página con Fondo Animado</h1>
      </div>
    </>
  );
}
```

#### Personalizar Efectos (Editar el componente):
```jsx
// Cambiar número de huellas
{[...Array(12)].map((_, i) => ( // De 8 a 12 huellas
  // ...
))}

// Cambiar velocidad de rayos de luz
animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
transition={{ duration: 30 }} // De 20s a 30s

// Cambiar colores de círculos
className="bg-purple-500/5" // De blue a purple
```

---

## 🎨 PERSONALIZACIÓN

### Cambiar Colores de Gradientes

#### En MetricCard (Dashboard):
```jsx
<MetricCard
  gradient="from-cyan-500 via-teal-600 to-blue-700" // Personalizado
  // ...
/>
```

#### Paleta de Gradientes Disponibles:
```jsx
// Verdes
"from-green-500 via-emerald-600 to-teal-700"
"from-lime-500 via-green-600 to-emerald-700"

// Azules
"from-blue-500 via-blue-600 to-indigo-700"
"from-cyan-500 via-blue-600 to-indigo-700"

// Púrpuras
"from-purple-500 via-purple-600 to-pink-700"
"from-violet-500 via-purple-600 to-fuchsia-700"

// Naranjas/Rojos
"from-orange-500 via-orange-600 to-red-700"
"from-red-500 via-rose-600 to-pink-700"

// Amarillos
"from-yellow-400 to-amber-600"
"from-amber-500 to-orange-600"
```

### Cambiar Iconos

```jsx
import { 
  ShoppingCart,  // Carrito
  Users,         // Usuarios
  Package,       // Paquete
  Wrench,        // Llave
  Star,          // Estrella
  Award,         // Premio
  TrendingUp,    // Tendencia subida
  DollarSign,    // Dólar
  // ... más de lucide-react
} from 'lucide-react';

<MetricCard icon={Star} /> // Cambiar icono
```

---

## 🔧 TROUBLESHOOTING

### Error: Module not found "recharts"
```bash
cd frontend
npm install recharts --legacy-peer-deps
```

### Error: Peer dependency conflict
```bash
# Usar --legacy-peer-deps siempre con este proyecto
npm install [package] --legacy-peer-deps
```

### Gráficos no se muestran
1. Verificar que `DashboardCharts` esté importado
2. Verificar que `recharts` esté instalado
3. Abrir consola del navegador para ver errores

### Fondo animado interfiere con clicks
- Verificar que `AnimatedBackground` tenga `pointer-events: none`
- Verificar que el contenido tenga `position: relative` y `z-index: 10`

### LoadingOverlay no se muestra
1. Verificar `z-index` del overlay (debe ser 9999)
2. Verificar que `isOpen={true}`
3. Verificar que no haya otro elemento con z-index mayor

### Animaciones lentas
1. Reducir número de huellas flotantes (de 8 a 4)
2. Aumentar duración de animaciones
3. Desactivar AnimatedBackground en móviles

---

## 📱 RESPONSIVE

### Dashboard en Móvil:
```jsx
// Los gráficos se apilan automáticamente
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  {/* En móvil: 1 columna */}
  {/* En desktop (lg): 2 columnas */}
</div>
```

### Ajustar Altura de Gráficos:
```jsx
// En DashboardCharts.jsx
<ResponsiveContainer 
  width="100%" 
  height={window.innerWidth < 768 ? 250 : 300} // Menor en móvil
>
```

---

## 🚀 PRÓXIMOS PASOS

### 1. Aplicar LoadingOverlay en Módulos Restantes:

**Plantilla:**
```jsx
// En cada página (SalesPage, UsersPage, etc.)
import LoadingOverlay from '../components/common/LoadingOverlay';

function MiPagina() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  return (
    <>
      <LoadingOverlay isOpen={loading} message="Cargando..." />
      <LoadingOverlay isOpen={saving} message="Guardando..." type="success" />
      {/* Contenido */}
    </>
  );
}
```

**Módulos pendientes:**
- [ ] SalesPage.jsx
- [ ] UsersPage.jsx
- [ ] MaintenancePage.jsx
- [ ] TrainingPage.jsx
- [ ] DesignPage.jsx
- [ ] NotificationPage.jsx
- [ ] FinancePage.jsx

### 2. Conectar DashboardCharts con API:

```jsx
// Crear service
// frontend/src/services/dashboardService.js
export const getVentasMensuales = async () => {
  const response = await api.get('/dashboard/ventas-mensuales');
  return response.data;
};

export const getProductosTop = async () => {
  const response = await api.get('/dashboard/productos-top');
  return response.data;
};
```

### 3. Agregar Más Gráficos:

```jsx
import { PieChart, Pie, AreaChart, Area } from 'recharts';

// PieChart para distribución
<PieChart>
  <Pie data={data} dataKey="value" />
</PieChart>

// AreaChart para tendencias
<AreaChart data={data}>
  <Area type="monotone" dataKey="value" />
</AreaChart>
```

---

## 📚 RECURSOS

### Recharts Documentación:
- **Sitio oficial:** https://recharts.org/
- **Ejemplos:** https://recharts.org/en-US/examples
- **API Reference:** https://recharts.org/en-US/api

### Framer Motion Documentación:
- **Sitio oficial:** https://www.framer.com/motion/
- **Animaciones:** https://www.framer.com/motion/animation/
- **Gestures:** https://www.framer.com/motion/gestures/

### Tailwind CSS:
- **Gradientes:** https://tailwindcss.com/docs/gradient-color-stops
- **Blur:** https://tailwindcss.com/docs/backdrop-blur
- **Z-index:** https://tailwindcss.com/docs/z-index

### Lucide Icons:
- **Galería:** https://lucide.dev/icons/
- **React Guide:** https://lucide.dev/guide/packages/lucide-react

---

## 🐛 SOPORTE

### Archivos de Referencia:
- **Documentación completa:** `ACTUALIZACION_GRAFICOS_2.1.md`
- **Resumen visual:** `RESUMEN_VISUAL.md`
- **Este archivo:** `GUIA_USO.md`

### Contacto:
- Revisar documentación en los archivos `.md`
- Consultar código fuente con comentarios
- Verificar PropTypes en cada componente

---

**🎨 WICLATEX v2.1**  
*Dashboard Profesional con Gráficos Avanzados* ✨📊

**Última actualización:** 17 de Enero 2025
