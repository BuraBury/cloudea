import { defaultLanguage, type Language } from './languages.ts'

const germanPrefix = /^\/de(?=\/|$)/

export const languageOf = (path: string): Language =>
    germanPrefix.test(path) ? 'de' : defaultLanguage

export function pathIn(language: Language, path: string) {
    const polishPath = path.replace(germanPrefix, '') || '/'
    if (language === defaultLanguage) return polishPath
    return polishPath === '/' ? '/de' : `/de${polishPath}`
}
