# 🔧 Solución de Problemas - Acceso a Roles y Parámetros

## 🐛 Problema Reportado

**Síntoma**: Al intentar acceder a "Roles y permisos" o "Parámetros del sistema", la aplicación redirige al Dashboard.

---

## 🔍 Diagnóstico

Este problema ocurre cuando el usuario **no tiene permisos de administrador** o el rol no está configurado correctamente.

### Verificación del Usuario

1. **Abrir consola del navegador** (F12)
2. **Ejecutar**:
```javascript
const user = JSON.parse(localStorage.getItem('user'));
console.log('Usuario actual:', user);
console.log('Rol:', user?.rol);
console.log('Permisos:', user?.permisos);
```

3. **Verificar el resultado**:
   - ✅ Si `rol` es `"admin"` → Debería funcionar
   - ❌ Si `rol` es `"usuario"`, `"vendedor"`, etc. → No tiene acceso
   - ❌ Si `rol` es `undefined` o `null` → Problema de autenticación

---

## ✅ Soluciones

### Solución 1: Convertir Usuario en Administrador

#### Opción A: Desde MongoDB Compass/Shell
```javascript
// Conectar a MongoDB
use wiclatex

// Actualizar el usuario a admin
db.users.updateOne(
  { email: "tu_email@ejemplo.com" },
  { $set: { rol: "admin" } }
)

// Verificar
db.users.findOne({ email: "tu_email@ejemplo.com" })
```

#### Opción B: Crear script en backend
Crea el archivo `backend/make-admin.js`:

```javascript
const mongoose = require('mongoose');
const User = require('./models/User');

const makeAdmin = async (email) => {
  try {
    await mongoose.connect('mongodb://localhost:27017/wiclatex');
    
    const user = await User.findOneAndUpdate(
      { email: email },
      { $set: { rol: 'admin' } },
      { new: true }
    );
    
    if (!user) {
      console.log('❌ Usuario no encontrado');
    } else {
      console.log('✅ Usuario actualizado a admin:', user.nombre);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

// Ejecutar: node make-admin.js
makeAdmin('tu_email@ejemplo.com');
```

**Ejecutar**:
```bash
cd backend
node make-admin.js
```

#### Opción C: Desde la API con Postman/Thunder Client
```http
PUT http://localhost:3003/api/users/TU_USER_ID
Authorization: Bearer TU_TOKEN
Content-Type: application/json

{
  "rol": "admin"
}
```

---

### Solución 2: Cerrar Sesión y Volver a Iniciar

Después de cambiar el rol en la base de datos:

1. **Cerrar sesión** en la aplicación
2. **Volver a iniciar sesión**
3. El token nuevo tendrá el rol actualizado

O forzar la actualización:
```javascript
// En consola del navegador (F12)
localStorage.clear();
location.reload();
```

---

### Solución 3: Verificar que el Backend Devuelve el Rol

**Backend** (`authController.js` - Login):
```javascript
// Verificar que el token incluye el rol
const token = jwt.sign(
  { 
    id: user._id,
    rol: user.rol,  // ← IMPORTANTE
    email: user.email 
  },
  process.env.JWT_SECRET
);
```

**Backend** (`auth.js` middleware):
```javascript
// Verificar que el middleware decodifica el rol
req.user = {
  id: decoded.id,
  rol: decoded.rol,  // ← IMPORTANTE
  email: decoded.email
};
```

---

### Solución 4: Crear Usuario Admin Inicial

Si no tienes ningún admin, usa el script `create_admin.js` que ya existe:

```bash
cd backend
node create_admin.js
```

Esto creará un usuario con:
- **Email**: admin@wiclatex.com
- **Contraseña**: admin123
- **Rol**: admin

---

## 🧪 Verificación de la Solución

### 1. Verificar en la Consola del Navegador
```javascript
// Después de iniciar sesión
const user = JSON.parse(localStorage.getItem('user'));
console.log('✅ Verificación:', {
  nombre: user.nombre,
  rol: user.rol,
  esAdmin: user.rol === 'admin'
});
```

**Resultado esperado**:
```javascript
{
  nombre: "Tu Nombre",
  rol: "admin",
  esAdmin: true
}
```

