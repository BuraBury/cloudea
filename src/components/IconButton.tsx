import type { ReactNode } from 'react'

type Props = {
  label: string
  icon: ReactNode
  onClick: () => void
  disabled?: boolean
}

export default function IconButton({
  label,
  icon,
  onClick,
  disabled = false,
}: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-12 cursor-pointer place-items-center rounded-xs border border-current transition duration-300 enabled:hover:text-blue disabled:cursor-default disabled:opacity-30"
    >
      {icon}
    </button>
  )
}
