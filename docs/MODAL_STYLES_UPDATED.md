# 🎨 Actualización de Estilos de Modales - Proyecto Wiclatex

## 📋 Resumen de Cambios

Se ha aplicado un **estilo consistente tipo ventana (windowed)** a todos los modales del proyecto, siguiendo el diseño de referencia de TeoCat. Todos los modales ahora tienen:

### ✨ Características Principales

1. **Ventana Compacta y Profesional**
   - Tamaño fijo consistente: `max-w-xl` (32rem) o `max-w-2xl` (42rem) según necesidad
   - Altura fija: `h-[520px]` o `h-[620px]` para modales con más contenido
   - Diseño tipo ventana flotante con bordes redondeados (`rounded-xl`)

2. **Header con Gradiente Animado**
   - Gradiente animado de 3 colores corporativos (turquesa, verde lima, naranja)
   - Animación suave de 12 segundos
   - Título en blanco con sombra de texto
   - Botón de cierre con hover elegante
   - Clases aplicadas: `modal-header`, `modal-title`

3. **Backdrop con Blur**
   - Fondo oscuro semi-transparente: `bg-black/60`
   - Efecto de desenfoque: `backdrop-blur-sm`
   - Cierre al hacer clic fuera del modal

4. **Contenido Scrollable Siempre Visible**
   - Área de contenido con scroll vertical: `overflow-y-auto`
   - Scroll siempre visible y funcional
   - Layout flexible: `flex-1 min-h-0`
   - Padding interno: `p-6`

5. **Footer Fijo**
   - Footer con fondo gris claro: `bg-gray-50`
   - Borde superior sutil
   - Botones alineados a la derecha
   - No se desplaza con el contenido

6. **Animaciones Suaves**
   - Entrada: fade-in + scale + slide-up
   - Salida: fade-out + scale-down
   - Duración: 280ms con spring effect
   - Biblioteca: framer-motion

7. **Cierre con ESC**
   - Todos los modales cierran con tecla Escape
   - Prevención de scroll del body cuando modal está abierto

---

## 📁 Archivos Actualizados

### ✅ Componente Base Creado
- **`frontend/src/components/common/ModalWindow.jsx`**
  - Componente reutilizable para futuros modales
  - Props configurables: size, height, title, icon, footer
  - Portal rendering con React.createPortal

### ✅ Modales de Productos
- **`frontend/src/components/admin/products/ProductModal.jsx`**
  - Modal de creación/edición de productos
  - Ya estaba actualizado con el estilo windowed
  - Formulario con imágenes, precio formateado (COP), código autogenerado

- **`frontend/src/components/admin/products/ProductDetailModal.jsx`**
  - Modal de vista de detalles de producto
  - Ya estaba actualizado con el estilo windowed
  - Carrusel de imágenes, información técnica, badges de estado

### ✅ Modales de Usuarios
- **`frontend/src/components/admin/users/UserModal.jsx`**
  - Modal de creación/edición de usuarios
  - **ACTUALIZADO** con estilo windowed
  - Formulario con roles, permisos, email corporativo autogenerado

- **`frontend/src/components/admin/users/UserQuickViewModal.jsx`**
  - Modal de vista rápida de usuario
  - **ACTUALIZADO** con estilo windowed
  - Información básica, rol, permisos, acciones rápidas

### ✅ Modales de Ventas
- **`frontend/src/components/admin/sales/SaleDetailModal.jsx`**
  - Modal de detalles de venta
  - **ACTUALIZADO** con estilo windowed
  - Información completa: productos, cliente, pagos, entrega

### ✅ Modales de Mantenimiento
- **`frontend/src/components/admin/maintenance/MaintenanceModal.jsx`**
  - Modal de creación/edición de mantenimiento
  - **ACTUALIZADO** con estilo windowed
  - Formulario con máquinas, fechas, técnico, observaciones

### ✅ Modales de Capacitaciones
- **`frontend/src/components/admin/training/TrainingModal.jsx`**
  - Modal de creación/edición de capacitaciones
  - **ACTUALIZADO** con estilo windowed
  - Formulario con instructor, fechas, objetivos, certificación

---

## 🎨 Estilos CSS Aplicados

### Clases en `App.css` e `index.css`

