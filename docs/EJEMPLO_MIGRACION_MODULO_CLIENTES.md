# 📚 EJEMPLO PRÁCTICO - MIGRACIÓN DEL MÓDULO CLIENTES

Este documento muestra paso a paso cómo migrar un módulo completo (CLIENTES) a la nueva arquitectura.

---

## 📁 Estructura Final del Módulo Clientes

```
modules/clients/
├── controllers/
│   └── clientController.js
├── services/
│   └── clientService.js
├── repositories/
│   └── clientRepository.js
├── models/
│   └── Client.js
├── routes/
│   └── clientRoutes.js
├── dtos/
│   └── clientDTOs.js
├── validators/
│   └── clientValidators.js
└── README.md (documentación del módulo)
```

---

## 1️⃣ MODELO (Client.js)

```javascript
// modules/clients/models/Client.js
const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },
    telefono: {
      type: String,
      required: true
    },
    empresa: {
      type: String,
      required: true
    },
    direccion: {
      type: String
    },
    ciudad: {
      type: String
    },
    pais: {
      type: String
    },
    rfc: {
      type: String
    },
    notas: {
      type: String
    },
    activo: {
      type: Boolean,
      default: true
    },
    contactos: [{
      nombre: String,
      telefono: String,
      email: String,
      rol: String
    }],
    historicoVentas: [{
      venta_id: mongoose.Schema.Types.ObjectId,
      fecha: Date,
      monto: Number
    }],
    historicoServicios: [{
      servicio_id: mongoose.Schema.Types.ObjectId,
      tipo: String,
      fecha: Date
    }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Client', clientSchema);
```

---

## 2️⃣ REPOSITORY (Acceso a Datos)

```javascript
// modules/clients/repositories/clientRepository.js
const Client = require('../models/Client');

class ClientRepository {
  
  // Obtener todos los clientes
  async findAll(filters = {}) {
    try {
      const query = {};
      
      if (filters.activo !== undefined) {
        query.activo = filters.activo;
      }
      if (filters.search) {
        query.$or = [
          { nombre: { $regex: filters.search, $options: 'i' } },
          { empresa: { $regex: filters.search, $options: 'i' } },
          { email: { $regex: filters.search, $options: 'i' } }
        ];
      }
      
      return await Client.find(query)
        .limit(filters.limit || 50)
        .skip(filters.skip || 0)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw error;
    }
  }
  
  // Obtener cliente por ID
  async findById(id) {
    try {
      if (!id || id.length !== 24) {
        throw new Error('ID inválido');
      }
      return await Client.findById(id);
    } catch (error) {
      throw error;
    }
  }
  
  // Obtener cliente por email
  async findByEmail(email) {
    try {
      return await Client.findOne({ email: email.toLowerCase() });
    } catch (error) {
      throw error;
    }
  }
  
  // Crear nuevo cliente
  async create(clientData) {
    try {
      const client = new Client(clientData);
      return await client.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('El email ya existe');
      }
      throw error;
    }
  }
  
  // Actualizar cliente
  async update(id, updateData) {
    try {
      return await Client.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw error;
    }
  }
  
  // Eliminar cliente
  async delete(id) {
    try {
      return await Client.findByIdAndRemove(id);
    } catch (error) {
      throw error;
    }
  }
  
  // Obtener estadísticas del cliente
  async getClientStats(id) {
    try {
      const client = await Client.findById(id);
      return {
        totalVentas: client.historicoVentas?.length || 0,
        totalServicios: client.historicoServicios?.length || 0,
        montoTotal: client.historicoVentas?.reduce((sum, v) => sum + v.monto, 0) || 0
      };
    } catch (error) {
      throw error;
    }
  }
  
  // Agregar contacto al cliente
  async addContact(clientId, contactData) {
    try {
      return await Client.findByIdAndUpdate(
        clientId,
        { $push: { contactos: contactData } },
        { new: true }
      );
    } catch (error) {
      throw error;
    }
  }
  
  // Registrar venta
  async addSale(clientId, saleData) {
    try {
      return await Client.findByIdAndUpdate(
        clientId,
        { $push: { historicoVentas: saleData } },
        { new: true }
      );
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new ClientRepository();
```

