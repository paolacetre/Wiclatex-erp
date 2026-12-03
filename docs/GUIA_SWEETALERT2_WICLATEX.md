# 🎨 GUÍA DE USO: SWEETALERT2 CON COLORES WICLATEX

## 📅 Última actualización: ${new Date().toLocaleString('es-ES')}

---

## ✅ PROBLEMA RESUELTO

**ANTES**: ❌ Backdrop gris oscuro intrusivo que tapaba toda la página  
**AHORA**: ✅ Sin backdrop, alertas limpias y profesionales con colores corporativos

---

## 🎨 COLORES APLICADOS

| Tipo de Alerta | Color Wiclatex | HEX | Uso |
|---------------|----------------|-----|-----|
| **Éxito** | 🟢 Verde Esmeralda | `#0FA958` | Operaciones exitosas |
| **Error** | 🟠 Naranja | `#F54A1B` | Errores y eliminaciones |
| **Advertencia** | 🟠 Naranja | `#F54A1B` | Alertas de precaución |
| **Información** | 🔵 Azul Turquesa | `#0097D8` | Información general |
| **Confirmación** | 🔵 Azul Turquesa | `#0097D8` | Botones de confirmación |
| **Cancelar** | ⚫ Gris | `#6B7280` | Botones de cancelar |

---

## 📦 IMPORTACIÓN

### Opción 1: Usar funciones helper (RECOMENDADO)

```javascript
import { 
  showSuccess, 
  showError, 
  showWarning, 
  showInfo, 
  showConfirm,
  showDeleteConfirm,
  showToast,
  showLoading,
  closeAlert
} from '../utils/alertsConfig';
```

### Opción 2: Usar Alert configurado directamente

```javascript
import Alert from '../utils/alertsConfig';

Alert.fire({
  title: '¡Éxito!',
  text: 'Operación completada',
  icon: 'success'
});
```

---

## 💡 EJEMPLOS DE USO

### 1️⃣ Alerta de Éxito

```javascript
import { showSuccess } from '../utils/alertsConfig';

// Ejemplo: Después de guardar un producto
const handleSave = async () => {
  try {
    await saveProduct(data);
    
    showSuccess(
      '¡Producto guardado!',
      'El producto ha sido agregado al inventario exitosamente.'
    );
  } catch (error) {
    // ...
  }
};
```

**Resultado**:
- ✅ Sin backdrop gris
- 🟢 Icono verde Wiclatex
- 🟢 Botón "OK" verde

---

### 2️⃣ Alerta de Error

```javascript
import { showError } from '../utils/alertsConfig';

// Ejemplo: Error al conectar con el servidor
const fetchData = async () => {
  try {
    const response = await api.getData();
  } catch (error) {
    showError(
      'Error de conexión',
      'No se pudo conectar con el servidor. Por favor, intenta nuevamente.'
    );
  }
};
```

**Resultado**:
- ✅ Sin backdrop gris
- 🟠 Icono naranja Wiclatex
- 🟠 Botón "OK" naranja

---

### 3️⃣ Confirmación Simple

```javascript
import { showConfirm } from '../utils/alertsConfig';

// Ejemplo: Confirmar acción
const handleAction = async () => {
  const result = await showConfirm(
    '¿Confirmar acción?',
    'Esta acción modificará los datos del sistema.',
    {
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'No, cancelar'
    }
  );
  
  if (result.isConfirmed) {
    // Usuario confirmó
    await executeAction();
  } else if (result.isDismissed) {
    // Usuario canceló
    console.log('Acción cancelada');
  }
};
```

**Resultado**:
- ✅ Sin backdrop gris
- 🔵 Botón "Confirmar" azul Wiclatex
- ⚫ Botón "Cancelar" gris neutral

---

### 4️⃣ Confirmación de Eliminación

```javascript
import { showDeleteConfirm } from '../utils/alertsConfig';

// Ejemplo: Eliminar un producto
const handleDelete = async (productId) => {
  const result = await showDeleteConfirm(
    '¿Eliminar producto?',
    'Esta acción no se puede deshacer. El producto será eliminado permanentemente.',
    {
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }
  );
  
  if (result.isConfirmed) {
    try {
      await deleteProduct(productId);
      showSuccess('¡Eliminado!', 'El producto ha sido eliminado.');
    } catch (error) {
      showError('Error', 'No se pudo eliminar el producto.');
    }
  }
};
```

**Resultado**:
- ✅ Sin backdrop gris
- 🟠 Icono de advertencia naranja
- 🟠 Botón "Eliminar" naranja Wiclatex
- ⚫ Botón "Cancelar" gris

---

### 5️⃣ Toast Notification (Esquina superior derecha)

