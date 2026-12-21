import { createFileRoute } from '@tanstack/react-router'
import { bookingIsPublic } from '../data/links.ts'
import { pageHead } from '../lib/pageHead.ts'
import BookingPage from '../pages/BookingPage.tsx'

const noindex = { name: 'robots', content: 'noindex' }

export const Route = createFileRoute('/{-$language}/rezerwacja')({
    head: ({ match }) => {
        const { meta, links } = pageHead('booking', match.pathname)
        return { meta: bookingIsPublic ? meta : [...meta, noindex], links }
    },
    component: BookingPage,
})
