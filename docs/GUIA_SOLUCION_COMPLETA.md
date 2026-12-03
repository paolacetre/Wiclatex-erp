# 🎯 GUÍA COMPLETA - Solución al Problema de Acceso

## 📊 Estado Actual del Sistema

### ✅ Lo que SÍ funciona:
- Backend corriendo en puerto 3003 ✅
- Frontend corriendo en puerto 5173 ✅
- Base de datos MongoDB conectada ✅
- Sistema de autenticación funcionando ✅
- 5 usuarios creados (2 admin, 3 regulares) ✅
- Módulos implementados correctamente ✅

### ❌ El Problema:
**No puedes acceder a "Roles y permisos" ni "Parámetros del sistema"**

### 🔍 Causa:
Estás logueado con un usuario que **NO tiene rol de administrador**.

---

## 🚀 SOLUCIÓN RÁPIDA (Elige una)

### Solución A: Usar Usuario Admin Existente (Más Rápido ⚡)

1. **Cerrar sesión** en http://localhost:5173

2. **Iniciar sesión** con:
   - Email: `admin@wiclatex.com`
   - Contraseña: `admin123`

3. **Probar acceso**:
   - Ir a: Configuración > Roles y permisos
   - Ir a: Configuración > Parámetros del sistema

✅ **Listo!** Deberías ver todos los formularios.

---

### Solución B: Hacer Admin a Tu Usuario Actual

Si prefieres seguir usando tu usuario actual:

```powershell
# Abrir PowerShell en la carpeta del proyecto
cd "C:\Users\Paola\Desktop\proyecto wiclatex\backend"

# Ejecutar (reemplaza con TU email)
node make-user-admin.js tu_email@wiclatex.com
```

**Ejemplos**:
```powershell
# Para Acenet
node make-user-admin.js acenet.mosquera@wiclatex.com

# Para Andrea
node make-user-admin.js andrea.cetre@wiclatex.com

# Para Paola (también la activará)
node make-user-admin.js paola.mosquera@wiclatex.com
```

**Después**:
1. Cierra sesión en la app
2. Vuelve a iniciar sesión
3. Ahora tendrás acceso completo

---

## 🔍 Cómo Verificar tu Usuario Actual

### En el Navegador:

1. Abre la consola (F12)
2. Pega y ejecuta:

```javascript
const user = JSON.parse(localStorage.getItem('user'));
console.table({
  'Nombre': user.nombre + ' ' + user.apellido,
  'Email': user.email,
  'Rol': user.rol,
  '¿Es Admin?': user.rol === 'admin' ? '✅ SÍ' : '❌ NO'
});
```

---

## 📋 Usuarios Disponibles en tu Sistema

| Usuario | Email | Rol | Estado | ¿Puede acceder? |
|---------|-------|-----|--------|-----------------|
| Admin Demo | admin@demo.com | admin | ✅ Activo | ✅ SÍ |
| Administrador Sistema | admin@wiclatex.com | admin | ✅ Activo | ✅ SÍ |
| Acenet Mosquera | acenet.mosquera@wiclatex.com | contador | ✅ Activo | ❌ NO |
| Andrea Cetre | andrea.cetre@wiclatex.com | tecnico | ✅ Activo | ❌ NO |
| Paola Mosquera | paola.mosquera@wiclatex.com | contador | ❌ Inactivo | ❌ NO |

---

## 🛠️ Scripts Útiles Creados

### 1. Listar usuarios
```bash
cd backend
node list-users.js
```

### 2. Hacer admin a un usuario
```bash
cd backend
node make-user-admin.js email@ejemplo.com
```

### 3. Crear nuevo admin (si no tienes ninguno)
```bash
cd backend
node create_admin.js
```

---

## 📝 Documentación Creada

1. **SOLUCION_RAPIDA.md** - Esta guía (inicio rápido)
2. **SOLUCION_ACCESO_ADMIN.md** - Guía técnica completa
3. **backend/SCRIPTS_ADMIN.md** - Documentación de scripts
4. **FUNCIONALIDADES_IMPLEMENTADAS.md** - Detalles técnicos de los módulos
5. **GUIA_PRUEBAS.md** - Cómo probar cada funcionalidad

---

## ✅ Checklist para Resolver el Problema

