import { JSDOM } from 'jsdom'
import { createServer, type ViteDevServer } from 'vite'
import { afterAll, beforeAll, expect, it } from 'vitest'
import pkg from '../package.json' with { type: 'json' }
import { bookingPath, carePath, policyPath, privacyPath, siteName, siteUrl } from './data/links.ts'
import { policyTitle } from './data/policy.ts'
import de from './i18n/locales/de.json'
import pl from './i18n/locales/pl.json'

const texts = { pl, de }

let server: ViteDevServer

beforeAll(async () => {
    server = await createServer({
        logLevel: 'error',
        server: { port: 0, ws: false, watch: null },
    })
    await server.listen()
}, 60_000)

afterAll(() => server.close())

const get = (path: string) => fetch(new URL(path, server.resolvedUrls!.local[0]))

const openPage = async (path: string) => {
    const response = await get(path)
    const { document } = new JSDOM(await response.text()).window
    const attribute = (name: string) => (selector: string) =>
        document.querySelector(selector)?.getAttribute(name)
    return {
        status: response.status,
        document,
        content: attribute('content'),
        href: attribute('href'),
    }
}

it.each([
    ['/', 'pl', 'home', pl.services.heading],
    [carePath, 'pl', 'care', pl.care.headingAccent],
    [policyPath, 'pl', 'policy', policyTitle.name],
    ['/de', 'de', 'home', de.services.heading],
    [`/de${carePath}`, 'de', 'care', de.care.headingAccent],
    [`/de${policyPath}`, 'de', 'policy', de.booking.heading],
    [privacyPath, 'pl', 'privacy', 'Administratorem Twoich danych osobowych jest'],
    [`/de${privacyPath}`, 'de', 'privacy', 'Verantwortlich für deine personenbezogenen Daten'],
    [bookingPath, 'pl', 'booking', pl.bookingForm.headingAccent],
    [`/de${bookingPath}`, 'de', 'booking', de.bookingForm.headingAccent],
] as const)(
    'serves %s as a complete page in the language %s',
    async (path, language, page, text) => {
        const { status, document, content } = await openPage(path)
        const { [page]: meta, imageAlt } = texts[language].meta

        expect(status).toBe(200)
        expect(document.documentElement.lang).toBe(language)
        expect(document.body.textContent).toContain(text)
        expect(document.title).toBe(meta.title)
        expect(content('[property="og:title"]')).toBe(meta.title)
        expect(content('[name=description]')).toBe(meta.description)
        expect(content('[property="og:description"]')).toBe(meta.description)
        expect(content('[property="og:image:alt"]')).toBe(imageAlt)
    },
)

it.each([
    ['/', pl.services.heading],
    ['/de', de.services.heading],
    [carePath, pl.care.habits.water.title],
    [`/de${carePath}`, de.care.habits.water.title],
    [bookingPath, pl.bookingForm.heading],
    [`/de${bookingPath}`, de.bookingForm.heading],
])('shows %s only once "%s" has arrived', async (path, text) => {
    const { document, href } = await openPage(path)
    const awaited = document.querySelector(href('[rel=expect][blocking=render]')!)!
    const [arrivedBefore] = document.body.textContent.split(awaited.textContent)

    expect(arrivedBefore).toContain(text)
})

it.each([
    ['/', 2],
    [carePath, 1],
])('draws the pearls on %s without waiting for the app to load', async (path, pearls) => {
    const drawn = new Set<HTMLCanvasElement>()
    const html = await (await get(path)).text()
    new JSDOM(html, {
        runScripts: 'dangerously',
        beforeParse(window) {
            window.HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement) {
                const drawArrays = () => drawn.add(this)
                return new Proxy(
                    {},
                    { get: (_, key) => (key === 'drawArrays' ? drawArrays : () => ({})) },
                )
            } as never
            class Observer {
                observe: () => void
                constructor(report: (entries: object[]) => void) {
                    this.observe = () => report([{ isIntersecting: true }])
                }
            }
            Object.assign(window, {
                matchMedia: () => ({ matches: false }),
                requestAnimationFrame: () => 0,
                ResizeObserver: Observer,
                IntersectionObserver: Observer,
            })
        },
    })

    expect(drawn.size).toBe(pearls)
})

it.each([
    ['/', 'pl_PL', 'de_DE', '/', '/de'],
    ['/de', 'de_DE', 'pl_PL', '/', '/de'],
    [carePath, 'pl_PL', 'de_DE', carePath, `/de${carePath}`],
    [`/de${carePath}`, 'de_DE', 'pl_PL', carePath, `/de${carePath}`],
])(
    'tells search engines where %s and its translation are',
    async (path, locale, otherLocale, polish, german) => {
        const { content, href } = await openPage(path)

        expect(href('[rel=canonical]')).toBe(siteUrl + path)
        expect(content('[property="og:url"]')).toBe(siteUrl + path)
        expect(content('[property="og:locale"]')).toBe(locale)
        expect(content('[property="og:locale:alternate"]')).toBe(otherLocale)
        expect(href('[hreflang=pl]')).toBe(siteUrl + polish)
        expect(href('[hreflang=de]')).toBe(siteUrl + german)
        expect(href('[hreflang=x-default]')).toBe(siteUrl + polish)
    },
)

