import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

const heading = () => screen.getByRole('heading', { level: 1 })

describe('App routing', () => {
  it('navigates between pages with Polish labels', async () => {
    renderAt('/')
    await userEvent.click(screen.getByRole('link', { name: 'Usługi' }))
    expect(heading()).toHaveTextContent('Usługi')
  })

  it('shows a not-found page for unknown addresses', () => {
    renderAt('/nie-ma-takiej-strony')
    expect(heading()).toHaveTextContent('Nie znaleziono strony')
  })
})