---

## 3️⃣ SERVICE (Lógica de Negocio)

```javascript
// modules/clients/services/clientService.js
const clientRepository = require('../repositories/clientRepository');
const AppError = require('../../../shared/exceptions/AppError');

class ClientService {
  
  // Obtener todos (con paginación y filtros)
  async getAllClients(filters) {
    try {
      const clients = await clientRepository.findAll(filters);
      
      if (!clients || clients.length === 0) {
        return { success: true, data: [], total: 0 };
      }
      
      return {
        success: true,
        data: clients,
        total: clients.length
      };
    } catch (error) {
      throw new AppError('Error al obtener clientes', 500);
    }
  }
  
  // Obtener cliente por ID con detalles completos
  async getClientById(id) {
    try {
      const client = await clientRepository.findById(id);
      
      if (!client) {
        throw new AppError('Cliente no encontrado', 404);
      }
      
      const stats = await clientRepository.getClientStats(id);
      
      return {
        success: true,
        data: {
          ...client.toObject(),
          stats
        }
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Error al obtener cliente', 500);
    }
  }
  
  // Crear nuevo cliente
  async createClient(clientData) {
    try {
      // Validar que el email no exista
      const existing = await clientRepository.findByEmail(clientData.email);
      if (existing) {
        throw new AppError('El email ya está registrado', 400);
      }
      
      // Validar datos requeridos
      if (!clientData.nombre || !clientData.empresa || !clientData.email) {
        throw new AppError('Datos requeridos faltantes', 400);
      }
      
      const newClient = await clientRepository.create(clientData);
      
      return {
        success: true,
        message: 'Cliente creado exitosamente',
        data: newClient
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(error.message || 'Error al crear cliente', 400);
    }
  }
  
  // Actualizar cliente
  async updateClient(id, updateData) {
    try {
      const client = await clientRepository.findById(id);
      
      if (!client) {
        throw new AppError('Cliente no encontrado', 404);
      }
      
      // No permitir cambiar email
      if (updateData.email && updateData.email !== client.email) {
        const existing = await clientRepository.findByEmail(updateData.email);
        if (existing) {
          throw new AppError('El email ya está registrado', 400);
        }
      }
      
      const updatedClient = await clientRepository.update(id, updateData);
      
      return {
        success: true,
        message: 'Cliente actualizado exitosamente',
        data: updatedClient
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Error al actualizar cliente', 500);
    }
  }
  
  // Eliminar cliente
  async deleteClient(id) {
    try {
      const client = await clientRepository.findById(id);
      
      if (!client) {
        throw new AppError('Cliente no encontrado', 404);
      }
      
      // Soft delete: solo marcar como inactivo
      const updatedClient = await clientRepository.update(id, { activo: false });
      
      return {
        success: true,
        message: 'Cliente eliminado exitosamente',
        data: updatedClient
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Error al eliminar cliente', 500);
    }
  }
  
  // Agregar contacto a un cliente
  async addContactToClient(clientId, contactData) {
    try {
      const client = await clientRepository.findById(clientId);
      
      if (!client) {
        throw new AppError('Cliente no encontrado', 404);
      }
      
      if (!contactData.nombre || !contactData.email) {
        throw new AppError('Nombre y email del contacto son requeridos', 400);
      }
      
      const updated = await clientRepository.addContact(clientId, contactData);
      
      return {
        success: true,
        message: 'Contacto agregado exitosamente',
        data: updated
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Error al agregar contacto', 500);
    }
  }
  
  // Registrar venta de un cliente
  async recordSale(clientId, saleData) {
    try {
      const client = await clientRepository.findById(clientId);
      
      if (!client) {
        throw new AppError('Cliente no encontrado', 404);
      }
      
      const sale = {
        venta_id: saleData.venta_id,
        fecha: new Date(),
        monto: saleData.monto
      };
      
      const updated = await clientRepository.addSale(clientId, sale);
      
      return {
        success: true,
        message: 'Venta registrada en historial del cliente',
        data: updated
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Error al registrar venta', 500);
    }
  }
}

module.exports = new ClientService();
```

