type Props = { className?: string; plusClassName: string }

export default function PlusMinusIcon({ className = '', plusClassName }: Props) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            className={`size-3 ${className}`}
        >
            <path d="M1 6h10" />
            <path d="M6 1v10" className={plusClassName} />
        </svg>
    )
}
