import { animate } from 'motion/react'
import { useSyncExternalStore } from 'react'
import { prefersReducedMotion } from '../hooks/useReducedMotion.ts'

const jumpSeconds = 0.9

const interruptions = ['wheel', 'touchstart', 'pointerdown', 'keydown']

let current: { stop: () => void } | undefined

let jumping = false
const listeners = new Set<() => void>()
function setJumping(value: boolean) {
  jumping = value
  for (const listener of listeners) listener()
}

export function useJumping() {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange)
      return () => listeners.delete(onChange)
    },
    () => jumping,
    () => false,
  )
}

// Ranges marked data-jump-skip, where the screen holds still; jumps skip them.
function stillStretches(from: number, to: number) {
  const low = Math.min(from, to)
  const high = Math.max(from, to)
  return [...document.querySelectorAll('[data-jump-skip]')]
    .map((element) => {
      const box = element.getBoundingClientRect()
      return [
        Math.max(low, box.top + window.scrollY),
        Math.min(high, box.bottom + window.scrollY - window.innerHeight),
      ]
    })
    .filter(([start, end]) => end > start)
    .sort(([a], [b]) => a - b)
}

export function scrollToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return

  const padding =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  // A sticky element reports where it is pinned, so measure its container.
  const sticky = getComputedStyle(target).position === 'sticky'
  const place = (sticky && target.parentElement) || target
  const from = window.scrollY
  const to = Math.max(0, place.getBoundingClientRect().top + from - padding)

  current?.stop()
  if (prefersReducedMotion()) {
    window.scrollTo({ top: to, behavior: 'instant' })
    return
  }

  const skips = stillStretches(from, to)
  const low = Math.min(from, to)
  const seen =
    Math.abs(to - from) -
    skips.reduce((sum, [start, end]) => sum + end - start, 0)
  const pageAt = (distance: number) => {
    let y = low
    for (const [start, end] of skips) {
      if (distance <= start - y) break
      distance -= start - y
      y = end
    }
    return y + distance
  }

  const stop = () => {
    controls.stop()
    for (const type of interruptions) removeEventListener(type, stop)
    setJumping(false)
  }
  setJumping(true)
  // "instant" overrides the page's smooth scroll-behavior.
  const controls = animate(0, seen, {
    duration: jumpSeconds,
    ease: 'easeInOut',
    onUpdate: (distance) =>
      window.scrollTo({
        top: pageAt(to > from ? distance : seen - distance),
        behavior: 'instant',
      }),
    onComplete: stop,
  })
  for (const type of interruptions)
    addEventListener(type, stop, { passive: true })
  current = { stop }
}
