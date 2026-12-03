# Configuración de Cloudinary para Wiclatex

## Estado Actual

El sistema está configurado para usar **el backend como intermediario** para subir imágenes a Cloudinary. Esto es más seguro ya que las credenciales de API no se exponen en el frontend.

## Configuración Actual

### Frontend (.env)
```env
VITE_CLOUDINARY_CLOUD_NAME=tu_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=
# Sin preset = usa backend automáticamente
```

### Backend (.env)
```env
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

## Cómo Funciona

1. **Usuario selecciona imagen** en el frontend
2. **Imagen se comprime** automáticamente
3. **Se envía al backend** (`/api/cloudinary/upload`)
4. **Backend sube a Cloudinary** usando el SDK oficial
5. **Retorna URL** de la imagen al frontend

## Ventajas de Usar el Backend

✅ **Más seguro**: API Secret nunca se expone al cliente
✅ **Control total**: Puedes validar, procesar y filtrar imágenes
✅ **Flexible**: Puedes cambiar de servicio sin modificar el frontend
✅ **Auditoría**: Puedes registrar quién sube qué

## Opción Alternativa: Upload Preset (No Recomendado)

Si prefieres subir directamente desde el frontend, necesitas crear un Upload Preset en Cloudinary:

### Pasos para Crear Preset:

1. **Inicia sesión en Cloudinary**: https://cloudinary.com/console
2. **Ve a Settings > Upload**
3. **Scroll hasta "Upload presets"**
4. **Clic en "Add upload preset"**
5. **Configuración recomendada**:
   - Preset name: `wiclatex_preset`
   - Signing Mode: `Unsigned` ✅
   - Folder: (dejar vacío o poner una carpeta por defecto)
   - Access Mode: `Public`
   - Transformations: Opcional (puedes agregar límites de tamaño)

6. **Guardar el preset**

7. **Actualizar frontend/.env**:
   ```env
   VITE_CLOUDINARY_UPLOAD_PRESET=wiclatex_preset
   ```

## Carpetas en Cloudinary

El sistema organiza las imágenes en carpetas:

- `usuarios/` - Fotos de perfil de usuarios
- `productos/` - Imágenes de productos
- `disenos/` - Diseños personalizados
- `mantenimientos/` - Imágenes de mantenimientos

## API Endpoints

### Subir Imagen
```
POST /api/cloudinary/upload
Authorization: Bearer <token>
Content-Type: application/json

{
  "image": "data:image/jpeg;base64,/9j/4AAQ...",
  "folder": "productos",
  "publicId": "opcional"
}
```

**Respuesta**:
```json
{
  "url": "https://res.cloudinary.com/tu_cloud_name/image/upload/v1/productos/abc123.jpg",
  "publicId": "productos/abc123",
  "format": "jpg"
}
```

### Eliminar Imagen
```
POST /api/cloudinary/delete
Authorization: Bearer <token>
Content-Type: application/json

{
  "publicId": "productos/abc123"
}
```

### Verificar Configuración
```
GET /api/cloudinary/verify-config
```

## Optimizaciones Automáticas

El sistema aplica las siguientes optimizaciones:

1. **Redimensionamiento inteligente**:
   - Imágenes grandes (>3MB): 500px, 50% calidad
   - Imágenes medianas (>1MB): 600px, 60% calidad
   - Imágenes pequeñas: 800px, 70% calidad

2. **Compresión**: Antes de subir

3. **Formatos**: Cloudinary optimiza automáticamente el formato (WebP, AVIF, etc.)

## Troubleshooting

### Error: "Upload preset not found"
**Solución**: El preset no existe. El sistema automáticamente usará el backend.

### Error: "No hay token de autenticación"
**Solución**: El usuario debe estar autenticado para subir imágenes.

### Error: "El archivo seleccionado no es una imagen válida"
**Solución**: Solo se aceptan archivos de tipo image/* (JPG, PNG, WEBP, GIF)

### Error: "El tamaño de la imagen excede el límite de 5MB"
**Solución**: La imagen original es muy grande. El sistema intentará comprimirla automáticamente.

## Monitoreo

Puedes ver todas las imágenes subidas en:
https://cloudinary.com/console/media_library

## Límites de la Cuenta Gratuita

- **Transformaciones**: 25,000 por mes
- **Almacenamiento**: 25 GB
- **Ancho de banda**: 25 GB por mes

Para producción, considera actualizar el plan si se exceden estos límites.
