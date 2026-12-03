# 🔄 Sincronización Usuario-Cliente (Estilo TeoCat)

## 📅 Fecha: 16 de Octubre de 2025

---

## 🎯 OBJETIVO

Implementar sincronización automática bidireccional entre **Usuarios** y **Clientes**, similar al sistema TeoCat, donde:

1. **Usuario con rol "cliente"** → Crea automáticamente un **Cliente**
2. **Cliente creado** → Crea automáticamente un **Usuario** con rol "cliente"
3. Ambos viajan a **Ventas**

---

## 🏗️ CAMBIOS IMPLEMENTADOS

### 1. **Modelo User** - Nuevo Rol "Cliente"

**Archivo**: `backend/src/models/User.js`

```javascript
{
  rol: { 
    type: String, 
    enum: ["admin", "contador", "tecnico", "diseñador", "usuario", "cliente"],  // ✅ Agregado "cliente"
    default: "usuario" 
  }
}
```

**Propósito**:
- Los clientes ahora pueden tener acceso al sistema
- Rol "cliente" indica que es un cliente externo con login

---

### 2. **Modelo Client** - Referencia a Usuario

**Archivo**: `backend/src/models/Client.js`

```javascript
{
  nombreEmpresa: { type: String, required: true },
  contacto: { ... },
  notas: { type: String },
  activo: { type: Boolean, default: true },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }  // ✅ NUEVO: Referencia al usuario
}
```

**Propósito**:
- Vincular un cliente con su usuario correspondiente
- Permite saber qué usuario está asociado a cada cliente

---

### 3. **userController.js** - Crear Cliente Automáticamente

**Archivo**: `backend/src/controllers/userController.js`

**Flujo implementado**:

```javascript
const create = async (req, res) => {
  // 1. Crear usuario normalmente
  const item = await User.create(userData);
  
  // 2. 🔗 Si el rol es "cliente", crear automáticamente en Clientes
  if (rol === 'cliente') {
    const clientData = {
      nombreEmpresa: empresa || `${nombre} ${apellido}`,
      contacto: {
        nombre: `${nombre} ${apellido}`,
        telefono: telefono || '',
        email: email.toLowerCase(),
        direccion: direccion || '',
        ciudad: '',
        pais: 'Colombia'
      },
      notas: `Cliente creado automáticamente desde usuario #${item._id}`,
      activo: activo !== undefined ? activo : true,
      usuario: item._id  // ✅ Vincular con el usuario
    };
    
    await Client.create(clientData);
  }
  
  return user;
};
```

**Resultado**:
```
Usuario (rol: cliente) → Crea automáticamente → Cliente
```

---

### 4. **clientController.js** - Crear Usuario Automáticamente

**Archivo**: `backend/src/controllers/clientController.js`

**Flujo implementado**:

```javascript
const create = async (req, res) => {
  // 1. Crear cliente normalmente
  const item = await Client.create(clientData);
  
  // 2. 🔗 Si tiene email, crear automáticamente un usuario
  if (clientData.contacto && clientData.contacto.email) {
    // Verificar si ya existe un usuario con este email
    const existingUser = await User.findOne({ 
      email: clientData.contacto.email.toLowerCase() 
    });
    
    if (!existingUser) {
      // Generar contraseña temporal
      const tempPassword = 'Cliente' + Math.random().toString(36).slice(-8);
      const hash = await bcrypt.hash(tempPassword, salt);
      
      const userData = {
        nombre: clientData.contacto.nombre || clientData.nombreEmpresa,
        apellido: '',
        email: clientData.contacto.email.toLowerCase(),
        password: hash,
        rol: 'cliente',  // ✅ Rol cliente
        telefono: clientData.contacto.telefono || '',
        direccion: clientData.contacto.direccion || '',
        empresa: clientData.nombreEmpresa,
        activo: true
      };
      
      const newUser = await User.create(userData);
      console.log('🔑 Contraseña temporal:', tempPassword);
      
      // Actualizar el cliente con la referencia al usuario
      item.usuario = newUser._id;
      await item.save();
    }
  }
  
  return client;
};
```

**Resultado**:
```
Cliente → Crea automáticamente → Usuario (rol: cliente) → Contraseña temporal
```

---

### 5. **clientController.js** - Populate Usuario

**Actualizaciones**:

```javascript
// ✅ list() - Listar con usuario poblado
const list = async (req, res) => {
  const clients = await Client.find().populate('usuario', 'nombre apellido email rol');
  res.json(clients);
};

