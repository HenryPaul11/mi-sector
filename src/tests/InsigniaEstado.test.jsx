import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import InsigniaEstado from '../components/InsigniaEstado'

describe('InsigniaEstado', () => {
  it('muestra el label del estado recibido', () => {
    render(<InsigniaEstado estado="recibido" />)
    expect(screen.getByText('Recibido')).toBeInTheDocument()
  })

  it('muestra el label del estado resuelto', () => {
    render(<InsigniaEstado estado="resuelto" />)
    expect(screen.getByText('Resuelto')).toBeInTheDocument()
  })

  it('no renderiza nada si el estado es desconocido', () => {
    const { container } = render(<InsigniaEstado estado="inexistente" />)
    expect(container.firstChild).toBeNull()
  })

  it('tiene el atributo aria-label correcto', () => {
    render(<InsigniaEstado estado="en_revision" />)
    expect(screen.getByLabelText('Estado: En revisión')).toBeInTheDocument()
  })
})
