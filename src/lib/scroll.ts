import { animate } from 'motion/react'
import { useSyncExternalStore } from 'react'

/** How long every jump to a section takes, however far it goes. */
const seconds = 0.9

// Any scrolling, tapping or key press of the visitor's own stops a jump.
const interruptions = ['wheel', 'touchstart', 'pointerdown', 'keydown']

let current: { stop: () => void } | undefined

// Whether a jump is under way, for parts of the page that show themselves
// differently while it passes them.
let jumping = false
const listeners = new Set<() => void>()
function setJumping(value: boolean) {
  jumping = value
  for (const listener of listeners) listener()
}

/** True while a jump to a section is scrolling the page. */
export function useJumping() {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange)
      return () => listeners.delete(onChange)
    },
    () => jumping,
  )
}

/**
 * The stretches of scrolling in which the screen holds still, marked with
 * `data-jump-skip` on an element: from its top reaching the top of the screen
 * until its bottom reaches the bottom. Jumps pass over them in no time.
 */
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

/**
 * Scrolls to the section with this id in the same time from anywhere on the
 * page. The browser's own smooth scrolling takes longer the further it goes,
 * and a jump would otherwise sit on the pinned reasons circle while the page
 * scrolled through its track, so the still stretches are passed over and the
 * time goes to the parts of the page that move. Visitors who prefer reduced
 * motion jump straight there.
 */
export function scrollToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return

  // Leave room for the fixed header, as the page's scroll-padding does.
  const padding =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  // A pinned (sticky) section reports where it is pinned, not where it sits
  // in the page, so it is measured by the block that holds it, which starts
  // where it does.
  const sticky = getComputedStyle(target).position === 'sticky'
  const place = (sticky && target.parentElement) || target
  const from = window.scrollY
  const to = Math.max(0, place.getBoundingClientRect().top + from - padding)

  current?.stop()
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: to, behavior: 'instant' })
    return
  }

  // The distance that is actually seen moving, and where a point along it
  // is on the page, counted up from the higher of the two ends.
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
  // "instant" overrides the page's smooth scroll-behavior for each step.
  const controls = animate(0, seen, {
    duration: seconds,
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
