# Verificación de Health Check del Proyecto WICLATEX

Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   VERIFICACIÓN DEL PROYECTO            ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Función para test de conectividad
function Test-Service {
    param([string]$Url, [string]$Name)
    
    try {
        $response = Invoke-WebRequest -Uri $Url -TimeoutSec 5 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ $Name - Conectado" -ForegroundColor Green
            return $true
        }
    } catch {
        Write-Host "❌ $Name - No disponible ($($_.Exception.Message.Split(':')[0]))" -ForegroundColor Red
        return $false
    }
}

Write-Host "🔍 Verificando Servicios..." -ForegroundColor Cyan
Write-Host ""

# Verificar Backend
Test-Service -Url "http://localhost:3003/api/health" -Name "Backend (3003)"

# Verificar Frontend
Test-Service -Url "http://localhost:5173/" -Name "Frontend (5173)"

Write-Host ""
Write-Host "🔍 Verificando Procesos..." -ForegroundColor Cyan
Write-Host ""

# Verificar procesos Node
$nodeProcesses = Get-Process | Where-Object { $_.Name -eq 'node' } -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "✅ Procesos Node.js activos:" -ForegroundColor Green
    foreach ($process in $nodeProcesses) {
        Write-Host "   - PID: $($process.Id)" -ForegroundColor Green
    }
} else {
    Write-Host "❌ No hay procesos Node.js en ejecución" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🔍 Verificando Puertos..." -ForegroundColor Cyan
Write-Host ""

# Verificar puertos
$ports = @(3003, 5173)
foreach ($port in $ports) {
    $connection = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    if ($connection) {
        Write-Host "✅ Puerto $port - En uso" -ForegroundColor Green
    } else {
        Write-Host "❌ Puerto $port - No disponible" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "🔍 Verificando Dependencias..." -ForegroundColor Cyan
Write-Host ""

# Verificar Backend dependencies
$backendPackageJson = Join-Path $PSScriptRoot "backend\package.json"
if (Test-Path $backendPackageJson) {
    $backendNodeModules = Join-Path $PSScriptRoot "backend\node_modules"
    if (Test-Path $backendNodeModules) {
        Write-Host "✅ Dependencias Backend - Instaladas" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Dependencias Backend - No instaladas" -ForegroundColor Yellow
    }
}

# Verificar Frontend dependencies
$frontendPackageJson = Join-Path $PSScriptRoot "frontend\package.json"
if (Test-Path $frontendPackageJson) {
    $frontendNodeModules = Join-Path $PSScriptRoot "frontend\node_modules"
    if (Test-Path $frontendNodeModules) {
        Write-Host "✅ Dependencias Frontend - Instaladas" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Dependencias Frontend - No instaladas" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "🎯 Resumen Final:" -ForegroundColor Cyan
Write-Host ""
Write-Host "Para iniciar el proyecto:" -ForegroundColor Green
Write-Host "   powershell -NoProfile -ExecutionPolicy Bypass -File INICIAR_PROYECTO.ps1" -ForegroundColor Cyan
Write-Host ""
