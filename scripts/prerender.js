import { readFile, rm, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const pages = { '/': 'index.html', '/404': '404.html' }
const root = '<div id="root"></div>'

// The hero heading is the largest content, so its fonts load before anything else.
const heroFonts = [
  'playfair-display-latin-wght-normal',
  'pinyon-script-latin-400-normal',
]

const html = await readFile('dist/index.html', 'utf8')
if (!html.includes(root)) throw new Error(`dist/index.html has no ${root}`)

const template = await inlineStylesheet(html)

for (const [url, file] of Object.entries(pages)) {
  const app = await render(url)
  const html = template.replace(root, () => `<div id="root">${app}</div>`)
  await writeFile(`dist/${file}`, html)
}
await rm('dist-ssr', { recursive: true })

async function inlineStylesheet(page) {
  const link = page.match(
    /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)">/,
  )
  if (!link) throw new Error('dist/index.html has no stylesheet link')

  const css = await readFile(`dist${link[1]}`, 'utf8')
  if (css.includes('</style')) throw new Error(`${link[1]} cannot be inlined`)

  const preloads = heroFonts.map((name) => {
    const font = css.match(new RegExp(`/assets/${name}-[\\w-]+\\.woff2`))
    if (!font) throw new Error(`${link[1]} has no ${name} font`)
    return `<link rel="preload" as="font" type="font/woff2" crossorigin href="${font[0]}">`
  })

  return page.replace(link[0], () =>
    [...preloads, `<style>${css}</style>`].join('\n    '),
  )
}
