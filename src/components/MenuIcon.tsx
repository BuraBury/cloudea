const line =
  'absolute top-1/2 left-1 -mt-px h-0.5 w-5 rounded-full bg-current transition-[translate,rotate] duration-350 motion-reduce:transition-none'

export default function MenuIcon({ open = false }) {
  return (
    <span aria-hidden="true" className="relative block size-7">
      <span
        className={`${line} ${open ? 'rotate-45 starting:-translate-y-1 starting:rotate-0' : '-translate-y-1'}`}
      />
      <span
        className={`${line} ${open ? '-rotate-45 starting:translate-y-1 starting:rotate-0' : 'translate-y-1'}`}
      />
    </span>
  )
}
