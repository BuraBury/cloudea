import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { paths, render } from '../dist-ssr/entry-server.js'

const template = await inlineStylesheet(
  await readFile('dist/index.html', 'utf8'),
)

for (const path of paths) {
  const { language, head, app } = await render(path)
  const page = fill(template, {
    '<html lang="pl">': `<html lang="${language}">`,
    '<title>Cloudea Nail Studio</title>': head,
    '<div id="root"></div>': `<div id="root">${app}</div>`,
  })
  const file = `dist${path === '/' ? '/index' : path}.html`
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, page)
}
await rm('dist-ssr', { recursive: true })

function fill(page, replacements) {
  return Object.entries(replacements).reduce((html, [placeholder, content]) => {
    if (!html.includes(placeholder))
      throw new Error(`dist/index.html has no ${placeholder}`)
    return html.replace(placeholder, () => content)
  }, page)
}

async function inlineStylesheet(page) {
  const link = page.match(
    /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)">/,
  )
  if (!link) throw new Error('dist/index.html has no stylesheet link')

  const css = await readFile(`dist${link[1]}`, 'utf8')
  if (css.includes('</style')) throw new Error(`${link[1]} cannot be inlined`)

  return page.replace(link[0], () => `<style>${css}</style>`)
}
