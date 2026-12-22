import type { ReactNode } from 'react'
import { bookingPath } from '../data/links.ts'
import { useBookingLinks } from '../hooks/useBookingLinks.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'
import { isBookingLinked } from '../lib/bookingAccess.ts'
import ExternalLink from './ExternalLink.tsx'

type Props = { className: string; children: ReactNode }

export default function BookingAnchor({ className, children }: Props) {
    const bookingHref = useLocalizedPath(bookingPath)
    const { booksy } = useBookingLinks()

    if (!isBookingLinked())
        return (
            <ExternalLink href={booksy} className={className}>
                {children}
            </ExternalLink>
        )
    return (
        <a href={bookingHref} className={className}>
            {children}
        </a>
    )
}
