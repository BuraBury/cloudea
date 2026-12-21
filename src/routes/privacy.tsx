import { createFileRoute } from '@tanstack/react-router'
import { pageHead } from '../lib/pageHead.ts'
import PrivacyPage from '../pages/PrivacyPage.tsx'

export const Route = createFileRoute('/{-$language}/polityka-prywatnosci')({
    head: ({ match }) => pageHead('privacy', match.pathname),
    component: PrivacyPage,
})
