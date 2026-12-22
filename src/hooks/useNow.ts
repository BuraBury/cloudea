import { useEffect, useState } from 'react'
import { minuteMs } from '../lib/calendarRules.ts'

export function useNow() {
    const [now, setNow] = useState(Date.now)

    useEffect(() => {
        const update = () => setNow(Date.now())
        const timer = setInterval(update, minuteMs)
        document.addEventListener('visibilitychange', update)
        return () => {
            clearInterval(timer)
            document.removeEventListener('visibilitychange', update)
        }
    }, [])

    return now
}
