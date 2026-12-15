export const defaultLanguage = 'pl'

export const languages = {
    pl: 'Polski',
    de: 'Deutsch',
} as const

export type Language = keyof typeof languages

export const languageCodes = Object.keys(languages) as Language[]
