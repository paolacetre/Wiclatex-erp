import { useTema } from '../../utils/tema'

// Botón sol/luna para pasar entre modo claro y oscuro (en las barras superiores)
export default function BotonTema({ className = '' }) {
  const { oscuro, alternar } = useTema()
  return (
    <button
      type="button"
      className={`boton-tema ${className}`}
      onClick={alternar}
      aria-label="Modo oscuro"
      aria-pressed={oscuro}
      title={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
    >
      {oscuro ? (
        // Sol: al tocarlo vuelve el modo claro
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="4.2" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.55 1.55M17.15 17.15l1.55 1.55M5.3 18.7l1.55-1.55M17.15 6.85l1.55-1.55" />
          </g>
        </svg>
      ) : (
        // Luna: al tocarla se activa el modo oscuro
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <path fill="currentColor" d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a.6.6 0 0 0-.8-.7A9.5 9.5 0 1 0 20.9 15.4a.6.6 0 0 0-.7-.8Z" />
        </svg>
      )}
    </button>
  )
}
