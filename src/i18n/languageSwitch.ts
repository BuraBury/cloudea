import { defaultLanguage, type Language } from './languages.ts'

export const languageSwitch = (language: Language) =>
    ({
        to: '.',
        params: { language: language === defaultLanguage ? undefined : language },
        search: true,
        replace: true,
        resetScroll: false,
    }) as const
