import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import FormularioReporte from '../components/FormularioReporte'

vi.mock('../components/MapaUbicacion', () => import('./mapaUbicacionMock'))

const renderForm = (onSubmit = vi.fn()) =>
  render(
    <MemoryRouter>
      <FormularioReporte onSubmit={onSubmit} cargando={false} />
    </MemoryRouter>
  )

describe('FormularioReporte - validaciones', () => {
  it('muestra error si el título es muy corto', async () => {
    renderForm()
    fireEvent.change(screen.getByLabelText(/Título/i), { target: { value: 'Ok' } })
    fireEvent.click(screen.getByRole('button', { name: /crear reporte/i }))
    expect(await screen.findByText(/al menos 5 caracteres/i)).toBeInTheDocument()
  })

  it('muestra error si la descripción es muy corta', async () => {
    renderForm()
    fireEvent.change(screen.getByLabelText(/Descripción/i), { target: { value: 'Corta' } })
    fireEvent.click(screen.getByRole('button', { name: /crear reporte/i }))
    expect(await screen.findByText(/al menos 10 caracteres/i)).toBeInTheDocument()
  })

  it('muestra error si no se selecciona categoría', async () => {
    renderForm()
    fireEvent.change(screen.getByLabelText(/Título/i), { target: { value: 'Título válido largo' } })
    fireEvent.change(screen.getByLabelText(/Descripción/i), { target: { value: 'Descripción válida y larga.' } })
    fireEvent.click(screen.getByRole('button', { name: /crear reporte/i }))
    expect(await screen.findByText(/Selecciona una categoría/i)).toBeInTheDocument()
  })

  it('llama onSubmit con datos correctos cuando el formulario es válido', async () => {
    const mockSubmit = vi.fn()
    renderForm(mockSubmit)

    fireEvent.change(screen.getByLabelText(/Título/i), { target: { value: 'Título de prueba válido' } })
    fireEvent.change(screen.getByLabelText(/Descripción/i), { target: { value: 'Descripción con más de diez chars.' } })
    fireEvent.change(screen.getByLabelText(/Categoría/i), { target: { value: 'baches' } })
    fireEvent.click(screen.getByRole('button', { name: 'Zona Norte' }))
    fireEvent.click(screen.getByRole('button', { name: /crear reporte/i }))

    expect(mockSubmit).toHaveBeenCalledOnce()
    expect(mockSubmit).toHaveBeenCalledWith({
      titulo: 'Título de prueba válido',
      descripcion: 'Descripción con más de diez chars.',
      categoria: 'baches',
      zona: 'norte',
      ubicacion: { lat: -0.25, lng: -79.17 },
      direccion: '',
      evidencias: [],
    })
  })
})
