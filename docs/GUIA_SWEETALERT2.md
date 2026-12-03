# 🍬 SweetAlert2 - Guía de Uso en Wiclatex

Reemplazo completo de `react-hot-toast` por **SweetAlert2** para notificaciones más elegantes y profesionales.

---

## 📦 Instalación

✅ Ya instalado: `sweetalert2`

---

## 📍 Ubicación del Helper

```
frontend/src/utils/sweetAlert.js
```

Este archivo contiene funciones pre-configuradas para usar SweetAlert2 de forma consistente.

---

## 🎨 Tipos de Notificaciones Disponibles

### 1. Toast (Esquina Superior Derecha) ⭐ Más usado

#### ✅ Toast de Éxito
```jsx
import { toastSuccess } from '../utils/sweetAlert';

toastSuccess('Operación exitosa', 'Los datos se guardaron correctamente');
```

#### ❌ Toast de Error
```jsx
import { toastError } from '../utils/sweetAlert';

toastError('Error', 'No se pudo guardar');
```

#### ⚠️ Toast de Advertencia
```jsx
import { toastWarning } from '../utils/sweetAlert';

toastWarning('Atención', 'Verifica los datos ingresados');
```

#### ℹ️ Toast Informativo
```jsx
import { toastInfo } from '../utils/sweetAlert';

toastInfo('Información', 'Proceso completado');
```

---

### 2. Alertas Centradas (Modales)

#### ✅ Alerta de Éxito
```jsx
import { showSuccess } from '../utils/sweetAlert';

showSuccess('¡Perfecto!', 'Usuario creado exitosamente');
```

#### ❌ Alerta de Error
```jsx
import { showError } from '../utils/sweetAlert';

showError('Error', 'No se pudo conectar al servidor');
```

#### ⚠️ Alerta de Advertencia
```jsx
import { showWarning } from '../utils/sweetAlert';

showWarning('Advertencia', 'Esta acción requiere confirmación');
```

#### ℹ️ Alerta Informativa
```jsx
import { showInfo } from '../utils/sweetAlert';

showInfo('Información', 'El proceso puede tardar unos minutos');
```

---

### 3. Diálogos de Confirmación

#### 🗑️ Confirmación de Eliminación (Más usado)
```jsx
import { showDeleteConfirm } from '../utils/sweetAlert';

const handleDelete = async (item) => {
  const result = await showDeleteConfirm(
    item.nombre, // Nombre del elemento
    'Esta acción eliminará todos los datos relacionados' // Detalles (opcional)
  );
  
  if (result.isConfirmed) {
    // Usuario confirmó
    await deleteItem(item.id);
    toastSuccess('Eliminado', 'El elemento ha sido eliminado');
  }
};
```

#### ❓ Confirmación General
```jsx
import { showConfirm } from '../utils/sweetAlert';

const handleAction = async () => {
  const result = await showConfirm(
    '¿Continuar?',
    '¿Estás seguro de realizar esta acción?'
  );
  
  if (result.isConfirmed) {
    // Usuario confirmó
  }
};
```

---

### 4. Diálogos con Input

#### 📝 Input de Texto
```jsx
import { showInputDialog } from '../utils/sweetAlert';

const handleRename = async () => {
  const result = await showInputDialog(
    'Cambiar nombre',
    'Ingresa el nuevo nombre'
  );
  
  if (result.isConfirmed) {
    const newName = result.value;
    // Hacer algo con el nuevo nombre
  }
};
```

#### 📄 Textarea
```jsx
import { showTextareaDialog } from '../utils/sweetAlert';

const handleComment = async () => {
  const result = await showTextareaDialog(
    'Agregar comentario',
    'Escribe tu comentario aquí'
  );
  
  if (result.isConfirmed) {
    const comment = result.value;
  }
};
```

#### 📋 Select/Dropdown
```jsx
import { showSelectDialog } from '../utils/sweetAlert';

const handleChangeStatus = async () => {
  const result = await showSelectDialog(
    'Cambiar estado',
    {},
    {
      'active': 'Activo',
      'inactive': 'Inactivo',
      'pending': 'Pendiente'
    }
  );
  
  if (result.isConfirmed) {
    const selectedStatus = result.value;
  }
};
```

