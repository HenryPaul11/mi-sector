import { useState } from 'react'
import { getRoles, crearRol, editarRol, eliminarRol, PERMISOS_DISPONIBLES } from '../data/usuarios'
import Modal from '../components/Modal'
import Contenedor from '../components/Contenedor'
import styles from './AdminRoles.module.css'

const GRUPOS = [...new Set(PERMISOS_DISPONIBLES.map(p => p.grupo))]
const VACÍO = { nombre: '', color: '#475569', descripcion: '', permisos: [] }

export default function AdminRoles() {
  const [roles, setRoles]       = useState(() => getRoles())
  const [modal, setModal]       = useState(null)
  const [seleccionado, setSelec] = useState(null)
  const [form, setForm]         = useState(VACÍO)
  const [error, setError]       = useState('')
  const [exito, setExito]       = useState('')

  const recargar = () => setRoles(getRoles())
  const cerrar = () => { setModal(null); setSelec(null); setError('') }

  const abrirCrear = () => { setForm(VACÍO); setError(''); setModal('crear') }
  const abrirEditar = (r) => { setSelec(r); setForm({ nombre: r.nombre, color: r.color, descripcion: r.descripcion, permisos: [...r.permisos] }); setError(''); setModal('editar') }
  const abrirEliminar = (r) => { setSelec(r); setError(''); setModal('eliminar') }

  const togglePermiso = (id) => setForm(f => ({
    ...f,
    permisos: f.permisos.includes(id) ? f.permisos.filter(p => p !== id) : [...f.permisos, id]
  }))

  const guardarCrear = () => {
    try { crearRol(form); recargar(); setExito('Rol creado correctamente.'); cerrar() }
    catch (e) { setError(e.message) }
  }

  const guardarEditar = () => {
    try { editarRol(seleccionado.id, form); recargar(); setExito('Rol actualizado.'); cerrar() }
    catch (e) { setError(e.message) }
  }

  const confirmarEliminar = () => {
    try { eliminarRol(seleccionado.id); recargar(); setExito('Rol eliminado.'); cerrar() }
    catch (e) { setError(e.message) }
  }

  return (
    <Contenedor titulo="Gestión de roles" descripcion="Los 4 roles del sistema son de solo lectura. Puedes crear roles personalizados combinando los permisos disponibles.">
      {exito && <p className="mensajeExito" role="status" onClick={() => setExito('')}>{exito}</p>}
      <div style={{ marginBottom: '1rem' }}>
        <button className="boton botonPrincipal" onClick={abrirCrear}>+ Nuevo rol</button>
      </div>

      <div className={styles.rejilla}>
        {roles.map(r => (
          <div key={r.id} className={`${styles.tarjeta} ${r.esBase ? styles.base : ''}`}>
            <div className={styles.cabecera}>
              <span className={styles.badge} style={{ background: r.color }}>{r.nombre}</span>
              {r.esBase && <span className={styles.sistema}>Sistema</span>}
            </div>
            <p className={styles.desc}>{r.descripcion || '—'}</p>
            <div className={styles.permisos}>
              {r.permisos.map(p => {
                const info = PERMISOS_DISPONIBLES.find(x => x.id === p)
                return <span key={p} className={styles.permisoBadge}>{info?.label || p}</span>
              })}
            </div>
            {!r.esBase && (
              <div className={styles.acciones}>
                <button className={styles.btnEditar} onClick={() => abrirEditar(r)}>Editar</button>
                <button className={styles.btnEliminar} onClick={() => abrirEliminar(r)}>Eliminar</button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal crear/editar */}
      {(modal === 'crear' || modal === 'editar') && (
        <Modal titulo={modal === 'crear' ? 'Nuevo rol personalizado' : `Editar rol — ${seleccionado?.nombre}`} onCerrar={cerrar} amplio>
          {error && <p className="mensajeError" role="alert">{error}</p>}
          <div className={styles.formGrid}>
            <label className={styles.campoLabel}>Nombre del rol
              <input value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} className={styles.input} placeholder="Ej. Supervisor" />
            </label>
            <label className={styles.campoLabel}>Color identificador
              <div className={styles.colorFila}>
                <input type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} className={styles.inputColor} />
                <span className={styles.badge} style={{ background: form.color }}>{form.nombre || 'Vista previa'}</span>
              </div>
            </label>
            <label className={styles.campoLabel} style={{ gridColumn: '1 / -1' }}>Descripción
              <input value={form.descripcion} onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))} className={styles.input} placeholder="Qué puede hacer este rol..." />
            </label>
          </div>
          <fieldset className={styles.permisosFieldset}>
            <legend className={styles.permisosLeyenda}>Permisos</legend>
            {GRUPOS.map(grupo => (
              <div key={grupo} className={styles.grupoPermisos}>
                <p className={styles.grupoLabel}>{grupo}</p>
                <div className={styles.checkGrid}>
                  {PERMISOS_DISPONIBLES.filter(p => p.grupo === grupo).map(p => (
                    <label key={p.id} className={styles.checkLabel}>
                      <input type="checkbox" checked={form.permisos.includes(p.id)} onChange={() => togglePermiso(p.id)} />
                      {p.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </fieldset>
          <div className="acciones">
            <button onClick={cerrar}>Cancelar</button>
            <button className="botonPrincipal" onClick={modal === 'crear' ? guardarCrear : guardarEditar}>
              {modal === 'crear' ? 'Crear rol' : 'Guardar cambios'}
            </button>
          </div>
        </Modal>
      )}

      {modal === 'eliminar' && seleccionado && (
        <Modal titulo="Eliminar rol" onCerrar={cerrar}>
          {error && <p className="mensajeError" role="alert">{error}</p>}
          <p>¿Eliminar el rol <strong>{seleccionado.nombre}</strong>? Los usuarios con este rol deben ser reasignados primero.</p>
          <div className="acciones"><button onClick={cerrar}>Cancelar</button><button className="botonPeligro" onClick={confirmarEliminar}>Eliminar</button></div>
        </Modal>
      )}
    </Contenedor>
  )
}
