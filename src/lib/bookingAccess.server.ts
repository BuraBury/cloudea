import { bookingIsPublic } from '../data/links.ts'
import { allowOnly } from './access.server'
import { answerJson } from './answers.server'
import { isPanelEmail } from './panel.server'

const isBookingOpenFor = (email?: string) =>
    bookingIsPublic || import.meta.env.DEV || isPanelEmail(email)

export const bookingOnly = allowOnly({
    isAllowed: isBookingOpenFor,
    refuse: (status) => answerJson({ problem: status === 401 ? 'signedOut' : 'notOpen' }, status),
})
