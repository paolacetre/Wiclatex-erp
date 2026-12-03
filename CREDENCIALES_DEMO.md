# 🔐 CREDENCIALES DE PRUEBA - MODO DEMO

## Usuarios Pre-existentes (Demo)

### Admin
```
Email:     Wilclatex@gmail.com

Contraseña: Admin123*
Rol:       Administrador
```

### Usuario Regular
```
Email:     user@wiclatex.com
Contraseña: user123
Rol:       Representante
```

---

## 📝 Registrar Nuevo Usuario

También puedes crear un nuevo usuario accediendo a la opción de Registro:

**Requisitos:**
- Email válido (ej: tu@email.com)
- Contraseña mínimo 6 caracteres
- Nombre completo
- Rol (Administrador, Representante, Técnico, Diseñador)

**Ejemplo de registro:**
```json
{
  "nombre": "Mi Nombre",
  "email": "mi@email.com",
  "password": "micontraseña123",
  "rol": "Representante"
}
```

---

## 🔄 Cambiar Contraseña

Si registraste con nuevas credenciales, recuerda:
- Se guardan en memoria (modo demo)
- Se pierden si reincias el servidor
- Para persistencia, instala MongoDB

---

## 🧪 Probar el Login con cURL

```bash
# Login exitoso
curl -X POST http://localhost:3003/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@wiclatex.com","password":"admin123"}'

# Respuesta esperada:
{
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": "1",
    "nombre": "Admin User",
    "email": "admin@wiclatex.com",
    "rol": "Administrador"
  }
}
```

---

## ⚠️ Notas Importantes

✅ Los usuarios se guardan en memoria  
✅ Los datos se pierden al reiniciar el backend  
✅ Para persistencia, instala MongoDB localmente  
✅ El token JWT válido es 7 días  

---

**Estado:** ✅ Listo para usar
