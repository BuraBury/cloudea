import type { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import logo from '../assets/logo.webp'
import { address } from '../data/links.ts'
import { scrollToSection } from '../lib/scroll.ts'

const year = new Date().getFullYear()

export default function Footer() {
  const { t } = useTranslation()

  const toTop = (event: MouseEvent) => {
    event.preventDefault()
    scrollToSection('start')
    window.history.replaceState(window.history.state, '', '#start')
  }

  return (
    <footer className="border-t border-ivory/15 bg-deep px-5 pt-14 pb-[calc(3rem+env(safe-area-inset-bottom))] text-center md:pt-16">
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        <a href="#start" onClick={toTop} aria-label={t('nav.top')}>
          <img
            data-logo
            src={logo}
            alt=""
            width={485}
            height={150}
            className="h-12 w-auto"
          />
        </a>
        <p className="mt-8 text-xs leading-relaxed text-muted">
          © {year} {t('brand.name')} {t('brand.tagline')} · {address.town}
          <br />
          {t('footer.rights')}
        </p>
      </div>
    </footer>
  )
}
