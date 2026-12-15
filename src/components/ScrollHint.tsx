import { useScrollHint } from '../hooks/useScrollHint.ts'
import ArrowIcon from './icons/ArrowIcon.tsx'

export default function ScrollHint() {
    const visible = useScrollHint()

    return (
        <div
            className={`absolute bottom-14 left-1/2 origin-left rotate-90 transition-opacity duration-500 motion-safe:animate-[stretch_1.4s_ease-in-out_infinite_alternate] ${visible ? '' : 'opacity-0'}`}
        >
            <ArrowIcon />
        </div>
    )
}
