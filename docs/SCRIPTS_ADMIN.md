# 🚀 Solución Rápida - Acceso a Roles y Parámetros

## ⚡ Solución Rápida (2 minutos)

### Paso 1: Listar Usuarios
```bash
cd backend
node list-users.js
```

Esto te mostrará todos los usuarios y sus roles.

### Paso 2: Hacer Admin a tu Usuario

**Opción A - Si ya tienes un usuario**:
```bash
node make-user-admin.js tu_email@ejemplo.com
```

**Opción B - Si no tienes un usuario admin**:
```bash
node create_admin.js
```
Esto crea:
- Email: `admin@wiclatex.com`
- Password: `admin123`

### Paso 3: Reiniciar Sesión
1. Cierra sesión en la aplicación
2. Vuelve a iniciar sesión con el usuario admin
3. Ahora podrás acceder a:
   - Configuración > Roles y permisos
   - Configuración > Parámetros del sistema

---

## 📋 Scripts Disponibles

### 1. `list-users.js` - Listar todos los usuarios
```bash
node list-users.js
```

**Salida ejemplo**:
```
✅ Conectado a MongoDB

📋 Total de usuarios: 3

1. 👑 Administrador Sistema
   📧 Email: admin@wiclatex.com
   🔐 Rol: admin
   ✅ Estado: Activo
   📅 Creado: 15/09/2024

2. 👤 Juan Pérez
   📧 Email: juan@ejemplo.com
   🔐 Rol: usuario
   ✅ Estado: Activo
   📅 Creado: 20/09/2024
```

### 2. `make-user-admin.js` - Convertir usuario en admin
```bash
node make-user-admin.js email@ejemplo.com
```

**Salida ejemplo**:
```
✅ Conectado a MongoDB
✅ Usuario actualizado exitosamente a administrador
👤 Nombre: Juan Pérez
📧 Email: juan@ejemplo.com
🔐 Rol: admin
✅ Activo: true

⚠️  El usuario debe cerrar sesión y volver a iniciar
```

### 3. `create_admin.js` - Crear admin predeterminado
```bash
node create_admin.js
```

**Salida ejemplo**:
```
✅ Conectado a MongoDB
✅ Usuario administrador creado exitosamente
📧 Email: admin@wiclatex.com
🔑 Contraseña: admin123
⚠️  Recuerda cambiar la contraseña después del primer inicio
```

---

## 🔍 Verificación

### En el Navegador (F12 - Consola)
```javascript
// Verificar usuario actual
const user = JSON.parse(localStorage.getItem('user'));
console.log('Rol:', user?.rol);  // Debe ser "admin"
```

### En MongoDB Compass
```javascript
// Conectar a: mongodb://localhost:27017/wiclatex
// Colección: users
// Filtro:
{ rol: "admin" }
```

---

## ❓ Preguntas Frecuentes

### ¿Por qué me redirige al dashboard?
**R**: Porque tu usuario no tiene el rol de administrador. Usa `make-user-admin.js` para solucionarlo.

### ¿Puedo tener múltiples administradores?
**R**: Sí, puedes convertir cualquier usuario en admin con `make-user-admin.js`.

### ¿Qué rutas requieren ser admin?
**R**: 
- `/admin/roles` - Roles y Permisos
- `/configuracion/parametros` - Parámetros del Sistema
- `/usuarios` - Gestión de Usuarios

### ¿Cómo verifico si soy admin?
**R**: En la consola del navegador (F12):
```javascript
JSON.parse(localStorage.getItem('user')).rol === 'admin'
```

---

## 🛠️ Troubleshooting Avanzado

### Problema: "Usuario no encontrado"
**Solución**: Lista todos los usuarios para verificar el email correcto:
```bash
node list-users.js
```

### Problema: "Ya existe un usuario administrador"
**Solución**: Usa `make-user-admin.js` en lugar de `create_admin.js`.

### Problema: Sigo sin poder acceder después de hacerme admin
**Solución**: 
1. Cierra sesión completamente
2. Limpia el localStorage:
```javascript
localStorage.clear();
location.reload();
```
3. Vuelve a iniciar sesión

---

## 📝 Notas Importantes

⚠️ **IMPORTANTE**: Después de cambiar el rol de un usuario, debe:
1. Cerrar sesión
2. Volver a iniciar sesión

Esto es necesario porque el rol se guarda en el token JWT, y el token solo se actualiza al hacer login.

---

## ✅ Checklist

- [ ] Ejecuté `list-users.js` para ver mi usuario
- [ ] Ejecuté `make-user-admin.js` con mi email
- [ ] Cerré sesión en la aplicación
- [ ] Volví a iniciar sesión
- [ ] Ahora puedo acceder a Roles y Parámetros

---

## 🆘 Si Nada Funciona

Lee el archivo completo: `SOLUCION_ACCESO_ADMIN.md`

O contacta al equipo de desarrollo con esta información:
```javascript
// Ejecutar en la consola del navegador (F12)
console.log({
  usuario: JSON.parse(localStorage.getItem('user')),
  token: localStorage.getItem('token')?.substring(0, 50) + '...',
  url_actual: window.location.href
});
```
