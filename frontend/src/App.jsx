import React, { Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AppProvider } from './contexts/AppContext'
import ProtectedRoute from './components/auth/ProtectedRoute'
import NotificationContainer from './components/common/NotificationContainer'
import LoadingSpinner from './components/common/LoadingSpinner'
import { diferida } from './utils/cargaDiferida'
// Página web pública: va en la descarga inicial porque es lo primero que ven los clientes
import PublicLayout from './components/publico/PublicLayout'
import InicioPage from './pages/publico/InicioPage'
import CatalogoPage from './pages/publico/CatalogoPage'
import ProductoPage from './pages/publico/ProductoPage'
import CotizarPage from './pages/publico/CotizarPage'
import './styles/App.css'

// Sistema interno: cada pantalla se descarga solo cuando se abre
const LoginPage = diferida(() => import('./pages/LoginPage'))
const ForgotPasswordPage = diferida(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = diferida(() => import('./pages/ResetPasswordPage'))
const Layout = diferida(() => import('./components/layout/Layout'))
const DashboardPage = diferida(() => import('./pages/DashboardPage'))
const AlertsPage = diferida(() => import('./pages/AlertsPage'))
const ClientsPage = diferida(() => import('./pages/ClientsPage'))
const ClientHistoryPage = diferida(() => import('./pages/ClientHistoryPage'))
const ProductsPage = diferida(() => import('./pages/ProductsPage'))
const SalesPage = diferida(() => import('./pages/SalesPage'))
const CarteraPage = diferida(() => import('./pages/CarteraPage'))
const InstallationsPage = diferida(() => import('./pages/InstallationsPage'))
const TrainingsPage = diferida(() => import('./pages/TrainingsPage'))
const DesignsPage = diferida(() => import('./pages/DesignsPage'))
const UsersPage = diferida(() => import('./pages/UsersPage'))
const ProfilePage = diferida(() => import('./pages/ProfilePage'))
const AgendaPage = diferida(() => import('./pages/AgendaPage'))
const SolicitudesPage = diferida(() => import('./pages/SolicitudesPage'))
const ConfiguracionPage = diferida(() => import('./pages/ConfiguracionPage'))

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppProvider>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/olvide" element={<ForgotPasswordPage />} />
              <Route path="/restablecer/:token" element={<ResetPasswordPage />} />

              {/* Página web pública */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<InicioPage />} />
                <Route path="/catalogo" element={<CatalogoPage />} />
                <Route path="/catalogo/:id" element={<ProductoPage />} />
                <Route path="/cotizar" element={<CotizarPage />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/agenda" element={<AgendaPage />} />
                  <Route path="/alerts" element={<AlertsPage />} />
                  <Route path="/clients" element={<ClientsPage />} />
                  <Route path="/clients/:id" element={<ClientHistoryPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/sales" element={<SalesPage />} />
                  <Route path="/cartera" element={<CarteraPage />} />
                  <Route path="/installations" element={<InstallationsPage />} />
                  <Route path="/trainings" element={<TrainingsPage />} />
                  <Route path="/designs" element={<DesignsPage />} />
                  <Route path="/users" element={<UsersPage />} />
                  <Route path="/solicitudes" element={<SolicitudesPage />} />
                  <Route path="/configuracion" element={<ConfiguracionPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          {/* Fuera del Layout para que los avisos también se vean en login y recuperación */}
          <NotificationContainer />
        </AppProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
