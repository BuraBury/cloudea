import type { ComponentProps, ReactNode } from 'react'

type Props = { label: string; icon: ReactNode; isBorderless?: boolean; className?: string } & (
    | { href: string }
    | Omit<ComponentProps<'button'>, 'aria-label' | 'children'>
)

export default function IconButton({
    label,
    icon,
    isBorderless = false,
    className = '',
    ...action
}: Props) {
    const shared = {
        'aria-label': label,
        className: `grid size-12 cursor-pointer place-items-center rounded-xs transition duration-300 not-disabled:hover:text-blue disabled:cursor-default disabled:opacity-30 ${isBorderless ? '' : 'border border-current'} ${className}`,
    }

    return 'href' in action ? (
        <a {...action} {...shared}>
            {icon}
        </a>
    ) : (
        <button type="button" {...action} {...shared}>
            {icon}
        </button>
    )
}
