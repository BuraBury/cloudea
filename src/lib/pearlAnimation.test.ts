import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { startPearlAnimation } from './pearlAnimation.ts'

const drawArrays = vi.fn()
const deleteProgram = vi.fn()
const uniform1f = vi.fn()
let resize: () => void
let showOnScreen: (isIntersecting: boolean) => void
let nextFrame: (milliseconds?: number) => void

const start = ({ reducedMotion }: { reducedMotion: boolean }) => {
    vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }))
    const gl = new Proxy(
        { drawArrays, deleteProgram, uniform1f },
        { get: (target, key) => Reflect.get(target, key) ?? (() => ({})) },
    )
    const canvas = document.createElement('canvas')
    canvas.getContext = (() => gl) as never
    document.body.replaceChildren(canvas)
    startPearlAnimation(canvas)
    resize()
    return canvas
}

beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
        nextFrame = (milliseconds = 0) => callback(milliseconds)
        return 1
    })
    vi.stubGlobal(
        'ResizeObserver',
        class {
            constructor(callback: () => void) {
                resize = callback
            }
            observe() {}
            disconnect() {}
        },
    )
    vi.stubGlobal(
        'IntersectionObserver',
        class {
            constructor(callback: (entries: object[]) => void) {
                showOnScreen = (isIntersecting) => callback([{ isIntersecting }])
            }
            observe() {}
            disconnect() {}
        },
    )
})

afterEach(() => {
    vi.unstubAllGlobals()
    document.body.replaceChildren()
    drawArrays.mockClear()
})

it('draws a single still frame with reduced motion', () => {
    start({ reducedMotion: true })
    nextFrame()
    nextFrame()
    expect(drawArrays).toHaveBeenCalledOnce()
})

it('stops drawing while off screen', () => {
    start({ reducedMotion: false })
    nextFrame()
    expect(drawArrays).toHaveBeenCalledTimes(2)

    showOnScreen(false)
    nextFrame()
    expect(drawArrays).toHaveBeenCalledTimes(2)

    showOnScreen(true)
    nextFrame()
    expect(drawArrays).toHaveBeenCalledTimes(3)
})

it('leaves a pearl that already moves alone', () => {
    const canvas = start({ reducedMotion: false })
    const getContext = vi.spyOn(canvas, 'getContext')
    startPearlAnimation(canvas)

    expect(getContext).not.toHaveBeenCalled()
})

it('stops once the pearl has left the page', () => {
    const canvas = start({ reducedMotion: false })
    canvas.remove()
    nextFrame()

    expect(drawArrays).toHaveBeenCalledOnce()
    expect(deleteProgram).toHaveBeenCalledOnce()
})

it('carries on where it stopped after a break', () => {
    const drawnSecond = () => uniform1f.mock.lastCall![1]
    start({ reducedMotion: false })
    nextFrame(1000)
    const beforeBreak = drawnSecond()
    nextFrame(61_000)

    expect(drawnSecond() - beforeBreak).toBeCloseTo(0.05)
})
