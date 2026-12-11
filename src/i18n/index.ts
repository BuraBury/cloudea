import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import de from './locales/de.json'
import pl from './locales/pl.json'

const defaultLanguage = 'pl'

export const resources = {
  pl: { translation: pl },
  de: { translation: de },
} as const

export type Language = keyof typeof resources

export const languages: Record<Language, { name: string; locale: string }> = {
  pl: { name: 'Polski', locale: 'pl-PL' },
  de: { name: 'Deutsch', locale: 'de-DE' },
}

const storageKey = 'language'

const isLanguage = (value: string): value is Language =>
  Object.hasOwn(resources, value)

export function initialLanguage(preferred: readonly string[]): Language {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(storageKey)
  } catch {
    // Storage can be blocked.
  }
  const found = [saved, ...preferred]
    .map((tag) => tag?.slice(0, 2).toLowerCase() ?? '')
    .find(isLanguage)
  return found ?? defaultLanguage
}

export function chooseLanguage(language: Language) {
  try {
    localStorage.setItem(storageKey, language)
  } catch {
    // Storage can be blocked.
  }
  i18n.changeLanguage(language)
}

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage(navigator.languages),
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false },
})

export default i18n
