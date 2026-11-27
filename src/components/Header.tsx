import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import logo from '../assets/logo.webp'
import { sections } from '../data/sections.ts'
import Dialog from './Dialog.tsx'
import ThemeToggle from './ThemeToggle.tsx'

const indents = ['mr-24', 'ml-20', 'mr-10', 'ml-8']

export default function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  const goTo = (id: string) => {
    setOpen(false)
    // Wait for the menu to close and release the page scroll.
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView()
      window.history.replaceState(window.history.state, '', `#${id}`)
    })
  }

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-ink/15 bg-cream/90 px-5 backdrop-blur md:px-8">
      <a href="#start" aria-label={t('nav.top')}>
        <img data-logo src={logo} alt="" className="h-11 w-auto" />
      </a>
      <nav
        aria-label={t('nav.label')}
        className="ml-auto flex gap-8 max-md:hidden"
      >
        {sections.map(({ id, key }) => (
          <a key={id} href={`#${id}`} className="text-sm hover:underline">
            {t(`nav.${key}`)}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-4 max-md:ml-auto md:ml-8">
        <ThemeToggle />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-sm tracking-widest uppercase md:hidden"
        >
          {t('nav.menu')}
        </button>
      </div>
      {open && (
        <Dialog label={t('nav.label')} onClose={() => setOpen(false)}>
          <nav className="mt-16 flex flex-col items-center gap-6">
            {sections.map(({ id, key }, index) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(event) => {
                  event.preventDefault()
                  goTo(id)
                }}
                className={`font-serif text-5xl uppercase ${indents[index]}`}
              >
                {t(`nav.${key}`)}
              </a>
            ))}
          </nav>
        </Dialog>
      )}
    </header>
  )
}
