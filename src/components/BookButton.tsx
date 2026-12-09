import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import { useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { booksyUrl } from '../data/links.ts'

// The ring is drawn in a 100 × 100 box, so it scales with the button.
const radius = 40
const circumference = 2 * Math.PI * radius
// The ring path starts at the left and goes round clockwise.
const ringPath = `M ${50 - radius},50 a ${radius},${radius} 0 1,1 ${radius * 2},0 a ${radius},${radius} 0 1,1 ${-radius * 2},0`

/** Seconds for one full turn, and how much faster it goes under the pointer. */
const turnSeconds = 40
const hoverSpeed = 2.5

const sizes = {
  // The button pinned to the corner of the screen.
  pinned: {
    box: 'size-[108px] md:size-[132px]',
    core: 'size-[60px] text-[0.4375rem] md:size-[72px] md:text-[0.5rem]',
  },
  // The one in the contact section.
  large: {
    box: 'size-52 md:size-60',
    core: 'size-28 text-[0.625rem] md:size-32 md:text-[0.6875rem]',
  },
}

type Props = { size?: keyof typeof sizes; className?: string }

/** A round link to Booksy inside a slowly turning ring of text. */
export default function BookButton({ size = 'pinned', className = '' }: Props) {
  const { t } = useTranslation()
  const pathId = useId()
  const reduced = useReducedMotion()

  // The ring eases up to a quicker pace under the pointer or keyboard focus
  // and back down after, without jumping.
  const rotate = useMotionValue(0)
  const speed = useRef(1)
  const target = useRef(1)
  useAnimationFrame((_, delta) => {
    if (reduced) return
    speed.current += (target.current - speed.current) * Math.min(1, delta / 600)
    rotate.set(
      (rotate.get() + (delta / 1000) * (360 / turnSeconds) * speed.current) %
        360,
    )
  })
  const quicken = () => (target.current = hoverSpeed)
  const slow = () => (target.current = 1)

  return (
    <a
      href={booksyUrl}
      target="_blank"
      rel="noreferrer"
      onPointerEnter={quicken}
      onPointerLeave={slow}
      onFocus={quicken}
      onBlur={slow}
      className={`group relative grid place-items-center rounded-full bg-[radial-gradient(closest-side,rgb(22_21_20/0.45)_70%,transparent)] text-ivory ${sizes[size].box} ${className}`}
    >
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        style={{ rotate }}
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <path id={pathId} d={ringPath} />
        </defs>
        <text className="fill-ivory font-serif text-[10.5px] italic">
          <textPath
            href={`#${pathId}`}
            textLength={circumference}
            lengthAdjust="spacing"
          >
            {/* The space after the dot is a hard one, so it is kept and the
                end of the sentence meets the start with the same gap. */}
            {`${t('bookRing')} ·\u00a0`}
          </textPath>
        </text>
      </motion.svg>
      <span
        className={`grid place-items-center rounded-full border border-wine bg-night/55 px-1 text-center leading-relaxed font-normal tracking-[0.3em] uppercase backdrop-blur-sm transition-colors duration-700 group-hover:border-ivory group-focus-visible:border-ivory ${sizes[size].core}`}
      >
        {/* Each line ends in letter spacing; the same space on the left
            keeps the capitals centred. */}
        <span className="pl-[0.3em]">{t('book')}</span>
      </span>
    </a>
  )
}
