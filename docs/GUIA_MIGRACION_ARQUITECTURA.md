# 🚀 GUÍA DE MIGRACIÓN - DE LA ESTRUCTURA ACTUAL A ARQUITECTURA PROFESIONAL

## Fase 1: Backend - Reorganización en Capas

### Paso 1: Preparación (Sin eliminar archivo original)

```bash
# 1. Crear la nueva estructura de carpetas
cd backend/src

mkdir -p shared/middleware
mkdir -p shared/utils
mkdir -p shared/exceptions
mkdir -p shared/decorators

# Crear módulos
mkdir -p modules/{auth,users,clients,products,sales,maintenances,trainings,designs,notifications,permissions,reports,uploads}

# Dentro de cada módulo
for module in auth users clients products sales maintenances trainings designs notifications permissions reports uploads
do
  mkdir -p modules/$module/{controllers,services,repositories,models,routes,dtos,validators}
done
```

### Paso 2: Migración Modular (Recomendado: módulo por módulo)

#### Ejemplo: Migrar MÓDULO AUTH

**Antes (Estructura actual):**
```
backend/
├── controllers/authController.js
├── routes/authRoutes.js
├── models/User.js
```

**Después (Nueva estructura):**
```
modules/auth/
├── controllers/authController.js
├── services/authService.js
├── repositories/authRepository.js
├── models/User.js
├── routes/authRoutes.js
├── dtos/authDTOs.js
└── validators/authValidators.js
```

### Paso 3: Crear Carpeta de Shared (Recursos compartidos)

1. **Middleware**:
```javascript
// shared/middleware/errorHandler.js
module.exports = (err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    message: err.message,
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
};
```

2. **Utils**:
```javascript
// shared/utils/validators.js
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = (phone) => /^\d{7,}$/.test(phone);

module.exports = { validateEmail, validatePhone };
```

3. **Exceptions**:
```javascript
// shared/exceptions/AppError.js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
```

### Paso 4: Refactorizar un Controlador (Ejemplo: AUTH)

**ANTES:**
```javascript
// controllers/authController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(400).json({ message: "Credenciales inválidas" });
    }
    
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(400).json({ message: "Credenciales inválidas" });
    }
    
    const token = jwt.sign({ uid: user._id }, process.env.JWT_SECRET);
    res.json({ token, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { login };
```

**DESPUÉS:**
```javascript
// modules/auth/services/authService.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AppError = require("../../../shared/exceptions/AppError");
const authRepository = require("./repositories/authRepository");

class AuthService {
  async login(email, password) {
    const user = await authRepository.findByEmail(email);
    
    if (!user) {
      throw new AppError("Credenciales inválidas", 400);
    }
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError("Credenciales inválidas", 400);
    }
    
    const token = jwt.sign(
      { uid: user._id, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );
    
    return { token, user: this.sanitzeUser(user) };
  }
  
  sanitizeUser(user) {
    const { password, ...userWithoutPassword } = user.toObject();
    return userWithoutPassword;
  }
}

module.exports = new AuthService();
```

```javascript
// modules/auth/controllers/authController.js
const authService = require("../services/authService");

class AuthController {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json(result);
    } catch (error) {
      next(error); // Pasa al error handler
    }
  }
}

module.exports = new AuthController();
```

```javascript
// modules/auth/repositories/authRepository.js
const User = require("../models/User");

class AuthRepository {
  async findByEmail(email) {
    return await User.findOne({ email });
  }
  
  async findById(id) {
    return await User.findById(id);
  }
  
  async create(userData) {
    return await User.create(userData);
  }
}

module.exports = new AuthRepository();
```

### Paso 5: Actualizar Rutas

**ANTES:**
```javascript
// routes/authRoutes.js
const { login, register } = require("../controllers/authController");
const router = require("express").Router();

router.post("/login", login);
router.post("/register", register);

module.exports = router;
```

