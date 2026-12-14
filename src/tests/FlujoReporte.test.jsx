import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { StrictMode } from 'react'
import App from '../App'
import { reportesService } from '../services/reportesService'

vi.mock('../components/MapaUbicacion', () => import('./mapaUbicacionMock'))

afterEach(cleanup)

function abrirFormulario() {
  window.history.replaceState({}, '', '/nuevo')
  render(<StrictMode><App /></StrictMode>)
  fireEvent.click(screen.getByRole('button', { name: 'Usar cuenta ciudadano' }))
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
}

function completar(categoria = 'baches', zona = 'centro') {
  const modal = within(screen.getByRole('dialog'))
  fireEvent.change(modal.getByLabelText(/Título/), { target: { value: 'Incidencia de prueba en mi barrio' } })
  fireEvent.change(modal.getByLabelText(/Descripción/), { target: { value: 'Descripción suficientemente detallada para el reporte.' } })
  fireEvent.change(modal.getByLabelText(/Categoría/), { target: { value: categoria } })
  fireEvent.click(modal.getByRole('button', { name: `Zona ${zona.charAt(0).toUpperCase() + zona.slice(1)}` }))
  fireEvent.change(modal.getByLabelText('Dirección o referencia'), { target: { value: 'Calle de prueba, frente al parque' } })
}

describe('Creación en un modal', () => {
  it('mantiene el borrador al volver desde los reportes similares', () => {
    abrirFormulario()
    completar()
    const antes = reportesService.listar().length
    fireEvent.click(screen.getByRole('button', { name: 'Crear reporte' }))
    expect(screen.getByRole('region', { name: 'Reportes similares encontrados' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Volver al formulario' }))
    expect(screen.getByLabelText(/Título/)).toHaveValue('Incidencia de prueba en mi barrio')
    expect(screen.getByLabelText('Dirección o referencia')).toHaveValue('Calle de prueba, frente al parque')
    expect(reportesService.listar()).toHaveLength(antes)
  })

  it('conserva los datos cuando se cancela el descarte y devuelve el control al cerrar', () => {
    abrirFormulario()
    completar()
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar diálogo' }))
    expect(screen.getByText('¿Descartar los cambios?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }))
    expect(screen.getByLabelText(/Título/)).toHaveValue('Incidencia de prueba en mi barrio')
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar diálogo' }))
    fireEvent.click(screen.getByRole('button', { name: 'Descartar cambios' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(window.location.pathname).toBe('/reportes')
    expect(document.body.style.overflow).toBe('')
  })

  it('publica una sola vez sin similares bajo StrictMode y abre el detalle', () => {
    abrirFormulario()
    completar('luminarias', 'sur')
    const antes = reportesService.listarTodos().length
    fireEvent.click(screen.getByRole('button', { name: 'Crear reporte' }))
    expect(reportesService.listarTodos()).toHaveLength(antes + 1)
    expect(within(screen.getByRole('dialog')).getByRole('heading', { name: 'Incidencia de prueba en mi barrio' })).toBeInTheDocument()
    expect(within(screen.getByRole('dialog')).getByRole('status')).toHaveTextContent('Reporte publicado correctamente.')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar diálogo' }))
    expect(document.body.style.overflow).toBe('')
  })
})
