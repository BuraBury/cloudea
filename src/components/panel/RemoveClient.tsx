import { useState } from 'react'
import { removeClient, searchClients } from '../../lib/panel.ts'
import type { ChangeResult } from '../../lib/panelCalendar.ts'
import { searchableContact, type KnownClient } from '../../lib/panelRules.ts'
import { textButton } from '../buttonLooks.ts'
import TextField from '../TextField.tsx'
import CalendarForm from './CalendarForm.tsx'
import ClientChoices from './ClientChoices.tsx'
import MessageForm from './MessageForm.tsx'

type SearchProps = { onChoose: (client: KnownClient) => void; onCancel: () => void }

function ClientSearch({ onChoose, onCancel }: SearchProps) {
    const [text, setText] = useState('')
    const [clients, setClients] = useState<KnownClient[]>([])
    const [mistake, setMistake] = useState<string>()
    const [isSearching, setIsSearching] = useState(false)

    const change = (next: string) => {
        setText(next)
        setClients([])
        setMistake(undefined)
    }
    const search = async () => {
        const contact = searchableContact(text.includes('@') ? { email: text } : { phone: text })
        if (!contact) return setMistake('Wpisz pełny numer telefonu albo adres e-mail.')

        setIsSearching(true)
        const found = await searchClients(contact)
        setIsSearching(false)
        setClients(found ?? [])
        if (!found) return setMistake('Nie udało się wyszukać. Spróbuj ponownie.')
        setMistake(found.length === 0 ? 'Nie ma klientki z takim numerem ani adresem.' : undefined)
    }

    return (
        <CalendarForm
            heading="Usuń dane klientki"
            submitLabel="Szukaj"
            sendingLabel="Szukam…"
            isSending={isSearching}
            refusal={mistake}
            onSubmit={() => void search()}
            onCancel={onCancel}
        >
            <TextField
                label="Numer telefonu lub adres e-mail klientki"
                type="text"
                name="contact"
                autoComplete="off"
                spellCheck={false}
                autoFocus
                readOnly={isSearching}
                value={text}
                onChange={(event) => change(event.target.value)}
            />
            <div aria-live="polite" className="leading-snug empty:-mt-5">
                {clients.length > 0 && (
                    <>
                        <p>Wybierz klientkę:</p>
                        <ClientChoices clients={clients} onChoose={onChoose} />
                    </>
                )}
            </div>
        </CalendarForm>
    )
}

const refusalFor = (problem: ChangeResult['problem']) =>
    problem === 'upcomingVisit'
        ? 'Ta klientka ma jeszcze wizytę lub prośbę. Najpierw odwołaj wizytę albo odrzuć prośbę.'
        : 'Nie wiadomo, czy dane się usunęły. Spróbuj ponownie.'

type RemovalProps = { client: KnownClient; onRemoved: () => void; onBack: () => void }

function ClientRemoval({ client, onRemoved, onBack }: RemovalProps) {
    const [isSending, setIsSending] = useState(false)
    const [refusal, setRefusal] = useState<string>()

    const remove = async () => {
        setIsSending(true)
        setRefusal(undefined)
        const { problem } = await removeClient(client.id)
        setIsSending(false)
        if (problem) return setRefusal(refusalFor(problem))
        onRemoved()
    }

    return (
        <MessageForm
            question={
                <div className="grid gap-3 leading-snug">
                    <h2 className="text-xl font-medium">Na pewno usunąć dane tej klientki?</h2>
                    <p className="wrap-anywhere">
                        <span className="block font-medium">{client.name}</span>
                        {[client.phone, client.email].filter(Boolean).join(', ')}
                    </p>
                    <p className="font-medium text-red">Tego nie da się cofnąć.</p>
                    <p>
                        Znikną imię, telefon, e-mail, wiadomości, zdjęcia i konto do logowania. Jej
                        dawne wizyty zostaną w systemie bez tych danych. E-maile w Gmailu usuń
                        osobno.
                    </p>
                    <p aria-live="polite" className="text-red empty:-mt-3">
                        {refusal}
                    </p>
                </div>
            }
            canWrite={false}
            submitLabel="Tak, usuń dane"
            sendingLabel="Usuwam…"
            backLabel="Nie, zostaw"
            isSending={isSending}
            onSubmit={() => void remove()}
            onBack={onBack}
        />
    )
}

export default function RemoveClient({ onRemoved }: { onRemoved: () => void }) {
    const [isOpen, setIsOpen] = useState<boolean>()
    const [client, setClient] = useState<KnownClient>()

    const close = () => {
        setIsOpen(false)
        setClient(undefined)
    }

    if (client) {
        return (
            <ClientRemoval
                client={client}
                onRemoved={() => {
                    close()
                    onRemoved()
                }}
                onBack={close}
            />
        )
    }
    if (isOpen) return <ClientSearch onChoose={setClient} onCancel={close} />
    return (
        <button
            type="button"
            autoFocus={isOpen === false}
            onClick={() => setIsOpen(true)}
            className={textButton}
        >
            Usuń dane klientki
        </button>
    )
}