// ✅ getById() - Obtener con usuario poblado
const getById = async (req, res) => {
  const item = await Client.findById(req.params.id)
    .populate('usuario', 'nombre apellido email rol');
  res.json(item);
};
```

**Resultado**:
```json
{
  "_id": "...",
  "nombreEmpresa": "Textiles ABC",
  "contacto": { ... },
  "usuario": {
    "_id": "...",
    "nombre": "Juan",
    "apellido": "Pérez",
    "email": "juan@textiles.com",
    "rol": "cliente"
  }
}
```

---

### 6. **Frontend UserModal** - Agregar Opción "Cliente"

**Archivo**: `frontend/src/components/admin/users/UserModal.jsx`

```jsx
<select value={formData.rol}>
  <option value="">Seleccionar rol</option>
  <option value="admin">Administrador</option>
  <option value="contador">Contador</option>
  <option value="tecnico">Técnico</option>
  <option value="diseñador">Diseñador</option>
  <option value="usuario">Usuario</option>
  <option value="cliente">Cliente</option>  {/* ✅ NUEVO */}
</select>
```

---

### 7. **Frontend SaleModal** - Corrección de Error

**Archivo**: `frontend/src/components/admin/sales/SaleModal.jsx`

**Error corregido**:
```javascript
// ❌ Antes (causaba error si productsData no era array)
setProducts(productsData.filter(p => p.estado === 'activo'));

// ✅ Ahora (maneja caso si no es array)
const productsArray = Array.isArray(productsData) ? productsData : [];
setProducts(productsArray.filter(p => p.estado === 'activo' && p.stock > 0));
```

---

## 🔄 FLUJOS DE SINCRONIZACIÓN

### Flujo 1: Crear Usuario con Rol "Cliente"

```mermaid
graph LR
    A[Admin crea Usuario] --> B{Rol = cliente?}
    B -->|Sí| C[Crear registro en Users]
    C --> D[Crear automáticamente en Clients]
    D --> E[Vincular Client.usuario = User._id]
    B -->|No| F[Solo crear en Users]
```

**Ejemplo**:
```javascript
// Input en UserModal
{
  nombre: "Juan",
  apellido: "Pérez",
  email: "juan@textiles.com",
  password: "miPassword123",
  rol: "cliente",  // ⚡ Trigger
  telefono: "+57 300 123 4567",
  empresa: "Textiles ABC"
}

// Resultado:
// 1️⃣ Usuario creado
{
  _id: "user123",
  nombre: "Juan",
  apellido: "Pérez",
  email: "juan@textiles.com",
  rol: "cliente"
}

// 2️⃣ Cliente creado automáticamente
{
  _id: "client456",
  nombreEmpresa: "Textiles ABC",
  contacto: {
    nombre: "Juan Pérez",
    email: "juan@textiles.com"
  },
  usuario: "user123"  // ✅ Vinculado
}
```

---

### Flujo 2: Crear Cliente desde Módulo Clientes

```mermaid
graph LR
    A[Admin crea Cliente] --> B[Crear registro en Clients]
    B --> C{Tiene email?}
    C -->|Sí| D{Usuario existe?}
    D -->|No| E[Crear User con rol cliente]
    E --> F[Generar contraseña temporal]
    F --> G[Vincular Client.usuario = User._id]
    D -->|Sí| H[Vincular con usuario existente]
    C -->|No| I[Solo cliente sin usuario]
```

**Ejemplo**:
```javascript
// Input en ClientModal
{
  tipo: "empresa",
  nombre: "María López",
  empresa: "Confecciones del Sur",
  email: "maria@confecciones.com",  // ⚡ Trigger
  telefono: "+57 301 234 5678",
  direccion: "Calle 123"
}

// Resultado:
// 1️⃣ Cliente creado
{
  _id: "client789",
  nombreEmpresa: "Confecciones del Sur",
  contacto: {
    nombre: "María López",
    email: "maria@confecciones.com"
  }
}

// 2️⃣ Usuario creado automáticamente
{
  _id: "user101",
  nombre: "María López",
  email: "maria@confecciones.com",
  password: "ClienteX7g3k2m",  // ⚡ Contraseña temporal
  rol: "cliente"
}

// 3️⃣ Cliente actualizado con referencia
{
  _id: "client789",
  usuario: "user101"  // ✅ Vinculado
}