### 2. Verificar Acceso a las Rutas

**URLs para probar**:
- ✅ `/admin/roles` → Debe mostrar la página de Roles y Permisos
- ✅ `/configuracion/parametros` → Debe mostrar Parámetros del Sistema
- ✅ `/configuracion/notificaciones` → Todos los usuarios pueden acceder

### 3. Verificar en el Menú

El menú "Configuración" debe mostrar:
- Usuarios
- Roles y permisos ← Si eres admin
- Parámetros del sistema ← Si eres admin
- Preferencias de notificaciones ← Todos

---

## 🔐 Estructura de Permisos

### Roles del Sistema

1. **admin** (Administrador)
   - Acceso total al sistema
   - Puede crear/editar/eliminar usuarios
   - Puede gestionar roles y permisos
   - Puede configurar parámetros del sistema

2. **usuario** (Usuario estándar)
   - Acceso limitado según permisos asignados
   - No puede acceder a configuración administrativa

3. **vendedor**, **contador**, **tecnico**, etc.
   - Roles personalizados con permisos específicos

### Validación en el Código

**Sidebar.jsx**:
```javascript
{
  title: "Roles y permisos",
  path: "/admin/roles",
  visible: isAdmin() || hasPermission("roles.ver"),
}
```

**AdminRoute.jsx**:
```javascript
if (!isAdmin()) {
  return <Navigate to="/" replace />;
}
```

---

## 📝 Notas Importantes

### 1. Diferencia entre `user.rol` y `user.role`
⚠️ **IMPORTANTE**: El campo en la base de datos es `rol` (sin 'e'), no `role`.

```javascript
// ✅ CORRECTO
user.rol === 'admin'

// ❌ INCORRECTO
user.role === 'admin'
```

### 2. Token JWT debe incluir el rol
El token debe generarse con el rol del usuario:
```javascript
jwt.sign({ id: user._id, rol: user.rol }, secret);
```

### 3. LocalStorage debe tener el usuario completo
```javascript
localStorage.setItem('user', JSON.stringify({
  _id: user._id,
  nombre: user.nombre,
  email: user.email,
  rol: user.rol,  // ← CRÍTICO
  permisos: user.permisos
}));
```

---

## 🚀 Pasos Rápidos (TL;DR)

```bash
# 1. Crear admin inicial
cd backend
node create_admin.js

# 2. Iniciar backend
npm start

# 3. En otra terminal, iniciar frontend
cd ../frontend
npm run dev

# 4. Abrir navegador
http://localhost:5173/login

# 5. Login con admin
Email: admin@wiclatex.com
Password: admin123

# 6. Probar rutas
http://localhost:5173/admin/roles
http://localhost:5173/configuracion/parametros
```

---

## 🆘 Si el Problema Persiste

### Verificar logs del AdminRoute

Abre la consola del navegador y busca:
```
AdminRoute: Usuario no es admin, redirigiendo... { user: "...", rol: "..." }
```

Esto te dirá exactamente qué rol tiene el usuario.

### Verificar en MongoDB

```javascript
// Conectar a MongoDB
use wiclatex

// Ver todos los usuarios y sus roles
db.users.find({}, { nombre: 1, email: 1, rol: 1 })

// Resultado esperado:
// { "_id": ..., "nombre": "Admin", "email": "admin@wiclatex.com", "rol": "admin" }
```

### Verificar el Token

```javascript
// En consola del navegador
const token = localStorage.getItem('token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('Token payload:', payload);
// Debe incluir: { id: "...", rol: "admin", email: "..." }
```

---

## ✅ Checklist de Verificación

- [ ] Usuario tiene rol "admin" en MongoDB
- [ ] Token JWT incluye el campo "rol"
- [ ] LocalStorage tiene el usuario con rol "admin"
- [ ] Se cerró sesión y se volvió a iniciar después de cambiar el rol
- [ ] AdminRoute está importando usePermissions correctamente
- [ ] Backend devuelve el rol en la respuesta de login
- [ ] Consola del navegador no muestra "Usuario no es admin"

---

**Si sigues estos pasos, el problema debería resolverse! 🎉**
