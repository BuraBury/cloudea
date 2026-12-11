import { useEffect, useState } from 'react'

export function useInView(id: string, threshold: number) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const target = document.getElementById(id)
    if (!target) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [id, threshold])

  return inView
}
