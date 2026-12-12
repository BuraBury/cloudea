import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { booksyUrl } from '../data/links.ts'

const radius = 40
const circumference = 2 * Math.PI * radius
const ringPath = `M ${50 - radius},50 a ${radius},${radius} 0 1,1 ${radius * 2},0 a ${radius},${radius} 0 1,1 ${-radius * 2},0`

const sizes = {
  pinned: {
    ring: false,
    box: 'size-[68px] md:size-[80px]',
    core: 'size-full bg-night/95 text-[0.5625rem] md:text-[0.625rem]',
  },
  large: {
    ring: true,
    box: 'size-52 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-night)_45%,transparent)_70%,transparent)] md:size-60',
    core: 'size-28 bg-night/55 text-[0.625rem] md:size-32 md:text-[0.6875rem]',
  },
}

type Props = { size?: keyof typeof sizes }

export default function BookButton({ size = 'pinned' }: Props) {
  const { t } = useTranslation()
  const pathId = useId()
  const { ring, box, core } = sizes[size]

  return (
    <a
      href={booksyUrl}
      target="_blank"
      rel="noreferrer"
      className={`group relative grid place-items-center rounded-full text-white ${box}`}
    >
      {ring && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 size-full overflow-visible motion-safe:animate-[spin_40s_linear_infinite]"
        >
          <defs>
            <path id={pathId} d={ringPath} />
          </defs>
          <text className="fill-white font-serif text-[10.5px] italic">
            <textPath
              href={`#${pathId}`}
              textLength={circumference}
              lengthAdjust="spacing"
            >
              {/* Non-breaking, so the gap where the ring meets itself survives. */}
              {`${t('bookRing')} ·\u00a0`}
            </textPath>
          </text>
        </svg>
      )}
      <span
        className={`grid place-items-center rounded-full border border-gold shadow-[0_0_6px_1px_var(--color-gold),0_0_18px_6px_color-mix(in_srgb,var(--color-gold)_55%,transparent)] px-1 text-center leading-relaxed font-normal tracking-[0.3em] uppercase backdrop-blur-sm transition-colors duration-700 group-hover:border-ivory group-focus-visible:border-ivory ${core}`}
      >
        {/* Balances the trailing letter spacing so the capitals stay centred. */}
        <span className="pl-[0.3em]">{t('book')}</span>
      </span>
    </a>
  )
}
