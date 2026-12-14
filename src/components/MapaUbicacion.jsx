import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ZONAS } from '../data/reportes'
import styles from './MapaUbicacion.module.css'

// Centro de Santo Domingo de los Colorados (Parque Zaracay), Ecuador
const CENTRO_SANTO_DOMINGO = [-0.2536, -79.1719]
const LIMITES = L.latLngBounds([-0.36, -79.30], [-0.15, -79.05])
const RADIO_CENTRO_KM = 1.2
const KM_POR_GRADO = 111.32

/** Determina la zona de la ciudad a partir de unas coordenadas. */
function zonaDesdeCoordenadas(lat, lng) {
  const dy = (lat - CENTRO_SANTO_DOMINGO[0]) * KM_POR_GRADO
  const dx = (lng - CENTRO_SANTO_DOMINGO[1]) * KM_POR_GRADO
  if (Math.hypot(dx, dy) <= RADIO_CENTRO_KM) return 'centro'
  if (Math.abs(dy) >= Math.abs(dx)) return dy > 0 ? 'norte' : 'sur'
  return dx > 0 ? 'este' : 'oeste'
}

const icono = L.divIcon({
  className: styles.marcador,
  html: '<span></span>',
  iconSize: [26, 26],
  iconAnchor: [13, 26],
})

/**
 * Mapa real (OpenStreetMap) de Santo Domingo - Ecuador.
 * El usuario marca el punto exacto del incidente; la zona se calcula sola.
 * Props: zona, ubicacion ({ lat, lng } | null), onChange({ zona, ubicacion, direccion? })
 */
export default function MapaUbicacion({ zona, ubicacion, onChange }) {
  const contenedorRef = useRef(null)
  const mapaRef = useRef(null)
  const marcadorRef = useRef(null)
  const onChangeRef = useRef(onChange)
  const [buscando, setBuscando] = useState(false)

  useEffect(() => { onChangeRef.current = onChange })

  const colocarMarcador = (lat, lng, centrar = false) => {
    const mapa = mapaRef.current
    if (!mapa) return
    if (marcadorRef.current) marcadorRef.current.setLatLng([lat, lng])
    else marcadorRef.current = L.marker([lat, lng], { icon: icono }).addTo(mapa)
    if (centrar) mapa.setView([lat, lng], Math.max(mapa.getZoom(), 15))
  }

  const seleccionarPunto = async (lat, lng) => {
    colocarMarcador(lat, lng)
    const ubic = { lat: +lat.toFixed(6), lng: +lng.toFixed(6) }
    onChangeRef.current({ zona: zonaDesdeCoordenadas(lat, lng), ubicacion: ubic })
    // Dirección aproximada (geocodificación inversa de OpenStreetMap)
    try {
      setBuscando(true)
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=es&lat=${lat}&lon=${lng}`)
      const datos = await r.json()
      const a = datos.address || {}
      const partes = [a.road, a.neighbourhood || a.suburb].filter(Boolean)
      if (partes.length) onChangeRef.current({ zona: zonaDesdeCoordenadas(lat, lng), ubicacion: ubic, direccion: partes.join(', ') })
    } catch { /* sin conexión: se conserva solo la ubicación */ }
    finally { setBuscando(false) }
  }
  const seleccionarRef = useRef(seleccionarPunto)
  useEffect(() => { seleccionarRef.current = seleccionarPunto })

  useEffect(() => {
    if (!contenedorRef.current || mapaRef.current) return
    const mapa = L.map(contenedorRef.current, {
      center: ubicacion ? [ubicacion.lat, ubicacion.lng] : CENTRO_SANTO_DOMINGO,
      zoom: 14,
      minZoom: 12,
      maxBounds: LIMITES,
      maxBoundsViscosity: 0.8,
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa)
    mapa.on('click', (e) => seleccionarRef.current(e.latlng.lat, e.latlng.lng))
    mapaRef.current = mapa
    if (ubicacion) colocarMarcador(ubicacion.lat, ubicacion.lng)
    // El mapa vive dentro de un modal: recalcular tamaño cuando ya es visible
    const t = setTimeout(() => mapa.invalidateSize(), 200)
    return () => { clearTimeout(t); mapa.remove(); mapaRef.current = null; marcadorRef.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const usarMiUbicacion = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (!LIMITES.contains([coords.latitude, coords.longitude])) {
        alert('Tu ubicación está fuera de Santo Domingo. Marca el punto en el mapa.')
        return
      }
      mapaRef.current?.setView([coords.latitude, coords.longitude], 16)
      seleccionarRef.current(coords.latitude, coords.longitude)
    })
  }

  const etiqueta = ZONAS.find((z) => z.id === zona)?.label

  return (
    <div className={styles.contenedor}>
      <div ref={contenedorRef} className={styles.mapa} aria-label="Mapa de Santo Domingo, Ecuador" />
      <div className={styles.barra}>
        <button type="button" className={styles.btnUbicacion} onClick={usarMiUbicacion}>
          Usar mi ubicación
        </button>
      </div>
      <p className={styles.ayuda}>
        {zona
          ? `Zona ${etiqueta}${ubicacion ? ` · ${ubicacion.lat.toFixed(5)}, ${ubicacion.lng.toFixed(5)}` : ''}${buscando ? ' · buscando dirección…' : ''}`
          : 'Toca el mapa en el lugar exacto del problema'}
      </p>
    </div>
  )
}
