import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import de from './locales/de.json'
import pl from './locales/pl.json'

export const defaultLanguage = 'pl'

export const resources = {
  pl: { translation: pl },
  de: { translation: de },
} as const

type Language = keyof typeof resources

const isLanguage = (value: string): value is Language =>
  Object.hasOwn(resources, value)

export const initialLanguage = (preferred: readonly string[]): Language =>
  preferred.map((tag) => tag.slice(0, 2).toLowerCase()).find(isLanguage) ??
  defaultLanguage

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage(navigator.languages),
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false },
})

export default i18n
