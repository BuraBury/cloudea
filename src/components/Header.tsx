import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { sections } from '../data/sections.ts'
import { scrollToSection } from '../lib/scroll.ts'
import Dialog from './Dialog.tsx'
import LanguageSwitcher from './LanguageSwitcher.tsx'
import MenuIcon from './MenuIcon.tsx'

export default function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  const goTo = (id: string) => {
    scrollToSection(id)
    window.history.replaceState(window.history.state, '', `#${id}`)
  }
  const goFromMenu = (id: string) => {
    setOpen(false)
    // Waits for the dialog to close and release the page scroll.
    requestAnimationFrame(() => goTo(id))
  }

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-end bg-linear-to-b from-shade/60 to-transparent px-5">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('nav.menu')}
          className="-mr-2 grid size-11 pointer-events-auto cursor-pointer place-items-center rounded-full transition-colors hover:text-muted"
        >
          <MenuIcon />
        </button>
      </header>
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
    </>
  )
}