```javascript
import { showToast } from '../utils/alertsConfig';

// Ejemplo: Notificación rápida de éxito
const handleQuickAction = () => {
  showToast('¡Guardado!', 'success');
};

// Con texto personalizado
showToast('Configuración actualizada', 'info', 'top-end');
```

**Posiciones disponibles**:
- `'top'`, `'top-start'`, `'top-end'`
- `'center'`, `'center-start'`, `'center-end'`
- `'bottom'`, `'bottom-start'`, `'bottom-end'`

**Resultado**:
- ✅ Sin backdrop gris
- 🎯 Aparece en la esquina (no bloquea la vista)
- ⏱️ Desaparece automáticamente en 3 segundos
- 🟢 Colores según el tipo (success, error, warning, info)

---

### 6️⃣ Loading Spinner

```javascript
import { showLoading, closeAlert } from '../utils/alertsConfig';

// Ejemplo: Mostrar loading durante proceso
const handleLongProcess = async () => {
  showLoading('Procesando...', 'Por favor espere mientras procesamos su solicitud');
  
  try {
    await longRunningTask();
    closeAlert(); // Cerrar loading
    showSuccess('¡Completado!', 'El proceso finalizó exitosamente.');
  } catch (error) {
    closeAlert();
    showError('Error', 'Ocurrió un error durante el proceso.');
  }
};
```

**Resultado**:
- ✅ Sin backdrop gris
- ⏳ Spinner animado
- 🚫 No se puede cerrar (bloqueado hasta llamar a `closeAlert()`)

---

### 7️⃣ Alerta con Input

```javascript
import Alert from '../utils/alertsConfig';

// Ejemplo: Solicitar comentario antes de rechazar
const handleReject = async () => {
  const { value: comment } = await Alert.fire({
    title: 'Rechazar solicitud',
    input: 'textarea',
    inputLabel: 'Motivo del rechazo',
    inputPlaceholder: 'Escribe el motivo...',
    inputAttributes: {
      'aria-label': 'Escribe el motivo del rechazo'
    },
    showCancelButton: true,
    confirmButtonText: 'Rechazar',
    cancelButtonText: 'Cancelar',
    inputValidator: (value) => {
      if (!value) {
        return 'Debes escribir un motivo';
      }
    }
  });
  
  if (comment) {
    await rejectRequest(comment);
    showSuccess('Rechazado', 'La solicitud ha sido rechazada.');
  }
};
```

---

### 8️⃣ Alerta con Select

```javascript
import Alert from '../utils/alertsConfig';

// Ejemplo: Seleccionar estado de un pedido
const handleChangeStatus = async (orderId) => {
  const { value: status } = await Alert.fire({
    title: 'Cambiar estado del pedido',
    input: 'select',
    inputOptions: {
      'pending': 'Pendiente',
      'processing': 'En proceso',
      'completed': 'Completado',
      'cancelled': 'Cancelado'
    },
    inputPlaceholder: 'Selecciona un estado',
    showCancelButton: true,
    confirmButtonText: 'Cambiar',
    cancelButtonText: 'Cancelar'
  });
  
  if (status) {
    await updateOrderStatus(orderId, status);
    showToast('Estado actualizado', 'success');
  }
};
```

---

## 🎯 INTEGRACIÓN EN MÓDULOS EXISTENTES

### Ejemplo: ProductsPage.jsx

```javascript
// ANTES (sin configuración)
import Swal from 'sweetalert2';

const handleDelete = async (id) => {
  const result = await Swal.fire({
    title: '¿Eliminar?',
    text: 'Esta acción no se puede deshacer',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6', // ❌ Color genérico
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, eliminar'
  });
  
  if (result.isConfirmed) {
    await deleteProduct(id);
    Swal.fire('Eliminado', 'Producto eliminado', 'success');
  }
};

// DESPUÉS (con configuración Wiclatex)
import { showDeleteConfirm, showSuccess } from '../utils/alertsConfig';

const handleDelete = async (id) => {
  const result = await showDeleteConfirm(
    '¿Eliminar producto?',
    'Esta acción no se puede deshacer'
  );
  
  if (result.isConfirmed) {
    await deleteProduct(id);
    showSuccess('¡Eliminado!', 'Producto eliminado exitosamente');
  }
};
```

---

## ⚙️ CONFIGURACIÓN AVANZADA

### Personalizar una alerta específica

```javascript
import Alert from '../utils/alertsConfig';

Alert.fire({
  title: 'Alerta personalizada',
  text: 'Con opciones específicas',
  icon: 'info',
  confirmButtonText: 'Entendido',
  timer: 5000, // Se cierra automáticamente en 5 segundos
  timerProgressBar: true, // Muestra barra de progreso
  footer: '<a href="/help">¿Necesitas ayuda?</a>', // Footer personalizado
  customClass: {
    popup: 'my-custom-class' // Clase CSS personalizada
  }
});
```

