import { useTranslation } from 'react-i18next'
import { useChosenLanguage } from '../hooks/useChosenLanguage.ts'
import { languageCodes, languages } from '../i18n/languages.ts'
import LanguageLink from './LanguageLink.tsx'

export default function LanguageSwitcher() {
    const { t } = useTranslation()
    useChosenLanguage()

    return (
        <div role="group" aria-label={t('language')} className="flex text-xs md:text-sm">
            {languageCodes.map((code) => (
                <LanguageLink
                    key={code}
                    language={code}
                    lang={code}
                    title={languages[code]}
                    className="min-w-7 py-2.5 text-center uppercase opacity-75 transition-opacity hover:opacity-100 aria-[current=page]:font-medium aria-[current=page]:opacity-100 sm:min-w-8 md:min-w-9"
                >
                    {code}
                </LanguageLink>
            ))}
        </div>
    )
}
