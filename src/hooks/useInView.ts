import { useEffect, useState } from 'react'

export function useInView(id: string, options: IntersectionObserverInit) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      options,
    )
    observer.observe(document.getElementById(id)!)
    return () => observer.disconnect()
  }, [id, options])

  return inView
}
