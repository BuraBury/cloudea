import { afterEach, expect, it } from 'vitest'
import { carePath, policyPath } from './data/links.ts'
import { paths, render } from './entry-server.tsx'
import i18n from './i18n'

afterEach(async () => {
  await i18n.changeLanguage('pl')
})

const headOf = async (path: string) => {
  const { head } = await render(path)
  const { head: element } = new DOMParser().parseFromString(head, 'text/html')
  return (selector: string, attribute: string) =>
    element.querySelector(selector)?.getAttribute(attribute)
}

it('prerenders every page and a 404 page in both languages', () => {
  expect(paths).toEqual([
    '/',
    carePath,
    policyPath,
    '/404',
    '/de',
    `/de${carePath}`,
    `/de${policyPath}`,
    '/de/404',
  ])
})

it.each([
  ['/', 'pl', 'Usługi', 'Cloudea Nail Studio'],
  ['/de', 'de', 'Leistungen', 'Cloudea Nail Studio'],
  [carePath, 'pl', 'między wizytami', 'Nail care | Cloudea Nail Studio'],
  [
    `/de${carePath}`,
    'de',
    'zwischen den Terminen',
    'Nail Care | Cloudea Nail Studio',
  ],
  [`/de${policyPath}`, 'de', 'Inhaltsverzeichnis', 'AGB | Cloudea Nail Studio'],
  [
    '/de/404',
    'de',
    'Seite nicht gefunden',
    'Seite nicht gefunden | Cloudea Nail Studio',
  ],
])('renders %s in its language', async (path, language, text, title) => {
  const page = await render(path)

  expect(page.language).toBe(language)
  expect(page.app).toContain(text)
  expect(page.head).toContain(`<title>${title}</title>`)
})

it('describes a German page and its translation', async () => {
  const head = await headOf(`/de${carePath}`)
  const polish = 'https://cloudea-nails.com/pielegnacja'
  const german = 'https://cloudea-nails.com/de/pielegnacja'

  expect(head('[rel=canonical]', 'href')).toBe(german)
  expect(head('[hreflang=pl]', 'href')).toBe(polish)
  expect(head('[hreflang=de]', 'href')).toBe(german)
  expect(head('[hreflang=x-default]', 'href')).toBe(polish)
  expect(head('[property="og:url"]', 'content')).toBe(german)
  expect(head('[property="og:locale"]', 'content')).toBe('de_DE')
  expect(head('[property="og:locale:alternate"]', 'content')).toBe('pl_PL')
})
