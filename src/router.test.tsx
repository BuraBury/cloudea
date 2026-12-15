import { afterEach, expect, it, vi } from 'vitest'
import { carePath } from './data/links.ts'
import { renderAt } from './test/renderAt.tsx'

afterEach(() => {
    vi.restoreAllMocks()
})

it('leaves the scroll position to the browser when a page loads', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockReturnValue()
    await renderAt(carePath)

    expect(scrollTo).not.toHaveBeenCalled()
    expect(history.scrollRestoration).not.toBe('manual')
})

it('leaves the scroll position to the browser when the back button restores a page', async () => {
    await renderAt(carePath)
    dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))

    expect(history.scrollRestoration).toBe('auto')
})
