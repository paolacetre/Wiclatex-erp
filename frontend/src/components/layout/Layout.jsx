import { Suspense, useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { activarAppDelSistema } from '../../services/appMovil'
import { useTeclaEscape } from '../../hooks/useTeclaEscape'
import LoadingSpinner from '../common/LoadingSpinner'
import Header from './Header'
import Sidebar from './Sidebar'
import './Layout.css'

const CELULAR = '(max-width: 768px)'
const CLAVE_MENU = 'wx-menu'

const esCelular = () => window.matchMedia?.(CELULAR).matches ?? false
function menuGuardado() {
  try {
    return localStorage.getItem(CLAVE_MENU) !== 'cerrado'
  } catch {
    return true
  }
}

// Menú lateral: se abre/cierra con las tres rayas de su esquina derecha (cerrado queda una franja).
// En el computador se recuerda la preferencia; en el celular el menú abierto queda por encima del
// contenido y se cierra al elegir una página, tocar afuera o con Escape.
export default function Layout() {
  const [celular, setCelular] = useState(esCelular)
  const [abiertoPc, setAbiertoPc] = useState(menuGuardado)
  const [abiertoCelular, setAbiertoCelular] = useState(false)
  const abierto = celular ? abiertoCelular : abiertoPc

  useEffect(() => {
    activarAppDelSistema()
  }, [])

  useEffect(() => {
    const consulta = window.matchMedia?.(CELULAR)
    if (!consulta) return undefined
    const cambio = (e) => {
      setCelular(e.matches)
      setAbiertoCelular(false)
    }
    consulta.addEventListener('change', cambio)
    return () => consulta.removeEventListener('change', cambio)
  }, [])

  const alternarMenu = useCallback(() => {
    if (celular) {
      setAbiertoCelular((a) => !a)
      return
    }
    const siguiente = !abiertoPc
    setAbiertoPc(siguiente)
    try {
      localStorage.setItem(CLAVE_MENU, siguiente ? 'abierto' : 'cerrado')
    } catch {
      /* sin almacenamiento: solo dura esta visita */
    }
  }, [celular, abiertoPc])

  const cerrarCelular = useCallback(() => setAbiertoCelular(false), [])
  useTeclaEscape(celular && abiertoCelular, cerrarCelular)

  return (
    <div className="layout" data-menu={abierto ? 'abierto' : 'cerrado'}>
      <Header />
      <div className="layout-container">
        <Sidebar abierto={abierto} onAlternar={alternarMenu} onNavegar={celular ? cerrarCelular : undefined} />
        {celular && abiertoCelular && <div className="menu-fondo" onClick={cerrarCelular} aria-hidden="true" />}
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
