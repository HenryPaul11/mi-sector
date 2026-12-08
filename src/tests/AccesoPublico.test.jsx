import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react'
import App from '../App'

afterEach(cleanup)

function abrir(ruta) {
  window.history.replaceState({}, '', ruta)
  render(<App />)
}

function ingresar(rol = 'ciudadano') {
  fireEvent.click(screen.getByRole('button', { name: `Usar cuenta ${rol}` }))
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
}

describe('Consulta pública y rutas con sesión', () => {
  it.each(['moderador', 'gestor', 'admin'])('oculta las acciones ciudadanas para %s', (rol) => {
    abrir('/login')
    ingresar(rol)
    expect(screen.queryByRole('link', { name: 'Crear reporte' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Mis reportes' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver reportes' })).toBeInTheDocument()
  })

  it.each([
    ['moderador', '/nuevo'], ['gestor', '/nuevo'], ['admin', '/nuevo'],
    ['moderador', '/mis-reportes'], ['gestor', '/mis-reportes'], ['admin', '/mis-reportes'],
  ])('deniega al rol %s el acceso directo a %s', (rol, ruta) => {
    abrir(ruta)
    ingresar(rol)
    expect(screen.getByText(/No tienes permiso/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Publicar reporte/ })).not.toBeInTheDocument()
  })

  it('muestra el inicio y la navegación pública sin acciones privadas', () => {
    abrir('/')
    expect(screen.getByRole('heading', { name: 'Reporta lo que necesita atención en tu barrio' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Reportes' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Mis reportes' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Validar reporte:/ })).not.toBeInTheDocument()
  })

  it('permite filtrar por zona y abrir el detalle sin sesión', () => {
    abrir('/reportes')
    fireEvent.change(screen.getByLabelText('Zona'), { target: { value: 'norte' } })
    expect(screen.getAllByRole('article')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: /Ver detalle del reporte:/ }))
    expect(within(screen.getByRole('dialog')).getByRole('heading', { name: 'Señalización vial borrada en Av. Los Álamos' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Validar este reporte/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Cambiar estado' })).not.toBeInTheDocument()
  })

  it('pide iniciar sesión para crear y vuelve al formulario después del login', () => {
    abrir('/')
    fireEvent.click(screen.getAllByRole('link', { name: 'Crear reporte' })[0])
    expect(window.location.pathname).toBe('/login')
    ingresar()
    expect(window.location.pathname).toBe('/nuevo')
    expect(screen.getByRole('link', { name: 'Mis reportes' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    expect(window.location.pathname).toBe('/')
    expect(screen.queryByRole('link', { name: 'Mis reportes' })).not.toBeInTheDocument()
  })

  it.each(['/mis-reportes', '/moderacion', '/estadisticas'])('protege el acceso directo a %s', (ruta) => {
    abrir(ruta)
    expect(window.location.pathname).toBe('/login')
    ingresar()
    expect(window.location.pathname).toBe(ruta)
    if (ruta !== '/mis-reportes') {
      expect(screen.getByText(/No tienes permiso/)).toBeInTheDocument()
    }
  })
})
