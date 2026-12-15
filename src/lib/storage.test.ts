import { afterEach, expect, it, vi } from 'vitest'
import { readStorage, writeStorage } from './storage.ts'

afterEach(() => {
    vi.restoreAllMocks()
})

it('does not throw when the browser blocks storage', () => {
    const block = () => {
        throw new DOMException('blocked', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(block)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(block)

    expect(readStorage('key')).toBeNull()
    expect(() => writeStorage('key', 'value')).not.toThrow()
})
