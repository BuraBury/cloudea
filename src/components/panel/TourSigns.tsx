import type { ReactNode } from 'react'

export function Sign({ sign, children }: { sign: ReactNode; children: ReactNode }) {
    return (
        <li className="grid grid-cols-[2.5rem_1fr] items-center gap-3">
            <span aria-hidden="true" className="justify-self-center">
                {sign}
            </span>
            <span>{children}</span>
        </li>
    )
}

export const Day = ({ className }: { className: string }) => (
    <span className={`grid size-10 place-items-center rounded-full ${className}`}>12</span>
)
