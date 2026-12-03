# 🏗️ Arquitectura ERP Wiclatex - Guía de Desarrollo

**Proyecto:** Sistema ERP para Wiclatex  
**Puertos:**
- 🔵 Backend: `http://localhost:3003`
- 🟢 Frontend: `http://localhost:5173`

---

## 📌 Estructura del Menú Principal (Sidebar) ✅ IMPLEMENTADO

```
📊 Dashboard (/)
👤 Usuarios ⬇️
   ├─ Gestión de usuarios (/usuarios)
   └─ Roles y permisos (/admin/roles)
👥 Clientes (/clientes)
📦 Productos ⬇️
   ├─ Máquinas (/productos?categoria=maquinas)
   ├─ Hilos (/productos?categoria=hilos)
   ├─ Agujas (/productos?categoria=agujas)
   ├─ Repuestos (/productos?categoria=repuestos)
   └─ Accesorios (/productos?categoria=accesorios)
🛒 Ventas (/ventas)
🛠 Mantenimientos (/mantenimiento)
🎓 Capacitaciones (/capacitaciones)
🎨 Diseños Textiles (/diseños)
💰 Finanzas (/finanzas)
🔔 Notificaciones (/notificaciones)
📊 Reportes ⬇️
   ├─ Ventas (/reportes/ventas)
   ├─ Finanzas (/reportes/finanzas)
   ├─ Inventario (/reportes/inventario)
   └─ Mantenimientos (/reportes/mantenimientos)
⚙️ Configuración ⬇️
   ├─ Parámetros del sistema (/configuracion/parametros)
   └─ Preferencias de notificaciones (/configuracion/notificaciones)
🙍‍♂️ Mi Perfil (/profile)
```

**Nota:** ⬇️ indica menús desplegables implementados con AnimatePresence de Framer Motion

---

## ✅ Estado de Implementación

### 🟢 MÓDULOS COMPLETADOS (100%)

#### 👤 **Usuarios** ✅
**Ruta:** `/usuarios`  
**Componentes:**
- ✅ `UserPage.jsx` - Index con tabla simplificada
- ✅ `UserQuickViewModal.jsx` - Vista rápida de detalles
- ✅ `UserModal.jsx` - Crear/Editar usuario
- ✅ Backend: `userAdminController.js` con populate de permisos

**Características:**
- ✅ Index: Usuario, Email, Rol, Estado, Fecha de creación, Acciones
- ✅ Modal de detalles con permisos formateados (Crear, Leer, Actualizar, Eliminar)
- ✅ No muestra ID de base de datos
- ✅ Email corporativo: `nombre.apellido@wiclatex.com`
- ✅ Contraseña temporal
- ✅ Roles: Administrador, Contador, Técnico, Diseñador
- ✅ Acciones: Ver, Editar, Activar/Desactivar, Eliminar
- ✅ Resetear contraseña, Cambiar rol

---

#### 👥 **Clientes** ✅
**Ruta:** `/clientes`  
**Componentes:**
- ✅ `ClientsPage.jsx` - Index simplificado (5 columnas)
- ✅ `ClientQuickViewModal.jsx` - Vista rápida minimalista
- ✅ Backend: `clientController.js` con filtrado por cliente

**Características:**
- ✅ Index: Cliente, Contacto Principal, Fecha Registro, Estado, Acciones
- ✅ Modal de detalles: Info básica, 4 métricas (ventas, mantenimientos, capacitaciones, diseños)
- ✅ Botón rápido "+ Nueva Venta"
- ✅ Formulario: Nombre empresa, Contacto principal, Dirección, Observaciones
- ✅ Activar/Desactivar clientes

---

### 🟡 MÓDULOS PARCIALMENTE IMPLEMENTADOS (50-70%)

#### 📦 **Productos**
**Ruta:** `/productos`  
**Estado:** Base implementada, falta categorización completa

**Pendiente:**
- ⏳ Subcategorías en sidebar: Máquinas, Hilos, Agujas, Repuestos, Accesorios
- ⏳ Campo "Ubicación almacén"
- ⏳ Upload de imagen/ficha técnica
- ⏳ Stock mínimo con alertas

---

#### 🛒 **Ventas**
**Ruta:** `/ventas`  
**Estado:** Estructura básica, falta refinamiento

**Pendiente:**
- ⏳ Selector múltiple de productos + cantidad
- ⏳ Cálculo automático de montos
- ⏳ Integración con Finanzas
- ⏳ Vista detallada de venta

---

#### 🛠 **Mantenimientos**
**Ruta:** `/mantenimiento`  
**Estado:** Base implementada

**Pendiente:**
- ⏳ Diferenciación: Preventivo vs Correctivo
- ⏳ Asignación de técnicos
- ⏳ Registro de repuestos usados
- ⏳ Estado: Programado, En proceso, Completado

