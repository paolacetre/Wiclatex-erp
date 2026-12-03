# 🎨 Componente ConfirmDialog - Guía de Uso

El componente `ConfirmDialog` es un modal de confirmación elegante y reutilizable que reemplaza el tradicional `window.confirm()` con una interfaz moderna usando Tailwind CSS y Framer Motion.

---

## 📍 Ubicación

```
frontend/src/components/common/ConfirmDialog.jsx
```

---

## ✨ Características

- ✅ 4 tipos de alertas: `danger`, `warning`, `info`, `success`
- ✅ Animaciones suaves con Framer Motion
- ✅ Iconos contextuales con Lucide React
- ✅ Detalles adicionales personalizables
- ✅ Estado de carga durante la acción
- ✅ Completamente responsive
- ✅ Accesible (ESC para cerrar, click fuera del modal)

---

## 📦 Props

| Prop | Tipo | Requerido | Default | Descripción |
|------|------|-----------|---------|-------------|
| `isOpen` | boolean | ✅ | - | Controla la visibilidad del modal |
| `onClose` | function | ✅ | - | Función para cerrar el modal |
| `onConfirm` | function | ✅ | - | Función ejecutada al confirmar |
| `title` | string | ✅ | - | Título del modal |
| `message` | string | ✅ | - | Mensaje principal (soporta `\n` para saltos de línea) |
| `type` | string | ❌ | `'danger'` | Tipo: `danger`, `warning`, `info`, `success` |
| `confirmText` | string | ❌ | `'Confirmar'` | Texto del botón de confirmación |
| `cancelText` | string | ❌ | `'Cancelar'` | Texto del botón de cancelar |
| `details` | ReactNode | ❌ | `null` | Contenido adicional (JSX) |
| `loading` | boolean | ❌ | `false` | Muestra spinner y deshabilita botones |

---

## 🎯 Tipos de Alertas

### 1. Danger (Rojo) - Para acciones destructivas
```jsx
<ConfirmDialog
  type="danger"
  title="Eliminar Usuario"
  message="¿Estás seguro de eliminar este usuario?"
/>
```

### 2. Warning (Amarillo) - Para advertencias
```jsx
<ConfirmDialog
  type="warning"
  title="Cambio Importante"
  message="Esta acción modificará datos críticos"
/>
```

### 3. Info (Azul) - Para información
```jsx
<ConfirmDialog
  type="info"
  title="Información"
  message="¿Deseas continuar con esta acción?"
/>
```

### 4. Success (Verde) - Para confirmación positiva
```jsx
<ConfirmDialog
  type="success"
  title="Operación Exitosa"
  message="¿Deseas continuar?"
/>
```

---

## 💡 Ejemplo Completo: Eliminar Rol

```jsx
import { useState } from 'react';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { toast } from 'react-hot-toast';

const RoleTable = () => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Paso 1: Abrir el diálogo
  const handleDeleteClick = (role) => {
    setRoleToDelete(role);
    setIsDeleteDialogOpen(true);
  };

  // Paso 2: Ejecutar la eliminación
  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await api.deleteRole(roleToDelete._id);
      toast.success('Rol eliminado exitosamente');
      setIsDeleteDialogOpen(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // Paso 3: Cerrar el diálogo
  const closeDialog = () => {
    if (!isDeleting) {
      setIsDeleteDialogOpen(false);
      setRoleToDelete(null);
    }
  };

  return (
    <>
      {/* Tu tabla o lista */}
      <button onClick={() => handleDeleteClick(role)}>
        Eliminar
      </button>

      {/* Modal de confirmación */}
      {roleToDelete && (
        <ConfirmDialog
          isOpen={isDeleteDialogOpen}
          onClose={closeDialog}
          onConfirm={confirmDelete}
          title="Eliminar Rol"
          message={`¿Estás seguro de eliminar "${roleToDelete.nombre}"?\n\nEsta acción no se puede deshacer.`}
          type="danger"
          confirmText="Sí, eliminar"
          cancelText="Cancelar"
          loading={isDeleting}
          details={
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Usuarios afectados:</span>
                <span className="font-bold text-red-600">
                  {roleToDelete.usersCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Permisos:</span>
                <span className="font-bold">{roleToDelete.permissions}</span>
              </div>
            </div>
          }
        />
      )}
    </>
  );
};
```

---

## 🔄 Migrar desde `window.confirm()`

### ❌ Antes (window.confirm)
```jsx
const handleDelete = async (id) => {
  if (window.confirm('¿Estás seguro?')) {
    try {
      await api.delete(id);
      toast.success('Eliminado');
    } catch (error) {
      toast.error(error.message);
    }
  }
};
```

### ✅ Después (ConfirmDialog)
```jsx
const [showDialog, setShowDialog] = useState(false);
const [itemToDelete, setItemToDelete] = useState(null);
const [isDeleting, setIsDeleting] = useState(false);

const handleDelete = (item) => {
  setItemToDelete(item);
  setShowDialog(true);
};

const confirmDelete = async () => {
  setIsDeleting(true);
  try {
    await api.delete(itemToDelete.id);
    toast.success('Eliminado');
    setShowDialog(false);
  } catch (error) {
    toast.error(error.message);
  } finally {
    setIsDeleting(false);
  }
};

// En el JSX:
<ConfirmDialog
  isOpen={showDialog}
  onClose={() => setShowDialog(false)}
  onConfirm={confirmDelete}
  title="Confirmar Eliminación"
  message="¿Estás seguro de eliminar este elemento?"
  type="danger"
  loading={isDeleting}
/>
```

---

## 🎨 Personalización de Detalles

