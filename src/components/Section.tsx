import type { ReactNode } from 'react'

type SectionProps = { id: string; className: string; children: ReactNode }

type SectionHeadingProps = {
  sectionId: string
  className?: string
  children: ReactNode
}

const headingId = (sectionId: string) => `${sectionId}-heading`

export function Section({ id, className, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={headingId(id)} className={className}>
      {children}
    </section>
  )
}

export function SectionHeading({
  sectionId,
  className = '',
  children,
}: SectionHeadingProps) {
  return (
    <h2
      id={headingId(sectionId)}
      className={`text-heading font-medium text-balance ${className}`}
    >
      {children}
    </h2>
  )
}
