import { useEffect, useState } from 'react'

export function useInView(id: string, rootMargin: string) {
  const [inView, setInView] = useState(true)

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
