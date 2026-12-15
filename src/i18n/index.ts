import i18n, { type i18n as I18n } from 'i18next'
import { initReactI18next } from 'react-i18next'
import { defaultLanguage, type Language } from './languages.ts'
import de from './locales/de.json'
import pl from './locales/pl.json'

export const resources = {
    pl: { translation: pl },
    de: { translation: de },
} as const satisfies Record<Language, object>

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
