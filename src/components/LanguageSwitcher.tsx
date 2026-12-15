import { useTranslation } from 'react-i18next'
import { languages, type Language } from '../i18n'
import { useChooseLanguage } from '../hooks/useChooseLanguage.ts'

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const chooseLanguage = useChooseLanguage()

  return (
    <div
      role="group"
      aria-label={t('language')}
      className="flex text-xs md:text-sm"
    >
      {(Object.keys(languages) as Language[]).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          title={languages[code]}
          aria-pressed={i18n.language === code}
          onClick={() => chooseLanguage(code)}
          className="min-w-7 sm:min-w-8 cursor-pointer py-2.5 uppercase opacity-75 transition-opacity hover:opacity-100 aria-pressed:font-medium aria-pressed:opacity-100 md:min-w-9"
        >
          {code}
        </button>
      ))}
    </div>
  )
}