**DESPUÉS:**
```javascript
// modules/auth/routes/authRoutes.js
const express = require("express");
const authController = require("../controllers/authController");
const { validateLoginDTO } = require("../validators/authValidators");

const router = express.Router();

router.post("/login", validateLoginDTO, (req, res, next) => {
  authController.login(req, res, next);
});

module.exports = router;
```

### Paso 6: Crear DTOs (Data Transfer Objects)

```javascript
// modules/auth/dtos/authDTOs.js
class LoginDTO {
  constructor(email, password) {
    this.email = email;
    this.password = password;
  }
}

class RegisterDTO {
  constructor(nombre, email, password, confirmPassword) {
    this.nombre = nombre;
    this.email = email;
    this.password = password;
    this.confirmPassword = confirmPassword;
  }
}

module.exports = { LoginDTO, RegisterDTO };
```

### Paso 7: Actualizar index.js Principal

**DESPUÉS:**
```javascript
// index.js
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./src/config/db");
const errorHandler = require("./src/shared/middleware/errorHandler");

// Importar rutas de módulos
const authRoutes = require("./src/modules/auth/routes/authRoutes");
const userRoutes = require("./src/modules/users/routes/userRoutes");
const clientRoutes = require("./src/modules/clients/routes/clientRoutes");
const productRoutes = require("./src/modules/products/routes/productRoutes");
const saleRoutes = require("./src/modules/sales/routes/saleRoutes");
const maintenanceRoutes = require("./src/modules/maintenances/routes/maintenanceRoutes");
const trainingRoutes = require("./src/modules/trainings/routes/trainingRoutes");
const designRoutes = require("./src/modules/designs/routes/designRoutes");
const notificationRoutes = require("./src/modules/notifications/routes/notificationRoutes");
const reportRoutes = require("./src/modules/reports/routes/reportRoutes");

const app = express();

// Middleware
connectDB();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Rutas
app.get("/", (req, res) => res.json({ message: "✅ API ERP funcionando" }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/products", productRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/maintenances", maintenanceRoutes);
app.use("/api/trainings", trainingRoutes);
app.use("/api/designs", designRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);

// Error handler (SIEMPRE AL FINAL)
app.use(errorHandler);

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});
```

---

## Fase 2: Frontend - Reorganización por Características

### Paso 1: Crear Structure de Features

```bash
cd frontend/src

# Crear carpeta features
mkdir -p features/{auth,dashboard,users,clients,products,sales,maintenances,trainings,designs,notifications,settings}

# Dentro de cada feature
for feature in auth dashboard users clients products sales maintenances trainings designs notifications settings
do
  mkdir -p features/$feature/{pages,components,hooks,services}
done

# Crear shared
mkdir -p shared/{hooks,utils,styles,config}
mkdir -p shared/components/{common,forms,loaders}
```

### Paso 2: Mover Páginas a Features

```bash
# Ejemplo: Mover páginas de clientes
mv pages/clients/* features/clients/pages/
mv pages/ClientsPage.jsx features/clients/pages/ClientsListPage.jsx
mv pages/ClientCreate.jsx features/clients/pages/ClientCreatePage.jsx
mv pages/ClientEdit.jsx features/clients/pages/ClientEditPage.jsx
```

### Paso 3: Crear Hooks Personalizados por Feature

**ANTES:**
```javascript
// pages/clients/ClientCreate.jsx
import { useState } from 'react';
import { clientService } from '../../services';

export default function ClientCreate() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({...});
  
  const handleSubmit = async (e) => {
    setLoading(true);
    try {
      await clientService.create(formData);
      // Navigate...
    } finally {
      setLoading(false);
    }
  };
  
  // ...resto del código
}
```

