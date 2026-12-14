import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App.tsx'
import { carePath, policyPath } from './data/links.ts'
import i18n, { languages, type Language } from './i18n'
import { languageOf, pathIn } from './i18n/paths.ts'
import PageHead from './PageHead.tsx'

export const paths = (Object.keys(languages) as Language[]).flatMap(
  (language) =>
    ['/', carePath, policyPath, '/404'].map((path) => pathIn(language, path)),
)

export async function render(path: string) {
  const language = languageOf(path)
  await i18n.changeLanguage(language)

  return {
    language,
    head: renderToStaticMarkup(<PageHead path={path} />),
    app: renderToString(
      <StaticRouter location={path}>
        <App />
      </StaticRouter>,
    ),
  }
}
