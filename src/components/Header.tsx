import { useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import logo from '../assets/logo.webp'
import { sections } from '../data/sections.ts'
import { scrollToSection } from '../lib/scroll.ts'
import Dialog from './Dialog.tsx'
import LanguageSwitcher from './LanguageSwitcher.tsx'
import MenuIcon from './MenuIcon.tsx'

export default function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  // Every link to a section scrolls there in the same time, however far.
  const goTo = (id: string) => {
    scrollToSection(id)
    window.history.replaceState(window.history.state, '', `#${id}`)
  }
  const link = (id: string) => ({
    href: `#${id}`,
    onClick: (event: MouseEvent) => {
      event.preventDefault()
      goTo(id)
    },
  })
  const goFromMenu = (id: string) => {
    setOpen(false)
    // Wait for the menu to close and release the page scroll.
    requestAnimationFrame(() => goTo(id))
  }

  return (
    // A plain solid background, with no backdrop blur and no film grain over
    // it (see body::after in index.css): Safari then carries the same colour
    // on above the header, behind its own toolbar or the status bar. With a
    // blur or the grain it shows the page scrolling past there instead.
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-ivory/15 bg-night px-5 md:px-8">
      <a {...link('start')} aria-label={t('nav.top')}>
        <img
          data-logo
          src={logo}
          alt=""
          width={485}
          height={150}
          className="h-11 w-auto"
        />
      </a>
      <div className="flex items-center gap-8 max-md:hidden">
        <nav aria-label={t('nav.label')} className="flex gap-8">
          {sections.map(({ id, key }) => (
            <a key={id} {...link(id)} className="nav-line text-sm">
              {t(`nav.${key}`)}
            </a>
          ))}
        </nav>
        <LanguageSwitcher className="text-sm" />
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('nav.menu')}
        className="-mr-2 grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:text-muted md:hidden"
      >
        <MenuIcon />
      </button>
      {open && (
        <Dialog label={t('nav.label')} onClose={() => setOpen(false)}>
          <nav className="mt-16 flex flex-col items-center gap-6">
            {sections.map(({ id, key }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(event) => {
                  event.preventDefault()
                  goFromMenu(id)
                }}
                className="nav-line text-4xl uppercase"
              >
                {t(`nav.${key}`)}
              </a>
            ))}
          </nav>
          <LanguageSwitcher className="mt-12 justify-center text-xl" />
        </Dialog>
      )}
    </header>
  )
}
