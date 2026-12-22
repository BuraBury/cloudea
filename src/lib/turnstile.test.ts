import { fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fakeTurnstile } from '../test/fakeTurnstile.ts'
import { getHumanToken } from './turnstile.ts'

const box = document.createElement('div')

beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
})

it('shows no check when the script arrives after the time is up', async () => {
    let script: Node
    vi.spyOn(document.head, 'appendChild').mockImplementation((node) => {
        script = node
        return node
    })
    const token = getHumanToken(box, 'pl')
    await vi.advanceTimersByTimeAsync(15_000)
    expect(await token).toBeUndefined()

    const { render } = fakeTurnstile()
    fireEvent.load(script!)
    await vi.advanceTimersByTimeAsync(0)
    expect(render).not.toHaveBeenCalled()
    expect(await getHumanToken(box, 'pl')).toBe('token-1')
})

it('gives the visitor time to solve a visible check', async () => {
    const { render } = fakeTurnstile()
    render.mockImplementationOnce((_, options) => {
        options['before-interactive-callback']()
        setTimeout(() => options.callback('solved'), 60_000)
        return 'widget'
    })
    const token = getHumanToken(box, 'pl')
    await vi.advanceTimersByTimeAsync(60_000)
    expect(await token).toBe('solved')
})
