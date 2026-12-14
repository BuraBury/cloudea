import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import de from './locales/de.json'
import pl from './locales/pl.json'

export const defaultLanguage = 'pl'

export const resources = {
  pl: { translation: pl },
  de: { translation: de },
} as const

export type Language = keyof typeof resources

export const languages: Record<Language, string> = {
  pl: 'Polski',
  de: 'Deutsch',
}

i18n.use(initReactI18next).init({
  resources,
  lng: defaultLanguage,
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false },
})

export default i18n
