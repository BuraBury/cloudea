import { ScriptOnce } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { startPearlAnimation } from '../lib/pearlAnimation.ts'

type Props = { fit?: 'screen' | 'parent' }

export default function PearlBackground({ fit = 'screen' }: Props) {
    const canvas = useRef<HTMLCanvasElement>(null)

    useEffect(() => startPearlAnimation(canvas.current!), [])

    return (
        <div aria-hidden="true" className="pearl absolute inset-0 -z-10 overflow-hidden">
            {/* The pattern scales with the canvas height, so small areas look zoomed in at screen height. */}
            <canvas
                ref={canvas}
                suppressHydrationWarning
                className={`absolute top-1/2 min-h-full w-full -translate-y-1/2 ${fit === 'screen' ? 'h-svh' : 'h-full'}`}
            />
            <ScriptOnce>
                {`(${startPearlAnimation})(document.currentScript.previousElementSibling)`}
            </ScriptOnce>
        </div>
    )
}
