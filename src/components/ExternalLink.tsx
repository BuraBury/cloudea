import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type Props = {
  href: string
  className: string
  onClick?: () => void
  children: ReactNode
}

export default function ExternalLink({
  href,
  className,
  onClick,
  children,
}: Props) {
  const { t } = useTranslation()

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={onClick}
      className={className}
    >
      {children} <span className="sr-only">{t('opensInNewTab')}</span>
    </a>
  )
}
