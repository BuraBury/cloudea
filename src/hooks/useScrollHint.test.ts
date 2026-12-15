import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useScrollHint } from './useScrollHint.ts'

beforeEach(() => {
    vi.useFakeTimers()
})

afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    localStorage.clear()
})

const wait = (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds))

const scrollTo = (position: number) => {
    vi.stubGlobal('scrollY', position)
    fireEvent.scroll(window)
}

it.each(['pointerMove', 'pointerDown', 'keyDown', 'scroll'] as const)(
    'shows after 5 seconds without activity, counted again from %s',
    (event) => {
        const { result } = renderHook(useScrollHint)

        wait(4999)
        fireEvent[event](window)
        wait(4999)
        expect(result.current).toBe(false)
        wait(1)
        expect(result.current).toBe(true)
    },
)

it('stays visible while the mouse moves', () => {
    const { result } = renderHook(useScrollHint)

    wait(5000)
    fireEvent.pointerMove(window)
    expect(result.current).toBe(true)
})

it('hides for good once scrolled down more than 50 pixels', () => {
    const { result } = renderHook(useScrollHint)

    wait(5000)
    scrollTo(50)
    expect(result.current).toBe(true)
    scrollTo(51)
    expect(result.current).toBe(false)
    scrollTo(0)
    wait(5000)
    expect(result.current).toBe(false)
})

it('never shows to a visitor who scrolled on an earlier visit', () => {
    const earlierVisit = renderHook(useScrollHint)
    scrollTo(51)
    earlierVisit.unmount()

    const { result } = renderHook(useScrollHint)
    wait(5000)
    expect(result.current).toBe(false)
})

it('ignores scrolling after leaving the page', () => {
    const earlierVisit = renderHook(useScrollHint)
    earlierVisit.unmount()
    scrollTo(51)

    const { result } = renderHook(useScrollHint)
    wait(5000)
    expect(result.current).toBe(true)
})
