import type { ReactNode } from 'react'

type Props = { className?: string; children: ReactNode }

export default function BookingColumn({ className = '', children }: Props) {
    return (
        <div className={`px-gutter ${className}`}>
            <div className="page-width max-lg:max-w-2xl">{children}</div>
        </div>
    )
}
