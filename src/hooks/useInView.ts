import { useEffect, useState } from 'react'

export function useInView(id: string, rootMargin: string, initial: boolean) {
  const [inView, setInView] = useState(initial)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin },
    )
    observer.observe(document.getElementById(id)!)
    return () => observer.disconnect()
  }, [id, rootMargin])

  return inView
}