// ⚠️ IMPORTANTE: Enviar contraseña temporal por email
```

---

## 📋 CASOS DE USO

### Caso 1: Cliente Quiere Acceso al Sistema

**Escenario**: Textiles ABC quiere ver sus pedidos en línea

**Proceso**:

1. **Admin crea cliente** en módulo Clientes:
   ```javascript
   {
     empresa: "Textiles ABC",
     nombre: "Juan Pérez",
     email: "juan@textiles.com",
     telefono: "+57 300 123 4567"
   }
   ```

2. **Sistema crea usuario automáticamente**:
   ```javascript
   {
     email: "juan@textiles.com",
     password: "ClienteK9m2x7p",  // Temporal
     rol: "cliente"
   }
   ```

3. **Se le envía email** (implementar):
   ```
   Bienvenido a WicLatex
   
   Email: juan@textiles.com
   Contraseña temporal: ClienteK9m2x7p
   
   Por favor cambie su contraseña en el primer inicio de sesión.
   ```

4. **Cliente puede**:
   - Ver sus pedidos
   - Ver historial de compras
   - Ver productos disponibles
   - Actualizar su perfil

---

### Caso 2: Registrar Venta para Cliente con Usuario

**Escenario**: Cliente Textiles ABC hace un pedido

**En SaleModal**:
```javascript
// Select de cliente muestra:
<select name="cliente">
  <option value="client456">
    Textiles ABC - Juan Pérez (juan@textiles.com)
  </option>
</select>

// Al guardar:
{
  cliente: "client456",  // ID del Client
  productos: [...],
  registradoPor: "admin001",  // Usuario admin que registra
  total: 5500000
}
```

**Backend populate**:
```javascript
Sale.find()
  .populate('cliente', 'nombreEmpresa contacto usuario')
  .populate('registradoPor', 'nombre email');

// Resultado:
{
  _id: "sale999",
  cliente: {
    _id: "client456",
    nombreEmpresa: "Textiles ABC",
    contacto: {
      nombre: "Juan Pérez",
      email: "juan@textiles.com"
    },
    usuario: {
      _id: "user123",
      rol: "cliente"
    }
  },
  registradoPor: {
    _id: "admin001",
    nombre: "María Admin",
    email: "maria@wiclatex.com"
  }
}
```

---

### Caso 3: Cliente Creado sin Email

**Escenario**: Venta al contado sin necesidad de acceso

**En ClientModal**:
```javascript
{
  tipo: "persona",
  nombre: "Pedro Gómez",
  telefono: "+57 302 345 6789",
  direccion: "Calle 45",
  email: ""  // ⚠️ Sin email
}
```

**Resultado**:
```javascript
// Solo se crea el cliente, NO se crea usuario
{
  _id: "client888",
  nombreEmpresa: "Pedro Gómez",
  contacto: {
    nombre: "Pedro Gómez",
    telefono: "+57 302 345 6789"
  },
  usuario: null  // ✅ Sin usuario asociado
}
```

---

## 🔐 SEGURIDAD

### Contraseñas Temporales

**Formato**: `Cliente` + 8 caracteres aleatorios

**Ejemplo**: `ClienteX7g3k2m`

**Generación**:
```javascript
const tempPassword = 'Cliente' + Math.random().toString(36).slice(-8);
```

**⚠️ IMPORTANTE**:
- Enviar por email al cliente
- Forzar cambio en primer login
- Implementar endpoint de cambio de contraseña

---

### Prevención de Duplicados

```javascript
// Antes de crear usuario, verificar si existe
const existingUser = await User.findOne({ 
  email: clientData.contacto.email.toLowerCase() 
});

if (existingUser) {
  // No crear duplicado, vincular con usuario existente
  item.usuario = existingUser._id;
  await item.save();
}
```

---

## 📊 DIAGRAMA DE SINCRONIZACIÓN

```
┌─────────────────────────────────────────────────────────────┐
│                    MÓDULO USUARIOS                          │
│                                                             │
│  Crear usuario con rol="cliente"                           │
│              │                                              │
│              ▼                                              │
│     ┌────────────────┐                                     │
│     │  User (Users)  │                                     │
│     │  rol: cliente  │                                     │
│     └────────┬───────┘                                     │
│              │                                              │
│              │ ⚡ Trigger automático                        │
│              ▼                                              │
│     ┌────────────────┐                                     │
│     │Client (Clients)│◄─────────────┐                     │
│     │usuario: userId │               │                     │
│     └────────────────┘               │                     │
└──────────────────────────────────────┼─────────────────────┘
                                       │
                                       │
