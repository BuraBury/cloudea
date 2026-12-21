import type { ReactNode } from 'react'

export default function DetailRow({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt>{label}</dt>
            <dd className="font-medium wrap-break-word">{children}</dd>
        </div>
    )
}
