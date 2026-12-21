import { Link, useHydrated } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { chooseLanguage } from '../i18n/chosenLanguage.ts'
import type { Language } from '../i18n/languages.ts'
import { languageSwitch } from '../i18n/languageSwitch.ts'

type Props = {
    language: Language
    lang?: string
    title?: string
    className: string
    onClick?: () => void
    children: ReactNode
}

export default function LanguageLink({ language, onClick, ...props }: Props) {
    const hydrated = useHydrated()

    return (
        <Link
            {...languageSwitch(language)}
            // The prerendered page knows no search params.
            search={hydrated || {}}
            activeOptions={{ exact: true, includeSearch: false }}
            hrefLang={language}
            onClick={() => {
                chooseLanguage(language)
                onClick?.()
            }}
            {...props}
        />
    )
}
