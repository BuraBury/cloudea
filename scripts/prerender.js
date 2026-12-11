import { readFile, rm, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const pages = { '/': 'index.html', '/404': '404.html' }
const root = '<div id="root"></div>'

const template = await readFile('dist/index.html', 'utf8')
if (!template.includes(root)) throw new Error(`dist/index.html has no ${root}`)

for (const [url, file] of Object.entries(pages)) {
  const app = await render(url)
  const html = template.replace(root, () => `<div id="root">${app}</div>`)
  await writeFile(`dist/${file}`, html)
}
await rm('dist-ssr', { recursive: true })