- [ ] **Paso 1**: Ejecutar `cd backend; node list-users.js` para ver usuarios
- [ ] **Paso 2**: Elegir una solución (A o B de arriba)
- [ ] **Paso 3**: Cerrar sesión en la aplicación
- [ ] **Paso 4**: Iniciar sesión como admin
- [ ] **Paso 5**: Ir a Configuración en el menú
- [ ] **Paso 6**: Clic en "Roles y permisos" → Debe mostrar la tabla
- [ ] **Paso 7**: Clic en "Parámetros del sistema" → Debe mostrar formularios
- [ ] **Paso 8**: Clic en "Preferencias de notificaciones" → Todos pueden acceder

---

## 🎯 Qué Deberías Ver Después de la Solución

### En el Menú "Configuración":
```
Configuración
├── Usuarios (si eres admin)
├── Roles y permisos (si eres admin) ← AQUÍ
├── Parámetros del sistema (si eres admin) ← AQUÍ
└── Preferencias de notificaciones (todos)
```

### En /admin/roles:
- Tabla con roles del sistema
- Botón "Crear Rol"
- Opciones para editar y gestionar permisos

### En /configuracion/parametros:
- Formulario de Información de la Empresa
- Formulario de Configuración de Impuestos
- Formulario de Configuración de Inventario

---

## 🚨 Si el Problema Persiste

### 1. Verificar en la Consola del Navegador

Busca este mensaje (significa que no eres admin):
```
AdminRoute: Usuario no es admin, redirigiendo... 
{ user: "tu nombre", rol: "contador" }
```

### 2. Verificar el Token

```javascript
// En consola del navegador
const token = localStorage.getItem('token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('Token contiene:', payload);
// Debe tener: { id: "...", rol: "admin", ... }
```

### 3. Limpiar Caché y Reintentar

```javascript
// En consola del navegador
localStorage.clear();
location.reload();
// Luego inicia sesión de nuevo
```

---

## 💡 Entendiendo el Sistema de Permisos

### Roles Disponibles:
- **admin**: Acceso total, puede ver y modificar todo
- **contador**: Acceso a finanzas, limitado a otras áreas
- **tecnico**: Acceso a mantenimientos y técnico
- **vendedor**: Acceso a ventas y clientes
- **usuario**: Acceso básico

### Rutas Protegidas (Solo Admin):
- `/admin/roles` - Gestión de roles
- `/configuracion/parametros` - Parámetros del sistema
- `/usuarios` - Gestión de usuarios

### Rutas para Todos:
- `/` - Dashboard
- `/configuracion/notificaciones` - Preferencias personales
- `/profile` - Perfil de usuario

---

## 🎉 Éxito Confirmado Cuando...

✅ Puedes acceder a `http://localhost:5173/admin/roles`  
✅ Ves la tabla con roles del sistema  
✅ Puedes crear un rol nuevo  
✅ Puedes gestionar permisos  
✅ Puedes acceder a parámetros del sistema  
✅ Ves los 3 formularios de configuración  

---

## 📞 Comandos de Emergencia

```powershell
# Si nada funciona, resetea todo:

# 1. Para el backend
taskkill /F /IM node.exe

# 2. Para el frontend  
taskkill /F /IM node.exe

# 3. Inicia de nuevo
cd backend
npm start

# 4. En otra terminal
cd frontend
npm run dev

# 5. Limpia el navegador
# F12 → Console → localStorage.clear() → location.reload()

# 6. Inicia sesión con admin@wiclatex.com / admin123
```

---

## 📚 Documentos de Referencia

Para más detalles:
- **SOLUCION_ACCESO_ADMIN.md** - Troubleshooting avanzado
- **backend/SCRIPTS_ADMIN.md** - Guía de scripts CLI
- **FUNCIONALIDADES_IMPLEMENTADAS.md** - Documentación técnica
- **GUIA_PRUEBAS.md** - Cómo probar el sistema

---

## ✅ Resumen Ultra-Rápido

```bash
# 1. Lista usuarios
cd backend
node list-users.js

# 2. Haz admin a tu usuario (o usa admin@wiclatex.com)
node make-user-admin.js tu_email@wiclatex.com

# 3. En el navegador:
#    - Cierra sesión
#    - Inicia sesión de nuevo
#    - Ve a Configuración > Roles y permisos
#    - ¡Debería funcionar!
```

---

**🎯 Ahora sí, todo debería funcionar correctamente! Si sigues estos pasos, podrás acceder a Roles y Parámetros sin problema. 🚀**
