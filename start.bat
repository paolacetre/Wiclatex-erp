@echo off
title WICLATEX ERP - Desarrollo

echo ================================
echo    WICLATEX ERP - Iniciador
echo ================================
echo.

echo Iniciando Backend...
start cmd /k "cd backend && npm run dev"
timeout /t 2 /nobreak

echo Iniciando Frontend...
start cmd /k "cd frontend && npm run dev"

echo.
echo ================================
echo Proyecto corriendo:
echo    Frontend: http://localhost:5173
echo    Backend:  http://localhost:3003
echo ================================
echo.
echo Presiona cualquier tecla para cerrar esta ventana
pause
