import { useEffect, useRef } from 'react'
import { startPearlAnimation } from '../lib/pearlAnimation.ts'

export default function PearlCanvas({ className = '' }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => startPearlAnimation(canvas.current!), [])

  return <canvas ref={canvas} aria-hidden="true" className={className} />
}
