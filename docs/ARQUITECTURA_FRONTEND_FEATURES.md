# 🏗️ Arquitectura Frontend Orientada a Características

## Estructura Reorganizada

El frontend ahora sigue una **arquitectura orientada a características (feature-based)** que hace el código más modular, mantenible y escalable.

```
frontend/src/
├── features/                          # Características del negocio
│   ├── auth/                         # Autenticación y login
│   │   ├── pages/                    # LoginPage, RegisterPage, ForgotPasswordPage
│   │   ├── components/               # LoginForm, RegisterForm, etc
│   │   ├── hooks/                    # useAuth, useLogin, etc
│   │   └── services/                 # authService.js
│   │
│   ├── dashboard/                    # Panel de control
│   │   ├── pages/                    # Dashboard principal
│   │   ├── components/               # Widgets, Charts, Stats
│   │   ├── hooks/                    # useDashboard, useMetrics
│   │   └── services/                 # dashboardService.js
│   │
│   ├── users/                        # Gestión de usuarios
│   │   ├── pages/                    # UsersListPage, UserDetailPage, etc
│   │   ├── components/               # UserTable, UserForm, UserProfile
│   │   ├── hooks/                    # useUsers, useUserDetail
│   │   └── services/                 # userService.js, userProfileService.js
│   │
│   ├── clients/                      # Gestión de clientes
│   │   ├── pages/                    # ClientsPage, ClientDetailPage, etc
│   │   ├── components/               # ClientTable, ClientForm, ClientHistory
│   │   ├── hooks/                    # useClients, useClientDetail
│   │   └── services/                 # clientService.js
│   │
│   ├── products/                     # Catálogo de productos
│   │   ├── pages/                    # ProductsPage, ProductDetailPage
│   │   ├── components/               # ProductTable, ProductForm, ProductGallery
│   │   ├── hooks/                    # useProducts, useProductDetail
│   │   └── services/                 # productService.js, productImageService.js
│   │
│   ├── sales/                        # Gestión de ventas
│   │   ├── pages/                    # SalesPage, SaleDetailPage
│   │   ├── components/               # SalesTable, SaleForm, SalesChart
│   │   ├── hooks/                    # useSales, useSaleDetail
│   │   └── services/                 # saleService.js
│   │
│   ├── maintenances/                 # Mantenimiento de equipos
│   │   ├── pages/                    # MaintenancesPage, MaintenanceDetailPage
│   │   ├── components/               # MaintenanceTable, MaintenanceForm
│   │   ├── hooks/                    # useMaintenances
│   │   └── services/                 # maintenanceService.js
│   │
│   ├── trainings/                    # Capacitación
│   │   ├── pages/                    # TrainingsPage, TrainingDetailPage
│   │   ├── components/               # TrainingTable, TrainingForm
│   │   ├── hooks/                    # useTrainings
│   │   └── services/                 # trainingService.js
│   │
│   ├── designs/                      # Diseños gráficos
│   │   ├── pages/                    # DesignsPage, DesignDetailPage
│   │   ├── components/               # DesignGallery, DesignForm
│   │   ├── hooks/                    # useDesigns
│   │   └── services/                 # designService.js
│   │
│   ├── notifications/                # Notificaciones
│   │   ├── pages/                    # NotificationsPage
│   │   ├── components/               # NotificationList, NotificationItem
│   │   ├── hooks/                    # useNotifications
│   │   └── services/                 # notificationService.js
│   │
│   ├── admin/                        # Panel administrativo
│   │   ├── pages/                    # AdminDashboard, RoleManagement
│   │   ├── components/               # UserManagement, PermissionTable
│   │   ├── hooks/                    # useAdmin, useRoles
│   │   └── services/                 # roleService.js, permissionService.js
│   │
│   ├── settings/                     # Configuración
│   │   ├── pages/                    # SettingsPage
│   │   ├── components/               # ProfileSettings, SecuritySettings
│   │   ├── hooks/                    # useSettings
│   │   └── services/                 # settingsService.js
│   │
│   └── reports/                      # Reportes y análisis
│       ├── pages/                    # ReportsPage, FinancePage
│       ├── components/               # ReportChart, ReportTable
│       ├── hooks/                    # useReports
│       └── services/                 # reportService.js
│
├── shared/                            # Recursos compartidos (reutilizables)
│   ├── components/                   # Componentes globales que usan varias features
│   │   ├── common/                   # Loading, Error, Modal, Button
│   │   ├── layout/                   # Header, Sidebar, Footer
│   │   ├── ui/                       # Componentes UI genéricos (Card, Badge)
│   │   ├── styles/                   # Styled components comunes
│   │   └── testing/                  # Componentes de prueba
│   │
│   ├── hooks/                        # Custom hooks reutilizables
│   │   ├── useAuth.js               # Auth global
│   │   ├── useFetch.js              # Requests HTTP
│   │   └── useForm.js               # Manejo de formularios
│   │
│   ├── layouts/                      # Layouts globales
│   │   ├── MainLayout.jsx           # Layout principal
│   │   ├── AuthLayout.jsx           # Layout para auth
│   │   └── AdminLayout.jsx          # Layout para admin
│   │
│   ├── styles/                       # Estilos globales
│   │   ├── globals.css              # Estilos globales
│   │   ├── variables.css            # Variables CSS
│   │   └── tailwind.css             # Tailwind base
│   │
│   └── utils/                        # Funciones utilidad
│       ├── api.js                   # Cliente HTTP/axios
│       ├── cloudinaryService.js     # Servicios de Cloudinary
│       ├── helpers.js               # Funciones auxiliares
│       └── constants.js             # Constantes globales
│
├── config/                            # Configuración
│   └── config.js                     # Variables de entorno
│
├── context/                           # Context API (si se usa)
│   └── AuthContext.jsx              # Context de autenticación
│
├── providers/                         # Providers globales
│   └── AppProviders.jsx             # Wrapper de providers
│
├── App.jsx                            # Componente raíz
├── main.jsx                           # Punto de entrada
├── index.css                          # Estilos de entrada
└── App.css                            # Estilos del App


```

