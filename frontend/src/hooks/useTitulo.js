import { useContext, useEffect } from 'react'
import { PublicoContext } from '../contexts/PublicoContext'

// Título de la pestaña (y el que muestra Google). Usa el nombre comercial y el título de la portada
// de Configuración, igual que el servidor (backend/src/services/seo.js): deben coincidir.
export function useTitulo(titulo) {
  const sitio = useContext(PublicoContext)?.sitio
  const marca = sitio?.empresa?.nombre || 'WICLATEX'
  const portada = sitio?.web?.titulo || 'Innovación en telas de punto'

  useEffect(() => {
    const anterior = document.title
    document.title = titulo ? `${titulo} · ${marca}` : `${marca} · ${portada}`
    return () => { document.title = anterior }
  }, [titulo, marca, portada])
}
