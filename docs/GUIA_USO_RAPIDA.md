# 🚀 Guía de Uso Rápida - Sistema de Productos y Ventas

## 📋 Ejemplos Prácticos Paso a Paso

---

## 🎯 Caso de Uso 1: Registrar una Máquina Industrial

### Paso 1: Acceder al Módulo de Productos

```
1. Abrir la aplicación
2. Click en "📦 Productos" en el menú lateral
3. Se abre la página con todas las categorías
```

### Paso 2: Crear Nueva Máquina

```
1. Click en botón "+ Nuevo Producto"
2. Se abre el modal de creación
3. Completar campos:
```

**Formulario**:
```
┌─────────────────────────────────────────┐
│  Crear Nuevo Producto                   │
├─────────────────────────────────────────┤
│                                         │
│  Nombre: Máquina Bordadora Singer S18  │
│  Código: MAQUINA-S18-001               │
│  Categoría: [Máquinas ▼]               │  ← Seleccionar
│                                         │
│  ┌───── Detalles de Máquina ─────┐    │  ← Aparece automáticamente
│  │ Marca*: Singer                 │    │
│  │ Modelo*: S18 Professional       │    │
│  │ Potencia: 1200W                │    │
│  │ Velocidad: 2500 rpm            │    │
│  └────────────────────────────────┘    │
│                                         │
│  Precio: 8500000                       │
│  Stock: 0                              │
│  Estado: [Activo ▼]                    │
│  Descripción: Máquina importada...     │
│                                         │
│  [Cancelar]  [Guardar]                 │
└─────────────────────────────────────────┘
```

### Paso 3: Resultado

**Alert que aparece**:
```
┌─────────────────────────────────────┐
│  ✅ Éxito                           │
│                                     │
│  Máquina creada y registrada en     │
│  ventas por encargo                 │
│                                     │
│  [OK]                               │
└─────────────────────────────────────┘
```

**Lo que pasó en el backend**:
```javascript
// 1. Se guardó en Products:
{
  _id: "6753abc...",
  nombre: "Máquina Bordadora Singer S18",
  codigo: "MAQUINA-S18-001",
  categoria: "Máquinas",
  detalles: {
    marca: "Singer",
    modelo: "S18 Professional",
    potencia: "1200W",
    velocidad: "2500 rpm"
  },
  precio: 8500000,
  stock: 0,
  estado: "Activo"
}

// 2. Se creó automáticamente en Sales:
{
  _id: "6753def...",
  productos: [{
    producto: "6753abc...",  // Referencia a la máquina
    cantidad: 1,
    precioUnitario: 8500000
  }],
  estado: "Por encargo",     // Estado inicial
  tipo: "encargo",           // Tipo especial
  total: 8500000,
  observaciones: "Venta por encargo - Máquina Bordadora Singer S18 | Marca: Singer | Modelo: S18 Professional"
}
```

---

## 🎯 Caso de Uso 2: Filtrar Productos por Categoría

### Opción A: Usar el Filtro Superior

```
1. Estar en la página de Productos
2. Ver los tabs horizontales en la parte superior:

┌─────────────────────────────────────────────────────────────┐
│  [📦 Todas] [🔧 Máquinas] [🧵 Hilos] [📌 Agujas] ...       │
└─────────────────────────────────────────────────────────────┘

3. Click en "🔧 Máquinas"
4. La tabla se filtra instantáneamente
5. URL cambia a: /productos?categoria=maquinas
```

### Opción B: Usar URL Directa

```
1. Copiar link: https://tu-app.com/productos?categoria=hilos
2. Compartir con compañero
3. Al abrir, el filtro "Hilos" está activo automáticamente
```

