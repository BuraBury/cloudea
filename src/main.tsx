import '@fontsource-variable/montserrat'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/playfair-display/wght-italic.css'
import '@fontsource/pinyon-script'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.tsx'
import i18n, { defaultLanguage } from './i18n'
import './index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

document.documentElement.lang = i18n.language

// The build prerenders the page in the default language only.
if (root.hasChildNodes() && i18n.language === defaultLanguage) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