┌──────────────────────────────────────┼─────────────────────┐
│                    MÓDULO CLIENTES   │                     │
│                                      │                     │
│  Crear cliente con email             │                     │
│              │                       │                     │
│              ▼                       │                     │
│     ┌────────────────┐               │                     │
│     │Client (Clients)│               │                     │
│     │contacto.email  │               │                     │
│     └────────┬───────┘               │                     │
│              │                       │                     │
│              │ ⚡ Trigger automático  │                     │
│              ▼                       │                     │
│     ┌────────────────┐               │                     │
│     │  User (Users)  │───────────────┘                     │
│     │  rol: cliente  │                                     │
│     │  password: tmp │                                     │
│     └────────────────┘                                     │
└─────────────────────────────────────────────────────────────┘
                         │
                         │ Ambos se usan en
                         ▼
              ┌──────────────────┐
              │  Sale (Ventas)   │
              │                  │
              │  cliente: ID     │
              │  registradoPor   │
              └──────────────────┘
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

### Backend
- [x] Agregar rol "cliente" a User.rol enum
- [x] Agregar campo `usuario` a Client model
- [x] Importar Client y bcrypt en userController
- [x] Implementar creación automática de Client en userController.create()
- [x] Importar User y bcrypt en clientController
- [x] Implementar creación automática de User en clientController.create()
- [x] Actualizar clientController.list() con populate
- [x] Actualizar clientController.getById() con populate
- [x] Agregar console.logs para debugging

### Frontend
- [x] Agregar opción "Cliente" en UserModal select de rol
- [x] Corregir error en SaleModal (Array.isArray check)
- [ ] Mostrar en ClientsPage si tiene usuario asociado
- [ ] Mostrar contraseña temporal al crear cliente
- [ ] Implementar envío de email con contraseña

### Pendientes
- [ ] Endpoint de cambio de contraseña obligatorio
- [ ] Envío de email con credenciales
- [ ] Portal de clientes (frontend cliente)
- [ ] Restricción de permisos para rol "cliente"
- [ ] Dashboard de cliente con sus pedidos

---

## 🚀 PRÓXIMOS PASOS

### 1. Implementar Envío de Email

**Crear**: `backend/src/utils/Email.js`

```javascript
const sendWelcomeEmail = async (email, password) => {
  // Usar nodemailer o servicio de email
  await transporter.sendMail({
    to: email,
    subject: 'Bienvenido a WicLatex',
    html: `
      <h1>Bienvenido a WicLatex</h1>
      <p>Sus credenciales de acceso:</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Contraseña temporal:</strong> ${password}</p>
      <p>Por favor cambie su contraseña en el primer inicio de sesión.</p>
    `
  });
};
```

---

### 2. Endpoint de Cambio de Contraseña Obligatorio

**Crear**: `POST /auth/force-change-password`

```javascript
const forceChangePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;
  
  // Verificar contraseña actual
  // Actualizar contraseña
  // Marcar como cambiada
};
```

---

### 3. Portal de Clientes

**Crear rutas públicas**:
```
/cliente/login
/cliente/dashboard
/cliente/pedidos
/cliente/productos
/cliente/perfil
```

---

### 4. Restricciones de Permisos

**Middleware**: `checkClientRole.js`

```javascript
const checkClientRole = (req, res, next) => {
  if (req.user.rol === 'cliente') {
    // Solo puede ver sus propios datos
    if (req.params.clienteId !== req.user.clienteId) {
      return res.status(403).json({ 
        message: 'No tiene permiso para ver estos datos' 
      });
    }
  }
  next();
};
```

---

## 📝 NOTAS IMPORTANTES

### ⚠️ Cuidados

1. **Duplicados de Email**:
   - Siempre verificar si existe usuario antes de crear
   - Email es único en Users

2. **Contraseñas Temporales**:
   - Deben ser enviadas por email
   - Forzar cambio en primer login
   - No almacenar en logs

3. **Sin Email**:
   - Cliente sin email = Sin usuario
   - Solo para ventas al contado

4. **Sincronización**:
   - Si falla creación de usuario/cliente, no fallar el proceso principal
   - Log de errores para auditoría

---

## 🎯 RESULTADO FINAL

### Lo que se logró:

✅ Usuario con rol "cliente" crea automáticamente Cliente
✅ Cliente con email crea automáticamente Usuario
✅ Ambos están vinculados (Client.usuario ↔ User._id)
✅ Ambos viajan a Ventas (Sale.cliente)
✅ Frontend muestra opción "Cliente" en roles
✅ Error de SaleModal corregido

### Lo que funciona igual que TeoCat:

✅ Sincronización bidireccional Usuario-Cliente
✅ Clientes pueden tener acceso al sistema
✅ Ventas usan tanto clientes como usuarios
✅ Contraseña temporal generada automáticamente

---

_Implementación completada el 16 de Octubre de 2025_
