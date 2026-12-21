import { createFileRoute } from '@tanstack/react-router'
import { siteName } from '../data/links.ts'
import AdminPage from '../pages/AdminPage.tsx'

export const Route = createFileRoute('/admin')({
    head: () => ({
        meta: [{ title: `Panel | ${siteName}` }, { name: 'robots', content: 'noindex' }],
    }),
    component: AdminPage,
})
