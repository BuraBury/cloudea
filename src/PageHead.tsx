import { useTranslation } from 'react-i18next'
import { carePath, policyPath, siteUrl } from './data/links.ts'
import { defaultLanguage, languages, type Language } from './i18n'
import { languageOf, pathIn } from './i18n/paths.ts'

const pages: Partial<Record<string, 'home' | 'care' | 'policy'>> = {
  '/': 'home',
  [carePath]: 'care',
  [policyPath]: 'policy',
}

const locales: Record<Language, string> = { pl: 'pl_PL', de: 'de_DE' }

const codes = Object.keys(languages) as Language[]

type Props = { path: string }

export default function PageHead({ path }: Props) {
  const { t } = useTranslation()
  const language = languageOf(path)
  const page = pages[pathIn(defaultLanguage, path)]

  if (!page)
    return <title>{`${t('notFound.title')} | Cloudea Nail Studio`}</title>

  const title = t(`meta.${page}.title`)
  const description = t(`meta.${page}.description`)
  const addressIn = (code: Language) =>
    new URL(pathIn(code, path), siteUrl).href

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={addressIn(language)} />
      {codes.map((code) => (
        <link
          key={code}
          rel="alternate"
          hrefLang={code}
          href={addressIn(code)}
        />
      ))}
      <link
        rel="alternate"
        hrefLang="x-default"
        href={addressIn(defaultLanguage)}
      />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={addressIn(language)} />
      <meta property="og:image:alt" content={t('meta.imageAlt')} />
      <meta property="og:locale" content={locales[language]} />
      {codes
        .filter((code) => code !== language)
        .map((code) => (
          <meta
            key={code}
            property="og:locale:alternate"
            content={locales[code]}
          />
        ))}
    </>
  )
}
