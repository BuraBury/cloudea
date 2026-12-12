import { useEffect, useRef } from 'react'
import { startPearlAnimation } from '../lib/pearlAnimation.ts'

export default function PearlBackground() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => startPearlAnimation(canvas.current!), [])

  return (
    <div
      aria-hidden="true"
      className="pearl absolute inset-0 -z-10 overflow-hidden"
    >
      {/* As tall as the screen everywhere, as the pattern scales with its height. */}
      <canvas
        ref={canvas}
        className="absolute top-1/2 h-svh min-h-full w-full -translate-y-1/2"
      />
    </div>
  )
}
