import { useInView } from '../hooks/useInView.ts'
import { usePastFirstScreen } from '../hooks/usePastFirstScreen.ts'
import BookButton from './BookButton.tsx'

const mostlyVisible = { threshold: 0.4 }

export default function PinnedBookButton() {
  const pastHero = usePastFirstScreen()
  const atContact = useInView('kontakt', mostlyVisible)

  return (
    <div
      className={`fixed right-[max(2.25rem,env(safe-area-inset-right))] bottom-[max(2.25rem,env(safe-area-inset-bottom))] z-20 transition-[opacity,visibility] duration-800 md:right-16 md:bottom-16 ${pastHero && !atContact ? '' : 'invisible opacity-0'}`}
    >
      <BookButton />
    </div>
  )
}
