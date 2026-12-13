import { readFile, rm, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const pages = { '/': 'index.html', '/404': '404.html' }
const root = '<div id="root"></div>'

const builtPage = await readFile('dist/index.html', 'utf8')
if (!builtPage.includes(root)) throw new Error(`dist/index.html has no ${root}`)

const template = await inlineStylesheet(builtPage)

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

  return page.replace(link[0], () => `<style>${css}</style>`)
}
