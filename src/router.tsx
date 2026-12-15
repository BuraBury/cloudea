import { createRouter, type RouterHistory } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen.ts'

export function getRouter(routerHistory?: RouterHistory) {
    const router = createRouter({
        routeTree,
        history: routerHistory,
        caseSensitive: true,
        scrollRestoration: () => false,
    })
    if (!router.isServer) {
        // Every link to another page loads a new document, so the browser restores the scroll position, not the router.
        const leaveScrollingToBrowser = () => {
            history.scrollRestoration = 'auto'
        }
        leaveScrollingToBrowser()
        // The router takes scrolling back when the back button restores a cached page, which iOS then shows from the top.
        addEventListener('pageshow', leaveScrollingToBrowser)
    }
    return router
}

declare module '@tanstack/react-router' {
    interface Register {
        router: ReturnType<typeof getRouter>
    }
}
