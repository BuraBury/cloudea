import { useTranslation } from 'react-i18next'
import { chooseLanguage, languages, type Language } from '../i18n'

export default function LanguageSwitcher({ className = '' }) {
  const { t, i18n } = useTranslation()

  return (
    <div
      role="group"
      aria-label={t('nav.language')}
      className={`flex items-center gap-1 ${className}`}
    >
      {(Object.keys(languages) as Language[]).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          title={languages[code].name}
          aria-pressed={i18n.language === code}
          onClick={() => chooseLanguage(code)}
          className="cursor-pointer rounded-full px-2.5 py-1 uppercase transition-colors hover:text-muted aria-pressed:bg-ivory/20"
        >
          {code}
        </button>
      ))}
    </div>
  )
}
