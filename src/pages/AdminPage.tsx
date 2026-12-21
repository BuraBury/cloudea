import { useEffect, useEffectEvent, useState } from 'react'
import SignIn, { type SignInTexts } from '../components/SignIn.tsx'
import { useSession, type Session } from '../hooks/useSession.ts'
import { fetchPanelAccess, type PanelAccess } from '../lib/signIn.ts'

const signInTexts: SignInTexts = {
    heading: 'Twój e-mail',
    intro: 'Wyślę Ci kod do logowania.',
    confirm: 'Zaloguj się',
    confirmed: 'Zalogowano jako',
}

const messages = {
    checking: 'Sprawdzam dostęp…',
    refused: 'Ten adres nie ma dostępu do panelu.',
    failed: 'Nie udało się sprawdzić dostępu. Odśwież stronę.',
}

function usePanelAccess(session: Session) {
    const [access, setAccess] = useState<Exclude<PanelAccess, 'signedOut'>>()
    const receive = useEffectEvent((answer: PanelAccess) => {
        if (answer === 'signedOut') session.end()
        else setAccess(answer)
    })
    const { email } = session

    useEffect(() => {
        if (!email) return
        const controller = new AbortController()
        void fetchPanelAccess(controller.signal).then((answer) => {
            if (!controller.signal.aborted) receive(answer)
        })
        return () => {
            controller.abort()
            setAccess(undefined)
        }
    }, [email])

    return access ?? 'checking'
}

export default function AdminPage() {
    const session = useSession()
    const access = usePanelAccess(session)
    const isSignedIn = session.status === 'signedIn'

    return (
        <main className="px-gutter py-section">
            <div className="page-width">
                <h1 className="text-heading font-medium">
                    {access === 'allowed' ? 'Panel' : 'Logowanie'}
                </h1>
                <p aria-live="polite" className="leading-snug not-empty:mt-4">
                    {isSignedIn && access !== 'allowed' && messages[access]}
                </p>
                <div className="mt-section">
                    <SignIn session={session} texts={signInTexts} />
                </div>
            </div>
        </main>
    )
}