---

## 4️⃣ CONTROLLER (Manejo de Requests)

```javascript
// modules/clients/controllers/clientController.js
const clientService = require('../services/clientService');

class ClientController {
  
  // GET /api/clients
  async getAll(req, res, next) {
    try {
      const filters = {
        limit: parseInt(req.query.limit) || 50,
        skip: parseInt(req.query.skip) || 0,
        search: req.query.search,
        activo: req.query.activo !== 'false' // default: true
      };
      
      const result = await clientService.getAllClients(filters);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  // GET /api/clients/:id
  async getById(req, res, next) {
    try {
      const result = await clientService.getClientById(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  // POST /api/clients
  async create(req, res, next) {
    try {
      const result = await clientService.createClient(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
  
  // PUT /api/clients/:id
  async update(req, res, next) {
    try {
      const result = await clientService.updateClient(req.params.id, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  // DELETE /api/clients/:id
  async delete(req, res, next) {
    try {
      const result = await clientService.deleteClient(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  // POST /api/clients/:id/contacts
  async addContact(req, res, next) {
    try {
      const result = await clientService.addContactToClient(req.params.id, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
  
  // POST /api/clients/:id/sales
  async recordSale(req, res, next) {
    try {
      const result = await clientService.recordSale(req.params.id, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ClientController();
```

---

## 5️⃣ DTOs (Data Transfer Objects)

```javascript
// modules/clients/dtos/clientDTOs.js

class CreateClientDTO {
  constructor(nombre, email, telefono, empresa, direccion, ciudad, pais, rfc) {
    this.nombre = nombre;
    this.email = email;
    this.telefono = telefono;
    this.empresa = empresa;
    this.direccion = direccion;
    this.ciudad = ciudad;
    this.pais = pais;
    this.rfc = rfc;
  }
  
  isValid() {
    return !!(this.nombre && this.email && this.telefono && this.empresa);
  }
}

class UpdateClientDTO {
  constructor(data) {
    this.nombre = data.nombre;
    this.email = data.email;
    this.telefono = data.telefono;
    this.empresa = data.empresa;
    this.direccion = data.direccion;
    this.ciudad = data.ciudad;
    this.pais = data.pais;
    this.rfc = data.rfc;
    this.notas = data.notas;
  }
}

class ClientResponseDTO {
  constructor(client) {
    this._id = client._id;
    this.nombre = client.nombre;
    this.email = client.email;
    this.empresa = client.empresa;
    this.telefono = client.telefono;
    this.contactos = client.contactos;
    this.createdat = client.createdAt;
    this.updatedat = client.updatedAt;
  }
}

module.exports = { CreateClientDTO, UpdateClientDTO, ClientResponseDTO };
```

---

## 6️⃣ VALIDATORS (Validación)

