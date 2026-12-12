type Props = { direction?: 'left' | 'right' }

export default function ArrowIcon({ direction = 'right' }: Props) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-3 w-7 ${direction === 'left' ? 'rotate-180' : ''}`}
    >
      <path d="M1 6h26M22 1l5 5-5 5" />
    </svg>
  )
}
