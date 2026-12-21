import { useId, type ComponentProps } from 'react'

type Props = Omit<ComponentProps<'input'>, 'id'> & {
    label: string
    message?: string
    isInvalid: boolean
}

export default function TextField({ label, message, isInvalid, ...input }: Props) {
    const id = useId()
    const messageId = `${id}message`

    return (
        <div>
            <label htmlFor={id} className="mb-2 block">
                {label}
            </label>
            <input
                {...input}
                id={id}
                aria-invalid={isInvalid}
                aria-describedby={message && messageId}
                className="h-12 w-full rounded-xs border border-brown bg-beige px-4 autofill:shadow-[inset_0_0_0_3rem_var(--color-beige)] autofill:[-webkit-text-fill-color:var(--color-brown)] aria-invalid:border-2"
            />
            <p id={messageId} aria-live="polite" className="leading-snug not-empty:mt-2">
                {message}
            </p>
        </div>
    )
}
