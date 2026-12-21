import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import '../i18n'

// jsdom lacks these browser features.
vi.stubGlobal(
    'IntersectionObserver',
    class {
        observe() {}
        disconnect() {}
    },
)
vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
}))
Element.prototype.scrollIntoView = () => {}
HTMLCanvasElement.prototype.getContext = () => null
HTMLDialogElement.prototype.showModal = function () {
    this.open = true
}
HTMLDialogElement.prototype.close = function () {
    this.open = false
}

afterEach(() => {
    cleanup()
    localStorage.clear()
})
