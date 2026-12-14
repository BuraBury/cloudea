import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { languages, type Language } from '../i18n'
import { languageOf, pathIn } from '../i18n/paths.ts'

export default function LanguageSwitcher() {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  return (
    <div
      role="group"
      aria-label={t('language')}
      className="flex text-xs md:text-sm"
    >
      {(Object.keys(languages) as Language[]).map((code) => (
        <a
          key={code}
          href={pathIn(code, pathname)}
          lang={code}
          hrefLang={code}
          title={languages[code]}
          aria-current={languageOf(pathname) === code ? 'page' : undefined}
          className="min-w-7 py-2.5 text-center uppercase opacity-75 transition-opacity hover:opacity-100 aria-[current=page]:font-medium aria-[current=page]:opacity-100 sm:min-w-8 md:min-w-9"
        >
          {code}
        </a>
      ))}
    </div>
  )
}
