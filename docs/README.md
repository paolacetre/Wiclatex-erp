# ☁️ Utilidades de Cloudinary

Esta carpeta contiene herramientas y utilidades para trabajar con Cloudinary en el frontend.

---

## 📁 Archivos

### `cloudinaryDiagnostic.js`
Herramienta de diagnóstico para problemas de Cloudinary.

**Funciones:**
- Verificar configuración de Cloudinary
- Probar conectividad
- Validar credenciales
- Diagnosticar errores comunes

**Uso:**
```javascript
import { runDiagnostic } from './cloudinary/cloudinaryDiagnostic';

const results = await runDiagnostic();
console.log(results);
```

---

### `cloudinaryPresetHelper.js`
Helper para gestionar presets de upload de Cloudinary.

**Funciones:**
- Crear presets
- Listar presets disponibles
- Validar configuración de presets
- Generar configuración de preset

**Uso:**
```javascript
import { getUploadPreset } from './cloudinary/cloudinaryPresetHelper';

const preset = getUploadPreset('products');
```

---

### `cloudinaryTester.js`
Suite de pruebas para funcionalidades de Cloudinary.

**Funciones:**
- Test de upload
- Test de transformaciones
- Test de eliminación
- Test de listado

**Uso:**
```javascript
import { testUpload } from './cloudinary/cloudinaryTester';

await testUpload(file);
```

---

### `cloudinaryTestUtilities.js`
Utilidades compartidas para testing de Cloudinary.

**Funciones:**
- Generación de archivos de prueba
- Validación de respuestas
- Helpers de testing
- Mocks y stubs

**Uso:**
```javascript
import { generateTestImage } from './cloudinary/cloudinaryTestUtilities';

const testFile = generateTestImage();
```

---

## 🚀 Configuración de Cloudinary

### Variables de Entorno

Asegúrate de tener estas variables en tu `.env.local`:

```env
VITE_CLOUDINARY_CLOUD_NAME=tu-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=tu-preset
VITE_CLOUDINARY_API_KEY=tu-api-key
```

### Presets Recomendados

#### Preset para Productos
```javascript
{
  name: 'wiclatex_products',
  unsigned: true,
  folder: 'products',
  transformation: [
    { width: 800, height: 800, crop: 'limit' },
    { quality: 'auto' },
    { fetch_format: 'auto' }
  ]
}
```

#### Preset para Perfiles
```javascript
{
  name: 'wiclatex_profiles',
  unsigned: true,
  folder: 'profiles',
  transformation: [
    { width: 400, height: 400, crop: 'fill', gravity: 'face' },
    { quality: 'auto' },
    { fetch_format: 'auto' }
  ]
}
```

---

## 📝 Ejemplos de Uso

### Upload de Imagen

```javascript
const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  return await response.json();
};
```

### Obtener URL Optimizada

```javascript
const getOptimizedUrl = (publicId) => {
  return `https://res.cloudinary.com/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload/w_800,h_800,c_limit,q_auto,f_auto/${publicId}`;
};
```

### Eliminar Imagen

```javascript
const deleteImage = async (publicId) => {
  // Esto requiere backend ya que necesita API secret
  const response = await fetch('/api/cloudinary/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId }),
  });

  return await response.json();
};
```

---

## 🔧 Troubleshooting

### Error: "Upload preset not found"
- Verifica que el preset exista en tu dashboard de Cloudinary
- Asegúrate de que el preset sea "unsigned" (no firmado)
- Revisa el nombre del preset en las variables de entorno

### Error: "Invalid cloud name"
- Verifica que `VITE_CLOUDINARY_CLOUD_NAME` esté correctamente configurado
- El cloud name debe ser exactamente como aparece en tu dashboard

### Error: "File too large"
- Cloudinary tiene límites de tamaño por plan
- Considera comprimir la imagen antes de subir
- Verifica los límites en tu plan de Cloudinary

### Imágenes no se cargan
- Verifica la URL generada
- Asegúrate de que el publicId sea correcto
- Revisa que la imagen exista en Cloudinary

---

## 🎯 Mejores Prácticas

### 1. Optimización Automática
Siempre usa `q_auto` (quality auto) y `f_auto` (format auto):
```javascript
const url = `https://res.cloudinary.com/${cloudName}/image/upload/q_auto,f_auto/${publicId}`;
```

### 2. Responsive Images
Usa diferentes tamaños según el dispositivo:
```javascript
// Thumbnail
const thumb = `w_200,h_200,c_fill/${publicId}`;
// Medium
const medium = `w_600,h_600,c_limit/${publicId}`;
// Large
const large = `w_1200,h_1200,c_limit/${publicId}`;
```

### 3. Lazy Loading
Implementa lazy loading con placeholder borroso:
```javascript
const placeholder = `w_50,h_50,e_blur:1000/${publicId}`;
const fullImage = `w_800,h_800,c_limit/${publicId}`;
```

### 4. Seguridad
- Nunca expongas tu API secret en el frontend
- Usa presets unsigned para uploads desde el cliente
- Valida archivos en el frontend antes de subir
- Implementa límites de tamaño y tipo de archivo

### 5. Organización
- Usa carpetas (folders) para organizar imágenes
- Nombra archivos consistentemente
- Usa tags para categorización
- Implementa naming conventions

---

## 📚 Recursos

- [Documentación Cloudinary](https://cloudinary.com/documentation)
- [API Reference](https://cloudinary.com/documentation/image_upload_api_reference)
- [Transformation Reference](https://cloudinary.com/documentation/image_transformations)
- [Upload Presets](https://cloudinary.com/documentation/upload_presets)

---

**Última actualización:** 9 de octubre de 2025  
**Versión:** 1.0.0
