import { RouterProvider } from '@tanstack/react-router'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { carePath, policyPath } from '../data/links.ts'
import de from '../i18n/locales/de.json'
import { renderAt, routerAt } from '../test/renderAt.tsx'

it.each([
  ['/', '/', '/de'],
  ['/de', '/', '/de'],
  [carePath, carePath, `/de${carePath}`],
  [`/de${policyPath}`, policyPath, `/de${policyPath}`],
])(
  'links %s to the same page in both languages',
  async (path, polish, german) => {
    await renderAt(path)
    const links = within(screen.getByRole('group', { name: /Język|Sprache/ }))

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
  },
)

it('goes back to the previous page after the language was switched', async () => {
  const router = await routerAt('/')
  render(<RouterProvider router={router} />, { container: document })
  await act(async () => router.history.push(carePath))

  await userEvent.click(await screen.findByRole('link', { name: 'de' }))
  expect(
    await screen.findByRole('heading', { name: /zwischen den Terminen/ }),
  ).toBeVisible()
  expect(document.documentElement).toHaveAttribute('lang', 'de')
  expect(document.title).toBe(de.meta.care.title)

  await act(async () => router.history.back())
  expect(await screen.findByRole('region', { name: 'Usługi' })).toBeVisible()
})
