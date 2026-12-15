import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { keepScrollPosition } from './keepScrollPosition.ts'

const scrollTo = vi.spyOn(window, 'scrollTo').mockReturnValue()

const leaveEntry = (entry: string, position: number) => {
    history.replaceState({ __TSR_key: entry }, '')
    vi.stubGlobal('scrollY', position)
    dispatchEvent(new Event('pagehide'))
}

const arriveAtEntry = (entry: string) => {
    history.replaceState({ __TSR_key: entry }, '')
    dispatchEvent(new Event('pagereveal'))
}

beforeAll(keepScrollPosition)

beforeEach(() => {
    scrollTo.mockClear()
    sessionStorage.clear()
})

afterEach(() => {
    vi.unstubAllGlobals()
})

it('puts a page back where the visitor left it before it is shown', () => {
    leaveEntry('home', 1613)
    leaveEntry('care', 400)
    arriveAtEntry('home')

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 1613, behavior: 'instant' })
})

it('leaves a page the visitor opens for the first time at the top', () => {
    leaveEntry('home', 1613)
    arriveAtEntry('care')

    expect(scrollTo).not.toHaveBeenCalled()
})
