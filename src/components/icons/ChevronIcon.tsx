export default function ChevronIcon({ className = '' }: { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`size-3 ${className}`}
        >
            <path d="M1.5 4L6 8.5 10.5 4" />
        </svg>
    )
}
