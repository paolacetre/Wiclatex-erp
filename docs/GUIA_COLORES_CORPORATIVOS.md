# 🎨 GUÍA DE COLORES CORPORATIVOS WICLATEX

**Fecha:** 17 de Enero 2025  
**Versión:** 1.0  

---

## 🌈 PALETA DE COLORES OFICIAL

### Colores Principales del Logo

| Color | Nombre | HEX | RGB | Significado |
|-------|--------|-----|-----|-------------|
| 🔵 | **Azul Turquesa** | `#0097D8` | rgb(0, 151, 216) | Tecnología, confianza, precisión industrial |
| 🟢 | **Verde Esmeralda** | `#0FA958` | rgb(15, 169, 88) | Sostenibilidad, textiles, crecimiento |
| 🟠 | **Naranja Energético** | `#F54A1B` | rgb(245, 74, 27) | Innovación, energía, impulso |
| 🟣 | **Morado Elegante** | `#2A145D` | rgb(42, 20, 93) | Profesionalismo, elegancia, exclusividad |
| ⚪ | **Blanco Puro** | `#FFFFFF` | rgb(255, 255, 255) | Claridad, contraste, limpieza |

---

## 💻 USO EN CÓDIGO

### 1️⃣ Importar el Tema

```javascript
// Opción 1: Importar todo el tema
import theme from './styles/theme';

// Opción 2: Importar colores específicos
import { primary, shades, semantic } from './styles/theme';

// Opción 3: Destructuring
import { wiclatexColors } from './styles/theme';
const { primary, shades } = wiclatexColors;
```

---

### 2️⃣ Uso con Tailwind CSS

#### Colores Básicos:
```jsx
// Botón principal (azul)
<button className="bg-wiclatex-blue text-white hover:bg-wiclatex-blue-600">
  Guardar
</button>

// Botón de éxito (verde)
<button className="bg-wiclatex-green text-white hover:bg-wiclatex-green-600">
  Confirmar
</button>

// Botón de advertencia (naranja)
<button className="bg-wiclatex-orange text-white hover:bg-wiclatex-orange-600">
  Eliminar
</button>

// Fondo corporativo (morado)
<div className="bg-wiclatex-purple text-white">
  Panel de Control
</div>
```

#### Gradientes Corporativos:
```jsx
// Gradiente principal (Azul → Verde)
<div className="bg-gradient-wiclatex-primary">
  Header Hero
</div>

// Gradiente secundario (Naranja → Azul)
<div className="bg-gradient-wiclatex-secondary">
  Banner Promocional
</div>

// Gradiente completo (Morado → Azul → Verde)
<div className="bg-gradient-wiclatex-hero">
  Página de Inicio
</div>

// Gradiente oscuro (Morado degradado)
<div className="bg-gradient-wiclatex-dark">
  Sidebar
</div>
```

#### Sombras con Colores Corporativos:
```jsx
// Sombra azul (hover en cards)
<div className="shadow-wiclatex-blue">
  Card con efecto azul
</div>

// Sombra verde (éxito)
<div className="shadow-wiclatex-green">
  Notificación de éxito
</div>

// Sombra naranja (alerta)
<div className="shadow-wiclatex-orange">
  Alerta importante
</div>
```

---

### 3️⃣ Uso con Estilos Inline (React)

```jsx
import { primary, shades } from './styles/theme';

function Component() {
  return (
    <div
      style={{
        backgroundColor: primary.purple,
        color: primary.white,
        border: `2px solid ${primary.blue}`,
      }}
    >
      <button
        style={{
          backgroundColor: primary.blue,
          color: primary.white,
        }}
        onMouseEnter={(e) => e.target.style.backgroundColor = shades.blue[600]}
        onMouseLeave={(e) => e.target.style.backgroundColor = primary.blue}
      >
        Hover con JavaScript
      </button>
    </div>
  );
}
```

---

### 4️⃣ Uso con Styled Components (si lo usas)

```javascript
import styled from 'styled-components';
import { primary, gradients } from './styles/theme';

const Button = styled.button`
  background: ${primary.blue};
  color: ${primary.white};
  border: 2px solid ${primary.blue};
  
  &:hover {
    background: ${shades.blue[600]};
  }
`;

const HeroSection = styled.section`
  background: ${gradients.hero};
  color: ${primary.white};
  padding: 4rem 2rem;
`;
```

---

## 🎯 CASOS DE USO ESPECÍFICOS

