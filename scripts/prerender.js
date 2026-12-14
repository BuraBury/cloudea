import { readFile, rm, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const pages = [
  { url: '/', file: 'index.html' },
  { url: '/404', file: '404.html' },
  {
    url: '/pielegnacja',
    file: 'pielegnacja.html',
    head: {
      title: 'Nail care | Cloudea Nail Studio',
      description:
        'Jak dbać o paznokcie po manicure: codzienne nawyki, czego unikać i kiedy umówić kolejną wizytę.',
    },
  },
  {
    url: '/regulamin',
    file: 'regulamin.html',
    head: {
      title: 'Regulamin | Cloudea Nail Studio',
      description: 'Regulamin świadczenia usług salonu Cloudea w Zgorzelcu.',
    },
  },
]
const root = '<div id="root"></div>'

const builtPage = await readFile('dist/index.html', 'utf8')
if (!builtPage.includes(root)) throw new Error(`dist/index.html has no ${root}`)

const template = await inlineStylesheet(builtPage)

for (const { url, file, head } of pages) {
  const app = await render(url)
  const page = head ? withHead(template, url, head) : template
  const html = page.replace(root, () => `<div id="root">${app}</div>`)
  await writeFile(`dist/${file}`, html)
}
await rm('dist-ssr', { recursive: true })

function withHead(page, url, { title, description }) {
  const address = `https://cloudea-nails.com${url}`
  const replacements = [
    [/(<title>)[^<]*/, title],
    [/(property="og:title"\s+content=")[^"]*/, title],
    [/(name="description"\s+content=")[^"]*/, description],
    [/(property="og:description"\s+content=")[^"]*/, description],
    [/(rel="canonical"\s+href=")[^"]*/, address],
    [/(property="og:url"\s+content=")[^"]*/, address],
  ]
  return replacements.reduce((html, [pattern, value]) => {
    if (!pattern.test(html)) throw new Error(`${pattern} matches nothing`)
    return html.replace(pattern, (_, start) => start + value)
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
