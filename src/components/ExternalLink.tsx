import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type Props = {
    href: string
    className: string
    children: ReactNode
}

export default function ExternalLink({ href, className, children }: Props) {
    const { t } = useTranslation()

    return (
        <a href={href} target="_blank" rel="noreferrer" className={className}>
            {children} <span className="sr-only">{t('opensInNewTab')}</span>
        </a>
    )
}
