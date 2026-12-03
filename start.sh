#!/bin/bash

echo "================================"
echo "   WICLATEX ERP - Iniciador"
echo "================================"
echo ""

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Backend
echo -e "${YELLOW}Iniciando Backend...${NC}"
cd ./backend
npm run dev &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend iniciado (PID: $BACKEND_PID)${NC}"

sleep 2

# Frontend
echo -e "${YELLOW}Iniciando Frontend...${NC}"
cd ../frontend
npm run dev &
FRONTEND_PID=$!
echo -e "${GREEN}✓ Frontend iniciado (PID: $FRONTEND_PID)${NC}"

echo ""
echo "================================"
echo -e "${GREEN}Proyecto corriendo:${NC}"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:3003"
echo "================================"
echo ""
echo "Presiona Ctrl+C para detener todos los servidores"
echo ""

wait
