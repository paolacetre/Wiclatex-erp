import { useEffect, useRef } from 'react'

// Ventana de confirmación con el estilo del sistema (reemplaza al cuadro gris de window.confirm).
// Se abre con confirmar() de utils/confirmar.js. En acciones peligrosas el foco empieza en "Cancelar".
export default function DialogoConfirmar({ titulo, mensaje, aceptar, cancelar, peligro, alResponder }) {
  const botonAceptar = useRef(null)
  const botonCancelar = useRef(null)

  useEffect(() => {
    ;(peligro ? botonCancelar : botonAceptar).current?.focus()
    // En captura y sin propagar: si hay otra ventana debajo, Escape cierra solo esta confirmación
    const tecla = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      alResponder(false)
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [peligro, alResponder])

  return (
    <div className="mc-overlay wx-confirmar-velo" onClick={() => alResponder(false)}>
      <div
        className="wx-confirmar"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="wx-confirmar-titulo"
        aria-describedby="wx-confirmar-mensaje"
        onClick={(e) => e.stopPropagation()}
      >
        <span className={`wx-confirmar-icono ${peligro ? 'peligro' : ''}`} aria-hidden="true">
          {peligro ? '!' : '?'}
        </span>
        <h2 id="wx-confirmar-titulo">{titulo}</h2>
        <p id="wx-confirmar-mensaje">{mensaje}</p>
        <div className="wx-confirmar-pie">
          <button type="button" className="btn" ref={botonCancelar} onClick={() => alResponder(false)}>
            {cancelar}
          </button>
          <button
            type="button"
            className={`btn ${peligro ? 'btn-peligro' : 'btn-primary'}`}
            ref={botonAceptar}
            onClick={() => alResponder(true)}
          >
            {aceptar}
          </button>
        </div>
      </div>
    </div>
  )
}
