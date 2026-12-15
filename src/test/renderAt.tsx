import { createMemoryHistory, RouterContextProvider, RouterProvider } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { i18nFor } from '../i18n'
import { languageOf } from '../i18n/paths.ts'
import { getRouter } from '../router.tsx'

const routerFor = (path: string) => getRouter(createMemoryHistory({ initialEntries: [path] }))

export async function routerAt(path: string) {
    const router = routerFor(path)
    await router.load()
    return router
}

export const renderAt = async (path: string) =>
    render(<RouterProvider router={await routerAt(path)} />, {
        container: document,
    })

export const renderPart = (part: ReactNode, path = '/') =>
    render(
        <RouterContextProvider router={routerFor(path)}>
            <I18nextProvider i18n={i18nFor[languageOf(path)]}>{part}</I18nextProvider>
        </RouterContextProvider>,
    )
