import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

// La app instalable y las notificaciones se activan solo en el sistema (Layout y login),
// no en la página web pública: ver activarAppDelSistema en services/appMovil.js

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
