import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false, // Si 5173 está ocupado, usa el siguiente puerto disponible
    host: true, // Permite acceso desde la red (p. ej. el celular en la misma WiFi)
    open: true, // Abre el navegador automáticamente
    // La app siempre llama a /api; en desarrollo Vite lo reenvía al backend.
    // En producción el mismo servidor entrega la app y la API (una sola dirección https).
    proxy: {
      '/api': { target: 'http://localhost:3003', changeOrigin: true }
    }
  }
})
