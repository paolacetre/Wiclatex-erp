import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { registrarServiceWorker } from './services/appMovil'

// App instalable en el celular + notificaciones push
registrarServiceWorker()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