**DESPUÉS:**
```javascript
// features/clients/hooks/useClients.js
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clientService from '../services/clientService';

export const useClients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  const fetchClients = async () => {
    setLoading(true);
    try {
      const data = await clientService.getAll();
      setClients(data);
    } finally {
      setLoading(false);
    }
  };
  
  const createClient = async (clientData) => {
    setLoading(true);
    try {
      const newClient = await clientService.create(clientData);
      setClients([...clients, newClient]);
      navigate('/clients');
      return newClient;
    } finally {
      setLoading(false);
    }
  };
  
  return { clients, loading, fetchClients, createClient };
};
```

```javascript
// features/clients/pages/ClientCreatePage.jsx
import { useClients } from '../hooks/useClients';
import ClientForm from '../components/ClientForm';

export default function ClientCreatePage() {
  const { createClient, loading } = useClients();
  
  const handleSubmit = (formData) => {
    createClient(formData);
  };
  
  return (
    <div>
      <h1>Crear Cliente</h1>
      <ClientForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}
```

### Paso 4: Organizar Servicios por Feature

```javascript
// features/clients/services/clientService.js
import api from '../../../shared/config/apiConfig';

class ClientService {
  async getAll() {
    const { data } = await api.get('/clients');
    return data;
  }
  
  async getById(id) {
    const { data } = await api.get(`/clients/${id}`);
    return data;
  }
  
  async create(clientData) {
    const { data } = await api.post('/clients', clientData);
    return data;
  }
  
  async update(id, clientData) {
    const { data } = await api.put(`/clients/${id}`, clientData);
    return data;
  }
  
  async delete(id) {
    const { data } = await api.delete(`/clients/${id}`);
    return data;
  }
}

export default new ClientService();
```

### Paso 5: Crear Componentes Compartidos

```javascript
// shared/components/common/Table.jsx
import React from 'react';

export const Table = ({ columns, data, loading, onRowClick }) => {
  if (loading) return <div>Cargando...</div>;
  
  return (
    <table>
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key}>{col.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row.id} onClick={() => onRowClick?.(row)}>
            {columns.map((col) => (
              <td key={col.key}>{row[col.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
```

---

## 📋 CHECKLIST DE MIGRACIÓN

### Backend:
- [ ] Crear estructura de carpetas
- [ ] Crear módulo auth (ejemplo)
- [ ] Refactorizar auth (Service + Repository)
- [ ] Migrar módulo usuarios
- [ ] Migrar módulo clientes
- [ ] Migrar módulo productos
- [ ] Migrar módulo ventas
- [ ] Migrar módulo mantenimientos
- [ ] Migrar módulo capacitaciones
- [ ] Migrar módulo diseños
- [ ] Migrar módulo notificaciones
- [ ] Crear shared (middleware, utils, exceptions)
- [ ] Actualizar index.js principal
- [ ] Testear todas las rutas

### Frontend:
- [ ] Crear structure de features
- [ ] Crear shared (componentes, hooks, utils)
- [ ] Migrar feature auth
- [ ] Migrar feature dashboard
- [ ] Migrar feature usuarios
- [ ] Migrar feature clientes
- [ ] Migrar feature productos
- [ ] Migrar feature ventas
- [ ] Migrar feature mantenimientos
- [ ] Migrar feature capacitaciones
- [ ] Migrar feature diseños
- [ ] Migrar feature notificaciones
- [ ] Crear hooks personalizados por feature
- [ ] Organizar servicios por feature
- [ ] Actualizar rutas (routing)
- [ ] Testear navegación

---

## 🎯 ORDEN RECOMENDADO DE MIGRACIÓN

**Semana 1:**
1. Estructura de carpetas backend
2. Módulo AUTH (ejemplo principal)
3. Estructura de carpetas frontend

**Semana 2:**
4. Features: Auth, Dashboard, Usuarios
5. Shared (componentes, hooks, utils)

**Semana 3-4:**
6. Features: Clientes, Productos, Ventas
7. Testing y ajustes

**Semana 5:**
8. Features: Mantenimientos, Capacitaciones, Diseños, Notificaciones
9. Documentación final

---

¿Necesitas ayuda para migrar un módulo específico en el backend?

