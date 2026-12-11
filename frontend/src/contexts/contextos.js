import { createContext } from 'react'

// Los contextos van aparte de sus Provider (AuthContext.jsx, AppContext.jsx) para que la recarga
// en caliente de Vite funcione: un archivo .jsx debe exportar solo componentes.

// Sesión: usuario, token, login y logout
export const AuthContext = createContext(null)

// Avisos en pantalla y carga global del sistema
export const AppContext = createContext(null)
