import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { sections } from '../data/sections.ts'
import { usePastFirstScreen } from '../hooks/usePastFirstScreen.ts'
import Dialog from './Dialog.tsx'
import LanguageSwitcher from './LanguageSwitcher.tsx'
import Logo from './Logo.tsx'
import MenuIcon from './MenuIcon.tsx'

type NavProps = { className: string; onNavigate?: () => void }

function SectionNav({ className, onNavigate }: NavProps) {
  const { t } = useTranslation()

  return (
    <nav aria-label={t('nav.label')} className={`flex uppercase ${className}`}>
      {sections.map(({ id, key }) => (
        <a key={id} href={`#${id}`} onClick={onNavigate} className="nav-line">
          {t(`nav.${key}`)}
        </a>
      ))}
    </nav>
  )
}

export default function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const pastFirstScreen = usePastFirstScreen()
  const close = () => setOpen(false)

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between px-5 transition-[background-color,backdrop-filter] duration-500 md:h-20 md:px-12 lg:px-20 ${pastFirstScreen ? 'bg-shade/50 backdrop-blur-md' : 'bg-shade/0'}`}
      >
        {/* Gradients cannot transition, so this one fades out as its own layer. */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-10 bg-linear-to-b from-shade/60 to-transparent transition-opacity duration-500 ${pastFirstScreen ? 'opacity-0' : ''}`}
        />
        <a
          href="#top"
          aria-label={t('nav.top')}
          className={`-ml-2 flex items-center gap-3 px-2 whitespace-nowrap transition-[opacity,visibility] duration-500 ${pastFirstScreen ? 'pointer-events-auto' : 'invisible opacity-0'}`}
        >
          <Logo className="h-11 w-auto md:h-14" />
          <span className="spaced leading-[1.7] md:max-lg:hidden">
            {t('brand.name')}
            <br />
            {t('brand.tagline')}
          </span>
        </a>
        {/* Ends the letters, not the button padding, at the page margin. */}
        <div className="pointer-events-auto flex items-center gap-12 text-xs tracking-[0.18em] whitespace-nowrap max-md:hidden md:-mr-3 lg:gap-16">
          <SectionNav className="gap-12 lg:gap-16" />
          <LanguageSwitcher />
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
        <Dialog aria-label={t('nav.label')} onDismiss={close}>
          <SectionNav
            className="mt-16 flex-col items-center gap-6 text-4xl"
            onNavigate={close}
          />
          <LanguageSwitcher className="mt-12 justify-center text-xl" />
        </Dialog>
      )}
    </>
  )
}