El prop `details` acepta cualquier contenido JSX:

### Ejemplo 1: Lista de información
```jsx
<ConfirmDialog
  details={
    <>
      <div className="flex justify-between">
        <span>Nombre:</span>
        <span className="font-semibold">{item.name}</span>
      </div>
      <div className="flex justify-between">
        <span>Fecha:</span>
        <span>{item.date}</span>
      </div>
    </>
  }
/>
```

### Ejemplo 2: Advertencia destacada
```jsx
<ConfirmDialog
  details={
    <div className="p-3 bg-red-50 border border-red-200 rounded">
      <p className="text-red-700 text-sm">
        ⚠️ Esta acción es irreversible
      </p>
    </div>
  }
/>
```

### Ejemplo 3: Lista con iconos
```jsx
<ConfirmDialog
  details={
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Users size={16} className="text-gray-500" />
        <span>3 usuarios afectados</span>
      </div>
      <div className="flex items-center gap-2">
        <FileText size={16} className="text-gray-500" />
        <span>15 documentos relacionados</span>
      </div>
    </div>
  }
/>
```

---

## 🚀 Usar en Otros Módulos

### Clientes (ClientList.jsx)
```jsx
import ConfirmDialog from '../../components/common/ConfirmDialog';

// Reemplazar:
if (window.confirm('¿Estás seguro de que quieres eliminar este cliente?')) {
  // ...
}

// Por:
<ConfirmDialog
  isOpen={showDeleteDialog}
  onClose={() => setShowDeleteDialog(false)}
  onConfirm={confirmDeleteClient}
  title="Eliminar Cliente"
  message={`¿Estás seguro de eliminar al cliente "${client.nombre}"?`}
  type="danger"
  confirmText="Sí, eliminar"
  loading={isDeleting}
  details={
    <div className="text-sm">
      <p><strong>Email:</strong> {client.email}</p>
      <p><strong>Teléfono:</strong> {client.telefono}</p>
    </div>
  }
/>
```

### Productos (ProductList.jsx)
```jsx
<ConfirmDialog
  isOpen={showDeleteDialog}
  onClose={() => setShowDeleteDialog(false)}
  onConfirm={confirmDeleteProduct}
  title="Eliminar Producto"
  message={`¿Eliminar el producto "${product.nombre}"?`}
  type="danger"
  confirmText="Eliminar"
  loading={isDeleting}
  details={
    <div>
      <p>SKU: {product.sku}</p>
      <p>Stock: {product.stock} unidades</p>
    </div>
  }
/>
```

---

## 🎭 Animaciones

El componente incluye animaciones automáticas:
- **Entrada**: Fade in + Scale up + Slide up
- **Salida**: Fade out + Scale down + Slide down
- **Duración**: 200ms con easing suave

---

## ♿ Accesibilidad

- ✅ Se puede cerrar con `ESC`
- ✅ Se puede cerrar haciendo click fuera del modal
- ✅ Botones deshabilitados durante carga
- ✅ Estados visuales claros (hover, disabled, loading)
- ✅ Colores con suficiente contraste

---

## 📝 Checklist de Migración

Para reemplazar todos los `window.confirm()` en el proyecto:

- [ ] `ClientList.jsx` - Eliminar cliente
- [ ] `ClientDetail.jsx` - Eliminar cliente
- [ ] `ProductList.jsx` - Eliminar producto
- [ ] `RoleTable.jsx` - ✅ Eliminado (ya migrado)
- [ ] `UserList.jsx` - Eliminar usuario
- [ ] `MaintenanceList.jsx` - Eliminar mantenimiento
- [ ] `TrainingList.jsx` - Eliminar capacitación
- [ ] `DesignList.jsx` - Eliminar diseño
- [ ] `SaleList.jsx` - Eliminar venta

---

## 🐛 Solución de Problemas

### El modal no se cierra
**Problema:** Has olvidado setear `isOpen={false}` en `onClose`

**Solución:**
```jsx
const closeDialog = () => {
  setIsDeleteDialogOpen(false);
  setItemToDelete(null);
};
```

### Los botones no se deshabilitan durante la carga
**Problema:** No estás pasando el prop `loading`

**Solución:**
```jsx
<ConfirmDialog
  loading={isDeleting}  // ← Agregar esto
  // ...
/>
```

### El mensaje no respeta saltos de línea
**Problema:** Estás usando `<br />` en vez de `\n`

**Solución:**
```jsx
message="Línea 1\n\nLínea 2"  // ✅ Correcto
message="Línea 1<br />Línea 2"  // ❌ Incorrecto
```

---

## 🎓 Ejemplos Avanzados

### Con contador regresivo
```jsx
const [countdown, setCountdown] = useState(5);

useEffect(() => {
  if (showDialog && countdown > 0) {
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }
}, [showDialog, countdown]);

<ConfirmDialog
  confirmText={countdown > 0 ? `Espera ${countdown}s` : 'Confirmar'}
  onConfirm={countdown === 0 ? confirmAction : null}
  // ...
/>
```

### Con validación de nombre
```jsx
const [inputValue, setInputValue] = useState('');
const isValid = inputValue === item.name;

<ConfirmDialog
  message="Escribe el nombre del elemento para confirmar:"
  details={
    <input
      type="text"
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      className="w-full px-3 py-2 border rounded"
      placeholder="Escribe aquí..."
    />
  }
  confirmText={isValid ? 'Confirmar' : 'Escribe el nombre'}
  onConfirm={isValid ? confirmAction : null}
/>
```

---

**Creado el:** 6 de octubre de 2025  
**Versión:** 1.0.0  
**Autor:** Sistema de Roles y Permisos - Wiclatex
