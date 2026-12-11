import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App.tsx'
import i18n, { defaultLanguage } from './i18n'

export async function render(url: string) {
  await i18n.changeLanguage(defaultLanguage)
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  )
}
