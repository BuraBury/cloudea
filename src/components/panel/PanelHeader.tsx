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
import RemovePersonIcon from '../icons/RemovePersonIcon.tsx'
import Logo from '../Logo.tsx'

const menuLink =
    'flex min-h-11 shrink-0 cursor-pointer items-center gap-2 transition-colors duration-300 hover:text-blue'

type PanelLinks = { openTour: () => void; showMonth: () => void; removeClient: () => void }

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
        const closeFromOutside = ({ target }: Event) => {
            if (!header.current!.contains(target as Node)) setIsMenuOpen(false)
        }
        document.addEventListener('focusin', closeFromOutside)
        document.addEventListener('pointerdown', closeFromOutside)
        return () => {
            document.removeEventListener('focusin', closeFromOutside)
            document.removeEventListener('pointerdown', closeFromOutside)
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
                            className="-mr-2.5 grid size-11 cursor-pointer place-items-center"
                        >
                            {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
                        </button>
                        <div
                            id={menuId}
                            className={`absolute top-20 flex flex-col items-start gap-4 overflow-y-auto overscroll-contain bg-beige py-6 max-sm:inset-x-0 max-sm:h-[calc(100dvh-5rem)] max-sm:px-gutter max-sm:text-xl sm:right-gutter sm:max-h-[calc(100dvh-6rem)] sm:w-80 sm:rounded-xs sm:border sm:border-brown sm:px-6 sm:shadow-lg ${isMenuOpen ? '' : 'hidden'}`}
                        >
                            {links && (
                                <div className="grid w-full gap-4 border-b border-brown/30 pb-6 max-sm:mb-6 max-sm:pb-8">
                                    <button
                                        type="button"
                                        onClick={() => follow(links.openTour)}
                                        className={menuLink}
                                    >
                                        <QuestionIcon className="size-6" />
                                        Tutorial
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => follow(links.showMonth)}
                                        className={menuLink}
                                    >
                                        <CalendarIcon />
                                        Kalendarz
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => follow(links.removeClient)}
                                        className={menuLink}
                                    >
                                        <RemovePersonIcon />
                                        Usuń dane klientki
                                    </button>
                                </div>
                            )}
                            <p className="text-sm wrap-anywhere text-brown/70">
                                <span className="sr-only">{signedInAs}</span>{' '}
                                <span>{session.email}</span>
                            </p>
                            <button
                                type="button"
                                onClick={leave}
                                className={`${textButton} shrink-0 decoration-1 [text-decoration-skip-ink:none]`}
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
