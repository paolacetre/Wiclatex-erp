import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AppProvider } from './contexts/AppContext'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Layout from './components/layout/Layout'
import NotificationContainer from './components/common/NotificationContainer'
import LoginPage from './pages/LoginPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import DashboardPage from './pages/DashboardPage'
import AlertsPage from './pages/AlertsPage'
import ClientsPage from './pages/ClientsPage'
import ClientHistoryPage from './pages/ClientHistoryPage'
import ProductsPage from './pages/ProductsPage'
import SalesPage from './pages/SalesPage'
import InstallationsPage from './pages/InstallationsPage'
import TrainingsPage from './pages/TrainingsPage'
import DesignsPage from './pages/DesignsPage'
import UsersPage from './pages/UsersPage'
import ProfilePage from './pages/ProfilePage'
import AgendaPage from './pages/AgendaPage'
import SolicitudesPage from './pages/SolicitudesPage'
import ConfiguracionPage from './pages/ConfiguracionPage'
import PublicLayout from './components/publico/PublicLayout'
import InicioPage from './pages/publico/InicioPage'
import CatalogoPage from './pages/publico/CatalogoPage'
import ProductoPage from './pages/publico/ProductoPage'
import CotizarPage from './pages/publico/CotizarPage'
import './styles/App.css'

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppProvider>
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
          {/* Fuera del Layout para que los avisos también se vean en login y recuperación */}
          <NotificationContainer />
        </AppProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
