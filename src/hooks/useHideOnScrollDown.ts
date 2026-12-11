import { useMotionValueEvent, useScroll } from 'motion/react'
import { useState } from 'react'

export function useHideOnScrollDown(after: number) {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)

  useMotionValueEvent(scrollY, 'change', (y) => {
    setHidden(y > after && y > (scrollY.getPrevious() ?? 0))
  })

  return hidden
}
