import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { headerHeight } from '../../hooks/useHeaderLook.ts'
import type { Session } from '../../hooks/useSession.ts'
import { signOut } from '../../lib/signIn.ts'
import { textButton } from '../buttonLooks.ts'
import Emblem from '../Emblem.tsx'
import CalendarIcon from '../icons/CalendarIcon.tsx'
import CloseIcon from '../icons/CloseIcon.tsx'
import MenuIcon from '../icons/MenuIcon.tsx'
import QuestionIcon from '../icons/QuestionIcon.tsx'
import Logo from '../Logo.tsx'

const menuLink =
    'flex min-h-11 shrink-0 cursor-pointer items-center gap-2 transition-colors duration-300 hover:text-blue'

type PanelLinks = { openTour: () => void; showMonth: () => void }

type Props = { session: Session; signedInAs: string; links?: PanelLinks; isInert?: boolean }

export default function PanelHeader({ session, signedInAs, links, isInert }: Props) {
    const { t } = useTranslation()
    const header = useRef<HTMLElement>(null)
    const menuButton = useRef<HTMLButtonElement>(null)
    const menuId = useId()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [signOutFailed, setSignOutFailed] = useState(false)

    useEffect(() => {
        if (!isMenuOpen) return
        const closeFromOutside = ({ target }: FocusEvent) => {
            if (!header.current!.contains(target as Node)) setIsMenuOpen(false)
        }
        document.addEventListener('focusin', closeFromOutside)
        return () => document.removeEventListener('focusin', closeFromOutside)
    }, [isMenuOpen])

    const closeMenu = () => {
        if (!isMenuOpen) return
        menuButton.current?.focus()
        setIsMenuOpen(false)
    }
    const closeOnEscape = ({ key }: KeyboardEvent) => {
        if (key === 'Escape') closeMenu()
    }
    const follow = (link: () => void) => {
        closeMenu()
        link()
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
            inert={isInert}
            data-menu-open={isMenuOpen || undefined}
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
                            className={`flex min-w-0 gap-4 max-sm:absolute max-sm:inset-x-0 max-sm:top-20 max-sm:h-[calc(100dvh-5rem)] max-sm:flex-col max-sm:items-start max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:bg-beige max-sm:px-gutter max-sm:py-6 max-sm:text-xl sm:items-center ${isMenuOpen ? '' : 'max-sm:hidden'}`}
                        >
                            {links && (
                                <div className="contents max-sm:mb-6 max-sm:grid max-sm:w-full max-sm:gap-4 max-sm:border-b max-sm:border-brown/30 max-sm:pb-8">
                                    <button
                                        type="button"
                                        title="Tutorial"
                                        onClick={() => follow(links.openTour)}
                                        className={`${menuLink} sm:-mx-2 sm:w-11 sm:justify-center`}
                                    >
                                        <QuestionIcon className="size-6" />
                                        <span className="sm:sr-only">Tutorial</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => follow(links.showMonth)}
                                        className={`${menuLink} sm:hidden`}
                                    >
                                        <CalendarIcon />
                                        Kalendarz
                                    </button>
                                </div>
                            )}
                            <p className="min-w-0 max-sm:text-sm max-sm:wrap-anywhere max-sm:text-brown/70 sm:truncate">
                                <span className="sr-only">{signedInAs}</span>{' '}
                                <span>{session.email}</span>
                            </p>
                            <button
                                type="button"
                                onClick={leave}
                                className={`${textButton} shrink-0 max-sm:decoration-1 max-sm:[text-decoration-skip-ink:none]`}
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
