export default function WarningIcon({ className = '' }: { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`size-5 ${className}`}
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 7v6.2M12 16.8v.01" />
        </svg>
    )
}
