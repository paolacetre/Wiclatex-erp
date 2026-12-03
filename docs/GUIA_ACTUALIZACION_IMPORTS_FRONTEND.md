# 🔄 Guía de Actualización de Imports - Frontend Features

## Estado Actual de la Migración

✅ **Completado:**
- Estructura de carpetas features/ creada
- Estructura de carpetas shared/ creada
- Páginas movidas a features/{feature}/pages/
- Componentes movidos a features/{feature}/components/ o shared/components/
- Servicios movidos a features/{feature}/services/ o shared/utils/
- App.jsx actualizado con nuevos imports

⏳ **Pendiente:**
- Actualizar imports en componentes individuales
- Actualizar imports en servicios
- Actualizar imports en páginas
- Crear archivos index.js para exports
- Verificar y actualizar imports de context/ y providers/

---

## Próximos Pasos

### 1. Buscar y Reemplazar Imports Globales

#### Buscar archivos con imports antiguos:
```bash
# En VS Code: Ctrl+Shift+F (Find in Files)
# Buscar patrones como:
from './pages/
from './components/
from './services/
from '../pages/
from '../components/
from '../services/
```

### 2. Patrones de Reemplazo por Categoría

#### **Imports de Páginas**
Buscar: `from './pages/` o `from '../pages/`
Reemplazar por la estructura correcta según la feature.

**Ejemplo:**
```javascript
// ❌ Antes
import UserPage from '../pages/user/UserPage';

// ✅ Después
import UserPage from '../features/users/pages/UserPage';
```

#### **Imports de Componentes Propios de Feature**
Los componentes que usan esta feature deben importar desde la carpeta local:

```javascript
// ❌ Mala práctica
import { UserForm } from '../../../components/user/UserForm';

// ✅ Correcto (dentro de features/users/pages/UserPage.jsx)
import { UserForm } from '../components/UserForm';
```

#### **Imports de Componentes Compartidos**
```javascript
// ❌ Antes
import { Header } from '../../components/layout/Header';

// ✅ Después
import { Header } from '../../shared/components/layout/Header';
```

#### **Imports de Servicios Propios de Feature**
```javascript
// ❌ Si estás en features/users/pages/UserPage.jsx
import { userService } from '../../../services/userService';

// ✅ Correcto
import { userService } from '../services/userService';
```

#### **Imports de Servicios Comunes**
```javascript
// ❌ Mala
import { api } from '../../../../../services/api';

// ✅ Correcto
import { api } from '../../shared/utils/api';
```

#### **Imports de Hooks**
```javascript
// ❌ Hooks locales de la feature (desde páginas/componentes de la feature)
import { useUserDetail } from '../../../hooks/useUserDetail';

// ✅ Correcto (desde features/users/)
import { useUserDetail } from '../hooks/useUserDetail';

// ❌ Hooks compartidos
import { useForm } from '../../../hooks/useForm';

// ✅ Correcto
import { useForm } from '../../shared/hooks/useForm';
```

---

## Archivos Críticos a Actualizar

### 🔴 Alta Prioridad (Uso frecuente)

1. **Todos los archivos en `features/*/pages/`**
   - Revisar imports de componentes, servicios, hooks
   - Cambiar rutas relativas a la nueva estructura

2. **Todos los archivos en `features/*/components/`**
   - Actualizar imports de servicios
   - Actualizar imports de hooks compartidos

3. **Archivos en `shared/components/`**
   - Actualizar imports de componentes anidados
   - Actualizar imports hacia shared/

### 🟠 Media Prioridad

4. **Servicios en `features/*/services/`**
   - Actualizar imports de api.js hacia shared/utils/

5. **Hooks en `shared/hooks/`**
   - Actualizar imports especiales si los hay

### 🟡 Baja Prioridad

6. **Context providers**
7. **Config files**
8. **Utility files**

---

## Herramientas Útiles

### Buscar y Reemplazar en VS Code

1. **Abrir Find and Replace:** `Ctrl+H`

2. **Reemplazos recomendados (ejecutar en orden):**

```
Reemplazo 1: Servicios
Buscar: from '\.\./services/
Reemplazar: from '../shared/utils/

Reemplazo 2: Componentes compartidos
Buscar: from '\.\./components/common/
Reemplazar: from '../shared/components/common/

Reemplazo 3: Layout compartido
Buscar: from '\.\./layouts/
Reemplazar: from '../shared/layouts/

Reemplazo 4: Hooks compartidos
Buscar: from '\.\./hooks/
Reemplazar: from '../shared/hooks/
```

