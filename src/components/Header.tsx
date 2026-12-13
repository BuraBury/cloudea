import { useTranslation } from 'react-i18next'
import { booksyUrl } from '../data/links.ts'
import { headerHeight, useHeaderLook } from '../hooks/useHeaderLook.ts'
import Button from './Button.tsx'
import LanguageSwitcher from './LanguageSwitcher.tsx'
import ArrowIcon from './icons/ArrowIcon.tsx'

const onDark =
  'text-beige [@media(prefers-reduced-transparency:reduce)]:text-brown'

const looks = {
  glass: { glass: '', name: '', actions: '' },
  clear: { glass: 'opacity-0', name: '', actions: '' },
  dark: {
    glass: '[--glass-color:var(--color-dark-brown)]',
    name: onDark,
    actions: onDark,
  },
  'half-dark': { glass: '[--glass-tint:30%]', name: onDark, actions: '' },
}

export default function Header() {
  const { t } = useTranslation()
  const look = looks[useHeaderLook()]

  return (
    <header
      style={{ height: headerHeight }}
      className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-gutter max-xs:gap-2"
    >
      <div
        aria-hidden="true"
        className={`glass absolute inset-0 -z-10 transition-[opacity,background-color] duration-500 ${look.glass}`}
      />
      <a
        href="#top"
        className={`font-serif text-lg leading-tight text-balance transition-colors duration-500 md:text-2xl ${look.name}`}
      >
        {t('brand.short')}
      </a>
      <div
        className={`flex shrink-0 items-center gap-4 text-sm transition-colors duration-500 max-xs:gap-2 md:gap-14 md:text-base ${look.actions}`}
      >
        <LanguageSwitcher />
        <Button href={booksyUrl} text={t('book')} icon={<ArrowIcon />} />
      </div>
    </header>
  )
}
