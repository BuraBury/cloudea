import { useIdle } from '../hooks/useIdle.ts'
import ArrowIcon from './icons/ArrowIcon.tsx'

const idleDelay = 5000

export default function ScrollHint() {
  const idle = useIdle(idleDelay)

  return (
    <div
      className={`absolute bottom-14 left-1/2 origin-left rotate-90 transition-opacity duration-500 motion-safe:animate-[stretch_1.4s_ease-in-out_infinite_alternate] ${idle ? '' : 'opacity-0'}`}
    >
      <ArrowIcon />
    </div>
  )
}
