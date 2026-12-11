import { AnimatePresence, m } from 'motion/react'
import { useInView } from '../hooks/useInView.ts'
import { usePastFirstScreen } from '../hooks/usePastFirstScreen.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import BookButton from './BookButton.tsx'

export default function PinnedBookButton() {
  const pastHero = usePastFirstScreen()
  const atContact = useInView('kontakt', 0.4)
  const reduced = useReducedMotion()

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
