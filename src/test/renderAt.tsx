import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import { getRouter } from '../router.tsx'

export async function routerAt(path: string) {
  const router = getRouter(createMemoryHistory({ initialEntries: [path] }))
  await router.load()
  return router
}

export const renderAt = async (path: string) =>
  render(<RouterProvider router={await routerAt(path)} />, {
    container: document,
  })
