# WICLATEX ERP - Sistema de Gestión Empresarial Textil

## 🚀 Inicio Rápido

El proyecto está configurado con una **estructura semántica y dinámica** organizadapor componentes funcionales.

### ✅ Estado Actual

- ✓ **Backend**: Corriendo en `http://localhost:3003`
- ✓ **Frontend**: Corriendo en `http://localhost:5173`
- ✓ **Base de datos**: Configurada (MongoDB local en modo demo)

### 📋 Acceder a la Aplicación

```
Frontend:  http://localhost:5173
Backend:   http://localhost:3003/api/health
```

## 🏗️ Estructura del Proyecto

### Frontend (React + Vite)
```
frontend/src/
├── components/
│   ├── auth/              # Autenticación (Login, ProtectedRoute)
│   ├── layout/            # Header, Sidebar, Layout principal
│   ├── common/            # Componentes reutilizables (Notifications, Loading)
│   ├── clients/           # Gestión de clientes
│   ├── products/          # Gestión de productos
│   ├── sales/             # Gestión de ventas
│   ├── installations/     # Gestión de instalaciones
│   ├── trainings/         # Gestión de capacitaciones
│   └── designs/           # Gestión de diseños
├── contexts/              # AuthContext, AppContext
├── hooks/                 # useAuth, useApp, useFetch
├── pages/                 # Páginas principales
├── services/              # Servicios API
├── styles/                # Estilos globales
└── utils/                 # Funciones auxiliares
```

### Backend (Node.js + Express)
```
backend/src/
├── models/                # Esquemas MongoDB
│   ├── User.js
│   ├── Client.js
│   ├── Product.js
│   ├── Sale.js
│   ├── Installation.js
│   ├── Training.js
│   └── Design.js
├── routes/                # Rutas de API
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── clientRoutes.js
│   ├── productRoutes.js
│   ├── saleRoutes.js
│   ├── installationRoutes.js
│   ├── trainingRoutes.js
│   └── designRoutes.js
├── controllers/           # (Próximos: Lógica de negocio)
├── middleware/            # (Próximos: Autenticación, validación)
└── index.js               # Punto de entrada
```

## 🔧 Configuración

### Variables de Entorno

**Backend** (`.env`):
```
MONGO_URI=mongodb://localhost:27017/wiclatex
PORT=3003
JWT_SECRET=tu_clave_secreta
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

**Frontend** (`.env.local`):
```
VITE_API_URL=http://localhost:3003/api
```

## 📚 Módulos Implementados

### 1. **Autenticación** ✓
- Login / Registro
- Rutas protegidas
- Gestión de tokens JWT
- Contexto de usuario

### 2. **Usuarios y Roles** ✓
- Administrador
- Representante
- Técnico
- Diseñador

### 3. **Clientes** ✓
- Registro de empresas
- Historial de compras
- Historial de servicios

### 4. **Productos** ✓
- Máquinas textiles
- Accesorios
- Inventario

### 5. **Ventas** ✓
- Cotizaciones
- Pedidos
- Estados de seguimiento
- Cartera: abonos, saldo pendiente, fecha límite de pago y recordatorio por WhatsApp (menú **Cartera**)

### 6. **Instalaciones** ✓
- Registro de instalaciones
- Mantenimientos
- Historial técnico

### 7. **Capacitación** ✓
- Cursos y materiales
- Participantes
- Seguimiento

### 8. **Diseño Textil** ✓
- Gestión de diseños
- Tipos de licencia
- Venta/Licencias

## 🎨 Características de Diseño

### Frontend
- ✓ Componentes semánticos y reutilizables
- ✓ Gestión de estado con Context API
- ✓ Hooks personalizados (useAuth, useApp, useFetch)
- ✓ Interceptores de API automáticos
- ✓ Sistema de notificaciones
- ✓ Layout responsivo
- ✓ Autenticación JWT
- ✓ Protección de rutas

### Backend
- ✓ Modelos MongoDB con Mongoose
- ✓ Rutas RESTful
- ✓ CORS habilitado
- ✓ Manejo de errores centralizado
- ✓ Validación de datos
- ✓ Encriptación de contraseñas (bcryptjs)
- ✓ Autenticación con JWT
- ✓ Reintentos de conexión a BD

## 🚀 Próximas Etapas

### Backend
- [ ] Crear Controllers con lógica de negocio
- [ ] Implementar Middleware de autenticación
- [ ] Validaciones con Joi o Yup
- [ ] Logs estructurados
- [ ] Tests unitarios

### Frontend
- [ ] Implementar todas las páginas (Clientes, Productos, etc.)
- [ ] Formularios dinámicos y validación
- [ ] Búsqueda y filtros
- [ ] Paginación
- [ ] Exportación a PDF/Excel
- [ ] Gráficos del dashboard
- [ ] Tests con Vitest

### DevOps
- [ ] Docker & Docker Compose
- [ ] GitHub Actions para CI/CD
- [ ] Deployments a producción
- [ ] Monitoreo y logs

## 📖 Uso Básico

### 1. Crear un usuario
No hay registro público: el administrador crea las cuentas en el sistema → **Usuarios**
(o con `POST /api/users`, que exige una sesión de administrador). Contraseña mínima: 8 caracteres.

### 2. Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "juan@example.com",
  "password": "tu-contraseña"
}
```