## Beneficios de esta Arquitectura

### ✅ **Modularidad**
- Cada feature es independiente y autónoma
- Fácil de encontrar código relacionado
- Estructura clara y predecible

### ✅ **Escalabilidad**
- Agregar nuevas features es simple
- Duplicar features es fácil (copiar una carpeta)
- Modificaciones sin afectar otras features

### ✅ **Mantenibilidad**
- Toda la lógica de una feature en un lugar
- Imports locales dentro de la feature
- Menos dependencias cruzadas

### ✅ **Testabilidad**
- Cada feature se puede testear independientemente
- Services y hooks aislados son fáciles de mockear
- Tests colcolocados cerca del código

### ✅ **Reusabilidad**
- `shared/` centraliza componentes comunes
- Hooks y utilities reutilizables
- Evita duplicación de código

## Estructura de una Feature

Cada feature sigue este patrón:

```
feature/
├── pages/              # Páginas/Vistas de esta feature
│   ├── Index.jsx      # Página principal/listado
│   ├── Detail.jsx     # Página de detalle
│   └── Create.jsx     # Página de creación
│
├── components/        # Componentes específicos de esta feature
│   ├── FeatureTable.jsx    # Tabla de datos
│   ├── FeatureForm.jsx     # Formulario
│   └── FeatureCard.jsx     # Card component
│
├── hooks/             # Custom hooks de esta feature
│   ├── useFeature.js       # Hook principal
│   └── useFeatureDetail.js # Hook específico
│
└── services/          # Servicios de esta feature
    └── featureService.js   # Llamadas a API, lógica de negocio
```

## Patrones de Importación

### Dentro de una Feature
```javascript
// ✅ CORRECTO - Imports locales
import { FeatureForm } from './components/FeatureForm';
import { useFeature } from './hooks/useFeature';
import { featureService } from './services/featureService';

// ❌ EVITAR - Imports de rutas absolutas muy largas
import { FeatureForm } from '@/features/feature/components/FeatureForm';
```

### Desde otra Feature (máximo evitar)
```javascript
// ⚠️ EVITAR - Si necesitas código compartido, muévelo a shared/
import { ComponenteAuth } from '@/features/auth/components';

// ✅ MEJOR - Usa shared/ para componentes compartidos
import { SharedComponent } from '@/shared/components';
```

### Desde Shared
```javascript
// ✅ Correcto - Componentes comunes desde shared
import { Header, Sidebar } from '@/shared/components/layout';
import { useForm } from '@/shared/hooks';
import { api } from '@/shared/utils';
```

## Actualizar Imports (Importante)

Después de esta reorganización, necesitas actualizar los imports en los archivos. Ejemplos:

### Antes:
```javascript
import userService from '../services/userService';
import UserForm from '../components/UserForm';
```

### Después:
```javascript
import { userService } from './services/userService';
import { UserForm } from './components/UserForm';
```

## Próximos Pasos

1. **Actualizar imports en componentes** - Revisar cada feature y actualizar paths
2. **Crear index.js** - Agregar archivos index.js en cada carpeta para exports
3. **Refactorizar servicios** - Separar lógica en Services y Repositories si es necesario
4. **Agregar tipos** - Crear carpeta `types/` en cada feature para TypeScript/JSDoc
5. **Tests** - Agregar carpeta `__tests__/` o `*.test.js` junto al código

## Referencia de Features

| Feature | Módulo | Estado |
|---------|--------|--------|
| auth | Autenticación | ✅ Movido |
| dashboard | Panel de control | ✅ Movido |
| users | Gestión de usuarios | ✅ Movido |
| clients | Gestión de clientes | ✅ Movido |
| products | Catálogo de productos | ✅ Movido |
| sales | Gestión de ventas | ✅ Movido |
| maintenances | Mantenimiento | ✅ Movido |
| trainings | Capacitación | ✅ Movido |
| designs | Diseños gráficos | ✅ Movido |
| notifications | Notificaciones | ✅ Movido |
| admin | Panel administrativo | ✅ Movido |
| settings | Configuración | ✅ Movido |
| reports | Reportes y análisis | ✅ Movido |

---

**Fecha de restructuración:** 1 de abril de 2026
**Tipo de arquitectura:** Feature-Based / Module-Scoped
**Framework:** React + Vite + Tailwind CSS
