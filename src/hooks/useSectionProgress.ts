import { useScroll } from 'motion/react'
import type { RefObject } from 'react'

export function useSectionProgress(
  ref: RefObject<HTMLElement | null>,
  offset: NonNullable<Parameters<typeof useScroll>[0]>['offset'] = [
    'start end',
    'end start',
  ],
) {
  return useScroll({ target: ref, offset }).scrollYProgress
}
