import { useScroll, useTransform, useReducedMotion } from 'motion/react'
import type { RefObject } from 'react'
import { useSyncExternalStore } from 'react'

const phone = '(max-width: 767px)'

export function usePhone() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(phone)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => window.matchMedia(phone).matches,
  )
}

/** How far an element has travelled through the screen, from 0 to 1. */
export function useSectionProgress(
  ref: RefObject<HTMLElement | null>,
  offset: NonNullable<Parameters<typeof useScroll>[0]>['offset'] = [
    'start end',
    'end start',
  ],
) {
  return useScroll({ target: ref, offset }).scrollYProgress
}

/**
 * Maps scroll progress to movement. Movement is halved on phones and removed
 * (held at `rest`) for visitors who prefer reduced motion.
 */
export function useShift(
  progress: ReturnType<typeof useSectionProgress>,
  from: number,
  to: number,
  { rest = 0, unit = 'px', input = [0, 1] } = {},
) {
  const reduced = useReducedMotion()
  const scale = usePhone() ? 0.5 : 1
  const value = (v: number) => `${reduced ? rest : v * scale}${unit}`

  return useTransform(progress, input, [value(from), value(to)])
}
