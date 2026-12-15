import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { startPearlAnimation } from './pearlAnimation.ts'

const drawArrays = vi.fn()
let resize: () => void
let showOnScreen: (isIntersecting: boolean) => void
let nextFrame: () => void

const start = ({ reducedMotion }: { reducedMotion: boolean }) => {
    vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }))
    const gl = new Proxy(
        { drawArrays },
        { get: (target, key) => Reflect.get(target, key) ?? (() => ({})) },
    )
    const canvas = document.createElement('canvas')
    canvas.getContext = (() => gl) as never
    startPearlAnimation(canvas)
    resize()
}

beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
        nextFrame = () => callback(0)
        return 1
    })
    vi.stubGlobal(
        'ResizeObserver',
        class {
            constructor(callback: () => void) {
                resize = callback
            }
            observe() {}
        },
    )
    vi.stubGlobal(
        'IntersectionObserver',
        class {
            constructor(callback: (entries: object[]) => void) {
                showOnScreen = (isIntersecting) => callback([{ isIntersecting }])
            }
            observe() {}
        },
    )
})

afterEach(() => {
    vi.unstubAllGlobals()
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