### Alerta con HTML personalizado

```javascript
import { showInfo } from '../utils/alertsConfig';

showInfo(
  'Información detallada',
  null,
  {
    html: `
      <div class="text-left">
        <p class="mb-2">Información importante:</p>
        <ul class="list-disc list-inside space-y-1">
          <li>Punto 1</li>
          <li>Punto 2</li>
          <li>Punto 3</li>
        </ul>
      </div>
    `
  }
);
```

---

## 🔧 TROUBLESHOOTING

### Problema: El backdrop todavía aparece

**Solución 1**: Verificar que se importó el CSS personalizado
```javascript
// En main.jsx o App.jsx
import './styles/sweetalert2-custom.css';
```

**Solución 2**: Forzar backdrop: false en la llamada
```javascript
Alert.fire({
  title: 'Test',
  text: 'Sin backdrop',
  backdrop: false // ← Forzar explícitamente
});
```

**Solución 3**: Verificar que no haya override de estilos
```css
/* Verificar en DevTools que esta regla esté aplicada */
.swal2-container {
  background: transparent !important;
}
```

---

### Problema: Los colores no se aplican

**Solución**: Verificar el orden de importación en `index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* SweetAlert2 debe ir DESPUÉS de Tailwind */
@import './styles/sweetalert2-custom.css';
```

---

### Problema: Botones sin estilo

**Solución**: Asegurarse de usar las funciones helper o especificar colores:
```javascript
// ✅ CORRECTO
import { showConfirm } from '../utils/alertsConfig';
showConfirm('Título', 'Texto');

// ❌ INCORRECTO (sin configuración)
import Swal from 'sweetalert2';
Swal.fire({ title: 'Test' });
```

---

## 📊 COMPARACIÓN: ANTES vs DESPUÉS

| Aspecto | Antes | Después |
|---------|-------|---------|
| **Backdrop** | ❌ Gris oscuro intrusivo | ✅ Transparente |
| **Colores** | 🔵 Azul genérico `#3085d6` | 🎨 Azul Wiclatex `#0097D8` |
| **Botón éxito** | 🟢 Verde genérico | 🟢 Verde Wiclatex `#0FA958` |
| **Botón error** | 🔴 Rojo genérico | 🟠 Naranja Wiclatex `#F54A1B` |
| **Experiencia** | 😕 Bloquea visualmente | 😊 Limpio y profesional |
| **Branding** | ❌ Sin identidad | ✅ 100% Wiclatex |

---

## ✅ CHECKLIST DE MIGRACIÓN

### Para migrar módulos existentes:

- [ ] Buscar todos los `import Swal from 'sweetalert2'`
- [ ] Reemplazar por `import { showSuccess, showError, ... } from '../utils/alertsConfig'`
- [ ] Buscar todos los `Swal.fire()`
- [ ] Reemplazar por funciones helper correspondientes:
  - `Swal.fire({ icon: 'success' })` → `showSuccess()`
  - `Swal.fire({ icon: 'error' })` → `showError()`
  - `Swal.fire({ showCancelButton: true })` → `showConfirm()`
- [ ] Eliminar configuraciones de colores manuales (`confirmButtonColor`, `cancelButtonColor`)
- [ ] Probar cada alerta para verificar:
  - ✅ Sin backdrop gris
  - ✅ Colores corporativos aplicados
  - ✅ Animaciones suaves

---

## 📝 NOTAS IMPORTANTES

### ⚠️ Consideraciones

1. **No usar `Swal` directamente**: Siempre usar `Alert` o las funciones helper para mantener consistencia
2. **backdrop: false es global**: Afecta a TODAS las alertas del sistema
3. **Colores corporativos automáticos**: No necesitas especificar `confirmButtonColor` manualmente
4. **CSS personalizado prioritario**: Los estilos en `sweetalert2-custom.css` tienen `!important`

### 💡 Mejores Prácticas

1. Usar funciones helper para casos comunes (`showSuccess`, `showError`, etc.)
2. Usar `Alert.fire()` solo para casos personalizados complejos
3. Mantener textos claros y concisos
4. Usar `showToast()` para notificaciones no intrusivas
5. Siempre cerrar loading con `closeAlert()` en el finally

---

## 🎨 PREVIEW VISUAL

```
┌─────────────────────────────────────────┐
│  ✓  ¡Producto guardado!                 │
│                                         │
│  El producto ha sido agregado           │
│  al inventario exitosamente.            │
│                                         │
│              [ OK ]                     │  ← Verde Wiclatex #0FA958
└─────────────────────────────────────────┘

SIN FONDO GRIS ✅ - La página sigue visible
```

---

**Creado por**: GitHub Copilot  
**Fecha**: ${new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}  
**Versión**: 1.0.0
