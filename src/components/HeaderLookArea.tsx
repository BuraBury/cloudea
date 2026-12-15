import type { HeaderLook } from '../hooks/useHeaderLook.ts'

type Props = { look: HeaderLook; className?: string }

export default function HeaderLookArea({ look, className = '' }: Props) {
    return (
        <div
            aria-hidden="true"
            data-header-look={look}
            className={`invisible absolute inset-0 ${className}`}
        />
    )
}
