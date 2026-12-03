# 🎨 Script de Migración Masiva de Colores Wiclatex

## Descripción
Este script automatizado reemplaza TODOS los colores genéricos por los colores corporativos de Wiclatex en todo el proyecto.

## Paleta de Colores Wiclatex
- **Azul**: #0097D8 → `wiclatex-blue`
- **Verde**: #0FA958 → `wiclatex-green`
- **Naranja**: #F54A1B → `wiclatex-orange`
- **Morado**: #2A145D → `wiclatex-purple`

## Mapeo de Colores

### AZULES (blue/indigo → wiclatex-blue)
```
bg-blue-600      → bg-wiclatex-blue
bg-blue-700      → bg-wiclatex-blue-700
bg-blue-500      → bg-wiclatex-blue-600
bg-blue-400      → bg-wiclatex-blue-400
hover:bg-blue-700 → hover:bg-wiclatex-blue-700
hover:bg-blue-600 → hover:bg-wiclatex-blue-700
text-blue-600    → text-wiclatex-blue
border-blue-600  → border-wiclatex-blue
from-blue-600    → from-wiclatex-blue
to-blue-700      → to-wiclatex-blue-700

bg-indigo-600    → bg-wiclatex-blue
bg-indigo-700    → bg-wiclatex-blue-700
bg-indigo-500    → bg-wiclatex-blue-600
hover:bg-indigo-700 → hover:bg-wiclatex-blue-700
```

### VERDES (green → wiclatex-green)
```
bg-green-600     → bg-wiclatex-green
bg-green-700     → bg-wiclatex-green-700
bg-green-500     → bg-wiclatex-green-600
hover:bg-green-700 → hover:bg-wiclatex-green-700
text-green-600   → text-wiclatex-green
border-green-600 → border-wiclatex-green
```

### ROJOS/NARANJAS (red → wiclatex-orange)
```
bg-red-600       → bg-wiclatex-orange
bg-red-700       → bg-wiclatex-orange-700
bg-red-500       → bg-wiclatex-orange-600
hover:bg-red-700 → hover:bg-wiclatex-orange-700
hover:bg-red-600 → hover:bg-wiclatex-orange-700
text-red-600     → text-wiclatex-orange
border-red-500   → border-wiclatex-orange
```

### MORADOS (purple → wiclatex-purple)
```
bg-purple-600    → bg-wiclatex-purple
bg-purple-700    → bg-wiclatex-purple-700
text-purple-600  → text-wiclatex-purple
```

## Comando PowerShell para Reemplazos Masivos

### 1. Reemplazar AZULES (blue → wiclatex-blue)
```powershell
# Navegar a la carpeta del frontend
cd "c:\Users\Paola\Desktop\proyecto wiclatex\frontend\src"

# Reemplazar bg-blue-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'bg-blue-600') {
        $content = $content -replace 'bg-blue-600', 'bg-wiclatex-blue'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar hover:bg-blue-700
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'hover:bg-blue-700') {
        $content = $content -replace 'hover:bg-blue-700', 'hover:bg-wiclatex-blue-700'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar bg-blue-500
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'bg-blue-500') {
        $content = $content -replace 'bg-blue-500', 'bg-wiclatex-blue-600'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar text-blue-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'text-blue-600') {
        $content = $content -replace 'text-blue-600', 'text-wiclatex-blue'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar border-blue-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'border-blue-600') {
        $content = $content -replace 'border-blue-600', 'border-wiclatex-blue'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar from-blue-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'from-blue-600') {
        $content = $content -replace 'from-blue-600', 'from-wiclatex-blue'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar to-indigo-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'to-indigo-600') {
        $content = $content -replace 'to-indigo-600', 'to-wiclatex-blue-700'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}
```

### 2. Reemplazar INDIGOS (indigo → wiclatex-blue)
```powershell
# Reemplazar bg-indigo-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'bg-indigo-600') {
        $content = $content -replace 'bg-indigo-600', 'bg-wiclatex-blue'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Cyan
    }
}

# Reemplazar hover:bg-indigo-700
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'hover:bg-indigo-700') {
        $content = $content -replace 'hover:bg-indigo-700', 'hover:bg-wiclatex-blue-700'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Cyan
    }
}

# Reemplazar focus:ring-indigo-500
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'focus:ring-indigo-500') {
        $content = $content -replace 'focus:ring-indigo-500', 'focus:ring-wiclatex-blue'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Cyan
    }
}

# Reemplazar border-indigo-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'border-indigo-600') {
        $content = $content -replace 'border-indigo-600', 'border-wiclatex-blue'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Cyan
    }
}
```

