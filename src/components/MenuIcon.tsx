import { motion, useReducedMotion } from 'motion/react'

// Closed, the lines sit one above the other. Open, they move to the middle and
// turn opposite ways, crossing into an X.
const lines = [
  { closed: { y: -4, rotate: 0 }, open: { y: 0, rotate: 45 } },
  { closed: { y: 4, rotate: 0 }, open: { y: 0, rotate: -45 } },
]

export const menuIconSeconds = 0.35

type Props = { open?: boolean; from?: 'closed' | 'open' }

/** Two lines that cross into an X. */
export default function MenuIcon({ open = false, from }: Props) {
  const reduced = useReducedMotion()
  const state = open ? 'open' : 'closed'

  return (
    <span aria-hidden="true" className="relative block size-7">
      {lines.map((line) => (
        <motion.span
          key={line.closed.y}
          className="absolute top-1/2 left-1 -mt-px h-0.5 w-5 rounded-full bg-current"
          initial={line[reduced || !from ? state : from]}
          animate={line[state]}
          transition={{
            duration: reduced ? 0 : menuIconSeconds,
            ease: 'easeInOut',
          }}
        />
      ))}
    </span>
  )
}
