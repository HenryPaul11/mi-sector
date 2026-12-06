import EnlaceDetalle from './EnlaceDetalle'
import InsigniaEstado from './InsigniaEstado'
import { CATEGORIAS, ZONAS } from '../data/reportes'
import styles from './SugerenciaDuplicados.module.css'

export default function SugerenciaDuplicados({ similares = [], onConfirmar, onCancelar, cargando }) {
  return (
    <section aria-label="Reportes similares encontrados">
      <p className={styles.sub}>Revisa estos reportes antes de publicar. Puedes respaldar uno existente si se trata del mismo problema.</p>
      <ul className={styles.lista}>
        {similares.map((r) => <li key={r.id} className={styles.item}>
          <div className={styles.itemHeader}><strong className={styles.itemTitulo}>{r.titulo}</strong><InsigniaEstado estado={r.estado} /></div>
          <span className={styles.itemMeta}>{CATEGORIAS.find((c) => c.id === r.categoria)?.label} · {r.direccion || ZONAS.find((z) => z.id === r.zona)?.label}</span>
          <EnlaceDetalle className={styles.btnVerExistente} reporteId={r.id}>Ver este reporte</EnlaceDetalle>
        </li>)}
      </ul>
      <div className="acciones">
        <button type="button" onClick={onCancelar} disabled={cargando}>Volver al formulario</button>
        <button type="button" className="botonPrincipal" onClick={onConfirmar} disabled={cargando}>{cargando ? 'Publicando...' : 'Crear de todas formas'}</button>
      </div>
    </section>
  )
}