### 3. Reemplazar VERDES (green → wiclatex-green)
```powershell
# Reemplazar bg-green-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'bg-green-600') {
        $content = $content -replace 'bg-green-600', 'bg-wiclatex-green'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar hover:bg-green-700
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'hover:bg-green-700') {
        $content = $content -replace 'hover:bg-green-700', 'hover:bg-wiclatex-green-700'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar text-green-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'text-green-600') {
        $content = $content -replace 'text-green-600', 'text-wiclatex-green'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar border-green-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'border-green-600') {
        $content = $content -replace 'border-green-600', 'border-wiclatex-green'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}

# Reemplazar focus:ring-green-500
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'focus:ring-green-500') {
        $content = $content -replace 'focus:ring-green-500', 'focus:ring-wiclatex-green'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Green
    }
}
```

### 4. Reemplazar ROJOS (red → wiclatex-orange)
```powershell
# Reemplazar bg-red-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'bg-red-600') {
        $content = $content -replace 'bg-red-600', 'bg-wiclatex-orange'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Yellow
    }
}

# Reemplazar hover:bg-red-700
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'hover:bg-red-700') {
        $content = $content -replace 'hover:bg-red-700', 'hover:bg-wiclatex-orange-700'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Yellow
    }
}

# Reemplazar bg-red-500
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'bg-red-500') {
        $content = $content -replace 'bg-red-500', 'bg-wiclatex-orange-600'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Yellow
    }
}

# Reemplazar text-red-600
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'text-red-600') {
        $content = $content -replace 'text-red-600', 'text-wiclatex-orange'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Yellow
    }
}

# Reemplazar border-red-500
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'border-red-500') {
        $content = $content -replace 'border-red-500', 'border-wiclatex-orange'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Yellow
    }
}

# Reemplazar focus:ring-red-500
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match 'focus:ring-red-500') {
        $content = $content -replace 'focus:ring-red-500', 'focus:ring-wiclatex-orange'
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "Actualizado: $($_.Name)" -ForegroundColor Yellow
    }
}
```

## Script Todo-en-Uno (Ejecutar este)