### 3. Crear un cliente
```bash
POST /api/clients
Authorization: Bearer <token>
Content-Type: application/json

{
  "nombre_empresa": "Textiles S.A.",
  "tipo_documento": "NIT",
  "numero_documento": "900123456-7",
  "contacto_principal": "Carlos López",
  "email": "contacto@textiles.com",
  "telefono": "+57 300 000 0000",
  "ciudad": "Bogotá",
  "pais": "Colombia"
}
```

## 🔗 Endpoints API

### Autenticación
- `POST /api/auth/login` - Iniciar sesión (máx. 10 intentos fallidos cada 15 min por IP)
- `POST /api/auth/olvide` - Pedir enlace para restablecer la contraseña
- `POST /api/auth/restablecer` - Guardar la nueva contraseña con el enlace

### Usuarios
- `GET /api/users` - Obtener todos
- `GET /api/users/:id` - Obtener uno
- `PUT /api/users/:id` - Actualizar
- `DELETE /api/users/:id` - Desactivar

### Clientes
- `GET /api/clients` - Obtener todos
- `GET /api/clients/:id` - Obtener uno
- `POST /api/clients` - Crear
- `PUT /api/clients/:id` - Actualizar
- `DELETE /api/clients/:id` - Desactivar

### Productos
- `GET /api/products` - Obtener todos
- `GET /api/products/:id` - Obtener uno
- `POST /api/products` - Crear
- `PUT /api/products/:id` - Actualizar
- `DELETE /api/products/:id` - Desactivar

### Ventas
- `GET /api/sales` - Obtener todas
- `GET /api/sales/:id` - Obtener una
- `POST /api/sales` - Crear
- `PUT /api/sales/:id` - Actualizar
- `GET /api/sales/cartera` - Ventas con saldo pendiente y resumen (Administrador, Representante)
- `POST /api/sales/:id/pagos` - Registrar un pago o abono
- `DELETE /api/sales/:id/pagos/:pagoId` - Eliminar un pago (solo Administrador)

### Instalaciones
- `GET /api/installations` - Obtener todas
- `GET /api/installations/:id` - Obtener una
- `POST /api/installations` - Crear
- `PUT /api/installations/:id` - Actualizar

### Capacitaciones
- `GET /api/trainings` - Obtener todas
- `GET /api/trainings/:id` - Obtener una
- `POST /api/trainings` - Crear
- `PUT /api/trainings/:id` - Actualizar

