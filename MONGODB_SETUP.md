# Configuración de MongoDB (Opcional)

## ¿Por qué MongoDB?

MongoDB es una base de datos NoSQL que se integra perfecto con Node.js y Mongoose. El proyecto está configurado para funcionar con MongoDB local.

## Instalación de MongoDB Community

### Windows

1. **Descargar instalador**
   - Ve a: https://www.mongodb.com/try/download/community
   - Selecciona Windows
   - Descarga el instalador

2. **Instalar**
   - Ejecuta el instalador
   - Selecciona "Install MongoDB as a Service"
   - Completa la instalación

3. **Verificar instalación**
   ```bash
   mongod --version
   ```

4. **Iniciar servicio**
   - Windows automáticamente inicia MongoDB como servicio
   - O manualmente: `mongod`

### macOS (Homebrew)

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Linux (Ubuntu/Debian)

```bash
sudo apt-get update
sudo apt-get install -y mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

## Verificar Conexión

### Opción 1: MongoDB Compass (GUI)

1. Descargar desde: https://www.mongodb.com/products/compass
2. Conectar a: `mongodb://localhost:27017`

### Opción 2: CLI

```bash
mongosh
# o en versiones antiguas:
mongo
```

## Variables de Entorno

El backend está configurado para conectar a MongoDB local:

```
MONGO_URI=mongodb://localhost:27017/wiclatex
```

## Crear Base de Datos

No necesitas crearla manualmente. MongoDB la crea automáticamente la primera vez que se conecte.

## Seed de Datos (Próximamente)

Crearemos un script para:
- Crear usuarios de prueba
- Pobluar datos iniciales
- Facilitar testing

## Troubleshooting

### Error: "connect ECONNREFUSED"
- Asegúrate que MongoDB está corriendo: `mongod`
- Verifica el puerto (default: 27017)

### Error: "Port 27017 already in use"
- Mata el proceso: `lsof -i :27017` (macOS/Linux)
- O cambia el puerto en MongoDB

### "Authentication failed"
- Por default, MongoDB no requiere autenticación en desarrollo
- Para producción, habilita autenticación

## Alternativa: MongoDB Atlas (Cloud)

Si prefieres no instalar MongoDB localmente:

1. Ve a https://www.mongodb.com/cloud/atlas
2. Crea una cuenta gratuita
3. Crea un cluster
4. Obtén la connection string
5. Actualiza `.env`:
   ```
   MONGO_URI=mongodb+srv://usuario:password@cluster.mongodb.net/wiclatex
   ```

## Administración

### Ver bases de datos
```bash
mongosh
> show databases
> use wiclatex
> show collections
```

### Limpiar base de datos (desarrollo)
```bash
mongosh
> use wiclatex
> db.dropDatabase()
```

---

**Nota**: El proyecto funciona en modo demo sin MongoDB. Para funcionalidad completa, instala MongoDB localmente.
