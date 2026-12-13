import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { idleDelay, scrollThreshold, useScrollHint } from './useScrollHint.ts'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const wait = (milliseconds: number) =>
  act(() => vi.advanceTimersByTime(milliseconds))

const scrollTo = (position: number) => {
  vi.stubGlobal('scrollY', position)
  fireEvent.scroll(window)
}

it.each(['pointerMove', 'pointerDown', 'keyDown', 'scroll'] as const)(
  'waits for the whole delay again after %s',
  (event) => {
    const { result } = renderHook(useScrollHint)

    wait(idleDelay - 1)
    fireEvent[event](window)
    wait(idleDelay - 1)
    expect(result.current).toBe(false)
    wait(1)
    expect(result.current).toBe(true)
  },
)

it('stays visible while the mouse moves', () => {
  const { result } = renderHook(useScrollHint)

  wait(idleDelay)
  fireEvent.pointerMove(window)
  expect(result.current).toBe(true)
})

it('hides once scrolled down a bit and returns only near the top', () => {
  const { result } = renderHook(useScrollHint)

  wait(idleDelay)
  scrollTo(scrollThreshold)
  expect(result.current).toBe(true)
  scrollTo(scrollThreshold + 1)
  expect(result.current).toBe(false)
  wait(idleDelay)
  expect(result.current).toBe(false)
  scrollTo(0)
  wait(idleDelay)
  expect(result.current).toBe(true)
})
