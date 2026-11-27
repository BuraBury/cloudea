/** Stands in for a photo until the real ones arrive. */
export default function Placeholder({
  label,
  className = '',
}: {
  label: string
  className?: string
}) {
  return (
    <div
      className={`flex items-end bg-linear-to-b from-taupe/25 to-taupe/60 p-3 text-xs ${className}`}
    >
      {label}
    </div>
  )
}
