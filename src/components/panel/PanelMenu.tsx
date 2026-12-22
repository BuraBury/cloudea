import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import Button from '../Button.tsx'
import IconButton from '../IconButton.tsx'
import CalendarIcon from '../icons/CalendarIcon.tsx'
import CloseIcon from '../icons/CloseIcon.tsx'
import MenuIcon from '../icons/MenuIcon.tsx'
import QuestionIcon from '../icons/QuestionIcon.tsx'
import RemovePersonIcon from '../icons/RemovePersonIcon.tsx'

export type PanelLinks = { openTour: () => void; showMonth: () => void; removeClient: () => void }

type Props = { email: string; signedInAs: string; links?: PanelLinks; onSignOut: () => void }

export default function PanelMenu({ email, signedInAs, links, onSignOut }: Props) {
    const menu = useRef<HTMLDivElement>(null)
    const button = useRef<HTMLButtonElement>(null)
    const listId = useId()
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        if (!isOpen) return
        const closeFromOutside = ({ target }: Event) => {
            if (!menu.current!.contains(target as Node)) setIsOpen(false)
        }
        document.addEventListener('focusin', closeFromOutside)
        document.addEventListener('pointerdown', closeFromOutside)
        return () => {
            document.removeEventListener('focusin', closeFromOutside)
            document.removeEventListener('pointerdown', closeFromOutside)
        }
    }, [isOpen])

    const close = () => {
        if (!isOpen) return
        button.current?.focus()
        setIsOpen(false)
    }
    const closeOnEscape = ({ key }: KeyboardEvent) => {
        if (key === 'Escape') close()
    }
    const follow = (action: () => void) => {
        close()
        action()
    }

    return (
        <div ref={menu} data-menu-open={isOpen || undefined} onKeyDown={closeOnEscape}>
            <IconButton
                ref={button}
                isBorderless
                label="Menu"
                icon={isOpen ? <CloseIcon /> : <MenuIcon />}
                aria-expanded={isOpen}
                aria-controls={listId}
                onClick={() => setIsOpen(!isOpen)}
                className="-mr-3"
            />
            <div
                id={listId}
                className={`absolute top-20 flex flex-col items-start gap-4 overflow-y-auto overscroll-contain bg-beige py-6 max-sm:inset-x-0 max-sm:h-[calc(100dvh-5rem)] max-sm:px-gutter max-sm:text-xl sm:right-gutter sm:max-h-[calc(100dvh-6rem)] sm:w-80 sm:rounded-xs sm:border sm:border-brown sm:px-6 sm:shadow-lg ${isOpen ? '' : 'hidden'}`}
            >
                {links && (
                    <div className="grid w-full gap-4 border-b border-brown/30 pb-6 max-sm:mb-6 max-sm:pb-8">
                        <Button
                            variant="text"
                            onClick={() => follow(links.openTour)}
                            className="justify-self-start"
                        >
                            <QuestionIcon className="size-6" />
                            Tutorial
                        </Button>
                        <Button
                            variant="text"
                            onClick={() => follow(links.showMonth)}
                            className="justify-self-start"
                        >
                            <CalendarIcon />
                            Kalendarz
                        </Button>
                        <Button
                            variant="text"
                            onClick={() => follow(links.removeClient)}
                            className="justify-self-start"
                        >
                            <RemovePersonIcon />
                            Usuń dane klientki
                        </Button>
                    </div>
                )}
                <p className="text-sm wrap-anywhere text-brown/70">
                    <span className="sr-only">{signedInAs}</span> <span>{email}</span>
                </p>
                <Button variant="text" onClick={() => follow(onSignOut)}>
                    Wyloguj się
                </Button>
            </div>
        </div>
    )
}