---

#### 🎓 **Capacitaciones**
**Ruta:** `/capacitaciones`  
**Estado:** Base implementada

**Pendiente:**
- ⏳ Selector múltiple de participantes
- ⏳ Upload de material adjunto
- ⏳ Duración y horario
- ⏳ Estado: Programada, En curso, Completada

---

#### 🎨 **Diseños Textiles**
**Ruta:** `/diseños`  
**Estado:** Base implementada

**Pendiente:**
- ⏳ Upload de archivo de diseño (imagen/vector)
- ⏳ Sistema de licencias/precios
- ⏳ Pedidos personalizados
- ⏳ Galería visual

---

### 🔴 MÓDULOS PENDIENTES (0-30%)

#### 💰 **Finanzas**
**Ruta:** `/finanzas`  
**Estado:** Componente básico creado

**Por implementar:**
- ❌ Index: Cliente, Venta, Monto, Estado (pagada/pendiente), Fecha
- ❌ Formulario de facturación
- ❌ Estado de pagos
- ❌ Vinculación con ventas
- ❌ Reportes de ingresos/egresos

---

#### 🔔 **Notificaciones**
**Ruta:** `/notificaciones`  
**Estado:** Estructura básica

**Por implementar:**
- ❌ Sistema de notificaciones en tiempo real
- ❌ Tipos: Mantenimiento, Stock mínimo, Facturas pendientes
- ❌ Estado: Leída/No leída
- ❌ Configuración de alertas (email, sistema, push)

---

#### 📊 **Reportes**
**Rutas:** Implementadas (estructura base)
- ✅ `/reportes/ventas` - Reportes mensuales, por cliente, por producto
- ✅ `/reportes/finanzas` - Ingresos/egresos
- ✅ `/reportes/inventario` - Stock actual, stock bajo
- ✅ `/reportes/mantenimientos` - Realizados, pendientes

**Por implementar:**
- ❌ Gráficos con Chart.js o Recharts
- ❌ Filtros por fecha
- ❌ Exportación a PDF/Excel
- ❌ Datos reales desde backend

---

#### ⚙️ **Configuración**
**Rutas:** Implementadas (estructura base)
- ✅ `/admin/roles` - Roles y permisos (IMPLEMENTADO)
- ✅ `/configuracion/parametros` - Parámetros del sistema (UI base)
- ✅ `/configuracion/notificaciones` - Preferencias (UI base)

**Por implementar:**
- ❌ Formularios funcionales para parámetros
- ❌ Guardado de configuración en BD
- ❌ Sistema de notificaciones activo

---

#### 🙍‍♂️ **Mi Perfil**
**Ruta:** `/profile`  
**Estado:** Básico implementado

**Pendiente:**
- ⏳ Edición de datos personales
- ⏳ Cambio de contraseña
- ⏳ Configuración personal (idioma, timezone)
- ⏳ Avatar/foto de perfil

---

## 🎨 Principios de Diseño UX/UI

### 📋 Index (Tablas)
- ✅ **Ligero:** Solo columnas esenciales (5-6 máximo)
- ✅ **Búsqueda/Filtros:** Siempre disponibles
- ✅ **Acciones directas:** Ver, Editar, Activar/Desactivar, Eliminar
- ✅ **Iconos intuitivos:** Lucide React icons
- ✅ **Estados visuales:** Badges de color para estado

### 🔍 Vista de Detalles
- ✅ **Modal minimalista:** No redundancia con index
- ✅ **Información extendida:** Agrupada por secciones
- ✅ **Métricas visuales:** Cards con números
- ✅ **Acciones rápidas:** 1-2 botones principales
- ✅ **Sin IDs de BD:** Solo datos relevantes para usuarios

### 📝 Formularios
- ✅ **Validaciones:** Frontend + Backend
- ✅ **Campos condicionales:** Según categoría/rol
- ✅ **Feedback visual:** Toast notifications
- ✅ **Modo dual:** Crear/Editar en mismo modal

---

## 🗂️ Estructura de Archivos

### Frontend (`/frontend/src`)
```
pages/
  ├── UserPage.jsx ✅
  ├── ClientsPage.jsx ✅
  ├── ProductsPage.jsx ⏳
  ├── SalesPage.jsx ⏳
  ├── MaintenancePage.jsx ⏳
  ├── TrainingPage.jsx ⏳
  ├── DesignPage.jsx ⏳
  ├── FinancePage.jsx ❌
  ├── NotificationPage.jsx ❌
  └── admin/
      ├── users/UsersPage.jsx ✅
      └── roles/RolesPage.jsx ✅

components/
  └── admin/
      ├── users/
      │   ├── UserTable.jsx ✅
      │   ├── UserQuickViewModal.jsx ✅
      │   └── UserModal.jsx ✅
      └── clients/
          └── ClientQuickViewModal.jsx ✅

services/
  ├── userService.js ✅
  ├── clientService.js ✅
  ├── productService.js ⏳
  ├── saleService.js ⏳
  └── maintenanceService.js ⏳
```

