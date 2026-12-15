import { createContext, use, type ReactNode } from 'react'

type SectionProps = { id: string; className: string; children: ReactNode }

type SectionHeadingProps = { className?: string; children: ReactNode }

const HeadingId = createContext<string | undefined>(undefined)

export function Section({ id, className, children }: SectionProps) {
    const headingId = `${id}-heading`

    return (
        <section id={id} aria-labelledby={headingId} className={className}>
            <HeadingId value={headingId}>{children}</HeadingId>
        </section>
    )
}

export function SectionHeading({ className = '', children }: SectionHeadingProps) {
    return (
        <h2 id={use(HeadingId)} className={`text-heading font-medium text-balance ${className}`}>
            {children}
        </h2>
    )
}
