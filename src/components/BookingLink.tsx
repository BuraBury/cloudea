import { useTranslation } from 'react-i18next'
import { booksyUrl } from '../data/links.ts'
import ExternalLink from './ExternalLink.tsx'
import ArrowIcon from './icons/ArrowIcon.tsx'

type Props = { variant: keyof typeof variants }

const variants = {
  underlined: {
    link: 'border-b border-current py-2.5',
    arrow: 'max-sm:hidden',
  },
  filled: {
    link: 'h-14 rounded-xs bg-beige px-7 text-dark-brown transition-colors duration-300 hover:bg-blue outline-beige',
    arrow: 'max-xs:hidden',
  },
}

export default function BookingLink({ variant }: Props) {
  const { t } = useTranslation()
  const { link, arrow } = variants[variant]

  return (
    <ExternalLink
      href={booksyUrl}
      className={`group inline-flex items-center gap-2 whitespace-nowrap md:gap-4 ${link}`}
    >
      {t('book')}
      <span
        className={`transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none ${arrow}`}
      >
        <ArrowIcon />
      </span>
    </ExternalLink>
  )
}
