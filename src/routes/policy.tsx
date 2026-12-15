import { createFileRoute } from '@tanstack/react-router'
import { pageHead } from '../lib/pageHead.ts'
import PolicyPage from '../pages/PolicyPage.tsx'

export const Route = createFileRoute('/{-$language}/regulamin')({
    head: ({ match }) => pageHead('policy', match.pathname),
    component: PolicyPage,
})
