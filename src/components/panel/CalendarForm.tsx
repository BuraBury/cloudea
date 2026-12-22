import { useId, type ReactNode, type RefObject, type SubmitEvent } from 'react'
import { textButton, wideButton } from '../buttonLooks.ts'

type Props = {
    title?: RefObject<HTMLHeadingElement | null>
    heading: string
    submitLabel: string
    sendingLabel?: string
    isSending: boolean
    refusal?: ReactNode
    onSubmit: () => void
    onCancel: () => void
    children: ReactNode
}

export default function CalendarForm(props: Props) {
    const { title, heading, submitLabel, sendingLabel = 'Zapisuję…', isSending } = props
    const { refusal, onSubmit, onCancel, children } = props
    const headingId = useId()

    const submit = (event: SubmitEvent) => {
        event.preventDefault()
        if (!isSending) onSubmit()
    }

    return (
        <form onSubmit={submit} aria-labelledby={headingId} className="grid gap-5 pt-2 pb-6">
            <h2
                ref={title}
                id={headingId}
                tabIndex={-1}
                className="scroll-mt-32 text-xl font-medium outline-hidden"
            >
                {heading}
            </h2>
            {children}
            <div aria-live="polite" className="leading-snug text-red empty:-mt-5">
                {refusal}
            </div>
            <button type="submit" disabled={isSending} className={wideButton}>
                {isSending ? sendingLabel : submitLabel}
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
