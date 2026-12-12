import { useInView } from '../hooks/useInView.ts'
import { usePastFirstScreen } from '../hooks/usePastFirstScreen.ts'
import BookButton from './BookButton.tsx'

const mostlyVisible = { threshold: 0.4 }

export default function PinnedBookButton() {
  const pastHero = usePastFirstScreen()
  const atContact = useInView('kontakt', mostlyVisible)

  return (
    <div
      // Ends where the price rows do: a centred 64rem column with 1.25rem margins.
      className={`fixed right-[max(1.25rem,50%-32rem)] bottom-[max(2.25rem,env(safe-area-inset-bottom))] z-20 transition-[opacity,visibility] duration-800 md:bottom-16 ${pastHero && !atContact ? '' : 'invisible opacity-0'}`}
    >
      <BookButton />
    </div>
  )
}
