// Sustituto del mapa Leaflet para jsdom: un botón por zona simula tocar el mapa
import { ZONAS } from '../data/reportes'

export default function MapaUbicacionMock({ onChange }) {
  return ZONAS.map((z) => (
    <button key={z.id} type="button" onClick={() => onChange({ zona: z.id, ubicacion: { lat: -0.25, lng: -79.17 } })}>
      {`Zona ${z.label}`}
    </button>
  ))
}
