import { useTranslation } from 'react-i18next'
import { address } from '../data/links.ts'
import Logo from './Logo.tsx'

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-ivory/15 bg-shade px-5 pt-14 pb-[calc(3rem+env(safe-area-inset-bottom))] text-center md:pt-16">
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        <a href="#top" aria-label={t('nav.top')}>
          <Logo className="h-20 w-auto" />
        </a>
        <p className="mt-8 text-xs leading-relaxed text-muted">
          © {import.meta.env.VITE_BUILD_YEAR} {t('brand.name')}{' '}
          {t('brand.tagline')} · {address.town}
          <br />
          {t('footer.rights')}
        </p>
      </div>
    </footer>
  )
}
