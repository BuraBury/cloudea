import PanelVisits from '../components/PanelVisits.tsx'
import SignIn, { type SignInTexts } from '../components/SignIn.tsx'
import { usePanel } from '../hooks/usePanel.ts'
import { useSession } from '../hooks/useSession.ts'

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
    const { access, visits, reload, showAnswer } = usePanel(session)
    const isSignedIn = session.status === 'signedIn'
    const openVisits = isSignedIn ? visits : undefined

    return (
        <main className="px-gutter py-section">
            <div className="page-width">
                <h1 className="text-heading font-medium">{openVisits ? 'Panel' : 'Logowanie'}</h1>
                <p aria-live="polite" className="leading-snug not-empty:mt-4">
                    {isSignedIn && access !== 'allowed' && messages[access]}
                </p>
                {openVisits && (
                    <PanelVisits visits={openVisits} onAnswer={showAnswer} onReload={reload} />
                )}
                <div className="mt-section">
                    <SignIn session={session} texts={signInTexts} />
                </div>
            </div>
        </main>
    )
}
