import type { ReactNode } from 'react'
import ExternalLink from './ExternalLink.tsx'

type Props = {
    href: string
    variant: keyof typeof variants
    children: ReactNode
}

const variants = {
    filled: 'gap-2 bg-beige text-dark-brown outline-beige hover:bg-blue md:gap-4',
    outlined: 'gap-3 border border-current hover:text-blue',
}

export default function ButtonLink({ href, variant, children }: Props) {
    return (
        <ExternalLink
            href={href}
            className={`group inline-flex h-14 items-center justify-center rounded-xs px-7 whitespace-nowrap transition-colors duration-300 ${variants[variant]}`}
        >
            {children}
        </ExternalLink>
    )
}
