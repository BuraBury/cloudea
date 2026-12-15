import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { readStorage, writeStorage } from '../lib/storage.ts'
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

const storageKey = 'language'

const isLanguage = (value: string): value is Language =>
  Object.hasOwn(resources, value)

export function initialLanguage(preferred: readonly string[]): Language {
  const found = [readStorage(storageKey), ...preferred]
    .map((tag) => tag?.slice(0, 2).toLowerCase() ?? '')
    .find(isLanguage)
  return found ?? defaultLanguage
}

export function chooseLanguage(language: Language) {
  writeStorage(storageKey, language)
  i18n.changeLanguage(language)
  document.documentElement.lang = language
}

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage(navigator.languages),
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false },
})

export default i18n
