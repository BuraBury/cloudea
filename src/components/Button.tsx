import type { ReactNode } from 'react'

type Props = {
  href: string
  text: string
  icon?: ReactNode
  variant?: keyof typeof variants
}

const variants = {
  underlined: 'border-b border-current py-2.5 max-sm:*:hidden',
  filled:
    'h-14 rounded-xs bg-beige px-7 text-dark-brown transition-colors duration-300 hover:bg-blue outline-beige',
}

export default function Button({
  href,
  text,
  icon,
  variant = 'underlined',
}: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`group inline-flex items-center gap-2 whitespace-nowrap md:gap-4 ${variants[variant]}`}
    >
      {text}
      {icon && (
        <span className="max-xs:hidden transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
          {icon}
        </span>
      )}
    </a>
  )
}
