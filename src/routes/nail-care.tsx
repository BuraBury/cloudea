import { createFileRoute } from '@tanstack/react-router'
import { pageHead } from '../lib/pageHead.ts'
import CarePage from '../pages/CarePage.tsx'

export const Route = createFileRoute('/{-$language}/pielegnacja')({
    head: ({ match }) => pageHead('care', match.pathname),
    component: CarePage,
})