it.each([
    ['/', undefined],
    [`/de${carePath}`, undefined],
    [policyPath, undefined],
    [privacyPath, 'noindex'],
    [`/de${privacyPath}`, 'noindex'],
    [bookingPath, 'noindex'],
    [`/de${bookingPath}`, 'noindex'],
])('tells search engines about indexing %s: %s', async (path, robots) => {
    const { content } = await openPage(path)
    expect(content('[name=robots]')).toBe(robots)
})

const latin = 'jost-latin-wght-normal'
const latinExt = 'jost-latin-ext-wght-normal'

it.each([
    ['/', [latin, latinExt]],
    [carePath, [latin, latinExt]],
    [policyPath, [latin, latinExt]],
    ['/de', [latin]],
    [`/de${carePath}`, [latin]],
    [`/de${policyPath}`, [latin, latinExt]],
    [privacyPath, [latin, latinExt]],
    [`/de${privacyPath}`, [latin]],
    [bookingPath, [latin, latinExt]],
    [`/de${bookingPath}`, [latin]],
])(
    'starts loading the fonts of the text on %s before anything else needs them',
    async (path, needed) => {
        const { document } = await openPage(path)
        const preloaded = [...document.querySelectorAll('[rel=preload][as=font][crossorigin]')]
        const fonts = await Promise.all(preloaded.map((link) => get(link.getAttribute('href')!)))

        expect(fonts.map(({ url }) => url)).toEqual(
            needed.map((font) => expect.stringContaining(font)),
        )
        for (const font of fonts) expect(font.headers.get('content-type')).toBe('font/woff2')
    },
)

it.each([
    ['browsers that show SVG icons', '[rel=icon][type="image/svg+xml"]', 'image/svg+xml'],
    ['browsers that only show PNG icons', '[rel=icon][type="image/png"]', 'image/png'],
    ['the iPhone home screen', '[rel=apple-touch-icon]', 'image/png'],
])('has an icon for %s', async (_, selector, type) => {
    const { href } = await openPage('/')
    const icon = await get(href(selector)!)

    expect(icon.status).toBe(200)
    expect(icon.headers.get('content-type')).toBe(type)
})

it('says which release is live', async () => {
    const { content } = await openPage('/')
    expect(content('[name=version]')).toBe(pkg.version)
})

it.each([
    ['an unknown address', '/nope', 'pl', '/'],
    ['a known address in the wrong case', carePath.toUpperCase(), 'pl', '/'],
    ['a page in an unknown language', `/en${carePath}`, 'pl', '/'],
    ['an unknown German address', '/de/nope', 'de', '/de'],
    ['an address below a German page', `/de${carePath}/nope`, 'de', '/de'],
] as const)(
    'answers %s (%s) with the 404 page in the language %s',
    async (_, path, language, home) => {
        const { status, document, href } = await openPage(path)
        const { title } = texts[language].notFound

        expect(status).toBe(404)
        expect(document.documentElement.lang).toBe(language)
        expect(document.title).toBe(`${title} | ${siteName}`)
        expect(document.querySelector('h1')?.textContent).toBe(title)
        expect(href('a')).toBe(home)
    },
)

it('serves the panel page without its content and hides it from search engines', async () => {
    const { status, document, content } = await openPage('/admin')

    expect(status).toBe(200)
    expect(document.documentElement.lang).toBe('pl')
    expect(content('[name=robots]')).toBe('noindex')
    expect(document.querySelector('h1')?.textContent).toBe('Logowanie')
    expect((await get('/api/panel')).status).toBe(401)
    expect((await get('/de/admin')).status).toBe(404)
})

it('refuses to sign out for another site', async () => {
    const { origin } = new URL(server.resolvedUrls!.local[0])
    const signOut = (from: string) =>
        fetch(`${origin}/api/sign-out`, { method: 'POST', headers: { Origin: from } })

    expect((await signOut(origin)).status).toBe(204)
    expect((await signOut('https://evil.test')).status).toBe(403)
})

it('reaches the database from the Worker at /api/status', async () => {
    const response = await get('/api/status')

    expect(response.headers.get('content-type')).toContain('application/json')
    expect(await response.json(), 'Start the local database with "npm run db:start"').toEqual({
        version: pkg.version,
        database: 'available',
    })
    expect(response.status).toBe(200)
})
