import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { activarAppDelSistema } from '../../services/appMovil'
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
          <Outlet />
        </main>
      </div>
    </div>
  )
}
