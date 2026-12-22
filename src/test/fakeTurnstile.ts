import { vi } from 'vitest'

type Callbacks = {
    callback: (token: string) => void
    'before-interactive-callback': () => void
    'error-callback': () => void
}

export function fakeTurnstile() {
    let tokens = 0
    const render = vi.fn((_: HTMLElement, { callback }: Callbacks) => {
        const token = `token-${++tokens}`
        queueMicrotask(() => callback(token))
        return 'widget'
    })
    const remove = vi.fn()
    vi.stubGlobal('turnstile', { render, remove })
    return { render, remove }
}
