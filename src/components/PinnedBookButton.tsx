import { useEffect, useState } from 'react'
import BookButton from './BookButton.tsx'

export default function PinnedBookButton() {
  const [atContact, setAtContact] = useState(false)

  // The contact section has its own button, so the pinned one steps aside there
  // instead of covering the contact details.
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

  if (atContact) return null

  return (
    <div className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 md:inset-x-auto md:right-8 md:bottom-8">
      <BookButton className="shadow-lg md:hidden" />
      <BookButton shape="round" className="max-md:hidden" />
    </div>
  )
}
