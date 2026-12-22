import type { ComponentProps } from 'react'

type InputProps = Omit<ComponentProps<'input'>, 'className'> & {
    look: 'liquid-radio' | 'cross-checkbox'
}

export const ChoiceInput = ({ look, ...input }: InputProps) => (
    <input {...input} className={`size-5 shrink-0 enabled:cursor-pointer ${look}`} />
)

type Props = InputProps & { label: string }

export default function ChoiceField({ label, ...input }: Props) {
    return (
        <label className="flex min-h-12 w-fit cursor-pointer items-center gap-3 leading-snug">
            <ChoiceInput {...input} />
            {label}
        </label>
    )
}
