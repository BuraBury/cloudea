import { useId, type ComponentProps, type ReactNode } from 'react'
import ChevronIcon from './icons/ChevronIcon.tsx'

type FieldProps = { label: string; message?: ReactNode; isInvalid?: boolean }

type ControlProps = Pick<ComponentProps<'input'>, 'id' | 'aria-invalid' | 'aria-describedby'>

const look =
    'w-full rounded-xs border border-brown bg-beige px-4 autofill:shadow-[inset_0_0_0_3rem_var(--color-beige)] autofill:[-webkit-text-fill-color:var(--color-brown)] aria-invalid:border-2 aria-invalid:border-red'

function Field({
    label,
    message,
    isInvalid,
    children,
}: FieldProps & { children: (control: ControlProps) => ReactNode }) {
    const id = useId()
    const messageId = `${id}message`

    return (
        <div>
            <label htmlFor={id} className="mb-2 block">
                {label}
            </label>
            {children({
                id,
                'aria-invalid': isInvalid,
                'aria-describedby': message ? messageId : undefined,
            })}
            <p id={messageId} aria-live="polite" className="leading-snug text-red not-empty:mt-2">
                {message}
            </p>
        </div>
    )
}

type TextFieldProps = FieldProps & Omit<ComponentProps<'input'>, 'id'>

export default function TextField({ label, message, isInvalid, ...input }: TextFieldProps) {
    return (
        <Field {...{ label, message, isInvalid }}>
            {(control) => <input {...input} {...control} className={`h-12 ${look}`} />}
        </Field>
    )
}

type TextAreaProps = FieldProps & Omit<ComponentProps<'textarea'>, 'id'>

export function TextArea({ label, message, isInvalid, ...textarea }: TextAreaProps) {
    return (
        <Field {...{ label, message, isInvalid }}>
            {(control) => (
                <textarea
                    {...textarea}
                    {...control}
                    className={`block min-h-28 resize-y py-3 leading-snug ${look}`}
                />
            )}
        </Field>
    )
}

type SelectFieldProps = Pick<FieldProps, 'label'> & Omit<ComponentProps<'select'>, 'id'>

export function SelectField({ label, ...select }: SelectFieldProps) {
    return (
        <Field label={label}>
            {(control) => (
                <div className="relative has-disabled:opacity-50">
                    <select {...select} {...control} className={`h-12 appearance-none ${look}`} />
                    <ChevronIcon className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
                </div>
            )}
        </Field>
    )
}
