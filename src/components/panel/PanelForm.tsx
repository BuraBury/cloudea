import type { ComponentProps, SubmitEvent } from 'react'
import Button from '../Button.tsx'

export type PanelFormProps = Omit<ComponentProps<'form'>, 'onSubmit'> & {
    submitLabel: string
    sendingLabel?: string
    cancelLabel?: string
    focusesCancel?: boolean
    isSending: boolean
    onSubmit: () => void
    onCancel: () => void
}

export default function PanelForm({
    submitLabel,
    sendingLabel = 'Zapisuję…',
    cancelLabel = 'Anuluj',
    focusesCancel,
    isSending,
    onSubmit,
    onCancel,
    children,
    ...form
}: PanelFormProps) {
    const submit = (event: SubmitEvent) => {
        event.preventDefault()
        if (!isSending) onSubmit()
    }

    return (
        <form {...form} onSubmit={submit}>
            {children}
            <Button type="submit" variant="primary" aria-disabled={isSending}>
                {isSending ? sendingLabel : submitLabel}
            </Button>
            <Button
                variant="text"
                autoFocus={focusesCancel}
                onClick={onCancel}
                className="justify-self-center"
            >
                {cancelLabel}
            </Button>
        </form>
    )
}
