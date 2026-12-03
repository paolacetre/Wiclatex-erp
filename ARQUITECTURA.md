# Arquitectura WICLATEX ERP

## Diagrama General

```
┌─────────────────────────────────────────────────────────────────┐
│                        USUARIO NAVEGADOR                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                        HTTP/HTTPS
                             │
                    ┌────────▼────────┐
                    │                 │
        ┌───────────► FRONTEND VITE ◄─┴─────────┐
        │           (React 19)                  │
        │        Port: 5173                     │
        │                                       │
        │   ✓ Autenticación JWT                │
        │   ✓ Gestión de estado (Context)      │
        │   ✓ Routing (React Router)           │
        │   ✓ HTTP Client (Axios)              │
        │                                       │
        │   Components:                         │
        │   ├── Layout (Header, Sidebar)       │
        │   ├── Auth (Login, ProtectedRoute)   │
        │   ├── Pages (Dashboard, Clients...)  │
        │   └── Common (Notifications, etc)    │
        │                                       │
        └─────────────────┬─────────────────────┘
                          │
                   REST API (JSON)
                          │
                    ┌─────▼─────────────────┐
                    │                       │
                    │  BACKEND EXPRESS      │
                    │  Port: 3003           │
                    │                       │
                    │  ✓ Rutas RESTful      │
                    │  ✓ Autenticación JWT  │
                    │  ✓ Validación datos   │
                    │  ✓ CORS habilitado    │
                    │  ✓ Error handling     │
                    │                       │
                    │  Routes:              │
                    │  ├── /api/auth        │
                    │  ├── /api/users       │
                    │  ├── /api/clients     │
                    │  ├── /api/products    │
                    │  ├── /api/sales       │
                    │  ├── /api/installations
                    │  ├── /api/trainings   │
                    │  └── /api/designs     │
                    │                       │
                    └─────┬─────────────────┘
                          │
                   Mongoose/MongoDB
                          │
                    ┌─────▼─────────────────┐
                    │                       │
                    │  MONGODB             │
                    │  Port: 27017         │
                    │                       │
                    │  Colecciones:        │
                    │  ├── users           │
                    │  ├── clients         │
                    │  ├── products        │
                    │  ├── sales           │
                    │  ├── installations   │
                    │  ├── trainings       │
                    │  └── designs         │
                    │                       │
                    │  Modo: Local Demo    │
                    │  (Desconectado ahora)│
                    │                       │
                    └───────────────────────┘
```

## Flujo de Autenticación

```
1. Usuario ingresa credenciales
        │
        ▼
   Frontend (LoginForm)
        │
        ├─► Valida campos
        │
        ├─► POST /api/auth/login
        │        │
        │        ▼
        │   Backend (authRoutes)
        │        │
        │        ├─► Busca usuario en DB
        │        ├─► Verifica contraseña
        │        └─► Genera JWT token
        │
        ├─ Recibe {token, usuario}
        │
        ├─► Guarda en localStorage
        │
        └─► Redirige a /dashboard
            Interceptor automático
            agrega token a todas
            las siguientes requests
```

## Estructura de Componentes Frontend

```
App.jsx
├── AuthProvider
│   ├── Login Page
│   │   └── LoginForm
│   │
│   └── ProtectedRoute
│       └── Layout
│           ├── Header
│           ├── Sidebar
│           └── Main Content
│               ├── DashboardPage
│               ├── ClientsPage
│               ├── ProductsPage
│               ├── SalesPage
│               ├── InstallationsPage
│               ├── TrainingsPage
│               └── DesignsPage
│
└── AppProvider
    └── NotificationContainer
```

## Flujo de Datos - Ejemplo: Obtener Clientes

```
Usuario hace clic en "Clientes"
        │
        ▼
ClientsPage
        │
        ├─► useEffect(() => ejecutar())
        │
        ├─► useFetch(clientService.obtenerClientes)
        │        │
        │        ▼
        │   clientService.js
        │        │
        │        ├─► apiClient.get('/clients')
        │        │
        │        └─► Interceptor añade token JWT
        │
        ├─ HTTP GET http://localhost:3003/api/clients
        │        │
        │        ▼
        │   Backend Express
        │        │
        │        ├─► clientRoutes.get('/')
        │        │
        │        ├─► Client.find({ estado: true })
        │        │
        │        └─► res.json(clientes)
        │
        ├─ Respuesta JSON con clientes
        │
        ├─► setClientes(datos)
        │
        └─► Render tabla con datos
```

