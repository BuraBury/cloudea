import { useTranslation } from 'react-i18next'
import { booksyUrl } from '../data/links.ts'
import ExternalLink from './ExternalLink.tsx'
import SlidingArrow from './SlidingArrow.tsx'

export default function BookingLink() {
  const { t } = useTranslation()

  return (
    <ExternalLink
      href={booksyUrl}
      className="group inline-flex items-center gap-2 border-b border-current py-2.5 whitespace-nowrap md:gap-4"
    >
      {t('book')}
      <SlidingArrow className="max-sm:hidden" />
    </ExternalLink>
  )
}