### Backend (`/backend`)
```
controllers/
  ├── authController.js ✅
  ├── userController.js ✅
  ├── clientController.js ✅
  ├── productController.js ⏳
  ├── saleController.js ⏳
  ├── maintenanceController.js ⏳
  └── admin/
      ├── userAdminController.js ✅
      └── roleAdminController.js ✅

models/
  ├── User.js ✅
  ├── Client.js ✅
  ├── Product.js ⏳
  ├── Sale.js ⏳
  ├── Maintenance.js ⏳
  └── admin/
      ├── Role.js ✅
      └── Permission.js ✅

routes/
  ├── authRoutes.js ✅
  ├── userRoutes.js ✅
  ├── clientRoutes.js ✅
  └── admin/
      ├── userAdminRoutes.js ✅
      └── roleAdminRoutes.js ✅
```

---

## 🚀 Próximos Pasos (Prioridades)

### 🔥 ALTA PRIORIDAD
1. **Productos:** Implementar categorías completas (Máquinas, Hilos, Agujas, Repuestos, Accesorios)
2. **Ventas:** Refinamiento de formulario con múltiples productos
3. **Finanzas:** Crear módulo completo vinculado a ventas
4. **Sidebar:** Agregar submenús desplegables para Productos, Reportes, Configuración

### ⚡ MEDIA PRIORIDAD
5. **Mantenimientos:** Diferenciar preventivo/correctivo + asignación de técnicos
6. **Capacitaciones:** Selector múltiple de participantes + material adjunto
7. **Diseños:** Upload de archivos + sistema de licencias
8. **Mi Perfil:** Edición completa de datos personales

### 📊 BAJA PRIORIDAD
9. **Reportes:** Implementar módulo completo con gráficos
10. **Notificaciones:** Sistema en tiempo real
11. **Configuración:** Parámetros globales del sistema

---

## 🔐 Sistema de Permisos

### Roles Implementados
- **Administrador:** Acceso total
- **Contador:** Finanzas, Ventas, Reportes
- **Técnico:** Mantenimientos, Productos (repuestos)
- **Diseñador:** Diseños Textiles, Clientes (consulta)

### Permisos por Módulo
Cada módulo tiene 4 acciones:
- **Crear** (crear)
- **Leer** (leer)
- **Actualizar** (actualizar)
- **Eliminar** (eliminar)

**Modelo Permission:**
```javascript
{
  rol: String,
  modulo: String, // 'clientes', 'productos', 'ventas', etc.
  acciones: [String] // ['crear', 'leer', 'actualizar', 'eliminar']
}
```

---

## 🎯 Conclusión

Este documento es la **guía maestra** para el desarrollo del ERP Wiclatex. 

**Reglas de oro:**
1. ✅ Index ligero (5-6 columnas)
2. ✅ Detalle en modal (no redundante)
3. ✅ Formularios con validaciones
4. ✅ Acciones rápidas en cada módulo
5. ✅ Iconos + badges de estado
6. ✅ Sin IDs de base de datos visibles
7. ✅ Permisos formateados legibles
8. ✅ Backend en puerto 3003
9. ✅ Frontend en puerto 5173

---

## 🆕 Últimas Actualizaciones

### 3 de octubre de 2025 - Sidebar con Submenús
- ✅ Implementado menú lateral completo con submenús desplegables
- ✅ Agregados 4 módulos de Reportes (Ventas, Finanzas, Inventario, Mantenimientos)
- ✅ Agregados 2 módulos de Configuración (Parámetros, Notificaciones)
- ✅ Iconos Lucide React para cada sección
- ✅ Animaciones con Framer Motion en despliegue de submenús
- ✅ Rutas configuradas en App.jsx
- ✅ Páginas placeholder creadas con métricas visuales

**Componentes Modificados:**
- `frontend/src/components/layout/sidebar/Sidebar.jsx` - Estructura de menú con submenús
- `frontend/src/App.jsx` - Rutas de Reportes y Configuración

**Páginas Creadas:**
- `pages/reports/ReportsSalesPage.jsx`
- `pages/reports/ReportsFinancePage.jsx`
- `pages/reports/ReportsInventoryPage.jsx`
- `pages/reports/ReportsMaintenancePage.jsx`
- `pages/settings/SystemParametersPage.jsx`
- `pages/settings/NotificationPreferencesPage.jsx`

---

**Última actualización:** 3 de octubre de 2025  
**Estado del proyecto:** 40% completado (↑10% por estructura de menú y módulos base)
