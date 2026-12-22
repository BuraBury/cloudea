import { useState, type ReactNode } from 'react'
import { longest } from '../../lib/visitRules.ts'
import { TextArea } from '../TextField.tsx'
import PanelForm, { type PanelFormProps } from './PanelForm.tsx'

type Props = Omit<PanelFormProps, 'onSubmit'> & {
    question?: ReactNode
    canWrite?: boolean
    onSubmit: (message: string) => void
}

export default function MessageForm({ question, canWrite = true, onSubmit, ...form }: Props) {
    const [message, setMessage] = useState('')

    return (
        <PanelForm
            {...form}
            focusesCancel={!canWrite}
            onSubmit={() => onSubmit(message)}
            className="grid gap-4"
        >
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
        </PanelForm>
    )
}