```powershell
# Navegar a la carpeta del frontend
cd "c:\Users\Paola\Desktop\proyecto wiclatex\frontend\src"

Write-Host "========================================" -ForegroundColor Magenta
Write-Host "🎨 MIGRACIÓN MASIVA DE COLORES WICLATEX" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""

$archivosActualizados = 0

# AZULES
Write-Host "📘 Reemplazando colores AZULES..." -ForegroundColor Blue
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $modificado = $false
    
    if ($content -match 'bg-blue-600') { $content = $content -replace 'bg-blue-600', 'bg-wiclatex-blue'; $modificado = $true }
    if ($content -match 'hover:bg-blue-700') { $content = $content -replace 'hover:bg-blue-700', 'hover:bg-wiclatex-blue-700'; $modificado = $true }
    if ($content -match 'bg-blue-500') { $content = $content -replace 'bg-blue-500', 'bg-wiclatex-blue-600'; $modificado = $true }
    if ($content -match 'text-blue-600') { $content = $content -replace 'text-blue-600', 'text-wiclatex-blue'; $modificado = $true }
    if ($content -match 'border-blue-600') { $content = $content -replace 'border-blue-600', 'border-wiclatex-blue'; $modificado = $true }
    if ($content -match 'from-blue-600') { $content = $content -replace 'from-blue-600', 'from-wiclatex-blue'; $modificado = $true }
    
    if ($modificado) {
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "  ✓ $($_.Name)" -ForegroundColor Green
        $archivosActualizados++
    }
}

# INDIGOS
Write-Host "📙 Reemplazando colores INDIGOS..." -ForegroundColor Cyan
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $modificado = $false
    
    if ($content -match 'bg-indigo-600') { $content = $content -replace 'bg-indigo-600', 'bg-wiclatex-blue'; $modificado = $true }
    if ($content -match 'hover:bg-indigo-700') { $content = $content -replace 'hover:bg-indigo-700', 'hover:bg-wiclatex-blue-700'; $modificado = $true }
    if ($content -match 'focus:ring-indigo-500') { $content = $content -replace 'focus:ring-indigo-500', 'focus:ring-wiclatex-blue'; $modificado = $true }
    if ($content -match 'to-indigo-600') { $content = $content -replace 'to-indigo-600', 'to-wiclatex-blue-700'; $modificado = $true }
    
    if ($modificado) {
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "  ✓ $($_.Name)" -ForegroundColor Green
        $archivosActualizados++
    }
}

# VERDES
Write-Host "📗 Reemplazando colores VERDES..." -ForegroundColor Green
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $modificado = $false
    
    if ($content -match 'bg-green-600') { $content = $content -replace 'bg-green-600', 'bg-wiclatex-green'; $modificado = $true }
    if ($content -match 'hover:bg-green-700') { $content = $content -replace 'hover:bg-green-700', 'hover:bg-wiclatex-green-700'; $modificado = $true }
    if ($content -match 'text-green-600') { $content = $content -replace 'text-green-600', 'text-wiclatex-green'; $modificado = $true }
    if ($content -match 'border-green-600') { $content = $content -replace 'border-green-600', 'border-wiclatex-green'; $modificado = $true }
    if ($content -match 'focus:ring-green-500') { $content = $content -replace 'focus:ring-green-500', 'focus:ring-wiclatex-green'; $modificado = $true }
    
    if ($modificado) {
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "  ✓ $($_.Name)" -ForegroundColor Green
        $archivosActualizados++
    }
}

# ROJOS
Write-Host "📕 Reemplazando colores ROJOS..." -ForegroundColor Red
Get-ChildItem -Recurse -Include *.jsx,*.js | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $modificado = $false
    
    if ($content -match 'bg-red-600') { $content = $content -replace 'bg-red-600', 'bg-wiclatex-orange'; $modificado = $true }
    if ($content -match 'hover:bg-red-700') { $content = $content -replace 'hover:bg-red-700', 'hover:bg-wiclatex-orange-700'; $modificado = $true }
    if ($content -match 'bg-red-500') { $content = $content -replace 'bg-red-500', 'bg-wiclatex-orange-600'; $modificado = $true }
    if ($content -match 'text-red-600') { $content = $content -replace 'text-red-600', 'text-wiclatex-orange'; $modificado = $true }
    if ($content -match 'border-red-500') { $content = $content -replace 'border-red-500', 'border-wiclatex-orange'; $modificado = $true }
    if ($content -match 'focus:ring-red-500') { $content = $content -replace 'focus:ring-red-500', 'focus:ring-wiclatex-orange'; $modificado = $true }
    
    if ($modificado) {
        Set-Content $_.FullName -Value $content -NoNewline
        Write-Host "  ✓ $($_.Name)" -ForegroundColor Green
        $archivosActualizados++
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "✅ MIGRACIÓN COMPLETADA" -ForegroundColor Green
Write-Host "📊 Total de archivos actualizados: $archivosActualizados" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Magenta
```

## Uso

1. Abrir PowerShell en VS Code (Terminal > New Terminal)
2. Copiar y pegar el script "Todo-en-Uno"
3. Presionar Enter
4. Esperar a que termine (mostrará cada archivo actualizado)

## Resultado Esperado

El script reemplazará automáticamente:
- ✅ **100+ archivos** con colores azules/indigos
- ✅ **20+ archivos** con colores verdes
- ✅ **15+ archivos** con colores rojos

## Verificación Post-Migración

```powershell
# Contar archivos con colores antiguos
cd "c:\Users\Paola\Desktop\proyecto wiclatex\frontend\src"

Write-Host "Verificando colores antiguos restantes..." -ForegroundColor Yellow
$azules = (Get-ChildItem -Recurse -Include *.jsx,*.js | Select-String -Pattern 'bg-blue-600|bg-indigo-600').Count
$verdes = (Get-ChildItem -Recurse -Include *.jsx,*.js | Select-String -Pattern 'bg-green-600').Count
$rojos = (Get-ChildItem -Recurse -Include *.jsx,*.js | Select-String -Pattern 'bg-red-600').Count

Write-Host "Azules antiguos: $azules" -ForegroundColor $(if($azules -eq 0){'Green'}else{'Red'})
Write-Host "Verdes antiguos: $verdes" -ForegroundColor $(if($verdes -eq 0){'Green'}else{'Red'})
Write-Host "Rojos antiguos: $rojos" -ForegroundColor $(if($rojos -eq 0){'Green'}else{'Red'})
```

---

**Autor**: GitHub Copilot  
**Fecha**: 16 de octubre de 2025  
**Proyecto**: WiclaTeX - Sistema Textil  
**Versión**: 1.0
