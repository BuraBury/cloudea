import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { headerHeight } from '../../hooks/useHeaderLook.ts'
import type { Session } from '../../hooks/useSession.ts'
import { signOut } from '../../lib/signIn.ts'
import { textButton } from '../buttonLooks.ts'
import Emblem from '../Emblem.tsx'
import CloseIcon from '../icons/CloseIcon.tsx'
import MenuIcon from '../icons/MenuIcon.tsx'
import QuestionIcon from '../icons/QuestionIcon.tsx'
import Logo from '../Logo.tsx'

type Props = { session: Session; signedInAs: string; onHelp?: () => void }

export default function PanelHeader({ session, signedInAs, onHelp }: Props) {
    const { t } = useTranslation()
    const header = useRef<HTMLElement>(null)
    const menuButton = useRef<HTMLButtonElement>(null)
    const menuId = useId()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [signOutFailed, setSignOutFailed] = useState(false)

    useEffect(() => {
        if (!isMenuOpen) return
        const closeFromOutside = ({ target }: Event) => {
            if (!header.current!.contains(target as Node)) setIsMenuOpen(false)
        }
        document.addEventListener('pointerdown', closeFromOutside)
        document.addEventListener('focusin', closeFromOutside)
        return () => {
            document.removeEventListener('pointerdown', closeFromOutside)
            document.removeEventListener('focusin', closeFromOutside)
        }
    }, [isMenuOpen])

    const closeMenu = () => {
        if (!isMenuOpen) return
        menuButton.current?.focus()
        setIsMenuOpen(false)
    }
    const closeOnEscape = ({ key }: KeyboardEvent) => {
        if (key === 'Escape') closeMenu()
    }
    const leave = async () => {
        closeMenu()
        const { problem } = await signOut()
        setSignOutFailed(Boolean(problem))
        if (!problem) session.end()
    }

    return (
        <header
            ref={header}
            onKeyDown={closeOnEscape}
            className="glass sticky top-0 z-30 px-gutter leading-snug"
        >
            <div style={{ height: headerHeight }} className="flex items-center gap-4">
                <a href="/" aria-label={t('brand.short')} className="mr-auto shrink-0">
                    <Logo className="h-auto w-45 max-sm:hidden" />
                    <Emblem className="h-13 w-auto sm:hidden" />
                </a>
                {session.status === 'signedIn' && (
                    <>
                        <button
                            ref={menuButton}
                            type="button"
                            aria-label="Menu"
                            aria-expanded={isMenuOpen}
                            aria-controls={menuId}
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="-mr-2.5 grid size-11 cursor-pointer place-items-center sm:hidden"
                        >
                            {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
                        </button>
                        <div
                            id={menuId}
                            className={`flex min-w-0 gap-4 max-sm:absolute max-sm:inset-x-0 max-sm:top-full max-sm:flex-col max-sm:items-start max-sm:gap-2 max-sm:border-b max-sm:border-brown/30 max-sm:bg-beige max-sm:px-gutter max-sm:py-4 sm:items-center ${isMenuOpen ? '' : 'max-sm:hidden'}`}
                        >
                            {onHelp && (
                                <button
                                    type="button"
                                    title="Jak działa panel?"
                                    onClick={() => {
                                        closeMenu()
                                        onHelp()
                                    }}
                                    className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 transition-colors duration-300 hover:text-blue sm:-mx-2 sm:w-11 sm:justify-center"
                                >
                                    <QuestionIcon className="size-6" />
                                    <span className="sm:sr-only">Jak działa panel?</span>
                                </button>
                            )}
                            <p className="min-w-0 max-sm:order-first max-sm:py-2 max-sm:wrap-anywhere sm:truncate">
                                <span className="sr-only">{signedInAs}</span>{' '}
                                <span>{session.email}</span>
                            </p>
                            <button
                                type="button"
                                onClick={leave}
                                className={`${textButton} shrink-0`}
                            >
                                Wyloguj się
                            </button>
                        </div>
                    </>
                )}
            </div>
            <p aria-live="polite" className="text-red not-empty:pb-4">
                {signOutFailed && t('signIn.problem.unavailable')}
            </p>
        </header>
    )
}
