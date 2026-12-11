import { useCallback, useEffect, useState } from 'react'
import apiClient, { textoError } from '../services/apiClient'
import { MIN_PASSWORD } from '../services/authService'
import { useAuth } from '../hooks/useAuth'
import { useApp } from '../hooks/useApp'
import AppEnEsteDispositivo from '../components/movil/AppEnEsteDispositivo'
import './ProfilePage.css'

const iniciales = (nombre = '') =>
  nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || '?'

const mesAnio = (v) =>
  v ? new Date(v).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }) : null

export default function ProfilePage() {
  const { actualizarUsuario } = useAuth()
  const { agregarNotificacion } = useApp()
  const [perfil, setPerfil] = useState(null)
  const [error, setError] = useState('')
  const [datos, setDatos] = useState({ nombre: '', email: '', telefono: '' })
  const [guardandoDatos, setGuardandoDatos] = useState(false)
  const [claves, setClaves] = useState({ actual: '', nueva: '', confirmar: '' })
  const [errorClave, setErrorClave] = useState('')
  const [guardandoClave, setGuardandoClave] = useState(false)
  const [verClaves, setVerClaves] = useState(false)

  const cargar = useCallback(() => {
    setError('')
    apiClient
      .get('/profile')
      .then((p) => {
        setPerfil(p)
        setDatos({ nombre: p.nombre, email: p.email, telefono: p.telefono || '' })
      })
      .catch((err) => setError(textoError(err, 'No se pudo cargar tu perfil')))
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const cambiado =
    perfil && (datos.nombre !== perfil.nombre || datos.email !== perfil.email || datos.telefono !== (perfil.telefono || ''))

  async function guardarDatos(e) {
    e.preventDefault()
    setGuardandoDatos(true)
    try {
      const r = await apiClient.put('/profile', datos)
      setPerfil(r.usuario)
      setDatos({ nombre: r.usuario.nombre, email: r.usuario.email, telefono: r.usuario.telefono || '' })
      actualizarUsuario({ nombre: r.usuario.nombre, email: r.usuario.email })
      agregarNotificacion(r.message, 'success')
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudieron guardar tus datos'), 'error', 7000)
    } finally {
      setGuardandoDatos(false)
    }
  }

  async function cambiarClave(e) {
    e.preventDefault()
    setErrorClave('')
    if (claves.nueva.length < MIN_PASSWORD) {
      return setErrorClave(`La nueva contraseña debe tener al menos ${MIN_PASSWORD} caracteres`)
    }
    if (claves.nueva !== claves.confirmar) return setErrorClave('La confirmación no coincide con la nueva contraseña')

    setGuardandoClave(true)
    try {
      const r = await apiClient.put('/profile/password', { actual: claves.actual, nueva: claves.nueva })
      setClaves({ actual: '', nueva: '', confirmar: '' })
      agregarNotificacion(r.message, 'success')
    } catch (err) {
      setErrorClave(textoError(err, 'No se pudo cambiar la contraseña'))
    } finally {
      setGuardandoClave(false)
    }
  }

  if (error) {
    return (
      <div className="panel perfil-error" role="alert">
        <h2>
          <span aria-hidden="true">⚠️</span> No se pudo cargar tu perfil
        </h2>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={cargar}>↻ Reintentar</button>
      </div>
    )
  }
  if (!perfil) return <p className="texto-secundario">Cargando perfil…</p>

  const campo = (nombre, valor) => setDatos((d) => ({ ...d, [nombre]: valor }))
  const clave = (nombre, valor) => setClaves((c) => ({ ...c, [nombre]: valor }))
  const tipoClave = verClaves ? 'text' : 'password'

  return (
    <div className="perfil">
      <h1 className="page-title">Mi perfil</h1>

      <section className="panel perfil-cabecera">
        <div className="perfil-avatar" aria-hidden="true">{iniciales(perfil.nombre)}</div>
        <div>
          <div className="perfil-nombre">{perfil.nombre}</div>
          <div className="texto-secundario">{perfil.email}</div>
          <div className="perfil-meta">
            <span className="perfil-rol">{perfil.rol}</span>
            {perfil.createdAt && <span className="texto-secundario">Usuario desde {mesAnio(perfil.createdAt)}</span>}
          </div>
        </div>
      </section>

      <div className="perfil-columnas">
        <form className="panel perfil-form" onSubmit={guardarDatos}>
          <h2>Datos personales</h2>

          <label htmlFor="perfil-nombre">Nombre</label>
          <input
            id="perfil-nombre"
            value={datos.nombre}
            onChange={(e) => campo('nombre', e.target.value)}
            required
            minLength={2}
            autoComplete="name"
          />

          <label htmlFor="perfil-email">Email</label>
          <input
            id="perfil-email"
            type="email"
            value={datos.email}
            onChange={(e) => campo('email', e.target.value)}
            required
            autoComplete="email"
          />
          <p className="perfil-ayuda">
            Con este correo inicias sesión y a él llega el enlace si olvidas la contraseña. Usa un correo real.
          </p>

          <label htmlFor="perfil-telefono">Celular / teléfono <span className="texto-secundario">(opcional)</span></label>
          <input
            id="perfil-telefono"
            type="tel"
            value={datos.telefono}
            onChange={(e) => campo('telefono', e.target.value)}
            placeholder="Ej.: 300 123 4567"
            autoComplete="tel"
          />

          <div className="perfil-acciones">
            <button type="submit" className="btn btn-primary" disabled={!cambiado || guardandoDatos}>
              {guardandoDatos ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>

        <form className="panel perfil-form" onSubmit={cambiarClave}>
          <h2>Cambiar contraseña</h2>

          <label htmlFor="clave-actual">Contraseña actual</label>
          <input
            id="clave-actual"
            type={tipoClave}
            value={claves.actual}
            onChange={(e) => clave('actual', e.target.value)}
            required
            autoComplete="current-password"
          />

          <label htmlFor="clave-nueva">Nueva contraseña</label>
          <input
            id="clave-nueva"
            type={tipoClave}
            value={claves.nueva}
            onChange={(e) => clave('nueva', e.target.value)}
            required
            minLength={MIN_PASSWORD}
            autoComplete="new-password"
          />
          <p className="perfil-ayuda">Mínimo {MIN_PASSWORD} caracteres.</p>

          <label htmlFor="clave-confirmar">Confirmar nueva contraseña</label>
          <input
            id="clave-confirmar"
            type={tipoClave}
            value={claves.confirmar}
            onChange={(e) => clave('confirmar', e.target.value)}
            required
            autoComplete="new-password"
          />

          <label className="perfil-ver">
            <input type="checkbox" checked={verClaves} onChange={(e) => setVerClaves(e.target.checked)} /> Mostrar contraseñas
          </label>

          {errorClave && (
            <p className="perfil-error-texto" role="alert">
              <span aria-hidden="true">⛔</span> {errorClave}
            </p>
          )}

          <div className="perfil-acciones">
            <button type="submit" className="btn btn-primary" disabled={guardandoClave}>
              {guardandoClave ? 'Cambiando…' : 'Cambiar contraseña'}
            </button>
          </div>
        </form>
      </div>

      <AppEnEsteDispositivo />
    </div>
  )
}
