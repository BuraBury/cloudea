import { useState, type SubmitEvent } from 'react'
import { longest } from '../../lib/visitRules.ts'
import { textButton, wideButton } from '../buttonLooks.ts'
import { TextArea } from '../TextField.tsx'

type Props = { isSending: boolean; onDecline: (message: string) => void; onCancel: () => void }

export default function DeclineForm({ isSending, onDecline, onCancel }: Props) {
    const [message, setMessage] = useState('')
    const submit = (event: SubmitEvent) => {
        event.preventDefault()
        onDecline(message)
    }

    return (
        <form onSubmit={submit} className="grid gap-4">
            <TextArea
                label={`Wiadomość do klientki (opcjonalnie, do ${longest.message} znaków)`}
                name="message"
                maxLength={longest.message}
                autoFocus
                isInvalid={false}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
            />
            <button type="submit" disabled={isSending} className={wideButton}>
                {isSending ? 'Zapisuję…' : 'Odrzuć prośbę'}
            </button>
            <button
                type="button"
                onClick={onCancel}
                className={`${textButton} justify-self-center`}
            >
                Anuluj
            </button>
        </form>
    )
}
