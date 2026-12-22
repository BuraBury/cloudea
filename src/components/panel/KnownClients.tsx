import { hasEmail, type KnownClient } from '../../lib/panelRules.ts'
import Button from '../Button.tsx'
import ClientChoices from './ClientChoices.tsx'

type Props = {
    clients: KnownClient[]
    email: string
    chosen?: KnownClient
    onChoose: (client: KnownClient) => void
    onForget: () => void
}

export default function KnownClients({ clients, email, chosen, onChoose, onForget }: Props) {
    const sameEmail = clients.find((client) => hasEmail(client, email))

    return (
        <div aria-live="polite" className="leading-snug empty:-mt-5">
            {chosen && (
                <>
                    <p>
                        Wizyta trafi do zapisanej klientki. Zmiany w jej danych będą widoczne też
                        przy innych jej wizytach.
                        {chosen.hasConfirmedEmail &&
                            ' Adresu e-mail nie zmienisz, bo klientka potwierdziła go kodem.'}
                    </p>
                    <Button variant="text" autoFocus onClick={onForget}>
                        To inna klientka
                    </Button>
                </>
            )}
            {!chosen && clients.length > 0 && (
                <>
                    <p>
                        {sameEmail
                            ? `Ten adres e-mail ma już ${sameEmail.name}. Wizyta trafi do niej, a wpisane tu imię i telefon zastąpią zapisane.`
                            : 'Masz już klientkę z tym numerem. Wybierz ją albo wypełnij formularz dalej, żeby dodać nową.'}
                    </p>
                    <ClientChoices clients={clients} onChoose={onChoose} />
                </>
            )}
        </div>
    )
}