```javascript
// modules/clients/validators/clientValidators.js
const { CreateClientDTO } = require('../dtos/clientDTOs');

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = (phone) => /^[\d\s\-\+\(\)]{7,}$/.test(phone);

const validateCreateClient = (req, res, next) => {
  const { nombre, email, telefono, empresa } = req.body;
  
  const errors = [];
  
  if (!nombre || nombre.trim().length < 2) {
    errors.push('El nombre debe tener al menos 2 caracteres');
  }
  
  if (!email || !validateEmail(email)) {
    errors.push('Email inválido');
  }
  
  if (!telefono || !validatePhone(telefono)) {
    errors.push('Teléfono inválido');
  }
  
  if (!empresa || empresa.trim().length < 2) {
    errors.push('El nombre de empresa es requerido');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      errors
    });
  }
  
  next();
};

const validateUpdateClient = (req, res, next) => {
  if (req.body.email && !validateEmail(req.body.email)) {
    return res.status(400).json({
      success: false,
      error: 'Email inválido'
    });
  }
  
  if (req.body.telefono && !validatePhone(req.body.telefono)) {
    return res.status(400).json({
      success: false,
      error: 'Teléfono inválido'
    });
  }
  
  next();
};

module.exports = {
  validateCreateClient,
  validateUpdateClient
};
```

---

## 7️⃣ ROUTES (Enrutamiento)

```javascript
// modules/clients/routes/clientRoutes.js
const express = require('express');
const clientController = require('../controllers/clientController');
const { validateCreateClient, validateUpdateClient } = require('../validators/clientValidators');
const { verifyToken } = require('../../../shared/middleware/auth');

const router = express.Router();

// Middleware global del módulo
router.use(verifyToken);

// Rutas CRUD
router.get('/', (req, res, next) => clientController.getAll(req, res, next));
router.get('/:id', (req, res, next) => clientController.getById(req, res, next));
router.post('/', validateCreateClient, (req, res, next) => clientController.create(req, res, next));
router.put('/:id', validateUpdateClient, (req, res, next) => clientController.update(req, res, next));
router.delete('/:id', (req, res, next) => clientController.delete(req, res, next));

// Rutas adicionales
router.post('/:id/contacts', (req, res, next) => clientController.addContact(req, res, next));
router.post('/:id/sales', (req, res, next) => clientController.recordSale(req, res, next));

module.exports = router;
```

---

## 8️⃣ ACTUALIZAR index.js PRINCIPAL

```javascript
// index.js
const clientRoutes = require('./src/modules/clients/routes/clientRoutes');

// Dentro de app.use()
app.use('/api/clients', clientRoutes);
```

---

## 🧪 TESTING DEL MÓDULO

```bash
# 1. Obtener todos los clientes
curl http://localhost:3003/api/clients

# 2. Crear cliente
curl -X POST http://localhost:3003/api/clients \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Empresa ABC",
    "email": "contacto@abc.com",
    "telefono": "1234567890",
    "empresa": "ABC Inc",
    "ciudad": "México",
    "pais": "México"
  }'

# 3. Obtener cliente por ID
curl http://localhost:3003/api/clients/[ID]

# 4. Actualizar cliente
curl -X PUT http://localhost:3003/api/clients/[ID] \
  -H "Content-Type: application/json" \
  -d '{
    "telefono": "9876543210"
  }'

# 5. Eliminar cliente
curl -X DELETE http://localhost:3003/api/clients/[ID]

# 6. Agregar contacto
curl -X POST http://localhost:3003/api/clients/[ID]/contacts \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "email": "juan@abc.com",
    "rol": "Gerente"
  }'

# 7. Registrar venta
curl -X POST http://localhost:3003/api/clients/[ID]/sales \
  -H "Content-Type: application/json" \
  -d '{
    "venta_id": "507f1f77bcf86cd799439011",
    "monto": 5000
  }'
```

---

## ✅ VENTAJAS DE ESTA ESTRUCTURA

✅ **Separación clara**: Repository (datos) → Service (lógica) → Controller (requests)  
✅ **Fácil de testear**: Cada capa puede testearse independientemente  
✅ **Reutilizable**: El service puede usarse desde WebSockets, Cron jobs, etc.  
✅ **Mantenible**: Cambios en lógica solo afectan el service  
✅ **Escalable**: Agregar nuevas features es simple  
✅ **Profesional**: Sigue patrones de la industria  

---

¿Necesitas que aplique este mismo patrón a otro módulo?

