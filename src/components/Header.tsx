import { useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { sections } from '../data/sections.ts'
import { usePastFirstScreen } from '../hooks/usePastFirstScreen.ts'
import { scrollToSection } from '../lib/scroll.ts'
import Dialog from './Dialog.tsx'
import LanguageSwitcher from './LanguageSwitcher.tsx'
import Logo from './Logo.tsx'
import MenuIcon from './MenuIcon.tsx'

export default function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const pastFirstScreen = usePastFirstScreen()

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
    // Waits for the dialog to close and release the page scroll.
    requestAnimationFrame(() => goTo(id))
  }

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between px-5 transition-[background-color,backdrop-filter] duration-500 ease-out motion-reduce:transition-none md:h-20 md:px-12 lg:px-20 ${pastFirstScreen ? 'bg-shade/50 backdrop-blur-md' : 'bg-shade/0'}`}
      >
        {/* Gradients cannot transition, so this one fades out as its own layer. */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-10 bg-linear-to-b from-shade/60 to-transparent transition-opacity duration-500 ease-out motion-reduce:transition-none ${pastFirstScreen ? 'opacity-0' : ''}`}
        />
        <a
          {...link('start')}
          aria-label={t('nav.top')}
          className={`-ml-2 flex items-center gap-3 px-2 whitespace-nowrap transition-[opacity,visibility] duration-500 ease-out motion-reduce:transition-none ${pastFirstScreen ? 'pointer-events-auto' : 'invisible opacity-0'}`}
        >
          <Logo className="h-11 w-auto md:h-14" />
          <span className="spaced leading-[1.7] md:max-lg:hidden">
            {t('brand.name')}
            <br />
            {t('brand.tagline')}
          </span>
        </a>
        {/* Ends the letters, not the button padding, at the page margin. */}
        <div className="pointer-events-auto flex items-center gap-12 max-md:hidden md:-mr-3 lg:gap-16">
          <nav aria-label={t('nav.label')} className="flex gap-12 lg:gap-16">
            {sections.map(({ id, key }) => (
              <a
                key={id}
                {...link(id)}
                className="nav-line text-xs tracking-[0.18em] whitespace-nowrap uppercase"
              >
                {t(`nav.${key}`)}
              </a>
            ))}
          </nav>
          <LanguageSwitcher className="text-xs tracking-[0.18em]" />
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('nav.menu')}
          className="pointer-events-auto -mr-2 grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:text-muted md:hidden"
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
