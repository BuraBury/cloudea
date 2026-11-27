import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import pl from './locales/pl.json'

export const defaultLanguage = 'pl'

// To add a language, add its file in ./locales and list it here.
export const resources = {
  pl: { translation: pl },
} as const

i18n.use(initReactI18next).init({
  resources,
  lng: defaultLanguage,
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false }, // React already escapes output
})

export default i18n
