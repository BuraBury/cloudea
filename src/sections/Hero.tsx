import { motion, useTransform } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import Specks from '../components/Specks.tsx'
import portrait from '../assets/portrait.webp'
import { useSectionProgress, useShift } from '../hooks/useScrollMotion.ts'

export default function Hero() {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref, ['start start', 'end start'])
  const left = useShift(progress, 0, -40, { unit: 'vw' })
  const right = useShift(progress, 0, 40, { unit: 'vw' })
  // Only ever moves down, so the cut-off edge of the photo stays hidden.
  const photo = useShift(progress, 0, 160)
  // Appears with the first bit of scrolling. Until then the foot of the section
  // is the foot of the screen, so there is no edge to hide. A function, because
  // the range form is handed to the browser's own scroll animation, which left
  // the fade partly visible before any scrolling.
  const fade = useTransform(progress, (p) => Math.min(1, p / 0.12))

  return (
    <section
      ref={ref}
      id="start"
      className="hero relative isolate h-svh min-h-144 overflow-hidden"
    >
      <Specks />
      {/* One composition at every size, set out in index.css: the name behind
          the portrait, the tagline in front of it, below the face. */}
      <h1 className="font-display text-brown">
        <motion.span style={{ x: left }} className="hero-name">
          {t('brand.name')}
        </motion.span>
        <motion.span style={{ x: right }} className="hero-tagline z-10">
          {t('brand.tagline')}
        </motion.span>
      </h1>
      <motion.img
        style={{ y: photo }}
        src={portrait}
        alt={t('hero.photoAlt')}
        width={1122}
        height={1402}
        fetchPriority="high"
        className="hero-photo"
      />
      {/* Melts the photo and the glow into the next section. It sits under the
          tagline, so the lettering stays crisp. */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: fade }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-5 h-[35svh] bg-linear-to-t from-cream from-5% to-transparent"
      />
    </section>
  )
}
