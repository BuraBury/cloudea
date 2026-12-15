import { JSDOM } from 'jsdom'
import { createServer, type ViteDevServer } from 'vite'
import { afterAll, beforeAll, expect, it } from 'vitest'
import pkg from '../package.json' with { type: 'json' }
import { carePath, policyPath } from './data/links.ts'

let server: ViteDevServer

beforeAll(async () => {
  server = await createServer({
    logLevel: 'error',
    server: { port: 0, ws: false, watch: null },
  })
  await server.listen()
}, 60_000)

afterAll(() => server.close())

const get = (path: string) =>
  fetch(new URL(path, server.resolvedUrls!.local[0]))

const openPage = async (path: string) => {
  const response = await get(path)
  const { document } = new JSDOM(await response.text()).window
  const content = (selector: string) =>
    document.querySelector(selector)?.getAttribute('content')
  return { status: response.status, document, content }
}

it.each([
  ['/', 'Usługi', 'Cloudea Nail Studio', 'https://cloudea-nails.com/'],
  [
    carePath,
    'między wizytami',
    'Nail care | Cloudea Nail Studio',
    'https://cloudea-nails.com/pielegnacja',
  ],
  [
    policyPath,
    'Postanowienia ogólne',
    'Regulamin | Cloudea Nail Studio',
    'https://cloudea-nails.com/regulamin',
  ],
])(
  'serves %s as a complete Polish page',
  async (path, text, title, address) => {
    const { status, document, content } = await openPage(path)

    expect(status).toBe(200)
    expect(document.documentElement.lang).toBe('pl')
    expect(document.body.textContent).toContain(text)
    expect(document.title).toBe(title)
    expect(content('[property="og:title"]')).toBe(title)
    expect(content('[name=description]')).toBeTruthy()
    expect(content('[property="og:description"]')).toBe(
      content('[name=description]'),
    )
    expect(content('[property="og:url"]')).toBe(address)
    expect(
      document.querySelector('[rel=canonical]')?.getAttribute('href'),
    ).toBe(address)
  },
)

it('says which release is live', async () => {
  const { content } = await openPage('/')
  expect(content('[name=version]')).toBe(pkg.version)
})

it.each([
  ['an unknown address', '/nope'],
  ['a known address in the wrong case', carePath.toUpperCase()],
])('answers %s with the 404 page', async (_, path) => {
  const { status, document } = await openPage(path)

  expect(status).toBe(404)
  expect(document.title).toBe('Nie znaleziono strony | Cloudea Nail Studio')
  expect(document.querySelector('h1')?.textContent).toBe(
    'Nie znaleziono strony',
  )
  expect(document.querySelector('a')?.getAttribute('href')).toBe('/')
})

it('runs server code at /api/hello', async () => {
  const response = await get('/api/hello')

  expect(response.status).toBe(200)
  expect(response.headers.get('content-type')).toContain('application/json')
  expect(await response.json()).toEqual({
    message: 'Hello from the Worker',
    version: pkg.version,
  })
})