```css
/* Header con gradiente animado */
.modal-header {
  background: linear-gradient(-45deg, var(--gradient-start), var(--gradient-mid), var(--gradient-end), var(--gradient-start));
  background-size: 400% 400%;
  animation: gradient 12s ease infinite;
  color: white;
  border-bottom: none;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.modal-header .btn-close {
  color: white;
  opacity: 0.8;
  filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.3));
}

.modal-header .btn-close:hover {
  opacity: 1;
}

.modal-header .modal-title {
  color: white !important;
  font-weight: 700 !important;
  font-size: 1.25rem !important;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3) !important;
}

/* Animación del gradiente */
@keyframes gradient {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
```

### Variables CSS Corporativas

```css
:root {
  /* Colores corporativos */
  --bs-primary: #00b8e0;
  --bs-success: #8fd82a;
  --bs-accent: #f5a623;
  --bs-dark: #4a3631;
  --bs-white: #FFFFFF;
  --bs-light-bg: #f8fcff;
  
  /* Colores para el gradiente animado */
  --gradient-start: #00b8e0; /* Azul turquesa */
  --gradient-mid: #8fd82a;   /* Verde lima */
  --gradient-end: #f5a623;   /* Naranja/ámbar */
}
```

---

## 🔧 Patrón de Código

### Estructura Base de Modal Actualizado

```jsx
return (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop con blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Modal tipo ventana */}
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", duration: 0.28 }}
            className="relative bg-white rounded-xl shadow-2xl border border-gray-300 max-w-xl w-full h-[520px] flex flex-col"
            onClick={(e) => e.stopPropagation()}
            role="dialog" 
            aria-modal="true"
          >
            {/* Barra superior tipo ventana con gradiente */}
            <div className="modal-header flex items-center justify-between px-6 py-4 rounded-t-xl shrink-0">
              <h2 className="modal-title text-xl font-bold text-white flex items-center gap-2">
                <Icon size={24} />
                Título del Modal
              </h2>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200 transition-colors btn-close btn-close-white"
                aria-label="Cerrar modal"
              >
                <X size={24} />
              </button>
            </div>

            {/* Body scrollable */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 min-h-0">
              {/* Contenido del modal */}
            </div>

            {/* Footer con botones */}
            <div className="shrink-0 flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Guardar
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    )}
  </AnimatePresence>
);
```

---

## 📌 Pendientes (Opcional)

Los siguientes modales **NO fueron actualizados** pero pueden seguir el mismo patrón si es necesario:

- `frontend/src/components/admin/design/DesignModal.jsx`
- `frontend/src/components/admin/design/DesignGalleryModal.jsx`
- `frontend/src/components/admin/roles/RoleModal.jsx`
- `frontend/src/components/admin/roles/RolePermissionsModal.jsx`
- `frontend/src/components/admin/notifications/NotificationModal.jsx`
- `frontend/src/components/admin/sales/SaleModal.jsx` (crear/editar ventas)
- `frontend/src/components/admin/maintenance/MaintenanceDetailModal.jsx`
- `frontend/src/components/admin/training/TrainingDetailModal.jsx`

**Para actualizarlos**, sigue el patrón de código mostrado arriba, reemplazando la estructura antigua por la nueva.

---

## 🚀 Beneficios de los Cambios

1. ✅ **Consistencia Visual**: Todos los modales lucen iguales y profesionales
2. ✅ **Mejor UX**: Modales más compactos, fáciles de leer y usar
3. ✅ **Scroll Siempre Visible**: El contenido largo es scrollable sin ocultar el header/footer
4. ✅ **Animaciones Suaves**: Transiciones elegantes de entrada/salida
5. ✅ **Gradiente Corporativo**: Header animado con los colores de la empresa
6. ✅ **Responsive**: Funcionan en diferentes tamaños de pantalla
7. ✅ **Accesibilidad**: role="dialog", aria-modal, cierre con ESC

---

## 📝 Notas Finales

- Todos los modales usan **framer-motion** para animaciones
- Se usa **createPortal** para renderizar en el DOM raíz (evita z-index issues)
- El backdrop tiene **backdrop-blur-sm** para efecto glassmorphism
- El header usa clases `.modal-header` y `.modal-title` definidas en CSS
- Los íconos vienen de **lucide-react**

**Fecha de actualización**: 10 de octubre de 2025
**Desarrollador**: GitHub Copilot IA
