import { Children } from 'react'
import styles from './RejillaReportes.module.css'

export default function RejillaReportes({ children, etiqueta = 'Lista de reportes' }) {
  return <div className={styles.rejilla} role="list" aria-label={etiqueta}>{Children.map(children, (child) => child && <div role="listitem">{child}</div>)}</div>
}
