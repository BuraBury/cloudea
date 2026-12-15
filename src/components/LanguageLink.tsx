import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { defaultLanguage, type Language } from '../i18n/languages.ts'

type Props = {
    language: Language
    lang?: string
    title?: string
    className: string
    onClick?: () => void
    children: ReactNode
}

export default function LanguageLink({ language, ...props }: Props) {
    return (
        <Link
            to="."
            params={{ language: language === defaultLanguage ? undefined : language }}
            replace
            resetScroll={false}
            activeOptions={{ exact: true, includeSearch: false }}
            hrefLang={language}
            {...props}
        />
    )
}
