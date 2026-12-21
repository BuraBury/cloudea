import { bookingIsPublic, siteName, siteUrl } from '../data/links.ts'
import { i18nFor } from '../i18n'
import { defaultLanguage, languageCodes, type Language } from '../i18n/languages.ts'
import { languageOf, pathIn } from '../i18n/paths.ts'

type Page = 'home' | 'care' | 'policy' | 'privacy' | 'booking'

const locales: Record<Language, string> = { pl: 'pl_PL', de: 'de_DE' }

const pagesForBooking: Page[] = ['privacy', 'booking']
const noindex = { name: 'robots', content: 'noindex' }

export function pageHead(page: Page, path: string) {
    const language = languageOf(path)
    const { t } = i18nFor[language]
    const title = t(`meta.${page}.title`)
    const description = t(`meta.${page}.description`)
    const isHidden = pagesForBooking.includes(page) && !bookingIsPublic
    const addressIn = (code: Language) => new URL(pathIn(code, path), siteUrl).href

    return {
        meta: [
            { title },
            { name: 'description', content: description },
            { property: 'og:title', content: title },
            { property: 'og:description', content: description },
            { property: 'og:url', content: addressIn(language) },
            { property: 'og:image:alt', content: t('meta.imageAlt') },
            { property: 'og:locale', content: locales[language] },
            ...languageCodes
                .filter((code) => code !== language)
                .map((code) => ({
                    property: 'og:locale:alternate',
                    content: locales[code],
                })),
            ...(isHidden ? [noindex] : []),
        ],
        links: [
            { rel: 'canonical', href: addressIn(language) },
            ...languageCodes.map((code) => ({
                rel: 'alternate',
                hrefLang: code,
                href: addressIn(code),
            })),
            {
                rel: 'alternate',
                hrefLang: 'x-default',
                href: addressIn(defaultLanguage),
            },
        ],
    }
}

export const notFoundTitle = (path: string) =>
    `${i18nFor[languageOf(path)].t('notFound.title')} | ${siteName}`
