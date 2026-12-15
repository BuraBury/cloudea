export function keepScrollPosition() {
    const storageKey = () => {
        const entry = history.state?.__TSR_key
        return entry && `scroll-position-${entry}`
    }

    addEventListener('pagehide', () => {
        const key = storageKey()
        try {
            if (key) sessionStorage.setItem(key, String(scrollY))
        } catch {
            return
        }
    })

    addEventListener('pagereveal', () => {
        const key = storageKey()
        try {
            const position = key && sessionStorage.getItem(key)
            if (position) scrollTo({ top: Number(position), behavior: 'instant' })
        } catch {
            return
        }
    })
}
