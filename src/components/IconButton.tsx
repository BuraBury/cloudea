import type { ReactNode } from 'react'

type Props = { label: string; icon: ReactNode; className?: string } & (
    | { href: string }
    | { onClick: () => void; disabled?: boolean }
)

export default function IconButton({ label, icon, className = '', ...action }: Props) {
    const shared = {
        'aria-label': label,
        className: `grid size-12 cursor-pointer place-items-center rounded-xs border border-current transition duration-300 not-disabled:hover:text-blue disabled:cursor-default disabled:opacity-30 ${className}`,
    }

    return 'href' in action ? (
        <a {...shared} {...action}>
            {icon}
        </a>
    ) : (
        <button type="button" {...shared} {...action}>
            {icon}
        </button>
    )
}
