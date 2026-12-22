import type { KnownClient } from '../../lib/panelRules.ts'
import { secondaryButton, textButton } from '../buttonLooks.ts'

type Props = {
    clients: KnownClient[]
    chosen?: KnownClient
    onChoose: (client: KnownClient) => void
    onForget: () => void
}

export default function KnownClients({ clients, chosen, onChoose, onForget }: Props) {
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
                    <button type="button" autoFocus onClick={onForget} className={textButton}>
                        To inna klientka
                    </button>
                </>
            )}
            {!chosen && clients.length > 0 && (
                <>
                    <p>
                        Masz już klientkę z tym numerem lub adresem. Wybierz ją albo wypełnij
                        formularz dalej, żeby dodać nową.
                    </p>
                    <ul className="mt-3 grid gap-2">
                        {clients.map((client) => (
                            <li key={client.id}>
                                <button
                                    type="button"
                                    onClick={() => onChoose(client)}
                                    className={`${secondaryButton} w-full py-2 text-left wrap-anywhere`}
                                >
                                    <span className="block font-medium">{client.name}</span>
                                    {[client.phone, client.email].filter(Boolean).join(', ')}
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    )
}
