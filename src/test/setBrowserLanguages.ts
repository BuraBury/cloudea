import { vi } from 'vitest'

export const setBrowserLanguages = (...languages: string[]) =>
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)