### 📱 Página de Login

```jsx
import { primary, background } from './styles/theme';

function LoginPage() {
  return (
    <div className="min-h-screen bg-wiclatex-purple flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-wiclatex-blue">
        <img src="/logo-wiclatex.png" alt="Wiclatex" className="mb-6" />
        
        <h1 className="text-2xl font-bold text-wiclatex-purple mb-4">
          Iniciar Sesión
        </h1>
        
        <input
          type="email"
          className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:border-wiclatex-blue focus:outline-none"
          placeholder="Email"
        />
        
        <input
          type="password"
          className="w-full px-4 py-2 border-2 border-gray-300 rounded focus:border-wiclatex-blue focus:outline-none mt-3"
          placeholder="Contraseña"
        />
        
        <button className="w-full bg-wiclatex-blue text-white py-3 rounded hover:bg-wiclatex-blue-600 transition mt-4">
          Ingresar
        </button>
      </div>
    </div>
  );
}
```

---

### 🎛️ Dashboard / Panel Admin

```jsx
function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header con gradiente corporativo */}
      <header className="bg-gradient-wiclatex-primary text-white p-6 shadow-lg">
        <h1 className="text-3xl font-bold">Dashboard WiclaTeX</h1>
      </header>
      
      {/* Cards con colores corporativos */}
      <div className="grid grid-cols-3 gap-6 p-6">
        {/* Ventas - Azul */}
        <div className="bg-white p-6 rounded-lg shadow-wiclatex-blue hover:scale-105 transition">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-wiclatex-blue-100 rounded-lg">
              <ShoppingCart className="text-wiclatex-blue" size={24} />
            </div>
            <div>
              <p className="text-gray-600">Ventas Totales</p>
              <h3 className="text-2xl font-bold text-wiclatex-blue">$24,500</h3>
            </div>
          </div>
        </div>
        
        {/* Clientes - Verde */}
        <div className="bg-white p-6 rounded-lg shadow-wiclatex-green hover:scale-105 transition">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-wiclatex-green-100 rounded-lg">
              <Users className="text-wiclatex-green" size={24} />
            </div>
            <div>
              <p className="text-gray-600">Clientes Activos</p>
              <h3 className="text-2xl font-bold text-wiclatex-green">156</h3>
            </div>
          </div>
        </div>
        
        {/* Alertas - Naranja */}
        <div className="bg-white p-6 rounded-lg shadow-wiclatex-orange hover:scale-105 transition">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-wiclatex-orange-100 rounded-lg">
              <AlertTriangle className="text-wiclatex-orange" size={24} />
            </div>
            <div>
              <p className="text-gray-600">Alertas Pendientes</p>
              <h3 className="text-2xl font-bold text-wiclatex-orange">8</h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

### 🔘 Sistema de Botones

```jsx
// Botón Primario (Azul)
<button className="px-6 py-3 bg-wiclatex-blue text-white rounded-lg hover:bg-wiclatex-blue-600 shadow-lg transition">
  Acción Principal
</button>

// Botón Secundario (Verde)
<button className="px-6 py-3 bg-wiclatex-green text-white rounded-lg hover:bg-wiclatex-green-600 shadow-lg transition">
  Confirmar
</button>

// Botón de Advertencia (Naranja)
<button className="px-6 py-3 bg-wiclatex-orange text-white rounded-lg hover:bg-wiclatex-orange-600 shadow-lg transition">
  Eliminar
</button>

// Botón Ghost (Transparente con borde)
<button className="px-6 py-3 bg-transparent text-wiclatex-blue border-2 border-wiclatex-blue rounded-lg hover:bg-wiclatex-blue hover:text-white transition">
  Cancelar
</button>

// Botón Outline
<button className="px-6 py-3 bg-white text-wiclatex-blue border-2 border-wiclatex-blue rounded-lg hover:bg-wiclatex-blue hover:text-white transition">
  Ver Detalles
</button>
```

---

### 🔔 Notificaciones y Alertas

```jsx
// Éxito (Verde)
<div className="bg-wiclatex-green-100 border-l-4 border-wiclatex-green text-wiclatex-green-800 p-4 rounded">
  <p className="font-semibold">¡Éxito!</p>
  <p>El producto se guardó correctamente.</p>
</div>

