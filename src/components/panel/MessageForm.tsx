import { useState, type ReactNode, type SubmitEvent } from 'react'
import { longest } from '../../lib/visitRules.ts'
import { textButton, wideButton } from '../buttonLooks.ts'
import { TextArea } from '../TextField.tsx'

type Props = {
    question?: ReactNode
    canWrite?: boolean
    submitLabel: string
    backLabel: string
    isSending: boolean
    onSubmit: (message: string) => void
    onBack: () => void
}

export default function MessageForm(props: Props) {
    const { question, canWrite = true, submitLabel, backLabel, isSending, onSubmit, onBack } = props
    const [message, setMessage] = useState('')
    const submit = (event: SubmitEvent) => {
        event.preventDefault()
        if (!isSending) onSubmit(message)
    }

    return (
        <form onSubmit={submit} className="grid gap-4">
            {question}
            {canWrite && (
                <TextArea
                    label={`Wiadomość do klientki (opcjonalnie, do ${longest.message} znaków)`}
                    name="message"
                    maxLength={longest.message}
                    autoFocus
                    isInvalid={false}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                />
            )}
            <button type="submit" disabled={isSending} className={wideButton}>
                {isSending ? 'Zapisuję…' : submitLabel}
            </button>
            <button
                type="button"
                autoFocus={!canWrite}
                onClick={onBack}
                className={`${textButton} justify-self-center`}
            >
                {backLabel}
            </button>
        </form>
    )
}