**⚠️ CUIDADO:** Usa "Replace All" con cuidado, considera revisar primero con el botón de preview.

---

## Crear Archivos index.js

Para facilitar imports, crea archivos `index.js` en cada carpeta:

### Ejemplo: `features/users/pages/index.js`
```javascript
export { default as UserPage } from './UserPage';
export { default as UserProfilePage } from './UserProfilePage';
export { default as ChangePasswordPage } from './ChangePasswordPage';
```

### Uso:
```javascript
// ❌ Antes
import UserPage from '../pages/UserPage';
import UserProfilePage from '../pages/UserProfilePage';

// ✅ Después
import { UserPage, UserProfilePage } from '../pages';
```

---

## Validación de Imports

### Checklist de Verificación

- [ ] No hay imports de `./pages/`
- [ ] No hay imports de `./components/` (excepto desde features)
- [ ] No hay imports de `./services/` (excepto desde shared)
- [ ] Los imports de shared/ están correctos
- [ ] No hay paths muy profundos (>= 5 niveles de `../`)
- [ ] Todos los archivos importados existen
- [ ] App.jsx compila sin errores

### Comando para verificar imports rotos

```bash
# En la terminal del proyecto
npm run dev

# Si hay errores de módulo, listarán en la consola
# Pueden ser imports incorrectos
```

---

## Problema Común: Imports Circulares

Si ves errores como "circular dependency", revisa:

```javascript
// ❌ MALO - Posible circular
// features/users/pages/UserPage.jsx
import { userService } from '../services/userService';

// features/users/services/userService.js
import { UserPage } from '../pages/UserPage'; // ⚠️ Circular!
```

**Solución:** Los servicios NO deben importar páginas/componentes.

---

## Pasos Detallados de Migración

### Paso 1: Actualizar App.jsx
✅ **YA HECHO**

### Paso 2: Actualizar archivos en features/auth/
- [ ] Login.jsx
- [ ] Register.jsx
- [ ] ForgotPassword.jsx
- [ ] ResetPassword.jsx
- [ ] Componentes en features/auth/components/
- [ ] Servicios en features/auth/services/

### Paso 3: Actualizar archivos en features/dashboard/
- [ ] Dashboard.jsx
- [ ] Componentes
- [ ] Servicios

### Paso 4: Actualizar archivos en features/users/
- [ ] UserPage.jsx
- [ ] UserProfilePage.jsx
- [ ] NotificationsPage.jsx
- [ ] ChangePasswordPage.jsx
- [ ] Componentes
- [ ] Servicios

### Paso 5: Continuar con otras features...

---

## Tips y Mejores Prácticas

### 1. **Rotas Relativas vs Absolutas**
```javascript
// ✅ Relativas son mejores para reusabilidad
import { ComponenteProprio } from './components/MiComponente';
import { SharedComponent } from '../../shared/components/Common';
```

### 2. **Organizar Imports por Tipo**
```javascript
// 1. Importes de react/librerías
import React from 'react';
import { useState } from 'react';

// 2. Importes de features (si es necesario)
import { Component } from '../features/other/components';

// 3. Importes locales
import { LocalComponent } from './components';

// 4. Importes de shared
import { SharedComponent } from '../../shared/components';

// 5. Importes de estilos
import './styles.css';
```

### 3. **Nombres Claros**
```javascript
// ✅ Claro
import { useUserDetails } from '../../shared/hooks/useUserDetails';

// ❌ Confuso
import { usUD } from '../../../../hooks/ud';
```

### 4. **Evitar Imports de Rutas Muy Profundas**
Si necesitas hacer `../../../../../../../`, probablemente algo está mal ubicado.

---

## Verificación Final

Después de actualizar todos los imports, ejecuta:

```bash
# En la carpeta frontend
npm run dev

# Revisa la consola de errores
# Los errores de módulo indicarán imports incorrectos
```

Si todo compila sin errores de importación: **¡Migración completada! 🎉**

---

**Última actualización:** 1 de abril de 2026
**Estado:** En Progreso
**Responsable:** Restructuración Arquitectónica v1