## Gestión de Estado Global

```
App
├── AuthContext
│   ├── usuario: { id, nombre, email, rol }
│   ├── token: JWT
│   ├── autenticado: boolean
│   ├── login(email, password)
│   ├── registro(nombre, email, password, rol)
│   └── logout()
│
└── AppContext
    ├── notificaciones: []
    ├── agregarNotificacion(msg, tipo, duracion)
    ├── removerNotificacion(id)
    └── cargandoGlobal: boolean
```

## Modelos de Base de Datos

```
User
├── nombre: String
├── email: String (unique)
├── password: String (hashed)
├── rol: enum ['Administrador', 'Representante', 'Técnico', 'Diseñador']
└── estado: Boolean

Client
├── nombre_empresa: String
├── tipo_documento: NIT | Cédula de ciudadanía | Cédula de extranjería | Pasaporte
├── numero_documento: String (unique) + digito_verificacion (NIT)
├── contacto_principal: String
├── email: String
├── telefono: String
├── direccion: String
├── city: String
├── pais: String
├── historial_compras: [Sale]
└── historial_servicios: [Installation]

Product
├── nombre: String
├── tipo: enum ['Máquina', 'Accesorio']
├── precio: Number
├── stock: Number
├── codigo_producto: String (unique)
├── especificaciones: Object
└── imagen_url: String

Sale
├── numero_venta: String (unique)
├── cliente: Client ref
├── productos: [{producto, cantidad, precio_unitario}]
├── total: Number
├── estado: enum ['Cotización', 'Pedido', 'En Proceso', 'Completado']
├── fecha_venta: Date
└── fecha_entrega: Date

Installation
├── numero_instalacion: String (unique)
├── cliente: Client ref
├── producto: Product ref
├── tecnico_asignado: User ref
├── fecha_instalacion: Date
├── estado: enum ['Programada', 'En Proceso', 'Completada', 'Pendiente']
├── historial_mantenimientos: [{fecha, descripcion, tecnico}]
└── fecha_proximo_mantenimiento: Date

Training
├── nombre: String
├── duracion_horas: Number
├── instructor: User ref
├── participantes: [User]
├── fecha_inicio: Date
├── fecha_fin: Date
├── estado: enum ['Programada', 'En Curso', 'Completada', 'Cancelada']
└── material_url: String

Design
├── nombre: String
├── diseñador: User ref
├── estado: enum ['Borrador', 'Revisión', 'Aprobado', 'Publicado', 'Descontinuado']
├── tipo_licencia: enum ['Libre', 'Comercial', 'Exclusiva']
├── precio_licencia: Number
└── archivo_url: String
```

## Seguridad

```
Request Flow
     │
     ▼
1. Interceptor verifica token en localStorage
     │
     ├─ Si existe: Añade header "Authorization: Bearer <token>"
     └─ Si no: User redirigido a /login
     │
     ▼
2. Backend recibe request
     │
     ├─ Verifica JWT signature
     ├─ Verifica expiración
     └─ Extrae datos del usuario
     │
     ▼
3. Respuesta
     ├─ 401: Token inválido/expirado → Limpiar localStorage
     └─ 200: Datos retornados
```

## Deployment Architecture (Próxima fase)

```
┌────────────────────────────────────────┐
│          PRODUCCIÓN                    │
├────────────────────────────────────────┤
│                                        │
│  ┌──────────────────────────────────┐ │
│  │   Vercel/Netlify                │ │
│  │   Frontend (React Static)        │ │
│  │   https://wiclatex.com         │ │
│  └──────────────────────────────────┘ │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │   Heroku/Render                  │ │
│  │   Backend (Node.js)              │ │
│  │   https://api.wiclatex.com      │ │
│  └──────────────────────────────────┘ │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │   MongoDB Atlas (Cloud)          │ │
│  │   Database                       │ │
│  └──────────────────────────────────┘ │
│                                        │
└────────────────────────────────────────┘
```

---

**Versión**: 1.0.0 - Desarrollo  
**Última actualización**: 2026-11-17