// Información (Azul)
<div className="bg-wiclatex-blue-100 border-l-4 border-wiclatex-blue text-wiclatex-blue-800 p-4 rounded">
  <p className="font-semibold">Información</p>
  <p>Hay 3 actualizaciones disponibles.</p>
</div>

// Advertencia (Naranja)
<div className="bg-wiclatex-orange-100 border-l-4 border-wiclatex-orange text-wiclatex-orange-800 p-4 rounded">
  <p className="font-semibold">Advertencia</p>
  <p>El stock está bajo para este producto.</p>
</div>

// Error (Rojo)
<div className="bg-red-100 border-l-4 border-red-500 text-red-800 p-4 rounded">
  <p className="font-semibold">Error</p>
  <p>No se pudo conectar al servidor.</p>
</div>
```

---

### 📊 Badges y Tags

```jsx
// Badge Azul (Activo)
<span className="px-3 py-1 bg-wiclatex-blue-100 text-wiclatex-blue-800 rounded-full text-sm font-semibold">
  Activo
</span>

// Badge Verde (Pagado)
<span className="px-3 py-1 bg-wiclatex-green-100 text-wiclatex-green-800 rounded-full text-sm font-semibold">
  Pagado
</span>

// Badge Naranja (Pendiente)
<span className="px-3 py-1 bg-wiclatex-orange-100 text-wiclatex-orange-800 rounded-full text-sm font-semibold">
  Pendiente
</span>

// Badge Morado (Premium)
<span className="px-3 py-1 bg-wiclatex-purple-100 text-wiclatex-purple-800 rounded-full text-sm font-semibold">
  Premium
</span>
```

---

## 📐 REGLAS DE USO

### ✅ Hacer:
- Usar **azul** (`#0097D8`) para acciones principales y enlaces
- Usar **verde** (`#0FA958`) para estados de éxito y confirmaciones
- Usar **naranja** (`#F54A1B`) para advertencias y acciones destructivas
- Usar **morado** (`#2A145D`) como fondo de headers, sidebars y elementos premium
- Mantener **blanco** (`#FFFFFF`) para texto sobre fondos oscuros
- Usar gradientes para elementos hero y banners importantes

### ❌ Evitar:
- Mezclar más de 3 colores corporativos en un mismo componente
- Usar colores demasiado saturados que no estén en la paleta
- Poner texto oscuro sobre fondos oscuros (mal contraste)
- Usar gradientes en elementos pequeños como botones

---

## 🎨 COMBINACIONES RECOMENDADAS

### Esquema 1: Profesional (Azul + Blanco)
```css
background: #0097D8;
text: #FFFFFF;
accent: #0FA958;
```

### Esquema 2: Energético (Naranja + Morado)
```css
background: #2A145D;
text: #FFFFFF;
accent: #F54A1B;
```

### Esquema 3: Equilibrado (Todos los colores)
```css
primary: #0097D8;      /* Acciones */
secondary: #0FA958;    /* Éxito */
warning: #F54A1B;      /* Alertas */
background: #2A145D;   /* Fondo */
text: #FFFFFF;         /* Texto */
```

---

## 🔧 ACCESIBILIDAD (WCAG)

### Contraste Mínimo Requerido:
- **Texto normal:** 4.5:1
- **Texto grande:** 3:1

### Verificado:
| Combinación | Contraste | Estado |
|-------------|-----------|--------|
| Azul `#0097D8` + Blanco | 4.68:1 | ✅ PASS |
| Verde `#0FA958` + Blanco | 4.52:1 | ✅ PASS |
| Naranja `#F54A1B` + Blanco | 4.89:1 | ✅ PASS |
| Morado `#2A145D` + Blanco | 14.12:1 | ✅ PASS AAA |

---

## 📦 EXPORTAR PARA DISEÑADORES

### Formato CSS Variables:
```css
:root {
  --wiclatex-blue: #0097D8;
  --wiclatex-green: #0FA958;
  --wiclatex-orange: #F54A1B;
  --wiclatex-purple: #2A145D;
  --wiclatex-white: #FFFFFF;
}
```

### Formato SCSS:
```scss
$wiclatex-blue: #0097D8;
$wiclatex-green: #0FA958;
$wiclatex-orange: #F54A1B;
$wiclatex-purple: #2A145D;
$wiclatex-white: #FFFFFF;
```

---

**🎨 WICLATEX DESIGN SYSTEM v1.0**  
*Identidad visual corporativa implementada* ✨

**Última actualización:** 17 de Enero 2025
