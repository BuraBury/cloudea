import { createFileRoute } from '@tanstack/react-router'
import { pageHead } from '../lib/pageHead.ts'
import BookingPage from '../pages/BookingPage.tsx'

const waitForForm = { rel: 'expect', href: '#rezerwacja', blocking: 'render' }

export const Route = createFileRoute('/{-$language}/rezerwacja')({
    head: ({ match }) => {
        const { meta, links } = pageHead('booking', match.pathname)
        return { meta, links: [...links, waitForForm] }
    },
    component: BookingPage,
})