---

### 5. Loading/Cargando

#### ⏳ Mostrar Cargando
```jsx
import { showLoading, closeLoading } from '../utils/sweetAlert';

const handleLongOperation = async () => {
  showLoading('Procesando...', 'Por favor espera');
  
  try {
    await longOperation();
    closeLoading();
    toastSuccess('Completado', 'Operación finalizada');
  } catch (error) {
    closeLoading();
    toastError('Error', error.message);
  }
};
```

---

## 🔄 Migración desde react-hot-toast

### ❌ Antes (react-hot-toast)
```jsx
import { toast } from 'react-hot-toast';

// Éxito
toast.success('Guardado correctamente');

// Error
toast.error('No se pudo guardar');

// Loading
const toastId = toast.loading('Guardando...');
await saveData();
toast.success('Guardado', { id: toastId });

// Confirmación
if (window.confirm('¿Eliminar?')) {
  await delete();
}
```

### ✅ Después (SweetAlert2)
```jsx
import { toastSuccess, toastError, showLoading, closeLoading, showDeleteConfirm } from '../utils/sweetAlert';

// Éxito
toastSuccess('Éxito', 'Guardado correctamente');

// Error
toastError('Error', 'No se pudo guardar');

// Loading
showLoading('Guardando...', 'Por favor espera');
await saveData();
closeLoading();
toastSuccess('Guardado', 'Datos guardados correctamente');

// Confirmación
const result = await showDeleteConfirm('elemento');
if (result.isConfirmed) {
  await delete();
}
```

---

## 💡 Ejemplos Reales del Proyecto

### Ejemplo 1: Crear Rol
```jsx
const handleSaveRole = async (roleData) => {
  try {
    if (isEditing) {
      await roleAdminService.updateRole(currentRole._id, roleData);
      toastSuccess('Rol actualizado', 'Los cambios se han guardado correctamente');
    } else {
      await roleAdminService.createRole(roleData);
      toastSuccess('Rol creado', 'El nuevo rol ha sido creado exitosamente');
    }
  } catch (error) {
    toastError('Error', error.response?.data?.message || 'No se pudo guardar el rol');
  }
};
```

### Ejemplo 2: Eliminar Rol (Con Detalles)
```jsx
const handleDeleteRole = async (role) => {
  const usersCount = role.usuariosCount || 0;
  const permissionsCount = role.permisos?.length || 0;
  
  const details = `
    <div class="text-left space-y-2 mt-3">
      <div class="flex justify-between">
        <span>Permisos:</span>
        <span class="font-bold">${permissionsCount}</span>
      </div>
      <div class="flex justify-between">
        <span>Usuarios:</span>
        <span class="font-bold text-red-600">${usersCount}</span>
      </div>
    </div>
  `;
  
  const result = await showDeleteConfirm(role.nombre, details);
  
  if (result.isConfirmed) {
    try {
      await roleAdminService.deleteRole(role._id);
      toastSuccess('Rol eliminado', 'El rol ha sido eliminado exitosamente');
    } catch (error) {
      toastError('Error', error.response?.data?.message || 'No se pudo eliminar');
    }
  }
};
```

### Ejemplo 3: Actualizar Permisos
```jsx
const handleSavePermissions = async (roleId, permissions) => {
  try {
    await roleAdminService.updateRolePermissions(roleId, permissions);
    toastSuccess('Permisos actualizados', 'Los permisos del rol han sido actualizados');
  } catch (error) {
    toastError('Error', error.response?.data?.message || 'No se pudieron actualizar los permisos');
  }
};
```

### Ejemplo 4: Cargar Datos con Loading
```jsx
const loadRoles = async () => {
  showLoading('Cargando roles...', 'Por favor espera');
  
  try {
    const rolesData = await roleAdminService.getAllRoles();
    setRoles(rolesData);
    closeLoading();
  } catch (error) {
    closeLoading();
    toastError('Error', 'No se pudieron cargar los roles');
  }
};
```

---

## 🎨 Personalización Avanzada

