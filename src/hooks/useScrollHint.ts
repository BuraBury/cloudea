import { useEffect, useState } from 'react'
import { readStorage, writeStorage } from '../lib/storage.ts'

const idleDelay = 5000
const scrollThreshold = 50
const storageKey = 'hasScrolled'
const activityEvents = ['pointermove', 'pointerdown', 'keydown', 'scroll']

export function useScrollHint() {
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        if (readStorage(storageKey)) return

        const listeners = new AbortController()
        const options = { passive: true, signal: listeners.signal }
        let timer: ReturnType<typeof setTimeout> | undefined

        const restartTimer = () => {
            clearTimeout(timer)
            timer = setTimeout(() => setVisible(true), idleDelay)
        }
        const stop = () => {
            clearTimeout(timer)
            listeners.abort()
        }
        const finishOnceScrolled = () => {
            if (scrollY <= scrollThreshold) return
            setVisible(false)
            writeStorage(storageKey, 'true')
            stop()
        }

        restartTimer()
        for (const event of activityEvents) addEventListener(event, restartTimer, options)
        addEventListener('scroll', finishOnceScrolled, options)

        return stop
    }, [])

    return visible
}