**Resultado**:
- Solo se muestran productos de la categoría seleccionada
- El tab activo tiene color azul (#00b8e0)
- Contador muestra: "Mostrando: 5 productos en categoría 'Máquinas'"

---

## 🎯 Caso de Uso 3: Crear Producto de Otra Categoría (Hilos)

### Paso 1: Abrir Modal de Creación

```
1. Click en "+ Nuevo Producto"
2. Seleccionar categoría: "Hilos"
```

### Paso 2: Ver Campos Dinámicos

```
┌─────────────────────────────────────────┐
│  Crear Nuevo Producto                   │
├─────────────────────────────────────────┤
│                                         │
│  Nombre: Hilo Poliéster Rojo           │
│  Código: HILO-ROJO-001                 │
│  Categoría: [Hilos ▼]                  │  ← Seleccionado
│                                         │
│  ┌───── Detalles de Hilos ──────┐     │  ← Campos diferentes
│  │ Tipo*: Poliéster              │     │
│  │ Color*: Rojo                  │     │
│  │ Grosor: 40/2                  │     │
│  │ Longitud: 5000m               │     │
│  └───────────────────────────────┘     │
│                                         │
│  Precio: 35000                         │
│  Stock: 50                             │
│  Estado: [Activo ▼]                    │
│                                         │
│  [Cancelar]  [Guardar]                 │
└─────────────────────────────────────────┘
```

### Paso 3: Resultado

**Alert**:
```
✅ Producto creado correctamente
```

**Nota**: NO se crea venta automática porque no es una máquina.

---

## 🎯 Caso de Uso 4: Actualizar Estado de Encargo de Máquina

### Paso 1: Ir al Módulo de Ventas

```
1. Click en "Ventas" en el menú
2. Click en submenu "Encargos de Máquinas"
```

### Paso 2: Ver Lista de Encargos

```
┌─────────────────────────────────────────────────────────────┐
│  🔧 VENTAS POR ENCARGO DE MÁQUINAS                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  🕓 Por Encargo: 3    🚢 En Tránsito: 1             │  │
│  │  ✅ Entregadas: 5                                    │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                             │
│  Filtros:                                                   │
│  [Todos] [🕓 Por Encargo (3)] [🚢 En Tránsito (1)] ...    │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ 🔧 Máquina Bordadora Singer S18                      │ │
│  │ Marca: Singer | Modelo: S18 Professional             │ │
│  │ Código: MAQUINA-S18-001                              │ │
│  │ Estado: [🕓 Por encargo]                             │ │
│  │ Fecha: 16 Oct 2025 | Valor: $8,500,000              │ │
│  │                                                       │ │
│  │ [Actualizar Estado ▼]                                │ │
│  └──────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Paso 3: Actualizar Estado

```
1. Click en "Actualizar Estado ▼"
2. Se despliega menú:

   ┌──────────────────┐
   │ ➡️ En tránsito   │  ← Click aquí
   │ ❌ Cancelar      │
   └──────────────────┘

3. Aparece alert:
   ✅ Estado actualizado a: En tránsito

4. La tarjeta se mueve a la sección "En Tránsito"
```

### Paso 4: Completar el Flujo

```
Cuando la máquina llegue:

1. Click en "Actualizar Estado ▼"
2. Seleccionar "➡️ Entregado"
3. La máquina pasa a estado "Entregado"
4. Se puede asignar cliente en este punto
```

---

## 🎯 Caso de Uso 5: Validación de Campos Requeridos

### Escenario: Crear Máquina sin Marca

```
1. Abrir modal de creación
2. Seleccionar categoría "Máquinas"
3. Llenar:
   - Nombre: ✅
   - Código: ✅
   - Precio: ✅
   - Modelo: ✅
   - Marca: ❌ (VACÍO)

4. Click en "Guardar"

5. Backend responde con error:
   {
     "success": false,
     "message": "Marca y modelo son obligatorios para máquinas"
   }

6. Aparece alert:
   ❌ Marca y modelo son obligatorios para máquinas

7. El modal NO se cierra
8. Usuario debe completar el campo "Marca"
```

**Validaciones por Categoría**:

| Categoría | Campos Requeridos | Error si Falta |
|-----------|-------------------|----------------|
| Máquinas | Marca, Modelo | "Marca y modelo son obligatorios para máquinas" |
| Hilos | Tipo, Color | "Color y tipo son obligatorios para hilos" |
| Agujas | Calibre | "Calibre es obligatorio para agujas" |
| Telas | Material, Ancho | "Material y ancho son obligatorios para telas" |

---

## 🎯 Caso de Uso 6: Compartir Filtro con Compañero

### Escenario: Mostrar solo Agujas a un Colega

```
1. Filtrar productos por "Agujas"
2. Copiar URL de la barra de direcciones:
   https://tu-app.com/productos?categoria=agujas

3. Enviar por WhatsApp/Email

4. Cuando el colega abra el link:
   ✅ Se abre la página de Productos
   ✅ El filtro "Agujas" está activo
   ✅ Solo se muestran agujas

5. El colega puede cambiar el filtro manualmente
```

**URLs para compartir**:
```
Todas:      /productos
Máquinas:   /productos?categoria=maquinas
Hilos:      /productos?categoria=hilos
Agujas:     /productos?categoria=agujas
Repuestos:  /productos?categoria=repuestos
Accesorios: /productos?categoria=accesorios
Telas:      /productos?categoria=telas
Otros:      /productos?categoria=otros
```

---

## 🎯 Caso de Uso 7: Ver Detalle de una Máquina

### Paso 1: Click en el Botón "Ver"

```
En la tabla de productos, cada fila tiene:

┌──────────────────────────────────────────────────┐
│ Máquina Singer S18 | $8,500,000 | Stock: 0      │
│ [👁️ Ver] [✏️ Editar] [🗑️ Eliminar]              │
└──────────────────────────────────────────────────┘
```

### Paso 2: Ver Modal de Detalle

```
┌─────────────────────────────────────────┐
│  Detalle del Producto                   │
├─────────────────────────────────────────┤
│                                         │
│  📸 [Imagen de la máquina]             │
│                                         │
│  Nombre: Máquina Bordadora Singer S18  │
│  Código: MAQUINA-S18-001               │
│  Categoría: 🔧 Máquinas                │
│                                         │
│  📋 Detalles Técnicos:                 │
│  • Marca: Singer                       │
│  • Modelo: S18 Professional             │
│  • Potencia: 1200W                     │
│  • Velocidad: 2500 rpm                 │
│                                         │
│  💰 Precio: $8,500,000                 │
│  📦 Stock: 0 unidades                  │
│  ✅ Estado: Activo                     │
│                                         │
│  📝 Descripción:                       │
│  Máquina industrial para bordado...    │
│                                         │
│  🕐 Creado: 16 Oct 2025, 10:30 AM     │
│  👤 Por: Juan Pérez                    │
│                                         │
│  [Cerrar]                              │
└─────────────────────────────────────────┘
```

---

## 🎯 Caso de Uso 8: Editar un Producto Existente

### Paso 1: Click en Botón "Editar"

```
1. En la tabla, click en "✏️ Editar"
2. Se abre el modal con datos pre-llenados
```

### Paso 2: Modificar Campos

```
┌─────────────────────────────────────────┐
│  Editar Producto                        │
├─────────────────────────────────────────┤
│                                         │
│  Nombre: Máquina Bordadora Singer S18  │
│  Código: MAQUINA-S18-001               │
│  Categoría: [Máquinas ▼]               │
│                                         │
│  ┌───── Detalles de Máquina ─────┐    │
│  │ Marca*: Singer                 │    │
│  │ Modelo*: S18 Professional       │    │
│  │ Potencia: 1500W ← CAMBIO       │    │
│  │ Velocidad: 3000 rpm ← CAMBIO   │    │
│  └────────────────────────────────┘    │
│                                         │
│  Precio: 8200000 ← CAMBIO              │
│  Stock: 1 ← CAMBIO                     │
│                                         │
│  [Cancelar]  [Guardar]                 │
└─────────────────────────────────────────┘
```

### Paso 3: Guardar Cambios

```
1. Click en "Guardar"
2. Alert aparece:
   ✅ Producto actualizado correctamente
3. La tabla se actualiza con los nuevos valores
```

**Nota**: Al editar una máquina, NO se crea una nueva venta. La venta automática solo se crea al CREAR la máquina por primera vez.

---

## 🎯 Caso de Uso 9: Eliminar un Producto

### Paso 1: Click en Botón "Eliminar"

```
1. Click en "🗑️ Eliminar"
2. Aparece confirmación de SweetAlert:
```

**Modal de Confirmación**:
```
┌─────────────────────────────────────────┐
│  ⚠️ ¿Estás seguro?                      │
│                                         │
│  Esta acción no se puede deshacer.      │
│  ¿Deseas eliminar este producto?        │
│                                         │
│  [Cancelar]  [Sí, eliminar]            │
└─────────────────────────────────────────┘
```

### Paso 2: Confirmar Eliminación

```
1. Click en "Sí, eliminar"
2. Producto se elimina de la base de datos
3. Alert aparece:
   ✅ Producto eliminado correctamente
4. La tabla se actualiza sin el producto
```

**Nota**: Si eliminas una máquina que tiene una venta asociada, considera agregar lógica para:
- Eliminar también la venta (cascade)
- O mantener la venta con referencia nula
- O mostrar advertencia al usuario

---

## 🎯 Caso de Uso 10: Buscar Productos

### Opción A: Búsqueda por Texto

```
1. En la página de Productos
2. Ver barra de búsqueda:

   ┌─────────────────────────────────┐
   │  🔍 Buscar productos...         │
   └─────────────────────────────────┘

3. Escribir: "singer"
4. La tabla se filtra instantáneamente
5. Muestra solo productos que contienen "singer" en:
   - Nombre
   - Código
   - Descripción
```

### Opción B: Combinar Búsqueda + Filtro

```
1. Seleccionar filtro: "Máquinas"
2. Escribir en búsqueda: "s18"
3. Resultado: Solo máquinas con "s18" en el nombre/código
```

---

## 📊 Flujos Visuales Completos

### Flujo de Creación de Máquina

```
Usuario                    Frontend                Backend                  Base de Datos
   |                          |                       |                          |
   |--- Click "Nuevo" ------->|                       |                          |
   |                          |--- Abre Modal --------|                          |
   |                          |                       |                          |
   |--- Llena campos -------->|                       |                          |
   |--- Click "Guardar" ----->|                       |                          |
   |                          |--- POST /productos -->|                          |
   |                          |                       |--- Valida campos ------->|
   |                          |                       |--- Guarda producto ----->|
   |                          |                       |                          |
   |                          |                       |--- Detecta "Máquinas"--->|
   |                          |                       |--- Crea venta ---------->|
   |                          |                       |                          |
   |                          |<-- Respuesta 201 -----|<-- Producto + Venta -----|
   |<-- Alert "Máquina..." ---|                       |                          |
   |<-- Actualiza tabla ------|                       |                          |
```

### Flujo de Actualización de Estado

```
Usuario                    Frontend                Backend                  Base de Datos
   |                          |                       |                          |
   |--- Ver encargos -------->|                       |                          |
   |                          |--- GET /ventas?tipo=encargo -->|                 |
   |                          |                       |<-- Lista de encargos ----|
   |<-- Muestra tarjetas -----|                       |                          |
   |                          |                       |                          |
   |--- Click "Actualizar"--->|                       |                          |
   |--- Elige "En tránsito"-->|                       |                          |
   |                          |--- PATCH /ventas/:id/estado -->|                 |
   |                          |    { estado: "En tránsito" }   |                 |
   |                          |                       |--- Valida estado ------->|
   |                          |                       |--- Actualiza campo ----->|
   |                          |<-- Respuesta 200 -----|<-- Venta actualizada ----|
   |<-- Alert "Actualizado"---|                       |                          |
   |<-- Recarga lista --------|                       |                          |
```

---

## ✅ Checklist de Funcionalidades Disponibles

### Módulo de Productos
- [x] Crear producto con campos dinámicos
- [x] Editar producto existente
- [x] Eliminar producto con confirmación
- [x] Ver detalle de producto
- [x] Filtrar por categoría (8 opciones)
- [x] Buscar por texto
- [x] URLs compartibles con filtro
- [x] Validación de campos requeridos
- [x] Creación automática de venta para máquinas
- [x] Alertas visuales para todas las operaciones

### Módulo de Ventas (Por Encargo)
- [x] Listar ventas por encargo
- [x] Filtrar por estado (Por encargo, En tránsito, Entregado)
- [x] Actualizar estado de venta
- [x] Ver detalle de venta con producto referenciado
- [x] Contador de ventas por estado
- [x] Observaciones automáticas con marca y modelo

---

## 🎓 Consejos de Uso

### 1. **Siempre valida antes de guardar**
   - Los campos con asterisco (*) son obligatorios
   - El backend validará, pero mejor completar todo

### 2. **Usa el filtro de categorías**
   - Es más rápido que buscar por texto
   - Puedes compartir el link filtrado

### 3. **Revisa las ventas por encargo**
   - Cada máquina creada aparece automáticamente
   - Actualiza los estados conforme avanza el proceso

### 4. **Campos dinámicos**
   - Cambian según la categoría seleccionada
   - Si cambias de categoría, los campos se resetean

### 5. **URLs compartibles**
   - Copia la URL cuando tengas un filtro activo
   - Comparte con tu equipo para mostrar categorías específicas

---

¡Sistema listo para usar! 🚀
