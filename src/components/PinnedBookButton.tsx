import { AnimatePresence, m } from 'motion/react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import BookButton from './BookButton.tsx'

const onScroll = (onChange: () => void) => {
  addEventListener('scroll', onChange, { passive: true })
  return () => removeEventListener('scroll', onChange)
}
const isPastHero = () => window.scrollY > window.innerHeight / 2

export default function PinnedBookButton() {
  const [atContact, setAtContact] = useState(false)
  const pastHero = useSyncExternalStore(onScroll, isPastHero, () => false)
  const reduced = useReducedMotion()

  useEffect(() => {
    const target = document.getElementById('kontakt')
    if (!target) return
    const observer = new IntersectionObserver(
      ([entry]) => setAtContact(entry.isIntersecting),
      { threshold: 0.4 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  return (
    <AnimatePresence>
      {pastHero && !atContact && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.8, ease: 'easeOut' }}
          className="fixed right-[max(2.25rem,env(safe-area-inset-right))] bottom-[max(2.25rem,env(safe-area-inset-bottom))] z-20 md:right-16 md:bottom-16"
        >
          <BookButton />
        </m.div>
      )}
    </AnimatePresence>
  )
}
