# 🚀 Guía Rápida de Prueba - Nuevas Funcionalidades

## 📋 ¿Qué se implementó?

1. **Roles y Permisos** - CRUD completo
2. **Parámetros del Sistema** - Configuración funcional
3. **Preferencias de Notificaciones** - Configuración completa
4. **Bug de Sidebar** - Corregido (bucle infinito)

---

## 🎯 Cómo Probar Cada Módulo

### 1️⃣ Roles y Permisos

**URL**: `http://localhost:5173/admin/roles`

**Menú**: Configuración > Roles y permisos

**Funciones para probar**:
1. Ver tabla de roles existentes
2. Clic en "Crear Rol" → Completa el formulario → Guardar
3. Clic en menú (⋮) de un rol → "Editar Rol"
4. Clic en menú (⋮) → "Gestionar Permisos"
   - Selecciona/deselecciona módulos completos
   - Selecciona permisos individuales
   - Observa el contador de permisos
   - Guarda cambios
5. Intenta eliminar un rol (no predeterminado)

**Validaciones que deberías ver**:
- ✅ No puedes eliminar roles predeterminados
- ✅ No puedes editar el nombre de roles predeterminados
- ✅ Toast de confirmación al guardar
- ✅ Animaciones suaves

---

### 2️⃣ Parámetros del Sistema

**URL**: `http://localhost:5173/configuracion/parametros`

**Menú**: Configuración > Parámetros del sistema

**Secciones para probar**:

#### A) Información de la Empresa
1. Edita: Nombre, Email, Teléfono, Sitio Web, Dirección
2. Clic en "Guardar Cambios" (botón azul)
3. Verifica el toast de confirmación

#### B) Configuración de Impuestos
1. Cambia: IVA (%), Retención (%)
2. Activa/desactiva: Aplicar IVA a productos/servicios
3. Clic en "Guardar Cambios" (botón verde)
4. Verifica el toast de confirmación

#### C) Configuración de Inventario
1. Cambia: Stock Mínimo Predeterminado
2. Activa/desactiva: Alertar stock bajo, Permitir stock negativo
3. Clic en "Guardar Cambios" (botón naranja)
4. Verifica el toast de confirmación

---

### 3️⃣ Preferencias de Notificaciones

**URL**: `http://localhost:5173/configuracion/notificaciones`

**Menú**: Configuración > Preferencias de notificaciones

**Funciones para probar**:

#### A) Canales de Notificación
1. Clic en cada card (Email, En la App, Push)
2. Observa cómo cambia el borde y fondo
3. Los canales desactivados deshabilitarán checkboxes abajo

#### B) Tipos de Notificaciones
1. **Mantenimientos Programados**:
   - Activa/desactiva canales (Email, En la App, Push)
   - Cambia la anticipación (1, 3, 7, 15 días)

2. **Stock Mínimo**:
   - Activa/desactiva canales
   - Cambia el umbral numérico

3. **Pagos Pendientes**:
   - Activa/desactiva canales
   - Cambia los días de anticipación

4. **Otras notificaciones**:
   - Nuevas Ventas, Gestión de Clientes, Diseños Textiles
   - Activa/desactiva cada canal

5. Clic en "Guardar Preferencias" (botón morado)
6. Verifica el toast de confirmación

---

## 🔍 Cosas que Verificar

### ✅ Visuales
- [ ] Sidebar se abre y cierra correctamente
- [ ] No hay bucle infinito (la consola no se llena de logs)
- [ ] Animaciones son suaves
- [ ] Modales se abren centrados
- [ ] Backdrop oscurece el fondo
- [ ] Toast aparecen en la esquina superior derecha
- [ ] Iconos se ven correctamente
- [ ] Colores son consistentes

### ✅ Funcionales
- [ ] Formularios capturan datos
- [ ] Checkboxes cambian de estado
- [ ] Selects muestran opciones
- [ ] Inputs numéricos solo aceptan números
- [ ] Botones responden al clic
- [ ] Modales se cierran con X o Cancelar
- [ ] Toast desaparecen después de unos segundos

