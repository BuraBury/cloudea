import { createFileRoute } from '@tanstack/react-router'
import { pageHead } from '../lib/pageHead.ts'
import BookingPage from '../pages/BookingPage.tsx'

export const Route = createFileRoute('/{-$language}/rezerwacja')({
    head: ({ match }) => pageHead('booking', match.pathname),
    component: BookingPage,
})
