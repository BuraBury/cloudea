import { useEffect, useState } from 'react'

const activityEvents = ['pointermove', 'pointerdown', 'keydown', 'scroll']

export function useIdle(delay: number) {
  const [idle, setIdle] = useState(false)

  useEffect(() => {
    const startTimer = () => setTimeout(() => setIdle(true), delay)
    let timer = startTimer()

    const restart = () => {
      setIdle(false)
      clearTimeout(timer)
      timer = startTimer()
    }

    for (const event of activityEvents)
      addEventListener(event, restart, { passive: true })

    return () => {
      clearTimeout(timer)
      for (const event of activityEvents) removeEventListener(event, restart)
    }
  }, [delay])

  return idle
}