### Diseños
- `GET /api/designs` - Obtener todos
- `GET /api/designs/:id` - Obtener uno
- `POST /api/designs` - Crear
- `PUT /api/designs/:id` - Actualizar

## 🔎 Google y enlaces compartidos

En producción el servidor completa el `<head>` de cada página pública (`backend/src/services/seo.js`):
título, descripción, foto (para WhatsApp y Facebook), enlace canónico y datos de schema.org
(negocio, productos con precio en COP, migas). Además entrega `/robots.txt` y `/sitemap.xml`
(portada, catálogo, cotizar y cada producto visible en la web). Las páginas del sistema llevan
`noindex` para que no salgan en Google.

- Descripción y código de Google Search Console: **Configuración → Google y enlaces compartidos**.
- En el hosting, poner `SITIO_URL` con la dirección pública (ej.: `https://wiclatex.up.railway.app`).
- Los títulos del servidor y los de `frontend/src/hooks/useTitulo.js` deben coincidir.

## 🗄️ Copias de seguridad

El plan gratis de MongoDB Atlas no hace copias, así que las hace el sistema:

- **Automáticas:** una al día mientras el servidor esté encendido. Se guardan **privadas** en Cloudinary
  (carpeta `wiclatex/copias/<base>`; si Cloudinary no está configurado, en `backend/copias`) y se conservan
  las últimas 14. Se configuran con `COPIAS_AUTOMATICAS` y `COPIAS_CONSERVAR` en `backend/.env`.
- **Manuales:** Configuración → Copias de seguridad → *Hacer copia ahora* / *Descargar* (solo Administrador).
  Conviene descargar una al mes y guardarla en Google Drive o en una memoria USB (tiene datos de clientes: en un lugar privado).
- Si una copia falla, aparece una alerta para el administrador.

**Restaurar** (desde la carpeta `backend`):

```bash
# Crea una base NUEVA con la copia (no toca la base en uso): sirve para revisar o recuperar algo puntual
npm run restaurar-copia -- ruta/wiclatex-copia-2026-12-11_073000.json.gz

# Reemplaza la base en uso por la copia (detener antes el servidor)
npm run restaurar-copia -- ruta/archivo.json.gz --base <nombre de la base> --reemplazar
```

## 🛠️ Comandos Útiles

### Backend
```bash
# Desarrollo
npm run dev

# Producción
npm start

# Matar proceso en puerto 3003
npm run predev
```

### Frontend
```bash
# Desarrollo
npm run dev

# Build
npm build

# Preview
npm run preview

# Lint
npm run lint
```

## 📊 Stack Tecnológico

### Frontend
- React 19
- Vite
- React Router
- Axios
- CSS3 (sin dependencias de CSS-in-JS)
- Recharts (gráficos del dashboard)

### Backend
- Node.js
- Express
- MongoDB + Mongoose
- JWT
- bcryptjs
- nodemon (desarrollo)
- CORS

## 🔐 Seguridad

- Contraseñas hasheadas con bcryptjs
- Tokens JWT con expiración
- CORS habilitado solo en frontend
- Variables de entorno sensibles no comitidas
- Validación de entrada (a implementar)

## 💡 Tips

1. **API en desarrollo**: El backend está en modo dev con reintentos automáticos
2. **Logs**: Revisa la consola del backend/frontend para debugging
3. **Hot Reload**: Ambos servidores soportan hot reload
4. **Tokens**: Se guardan en localStorage automáticamente
5. **CORS**: Ya está configurado para trabajar frontend-backend

## 📞 Soporte

Para problemas o preguntas:
1. Revisa los logs en la consola
2. Verifica las variables de entorno
3. Asegúrate que los puertos 3003 y 5173 estén disponibles

---

**Estado**: 🟢 En desarrollo - Proyecto funcional y listo para expansión

Creado con ❤️ para WICLATEX
