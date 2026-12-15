import { createFileRoute } from '@tanstack/react-router'
import { pageHead } from '../lib/pageHead.ts'
import CarePage from '../pages/CarePage.tsx'

const waitForFirstScreen = { rel: 'expect', href: '#kolejna-wizyta', blocking: 'render' }

export const Route = createFileRoute('/{-$language}/pielegnacja')({
    head: ({ match }) => {
        const { meta, links } = pageHead('care', match.pathname)
        return { meta, links: [...links, waitForFirstScreen] }
    },
    component: CarePage,
})
