import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, it } from 'vitest'
import App from './App.tsx'
import { carePath, policyPath } from './data/links.ts'
import de from './i18n/locales/de.json'
import pl from './i18n/locales/pl.json'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

const keys = (node: object, prefix = ''): string[] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [prefix + key]
      : keys(value, `${prefix}${key}.`),
  )

it('links back home from an unknown address', () => {
  renderAt('/nope')
  expect(screen.getByRole('link')).toHaveAttribute('href', '/')
})

it('has every text in both Polish and German', () => {
  expect(keys(de).sort()).toEqual(keys(pl).sort())
})

it.each([
  ['/', '/', '/de'],
  ['/de', '/', '/de'],
  [carePath, carePath, `/de${carePath}`],
  [`/de${policyPath}`, policyPath, `/de${policyPath}`],
])('links %s to the same page in both languages', (path, polish, german) => {
  renderAt(path)
  const links = within(screen.getByRole('group', { name: 'Język' }))

  expect(links.getByRole('link', { name: 'pl' })).toHaveAttribute(
    'href',
    polish,
  )
  expect(links.getByRole('link', { name: 'de' })).toHaveAttribute(
    'href',
    german,
  )
  expect(links.getByRole('link', { current: 'page' })).toHaveAttribute(
    'href',
    path,
  )
})

it('keeps the links on a German page in German', () => {
  renderAt('/de')
  const hrefs = screen
    .getAllByRole('link')
    .map((link) => link.getAttribute('href'))

  expect(hrefs).toEqual(
    expect.arrayContaining(['/de#top', `/de${carePath}`, `/de${policyPath}`]),
  )
})
