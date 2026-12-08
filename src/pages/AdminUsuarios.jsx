import { useState } from 'react'
import { useAuth } from '../context/useAuth'
import { getUsuarios, getRoles, crearUsuarioStaff, editarUsuario, toggleActivoUsuario, eliminarUsuario } from '../data/usuarios'
import Modal from '../components/Modal'
import Contenedor from '../components/Contenedor'
import styles from './AdminUsuarios.module.css'

const VACÍO_FORM = { nombre: '', email: '', password: '', rolId: '' }

export default function AdminUsuarios() {
  const { usuario: admin } = useAuth()
  const [usuarios, setUsuarios]     = useState(() => getUsuarios())
  const [roles, setRoles]           = useState(() => getRoles())
  const [filtros, setFiltros]       = useState({ busqueda: '', rolId: '', activo: '' })
  const [modal, setModal]           = useState(null) // null | 'crear' | 'editar' | 'eliminar'
  const [seleccionado, setSelec]    = useState(null)
  const [form, setForm]             = useState(VACÍO_FORM)
  const [error, setError]           = useState('')
  const [exito, setExito]           = useState('')

  const recargar = () => { setUsuarios(getUsuarios()); setRoles(getRoles()) }

  const abrirCrear = () => { setForm(VACÍO_FORM); setError(''); setModal('crear') }
  const abrirEditar = (u) => { setSelec(u); setForm({ nombre: u.nombre, email: u.email, password: '', rolId: u.rolId }); setError(''); setModal('editar') }
  const abrirEliminar = (u) => { setSelec(u); setError(''); setModal('eliminar') }
  const cerrar = () => { setModal(null); setSelec(null); setError('') }

  const cambio = (e) => { setForm(f => ({ ...f, [e.target.name]: e.target.value })); setError('') }

  const guardarCrear = () => {
    try { crearUsuarioStaff(form, admin.id); recargar(); setExito('Usuario creado correctamente.'); cerrar() }
    catch (e) { setError(e.message) }
  }

  const guardarEditar = () => {
    try { editarUsuario(seleccionado.id, form, admin.id); recargar(); setExito('Usuario actualizado.'); cerrar() }
    catch (e) { setError(e.message) }
  }

  const confirmarEliminar = () => {
    try { eliminarUsuario(seleccionado.id, admin.id); recargar(); setExito('Usuario eliminado.'); cerrar() }
    catch (e) { setError(e.message) }
  }

  const handleToggle = (u) => {
    try { toggleActivoUsuario(u.id, admin.id); recargar(); setExito(`Usuario ${u.activo ? 'desactivado' : 'activado'}.`) }
    catch (e) { setExito(''); setError(e.message) }
  }

  const rolesNoAdmin = roles.filter(r => r.id !== 'ciudadano')

  const visibles = usuarios.filter(u => {
    if (filtros.busqueda && !u.nombre.toLowerCase().includes(filtros.busqueda.toLowerCase()) && !u.email.toLowerCase().includes(filtros.busqueda.toLowerCase())) return false
    if (filtros.rolId && u.rolId !== filtros.rolId) return false
    if (filtros.activo !== '' && String(u.activo) !== filtros.activo) return false
    return true
  })

  const rolLabel = (id) => roles.find(r => r.id === id)?.nombre || id
  const rolColor = (id) => roles.find(r => r.id === id)?.color || '#475569'

  return (
    <Contenedor titulo="Gestión de usuarios" descripcion="Administra las cuentas de staff de la plataforma.">
      {exito && <p className="mensajeExito" role="status" onClick={() => setExito('')}>{exito}</p>}

      {/* Filtros */}
      <div className={styles.filtros}>
        <input type="search" placeholder="Buscar por nombre o correo..." value={filtros.busqueda}
          onChange={e => setFiltros(f => ({ ...f, busqueda: e.target.value }))} className={styles.inputFiltro} aria-label="Buscar usuario" />
        <select value={filtros.rolId} onChange={e => setFiltros(f => ({ ...f, rolId: e.target.value }))} className={styles.selectFiltro} aria-label="Filtrar por rol">
          <option value="">Todos los roles</option>
          {roles.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
        </select>
        <select value={filtros.activo} onChange={e => setFiltros(f => ({ ...f, activo: e.target.value }))} className={styles.selectFiltro} aria-label="Filtrar por estado">
          <option value="">Todos</option>
          <option value="true">Activos</option>
          <option value="false">Inactivos</option>
        </select>
        <button className="boton botonPrincipal" onClick={abrirCrear}>+ Nuevo usuario</button>
      </div>

      <p role="status" className={styles.conteo}>{visibles.length} usuario{visibles.length !== 1 ? 's' : ''}</p>

      {/* Tabla */}
      <div className={styles.tablaWrap}>
        <table className={styles.tabla}>
          <thead><tr>
            <th>Nombre</th><th>Correo</th><th>Rol</th><th>Tipo</th><th>Estado</th><th>Creado</th><th>Acciones</th>
          </tr></thead>
          <tbody>
            {visibles.length === 0 && <tr><td colSpan={7} className={styles.vacio}>No hay usuarios que coincidan.</td></tr>}
            {visibles.map(u => (
              <tr key={u.id} className={!u.activo ? styles.inactivo : ''}>
                <td><strong>{u.nombre}</strong>{u.id === admin.id && <span className={styles.tuCuenta}> (tú)</span>}</td>
                <td>{u.email}</td>
                <td><span className={styles.rolBadge} style={{ background: rolColor(u.rolId) }}>{rolLabel(u.rolId)}</span></td>
                <td>{u.esStaff ? 'Staff' : 'Ciudadano'}</td>
                <td><span className={u.activo ? styles.badgeActivo : styles.badgeInactivo}>{u.activo ? 'Activo' : 'Inactivo'}</span></td>
                <td>{u.fechaCreacion}</td>
                <td className={styles.acciones}>
                  <button className={styles.btnEditar} onClick={() => abrirEditar(u)} title="Editar">Editar</button>
                  {u.id !== admin.id && (
                    <button className={u.activo ? styles.btnDesactivar : styles.btnActivar} onClick={() => handleToggle(u)}>
                      {u.activo ? 'Desactivar' : 'Activar'}
                    </button>
                  )}
                  {u.id !== admin.id && u.rolId !== 'admin' && (
                    <button className={styles.btnEliminar} onClick={() => abrirEliminar(u)}>Eliminar</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal crear */}
      {modal === 'crear' && (
        <Modal titulo="Nuevo usuario de staff" onCerrar={cerrar}>
          <p style={{ marginTop: 0, fontSize: '0.85rem', color: '#64748b' }}>
            Los ciudadanos se registran por su cuenta desde la pantalla de inicio de sesión.
          </p>
          {error && <p className="mensajeError" role="alert">{error}</p>}
          <div className={styles.camposForm}>
            <label>Nombre completo<input name="nombre" value={form.nombre} onChange={cambio} className={styles.input} placeholder="Nombre Apellido" /></label>
            <label>Correo electrónico<input name="email" type="email" value={form.email} onChange={cambio} className={styles.input} placeholder="correo@misector.com" /></label>
            <label>Contraseña temporal<input name="password" type="password" value={form.password} onChange={cambio} className={styles.input} placeholder="Mínimo 6 caracteres" /></label>
            <label>Rol
              <select name="rolId" value={form.rolId} onChange={cambio} className={styles.input}>
                <option value="">Seleccionar rol...</option>
                {rolesNoAdmin.filter(r => r.id !== 'ciudadano').map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
              </select>
            </label>
          </div>
          <div className="acciones"><button onClick={cerrar}>Cancelar</button><button className="botonPrincipal" onClick={guardarCrear}>Crear usuario</button></div>
        </Modal>
      )}

      {/* Modal editar */}
      {modal === 'editar' && seleccionado && (
        <Modal titulo={`Editar — ${seleccionado.nombre}`} onCerrar={cerrar}>
          {error && <p className="mensajeError" role="alert">{error}</p>}
          <div className={styles.camposForm}>
            <label>Nombre completo<input name="nombre" value={form.nombre} onChange={cambio} className={styles.input} /></label>
            <label>Rol
              <select name="rolId" value={form.rolId} onChange={cambio} className={styles.input} disabled={seleccionado.id === admin.id}>
                {roles.filter(r => r.id !== 'ciudadano').map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
              </select>
            </label>
            {seleccionado.id === admin.id && <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>No puedes cambiar tu propio rol.</p>}
          </div>
          <div className="acciones"><button onClick={cerrar}>Cancelar</button><button className="botonPrincipal" onClick={guardarEditar}>Guardar cambios</button></div>
        </Modal>
      )}

      {/* Modal eliminar */}
      {modal === 'eliminar' && seleccionado && (
        <Modal titulo="Eliminar usuario" onCerrar={cerrar}>
          {error && <p className="mensajeError" role="alert">{error}</p>}
          <p>¿Eliminar a <strong>{seleccionado.nombre}</strong>? Esta acción no se puede deshacer.</p>
          <div className="acciones"><button onClick={cerrar}>Cancelar</button><button className="botonPeligro" onClick={confirmarEliminar}>Eliminar definitivamente</button></div>
        </Modal>
      )}
    </Contenedor>
  )
}
