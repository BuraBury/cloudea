import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import GermanHint from './GermanHint.tsx'

const renderAt = (path: string, browserLanguages: string[]) => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(browserLanguages)
  return render(
    <MemoryRouter initialEntries={[path]}>
      <GermanHint />
    </MemoryRouter>,
  )
}

const hint = () => screen.queryByRole('link', { name: /auf Deutsch/ })

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

it('points German browsers on the Polish page to the German one', () => {
  renderAt('/', ['en-US', 'de-DE', 'pl'])
  expect(hint()).toHaveAttribute('href', '/de')
})

it.each([
  ['the browser prefers Polish', '/', ['pl-PL', 'de']],
  ['the browser knows neither language', '/', ['en-US']],
  ['the page is already German', '/de', ['de-DE']],
])('stays away when %s', (_, path, browserLanguages) => {
  renderAt(path, browserLanguages)
  expect(hint()).toBeNull()
})

it('stays closed on the next visit', async () => {
  const { unmount } = renderAt('/', ['de-DE'])
  await userEvent.click(screen.getByRole('button', { name: 'Schließen' }))
  expect(hint()).toBeNull()

  unmount()
  renderAt('/', ['de-DE'])
  expect(hint()).toBeNull()
})
