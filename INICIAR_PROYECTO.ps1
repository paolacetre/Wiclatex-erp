# Script para iniciar el proyecto WICLATEX
# Ejecutar con: powershell -NoProfile -ExecutionPolicy Bypass -File INICIAR_PROYECTO.ps1

Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   INICIANDO PROYECTO WICLATEX         ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $projectRoot "backend"
$frontendDir = Join-Path $projectRoot "frontend"

# Función para imprimir mensajes
function Write-Status {
    param([string]$Message, [string]$Status = "INFO")
    $colors = @{
        "INFO" = "Cyan"
        "SUCCESS" = "Green"
        "ERROR" = "Red"
        "WARNING" = "Yellow"
    }
    Write-Host "[$Status] $Message" -ForegroundColor $colors[$Status]
}

# Verificar que Node.js esté instalado
Write-Status "Verificando Node.js..." "INFO"
try {
    $nodeVersion = node --version
    Write-Status "Node.js $nodeVersion encontrado" "SUCCESS"
} catch {
    Write-Status "Node.js no está instalado. Por favor instálalo desde https://nodejs.org" "ERROR"
    exit 1
}

# Iniciar Backend
Write-Host ""
Write-Status "Iniciando Backend..." "INFO"
Write-Host "Directorio: $backendDir"

$backendProcess = Start-Process powershell -ArgumentList "-NoProfile", "-Command", "cd '$backendDir'; npm install --legacy-peer-deps; npm run dev" -PassThru -NoNewWindow
Write-Status "Backend iniciado (PID: $($backendProcess.Id))" "SUCCESS"

# Esperar a que el backend esté listo
Write-Status "Esperando a que el backend esté listo..." "WARNING"
Start-Sleep -Seconds 5

# Iniciar Frontend
Write-Host ""
Write-Status "Iniciando Frontend..." "INFO"
Write-Host "Directorio: $frontendDir"

$frontendProcess = Start-Process powershell -ArgumentList "-NoProfile", "-Command", "cd '$frontendDir'; npm install --legacy-peer-deps; npm run dev" -PassThru -NoNewWindow
Write-Status "Frontend iniciado (PID: $($frontendProcess.Id))" "SUCCESS"

# Esperar a que el frontend esté listo
Write-Status "Esperando a que el frontend esté listo..." "WARNING"
Start-Sleep -Seconds 8

Write-Host ""
Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║   PROYECTO INICIADO EXITOSAMENTE       ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""

Write-Host "📌 URLs Disponibles:" -ForegroundColor Cyan
Write-Host "   Backend:  http://localhost:3003/api" -ForegroundColor Green
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host ""

Write-Host "📋 Procesos en ejecución:" -ForegroundColor Cyan
Write-Host "   Backend  - PID: $($backendProcess.Id)" -ForegroundColor Green
Write-Host "   Frontend - PID: $($frontendProcess.Id))" -ForegroundColor Green
Write-Host ""

Write-Host "⚠️  Presiona Ctrl+C en cualquier ventana para detener los servidores" -ForegroundColor Yellow
Write-Host ""

# Mantener el script ejecutándose
Write-Host "El script permanecerá activo. Cierra esta ventana cuando quieras detener todo."
while ($true) {
    if (-not (Get-Process -Id $backendProcess.Id -ErrorAction SilentlyContinue)) {
        Write-Status "El backend se ha detenido" "WARNING"
    }
    if (-not (Get-Process -Id $frontendProcess.Id -ErrorAction SilentlyContinue)) {
        Write-Status "El frontend se ha detenido" "WARNING"
    }
    Start-Sleep -Seconds 2
}
