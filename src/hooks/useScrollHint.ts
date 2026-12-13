import { useEffect, useState } from 'react'

export const idleDelay = 5000
export const scrollThreshold = 50

const activityEvents = ['pointermove', 'pointerdown', 'keydown', 'scroll']

const isNearTop = () => scrollY <= scrollThreshold

export function useScrollHint() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const startTimer = () =>
      setTimeout(() => setVisible(isNearTop()), idleDelay)
    let timer = startTimer()

    const restartTimer = () => {
      clearTimeout(timer)
      timer = startTimer()
    }
    const hideOnceScrolled = () => {
      if (!isNearTop()) setVisible(false)
    }

    for (const event of activityEvents)
      addEventListener(event, restartTimer, { passive: true })
    addEventListener('scroll', hideOnceScrolled, { passive: true })

    return () => {
      clearTimeout(timer)
      for (const event of activityEvents)
        removeEventListener(event, restartTimer)
      removeEventListener('scroll', hideOnceScrolled)
    }
  }, [])

  return visible
}
