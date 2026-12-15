import i18n, { type i18n as I18n } from 'i18next'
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

const firstLanguage = (tags: readonly string[]) =>
  tags.map((tag) => tag.slice(0, 2).toLowerCase()).find(isLanguage)

export const savedLanguage = () =>
  firstLanguage([readStorage(storageKey) ?? ''])

export const preferredLanguage = (
  browserLanguages: readonly string[],
): Language =>
  savedLanguage() ?? firstLanguage(browserLanguages) ?? defaultLanguage

export const rememberLanguage = (language: Language) =>
  writeStorage(storageKey, language)

i18n.use(initReactI18next).init({
  resources,
  lng: defaultLanguage,
  fallbackLng: defaultLanguage,
  initAsync: false,
  interpolation: { escapeValue: false },
})

export const i18nFor: Record<Language, I18n> = {
  pl: i18n,
  de: i18n.cloneInstance({ lng: 'de' }),
}

export default i18n