### Opciones Personalizadas
```jsx
import { showSuccess } from '../utils/sweetAlert';

showSuccess(
  'Operación exitosa',
  'Los datos se guardaron',
  {
    timer: 5000, // 5 segundos
    timerProgressBar: true,
    showConfirmButton: true,
    confirmButtonText: 'Entendido',
    position: 'center' // center, top, top-end, etc.
  }
);
```

### HTML en Mensajes
```jsx
import Swal from 'sweetalert2';

Swal.fire({
  title: 'Información del Usuario',
  html: `
    <div class="text-left">
      <p><strong>Nombre:</strong> Juan Pérez</p>
      <p><strong>Email:</strong> juan@example.com</p>
      <p><strong>Rol:</strong> Admin</p>
    </div>
  `,
  icon: 'info',
  confirmButtonColor: '#3B82F6'
});
```

### Con Imágenes
```jsx
import Swal from 'sweetalert2';

Swal.fire({
  title: 'Perfil Actualizado',
  text: 'Tu foto de perfil ha sido actualizada',
  imageUrl: 'https://example.com/avatar.jpg',
  imageWidth: 150,
  imageHeight: 150,
  imageAlt: 'Avatar'
});
```

---

## 🛠️ Opciones Comunes

| Opción | Tipo | Descripción |
|--------|------|-------------|
| `title` | string | Título del diálogo |
| `text` | string | Texto del mensaje |
| `html` | string | HTML personalizado |
| `icon` | string | `success`, `error`, `warning`, `info`, `question` |
| `timer` | number | Auto-cerrar en milisegundos |
| `timerProgressBar` | boolean | Mostrar barra de progreso |
| `showConfirmButton` | boolean | Mostrar botón confirmar |
| `showCancelButton` | boolean | Mostrar botón cancelar |
| `confirmButtonText` | string | Texto botón confirmar |
| `cancelButtonText` | string | Texto botón cancelar |
| `confirmButtonColor` | string | Color botón confirmar (hex) |
| `cancelButtonColor` | string | Color botón cancelar (hex) |
| `position` | string | `top`, `center`, `bottom`, `top-end`, etc. |
| `toast` | boolean | Modo toast (esquina) |
| `backdrop` | boolean/string | Fondo oscuro detrás del modal |

---

## 📋 Checklist de Migración

Archivos a actualizar de `toast` a SweetAlert2:

- [x] `RoleTable.jsx` - ✅ Migrado
- [x] `RolePermissionsModal.jsx` - ✅ Migrado
- [ ] `RoleFormModal.jsx`
- [ ] `ClientList.jsx`
- [ ] `ClientDetail.jsx`
- [ ] `ProductList.jsx`
- [ ] `UserList.jsx`
- [ ] `MaintenanceList.jsx`
- [ ] `TrainingList.jsx`
- [ ] `DesignList.jsx`
- [ ] `SaleList.jsx`
- [ ] Todos los componentes con `import { toast } from 'react-hot-toast'`

---

## 🎯 Patrón Recomendado

Para cualquier operación CRUD:

```jsx
import { toastSuccess, toastError, showDeleteConfirm } from '../utils/sweetAlert';

// CREATE
const handleCreate = async (data) => {
  try {
    await api.create(data);
    toastSuccess('Creado', 'El elemento ha sido creado exitosamente');
  } catch (error) {
    toastError('Error', error.message);
  }
};

// UPDATE
const handleUpdate = async (id, data) => {
  try {
    await api.update(id, data);
    toastSuccess('Actualizado', 'Los cambios se han guardado');
  } catch (error) {
    toastError('Error', error.message);
  }
};

// DELETE
const handleDelete = async (item) => {
  const result = await showDeleteConfirm(item.nombre);
  
  if (result.isConfirmed) {
    try {
      await api.delete(item.id);
      toastSuccess('Eliminado', 'El elemento ha sido eliminado');
    } catch (error) {
      toastError('Error', error.message);
    }
  }
};
```

---

## 🔗 Recursos

- **Documentación oficial:** https://sweetalert2.github.io/
- **Ejemplos interactivos:** https://sweetalert2.github.io/#examples
- **GitHub:** https://github.com/sweetalert2/sweetalert2

---

**Última actualización:** 6 de octubre de 2025  
**Versión SweetAlert2:** 11.x  
**Estado:** ✅ Implementado en Roles y Permisos
