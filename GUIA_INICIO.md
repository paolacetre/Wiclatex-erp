# 🎯 GUÍA RÁPIDA DE USO - PROYECTO WICLATEX

## ✨ Estado Actual

```
✅ Backend:  http://localhost:3003/api  (Puerto 3003)
✅ Frontend: http://localhost:5173      (Puerto 5173)
```

---

## 🚀 Iniciar el Proyecto

### Opción 1: Script Automatizado (Recomendado)
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File INICIAR_PROYECTO.ps1
```

### Opción 2: Manual
#### Abrir dos terminales:

**Terminal 1 - Backend:**
```powershell
cd backend
npm install --legacy-peer-deps
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm install --legacy-peer-deps
npm run dev
```

---

## 📌 Acceso a la Aplicación

Una vez iniciado todo, accede a:
- **Aplicación Web:** http://localhost:5173/
- **API Backend:** http://localhost:3003/api/
- **Health Check:** http://localhost:3003/api/health

---

## 🔧 Rutas API Disponibles

| Módulo | Ruta | Métodos |
|--------|------|---------|
| Clientes | `/api/clientes` | GET, POST, PUT |
| Productos | `/api/productos` | GET, POST, PUT |
| Ventas | `/api/ventas` | GET, POST, PUT |
| Instalaciones | `/api/instalaciones` | GET, POST, PUT |
| Capacitaciones | `/api/capacitaciones` | GET, POST, PUT |
| Diseños | `/api/disenos` | GET, POST, PUT |

---

## 📁 Estructura de Carpetas

```
proyecto wiclatex/
├── backend/              # API REST con Express
│   ├── src/
│   │   ├── models/      # Modelos de datos
│   │   ├── routes/      # Rutas API
│   │   └── index.js     # Servidor
│   └── package.json
│
├── frontend/            # Interfaz con React + Vite
│   ├── src/
│   │   ├── components/  # Componentes React
│   │   ├── pages/       # Páginas
│   │   ├── hooks/       # Custom hooks
│   │   └── App.jsx
│   └── package.json
│
└── docs/               # Documentación
```

---

## 🎨 Componentes Principales

- **NotificationContainer** - Gestor de notificaciones
- **LoadingSpinner** - Indicador de carga
- **Dashboard** - Panel principal

---

## ⚙️ Verificar Estado del Sistema

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File VERIFICAR_HEALTH.ps1
```

---

## 🐛 Solucionar Problemas

### "Puerto ya en uso"
```powershell
# Para liberar el puerto 3003:
netstat -ano | findstr :3003
taskkill /PID <PID> /F
```

### "Módulos no encontrados"
```powershell
cd backend
npm install --legacy-peer-deps
cd ../frontend
npm install --legacy-peer-deps
```

### "MongoDB no disponible"
✅ **Esto es normal.** El proyecto funciona en modo demo sin MongoDB.

---

## 📚 Archivos de Documentación

- `README.md` - Descripción general
- `ARQUITECTURA.md` - Estructura técnica
- `ESTADO_ACTUAL.md` - Estado de servidores
- `INICIO_RAPIDO.md` - Guía de inicio

---

**Última actualización:** Actual  
**Versión:** 1.0.0  
**Estado:** ✅ Listo para usar
