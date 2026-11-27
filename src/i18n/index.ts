import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import de from './locales/de.json'
import pl from './locales/pl.json'

export const defaultLanguage = 'pl'

// To add a language, add its file in ./locales and list it here and below.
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

/** The visitor's earlier choice, else the browser's language, else Polish. */
export function initialLanguage(preferred: readonly string[]): Language {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(storageKey)
  } catch {
    // Storage can be blocked; the browser's language still works.
  }
  const found = [saved, ...preferred]
    .map((tag) => tag?.slice(0, 2).toLowerCase() ?? '')
    .find(isLanguage)
  return found ?? defaultLanguage
}

/** Switches the page and remembers the choice. */
export function chooseLanguage(language: Language) {
  try {
    localStorage.setItem(storageKey, language)
  } catch {
    // Not remembered, but the switch itself still happens.
  }
  i18n.changeLanguage(language)
}

// Screen readers and translation prompts go by the page's language.
i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage(navigator.languages),
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false }, // React already escapes output
})

export default i18n
