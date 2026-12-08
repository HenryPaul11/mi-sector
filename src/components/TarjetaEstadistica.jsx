import Icono from './Icono'
import styles from './TarjetaEstadistica.module.css'

const formato = new Intl.NumberFormat('es-EC')

export default function TarjetaEstadistica({ etiqueta, valor, detalle, icono, color }) {
  return (
    <div className={styles.tarjeta} role="group" aria-label={etiqueta} style={{ '--acento': color }}>
      <div className={styles.icono}><Icono nombre={icono} /></div>
      <dl><dt>{etiqueta}</dt><dd>{formato.format(valor)}</dd></dl>
      <p>{detalle}</p>
    </div>
  )
}
