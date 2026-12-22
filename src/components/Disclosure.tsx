import type { ReactNode } from 'react'
import ChevronIcon from './icons/ChevronIcon.tsx'

type Props = {
    summary: ReactNode
    className?: string
    summaryClassName?: string
    children: ReactNode
}

export default function Disclosure({
    summary,
    className = '',
    summaryClassName = '',
    children,
}: Props) {
    return (
        <details className={`group ${className}`}>
            <summary
                className={`flex min-h-12 items-center justify-between gap-3 py-3 leading-snug ${summaryClassName}`}
            >
                {summary}
                <ChevronIcon className="shrink-0 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            {children}
        </details>
    )
}
