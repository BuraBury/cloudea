import { bookingIsPublic } from '../data/links.ts'
import { isPanelEmail } from './panel.server'

export const isBookingOpenFor = (email?: string) =>
    bookingIsPublic || import.meta.env.DEV || isPanelEmail(email)
