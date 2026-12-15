import ArrowIcon from './icons/ArrowIcon.tsx'

export default function SlidingArrow({ className = '' }: { className?: string }) {
    return (
        <span
            className={`transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none ${className}`}
        >
            <ArrowIcon />
        </span>
    )
}
