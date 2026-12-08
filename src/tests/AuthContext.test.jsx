import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AuthProvider } from '../context/AuthContext'
import { useAuth } from '../context/useAuth'

function PruebaAuth() {
  const { usuario, login, logout, puede, registro } = useAuth()
  return (
    <div>
      <div data-testid="nombre">{usuario?.nombre ?? 'sin sesión'}</div>
      <div data-testid="rol">{usuario?.rol ?? ''}</div>
      <div data-testid="perm-crear">{String(puede('crear_reporte'))}</div>
      <div data-testid="perm-moderar">{String(puede('moderar'))}</div>
      <button onClick={() => login('ciudadano@misector.com', '123456')}>Login ciudadano</button>
      <button onClick={() => login('moderador@misector.com', '123456')}>Login moderador</button>
      <button onClick={() => login('admin@misector.com', '123456')}>Login admin</button>
      <button onClick={() => registro({ nombre: 'Nuevo Usuario', email: 'nuevo@test.com', password: 'abcdef', confirmar: 'abcdef' })}>Registro</button>
      <button onClick={logout}>Logout</button>
    </div>
  )
}

const renderConProvider = () => render(<AuthProvider><PruebaAuth /></AuthProvider>)

describe('AuthContext', () => {
  it('inicia sin sesión activa', () => {
    renderConProvider()
    expect(screen.getByTestId('nombre').textContent).toBe('sin sesión')
  })

  it('login ciudadano establece nombre y rol correcto', () => {
    renderConProvider()
    fireEvent.click(screen.getByText('Login ciudadano'))
    expect(screen.getByTestId('nombre').textContent).toBe('Juan Pérez')
    expect(screen.getByTestId('rol').textContent).toBe('ciudadano')
  })

  it('ciudadano puede crear_reporte pero no moderar', () => {
    renderConProvider()
    fireEvent.click(screen.getByText('Login ciudadano'))
    expect(screen.getByTestId('perm-crear').textContent).toBe('true')
    expect(screen.getByTestId('perm-moderar').textContent).toBe('false')
  })

  it('moderador puede moderar', () => {
    renderConProvider()
    fireEvent.click(screen.getByText('Login moderador'))
    expect(screen.getByTestId('perm-moderar').textContent).toBe('true')
  })

  it('admin no hereda las acciones operativas ni crea reportes ciudadanos', () => {
    renderConProvider()
    fireEvent.click(screen.getByText('Login admin'))
    expect(screen.getByTestId('perm-moderar').textContent).toBe('false')
    expect(screen.getByTestId('perm-crear').textContent).toBe('false')
  })

  it('logout limpia la sesión', () => {
    renderConProvider()
    fireEvent.click(screen.getByText('Login ciudadano'))
    fireEvent.click(screen.getByText('Logout'))
    expect(screen.getByTestId('nombre').textContent).toBe('sin sesión')
  })

  it('registro crea un ciudadano e inicia sesión automáticamente', () => {
    renderConProvider()
    fireEvent.click(screen.getByText('Registro'))
    expect(screen.getByTestId('nombre').textContent).toBe('Nuevo Usuario')
    expect(screen.getByTestId('rol').textContent).toBe('ciudadano')
    expect(screen.getByTestId('perm-crear').textContent).toBe('true')
  })
})
