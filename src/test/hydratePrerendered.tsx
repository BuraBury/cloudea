import { RouterProvider } from '@tanstack/react-router'
import { act } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { vi } from 'vitest'
import { routerAt } from './renderAt.tsx'

const showPrerendered = (html: string) => {
    const page = new DOMParser().parseFromString(html, 'text/html')
    document.documentElement.lang = page.documentElement.lang
    document.head.innerHTML = page.head.innerHTML
    document.body.innerHTML = page.body.innerHTML
}

export async function hydratePrerendered(path: string, search = '') {
    showPrerendered(renderToString(<RouterProvider router={await routerAt(path)} />))
    const onRecoverableError = vi.fn()
    const router = await routerAt(path + search)
    const root = await act(async () =>
        hydrateRoot(document, <RouterProvider router={router} />, { onRecoverableError }),
    )
    return { onRecoverableError, unmount: () => act(() => root.unmount()) }
}
