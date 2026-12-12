import type { ReactNode } from 'react'

type Props = { href: string; text: string; icon?: ReactNode }

export default function Button({ href, text, icon }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2 border-b border-current py-2.5 whitespace-nowrap md:gap-4"
    >
      {text}
      {icon && (
        <span className="max-[22rem]:hidden transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
          {icon}
        </span>
      )}
    </a>
  )
}
