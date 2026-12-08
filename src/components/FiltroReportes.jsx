import { CATEGORIAS, ESTADOS, ZONAS } from '../data/reportes'
import styles from './FiltroReportes.module.css'

/**
 * FiltroReportes - componente reutilizable para filtrar por categoría, estado y zona.
 * Props: filtros (object), onChange (fn)
 */
export default function FiltroReportes({ filtros, onChange }) {
  const handleChange = (campo, valor) => {
    onChange({ ...filtros, [campo]: valor })
  }

  const limpiar = () => {
    onChange({ categoria: '', estado: '', zona: '', busqueda: '' })
  }

  return (
    <fieldset className={styles.filtros} aria-label="Filtros de reportes">
      <legend className={styles.legend}>Filtrar reportes</legend>

      <div className={styles.grupo}>
        <label htmlFor="filtro-busqueda">Buscar</label>
        <input
          id="filtro-busqueda"
          type="search"
          placeholder="Título o descripción..."
          value={filtros.busqueda || ''}
          onChange={(e) => handleChange('busqueda', e.target.value)}
          className={styles.input}
        />
      </div>

      <div className={styles.grupo}>
        <label htmlFor="filtro-categoria">Categoría</label>
        <select
          id="filtro-categoria"
          value={filtros.categoria || ''}
          onChange={(e) => handleChange('categoria', e.target.value)}
          className={styles.select}
        >
          <option value="">Todas</option>
          {CATEGORIAS.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
      </div>

      <div className={styles.grupo}>
        <label htmlFor="filtro-estado">Estado</label>
        <select
          id="filtro-estado"
          value={filtros.estado || ''}
          onChange={(e) => handleChange('estado', e.target.value)}
          className={styles.select}
        >
          <option value="">Todos</option>
          {ESTADOS.map((e) => (
            <option key={e.id} value={e.id}>{e.label}</option>
          ))}
        </select>
      </div>

      <div className={styles.grupo}>
        <label htmlFor="filtro-zona">Zona</label>
        <select
          id="filtro-zona"
          value={filtros.zona || ''}
          onChange={(e) => handleChange('zona', e.target.value)}
          className={styles.select}
        >
          <option value="">Todas</option>
          {ZONAS.map((z) => (
            <option key={z.id} value={z.id}>{z.label}</option>
          ))}
        </select>
      </div>

      <button className={styles.btnLimpiar} onClick={limpiar} type="button">
        Limpiar filtros
      </button>
    </fieldset>
  )
}
