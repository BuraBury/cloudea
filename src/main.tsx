import '@fontsource-variable/jost'
import '@fontsource/pinyon-script'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.tsx'
import i18n from './i18n'
import { languageOf } from './i18n/paths.ts'
import './index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

const language = languageOf(location.pathname)
document.documentElement.lang = language
i18n.changeLanguage(language)

if (root.hasChildNodes()) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
