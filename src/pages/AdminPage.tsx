import { useEffect, useRef, useState } from 'react'
import PanelHeader from '../components/panel/PanelHeader.tsx'
import PanelTour from '../components/panel/PanelTour.tsx'
import PanelVisits, { type PanelHandle } from '../components/panel/PanelVisits.tsx'
import SignIn from '../components/SignIn.tsx'
import type { SignInTexts } from '../components/SignInSteps.tsx'
import { usePanel } from '../hooks/usePanel.ts'
import { useSession } from '../hooks/useSession.ts'
import { finishTour } from '../lib/panel.ts'

const signInTexts: SignInTexts = {
    heading: 'Twój e-mail',
    intro: 'Wyślę Ci kod do logowania.',
    confirm: 'Zaloguj się',
    confirmed: 'Zalogowano jako',
    expired: 'Sesja wygasła. Zaloguj się ponownie.',
}

const messages = {
    checking: 'Sprawdzam dostęp…',
    refused: 'Ten adres nie ma dostępu do panelu.',
    failed: 'Nie udało się wczytać panelu. Odśwież stronę.',
}

export default function AdminPage() {
    const session = useSession()
    const { access, calendar, reload, showAnswer } = usePanel(session)
    const isSignedIn = session.status === 'signedIn'
    const openCalendar = isSignedIn ? calendar : undefined
    const [tourChoice, setTourChoice] = useState<'open' | 'closed'>()
    const main = useRef<HTMLElement>(null)
    const panel = useRef<PanelHandle>(null)
    const isTourOpen = openCalendar && (tourChoice ? tourChoice === 'open' : openCalendar.needsTour)

    const closeTour = () => {
        setTourChoice('closed')
        main.current?.focus({ preventScroll: true })
        scrollTo({ top: 0 })
    }

    useEffect(() => {
        if (session.after === 'signingIn') main.current?.focus({ preventScroll: true })
    }, [session.after])

    return (
        <>
            <PanelHeader
                session={session}
                signedInAs={signInTexts.confirmed}
                isInert={isTourOpen}
                links={
                    openCalendar && !isTourOpen
                        ? {
                              openTour: () => setTourChoice('open'),
                              showMonth: () => panel.current?.showMonth(),
                              removeClient: () => panel.current?.removeClient(),
                          }
                        : undefined
                }
            />
            <main ref={main} tabIndex={-1} className="px-gutter py-section outline-hidden">
                <div className="page-width">
                    <h1 className="text-heading font-medium max-[22rem]:text-4xl">
                        {openCalendar ? (
                            <>
                                Witaj{' '}
                                <em className="font-script text-[1.25em] leading-none font-normal text-blue not-italic">
                                    Klaudia
                                </em>
                            </>
                        ) : (
                            'Logowanie'
                        )}
                    </h1>
                    <p aria-live="polite" className="leading-snug not-empty:mt-4">
                        {isSignedIn && access !== 'allowed' && messages[access]}
                    </p>
                    {isTourOpen ? (
                        <PanelTour
                            onClose={closeTour}
                            onFinish={() => {
                                closeTour()
                                void finishTour()
                            }}
                        />
                    ) : (
                        openCalendar && (
                            <PanelVisits
                                ref={panel}
                                calendar={openCalendar}
                                onAnswer={showAnswer}
                                onReload={reload}
                            />
                        )
                    )}
                    {!isSignedIn && (
                        <div className="mt-section">
                            <SignIn session={session} texts={signInTexts} />
                        </div>
                    )}
                </div>
            </main>
        </>
    )
}
