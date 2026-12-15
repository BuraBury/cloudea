import { createRouter, type RouterHistory } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen.ts'

export function getRouter(routerHistory?: RouterHistory) {
    const router = createRouter({
        routeTree,
        history: routerHistory,
        caseSensitive: true,
        scrollRestoration: () => false,
    })
    // Every link to another page loads a new document, so the browser restores the scroll position, not the router.
    if (!router.isServer) history.scrollRestoration = 'auto'
    return router
}

declare module '@tanstack/react-router' {
    interface Register {
        router: ReturnType<typeof getRouter>
    }
}
