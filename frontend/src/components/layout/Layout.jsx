import { Suspense, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { activarAppDelSistema } from '../../services/appMovil'
import LoadingSpinner from '../common/LoadingSpinner'
import Header from './Header'
import Sidebar from './Sidebar'
import './Layout.css'

export default function Layout() {
  useEffect(() => {
    activarAppDelSistema()
  }, [])

  return (
    <div className="layout">
      <Header />
      <div className="layout-container">
        <Sidebar />
        <main className="main-content">
          {/* Mientras se descarga una pantalla, el menú y la barra superior siguen visibles */}
          <Suspense fallback={<LoadingSpinner compacto />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