### ✅ Responsive
- [ ] Funciona en pantalla completa
- [ ] Funciona al reducir el ancho del navegador
- [ ] Grid se reorganiza correctamente
- [ ] Sidebar se oculta en móvil

---

## 🐛 Si Encuentras Problemas

### Problema: Bucle infinito en la consola
**Solución**: Ya está corregido. Si persiste, recarga con `Ctrl + Shift + R`

### Problema: No veo los nuevos módulos en el menú
**Solución**: 
1. Verifica que estés logueado
2. Verifica que tengas permisos de administrador
3. Recarga la página

### Problema: Los estilos se ven raros
**Solución**: 
1. Limpia caché del navegador
2. Recarga con `Ctrl + Shift + R`
3. Verifica que Tailwind esté compilando

### Problema: Los toast no aparecen
**Solución**:
1. Verifica que `react-hot-toast` esté instalado
2. Revisa la consola por errores

---

## 🎨 Características de UI para Observar

### Animaciones con Framer Motion
- Fade in al cargar página
- Slide in de modales
- Hover effects en botones
- Tap effects en cards clickeables
- Smooth transitions

### Colores Temáticos
- **Azul**: Información de empresa, Email
- **Verde**: Impuestos, Push notifications
- **Naranja**: Inventario, Mantenimientos
- **Morado**: En la App, Preferencias
- **Rojo**: Stock bajo
- **Rosa**: Diseños

### Iconos (Lucide React)
- Shield: Roles
- Lock: Permisos
- Settings: Configuración
- Bell: Notificaciones
- Mail: Email
- Phone: Teléfono
- MapPin: Dirección
- Save: Guardar
- Y muchos más...

---

## 📊 Datos de Prueba

### Para Crear un Rol Nuevo
```
Nombre: Vendedor Senior
Descripción: Vendedor con permisos avanzados
Rol Predeterminado: No
```

### Para Información de Empresa
```
Nombre: Wiclatex S.A.S.
Email: contacto@wiclatex.com
Teléfono: +57 300 123 4567
Sitio Web: www.wiclatex.com
Dirección: Calle 123 #45-67, Medellín, Colombia
```

### Para Impuestos
```
IVA: 19
Retención: 2.5
Aplicar IVA a productos: ✓
Aplicar IVA a servicios: ✓
```

---

## ✅ Checklist de Prueba Rápida

### Roles y Permisos
- [ ] Crear un rol nuevo
- [ ] Editar un rol existente
- [ ] Gestionar permisos de un rol
- [ ] Intentar eliminar un rol predeterminado (debe fallar)
- [ ] Eliminar un rol no predeterminado

### Parámetros del Sistema
- [ ] Modificar información de empresa
- [ ] Guardar configuración de impuestos
- [ ] Guardar configuración de inventario
- [ ] Verificar toasts de confirmación

### Preferencias de Notificaciones
- [ ] Activar/desactivar canales
- [ ] Configurar cada tipo de notificación
- [ ] Cambiar configuraciones adicionales
- [ ] Guardar preferencias

### General
- [ ] Sidebar no tiene bucle infinito
- [ ] Menú de Configuración muestra 4 opciones
- [ ] Navegación entre páginas funciona
- [ ] No hay errores en consola

---

## 🎯 Tiempo Estimado de Prueba

- **Prueba rápida**: 5-10 minutos
- **Prueba completa**: 15-20 minutos
- **Prueba exhaustiva**: 30+ minutos

---

## 📞 Soporte

Si encuentras algún problema:
1. Revisa la consola del navegador (F12)
2. Verifica los logs del backend
3. Consulta `FUNCIONALIDADES_IMPLEMENTADAS.md` para más detalles

---

**¡Todo está listo para probar! 🚀**

Abre `http://localhost:5173` y empieza a explorar las nuevas funcionalidades.
