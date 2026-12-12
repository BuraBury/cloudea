import type { ComponentProps } from 'react'

export default function Sheet({
  className = '',
  children,
  ...props
}: ComponentProps<'section'>) {
  return (
    <section
      className={`relative z-10 rounded-t-[28px] border-t border-ivory/30 bg-[linear-gradient(transparent_98svh,var(--color-deep)_98svh)] shadow-[0_-50px_40px_-10px_rgb(0_0_0/0.5)] md:rounded-t-[48px] ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className="glass inset-x-0 top-0 h-svh [--glass:var(--color-deep)] [--tint:68%]"
      />
      {children}
    </section>
  )
}
