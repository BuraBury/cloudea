import type { ComponentProps } from 'react'
import { buttonLooks, type ButtonVariant } from './buttonLooks.ts'

type Props = ComponentProps<'button'> & { variant: ButtonVariant }

export default function Button({ variant, type = 'button', className = '', ...button }: Props) {
    return <button {...button} type={type} className={`${buttonLooks[variant]} ${className}`} />
}
