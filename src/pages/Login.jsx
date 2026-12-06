import Icono from '../components/Icono'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import styles from './Login.module.css'

const ROL_COLORES = {
  ciudadano: '#6366f1',
  moderador: '#f59e0b',
  gestor:    '#3b82f6',
  admin:     '#ef4444',
}

const CUENTAS_DEMO = [
  { email: 'ciudadano@misector.com', rol: 'ciudadano' },
  { email: 'moderador@misector.com', rol: 'moderador' },
  { email: 'gestor@misector.com',    rol: 'gestor'    },
  { email: 'admin@misector.com',     rol: 'admin'     },
]

export default function Login() {
  const { login, error, setError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = location.state?.from || '/'

  const [form, setForm] = useState({ email: '', password: '' })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const ok = login(form.email, form.password)
    if (ok) navigate(destino, { replace: true })
  }

  const usarCuenta = (email) => {
    setForm({ email, password: '123456' })
    setError('')
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo} aria-hidden="true"><Icono nombre="ubicacion" /></div>
        <h1 className={styles.titulo}>MiSector</h1>
        <p className={styles.subtitulo}>Ingresa con tu cuenta para continuar</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {error && (
            <div className={styles.errorMsg} role="alert">{error}</div>
          )}

          <div className={styles.campo}>
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className={styles.input}
              placeholder="correo@ejemplo.com"
              autoComplete="email"
              aria-required="true"
            />
          </div>

          <div className={styles.campo}>
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className={styles.input}
              placeholder="••••••"
              autoComplete="current-password"
              aria-required="true"
            />
          </div>

          <button type="submit" className={styles.btnLogin}>
            Ingresar
          </button>
        </form>

        <div className={styles.cuentas}>
          <p>Cuentas de prueba (contraseña: 123456)</p>
          {CUENTAS_DEMO.map((c) => (
            <div key={c.email} className={styles.cuenta}>
              <span>{c.email}</span>
              <button
                type="button"
                className={styles.rolBadge}
                style={{ background: ROL_COLORES[c.rol], border: 'none', cursor: 'pointer' }}
                onClick={() => usarCuenta(c.email)}
                aria-label={`Usar cuenta ${c.rol}`}
              >
                {c.rol}
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
