import styles from './MapaZonas.module.css'

// Polígonos que representan las 5 zonas de la ciudad (diseño abstracto de ciudad dividida)
const ZONAS_SVG = [
  {
    id: 'norte',
    label: 'Norte',
    // franja superior
    puntos: '10,10 190,10 190,80 10,80',
    cx: 100, cy: 45,
  },
  {
    id: 'oeste',
    label: 'Oeste',
    // franja izquierda media
    puntos: '10,80 80,80 80,160 10,160',
    cx: 45, cy: 120,
  },
  {
    id: 'centro',
    label: 'Centro',
    // bloque central
    puntos: '80,80 160,80 160,160 80,160',
    cx: 120, cy: 120,
  },
  {
    id: 'este',
    label: 'Este',
    // franja derecha media
    puntos: '160,80 190,80 190,160 160,160',
    cx: 175, cy: 120,
  },
  {
    id: 'sur',
    label: 'Sur',
    // franja inferior
    puntos: '10,160 190,160 190,190 10,190',
    cx: 100, cy: 175,
  },
]

const COLORES = {
  norte:  '#bfdbfe',
  sur:    '#bbf7d0',
  centro: '#fde68a',
  este:   '#fecaca',
  oeste:  '#e9d5ff',
}

const COLORES_ACTIVO = {
  norte:  '#3b82f6',
  sur:    '#22c55e',
  centro: '#f59e0b',
  este:   '#ef4444',
  oeste:  '#a855f7',
}

export default function MapaZonas({ zonaActiva, onChange, soloLectura = false }) {
  return (
    <div className={styles.contenedor}>
      <svg
        viewBox="0 0 200 200"
        className={styles.mapa}
        role={soloLectura ? 'img' : 'group'}
        aria-label={soloLectura ? `Mapa — zona: ${zonaActiva || 'ninguna'}` : 'Selecciona una zona en el mapa'}
      >
        {/* Cuadrícula de fondo tipo ciudad */}
        {[40,80,120,160].map(x => (
          <line key={`v${x}`} x1={x} y1="10" x2={x} y2="190" stroke="#e2e8f0" strokeWidth="0.5" />
        ))}
        {[40,80,120,160].map(y => (
          <line key={`h${y}`} x1="10" y1={y} x2="190" y2={y} stroke="#e2e8f0" strokeWidth="0.5" />
        ))}

        {ZONAS_SVG.map((zona) => {
          const activa = zonaActiva === zona.id
          return (
            <g key={zona.id}>
              <polygon
                points={zona.puntos}
                fill={activa ? COLORES_ACTIVO[zona.id] : COLORES[zona.id]}
                stroke={activa ? COLORES_ACTIVO[zona.id] : '#94a3b8'}
                strokeWidth={activa ? 2 : 0.8}
                opacity={activa ? 1 : 0.75}
                className={soloLectura ? styles.poligono : styles.poligonoInteractivo}
                onClick={soloLectura ? undefined : () => onChange(activa ? '' : zona.id)}
                role={soloLectura ? undefined : 'button'}
                tabIndex={soloLectura ? undefined : 0}
                aria-pressed={soloLectura ? undefined : activa}
                aria-label={soloLectura ? undefined : `Zona ${zona.label}`}
                onKeyDown={soloLectura ? undefined : (e) => e.key === 'Enter' || e.key === ' ' ? onChange(activa ? '' : zona.id) : null}
              />
              <text
                x={zona.cx}
                y={zona.cy}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="10"
                fontWeight={activa ? '800' : '600'}
                fill={activa ? '#fff' : '#334155'}
                pointerEvents="none"
              >
                {zona.label}
              </text>
            </g>
          )
        })}

        {/* Borde exterior */}
        <rect x="10" y="10" width="180" height="180" fill="none" stroke="#94a3b8" strokeWidth="1.5" rx="4" />
      </svg>

      {!soloLectura && (
        <p className={styles.ayuda}>
          {zonaActiva
            ? `Zona seleccionada: ${ZONAS_SVG.find(z => z.id === zonaActiva)?.label}`
            : 'Haz clic en una zona del mapa para seleccionarla'}
        </p>
      )}
    </div>
  )
}
