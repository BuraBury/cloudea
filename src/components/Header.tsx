import { useTranslation } from 'react-i18next'
import { booksyUrl } from '../data/links.ts'
import { useInView } from '../hooks/useInView.ts'
import Button from './Button.tsx'
import Emblem from './Emblem.tsx'
import LanguageSwitcher from './LanguageSwitcher.tsx'
import Logo from './Logo.tsx'
import ArrowIcon from './icons/ArrowIcon.tsx'

const headerHeight = 80

export default function Header() {
  const { t } = useTranslation()
  const overHero = useInView('hero', `-${headerHeight}px 0px 0px`, true)
  const overContact = useInView('kontakt-details', '0px 0px -95%', false)

  return (
    <header
      style={{ height: headerHeight }}
      className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-gutter transition-colors duration-500 sm:gap-4 ${overContact ? 'text-beige [@media(prefers-reduced-transparency:reduce)]:text-brown' : ''}`}
    >
      <div
        aria-hidden="true"
        className={`glass absolute inset-0 -z-10 transition-[opacity,background-color] duration-500 ${overHero ? 'opacity-0' : ''} ${overContact ? 'max-sm:[--glass-color:var(--color-dark-brown)] sm:[--glass-tint:30%]' : ''}`}
      />
      <a
        href="#top"
        aria-label={t('brand.short')}
        className={`shrink-0 transition-[opacity,visibility] duration-500 ${overHero ? 'invisible opacity-0' : ''}`}
      >
        <Logo className="h-auto w-45 max-[24.375rem]:hidden" />
        <Emblem className="h-13 w-auto min-[24.375rem]:hidden" />
      </a>
      <div className="flex shrink-0 items-center gap-2 text-sm sm:gap-4 sm:text-brown md:gap-14 md:text-base">
        <LanguageSwitcher />
        <Button href={booksyUrl} text={t('book')} icon={<ArrowIcon />} />
      </div>
    </header>
  )
}
