import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useIdle } from './useIdle.ts'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const wait = (milliseconds: number) =>
  act(() => vi.advanceTimersByTime(milliseconds))

it('turns idle once nothing has happened for the whole delay', () => {
  const { result } = renderHook(() => useIdle(5000))

  wait(4999)
  expect(result.current).toBe(false)
  wait(1)
  expect(result.current).toBe(true)
})

it.each(['pointerMove', 'pointerDown', 'keyDown', 'scroll'] as const)(
  'starts over on %s',
  (event) => {
    const { result } = renderHook(() => useIdle(5000))

    wait(5000)
    fireEvent[event](window)
    expect(result.current).toBe(false)
    wait(4999)
    expect(result.current).toBe(false)
    wait(1)
    expect(result.current).toBe(true)
  },
)
