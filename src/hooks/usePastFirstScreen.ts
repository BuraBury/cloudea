import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  addEventListener('scroll', onChange, { passive: true })
  addEventListener('resize', onChange)
  return () => {
    removeEventListener('scroll', onChange)
    removeEventListener('resize', onChange)
  }
}

const isPastFirstScreen = () => window.scrollY > window.innerHeight / 2

export const usePastFirstScreen = () =>
  useSyncExternalStore(subscribe, isPastFirstScreen, () => false)
