import { useEffect } from 'react'

// Título de la pestaña del navegador
export function useTitulo(titulo) {
  useEffect(() => {
    const anterior = document.title
    document.title = titulo ? `${titulo} · WICLATEX` : 'WICLATEX · Innovación en telas de punto'
    return () => { document.title = anterior }
  }, [titulo])
}
