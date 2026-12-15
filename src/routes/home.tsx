import { createFileRoute } from '@tanstack/react-router'
import { pageHead } from '../lib/pageHead.ts'
import HomePage from '../pages/HomePage.tsx'

const waitForLastSection = { rel: 'expect', href: '#kontakt', blocking: 'render' }

export const Route = createFileRoute('/{-$language}/')({
    head: ({ match }) => {
        const { meta, links } = pageHead('home', match.pathname)
        return { meta, links: [...links, waitForLastSection] }
    },
    component: HomePage,
})
