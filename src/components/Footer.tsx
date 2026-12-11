import { useSyncExternalStore, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import logo from '../assets/logo.webp'
import { address } from '../data/links.ts'
import { scrollToSection } from '../lib/scroll.ts'

const neverChanges = () => () => {}

// The prerendered page shows the build year, so hydrate with it before showing today's.
const useYear = () =>
  useSyncExternalStore(
    neverChanges,
    () => new Date().getFullYear(),
    () => import.meta.env.VITE_BUILD_YEAR as number,
  )

export default function Footer() {
  const { t } = useTranslation()
  const year = useYear()

  const toTop = (event: MouseEvent) => {
    event.preventDefault()
    scrollToSection('start')
    window.history.replaceState(window.history.state, '', '#start')
  }

  return (
    <footer className="border-t border-ivory/15 bg-shade px-5 pt-14 pb-[calc(3rem+env(safe-area-inset-bottom))] text-center md:pt-16">
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        <a href="#start" onClick={toTop} aria-label={t('nav.top')}>
          <img
            data-logo
            src={logo}
            alt=""
            width={485}
            height={150}
            loading="lazy"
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
