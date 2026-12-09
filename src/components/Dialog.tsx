import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import MenuIcon, { menuIconSeconds } from './MenuIcon.tsx'

type Props = { label: string; onClose: () => void; children: ReactNode }

/** Full-screen layer. The native dialog handles focus and the Escape key. */
export default function Dialog({ label, onClose, children }: Props) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  const [closing, setClosing] = useState(false)

  // Gives the X time to turn back into the menu lines before the layer goes.
  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(onClose, menuIconSeconds * 1000)
    return () => clearTimeout(timer)
  }, [closing, onClose])

  const close = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) onClose()
    else setClosing(true)
  }

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      // Otherwise the close button is focused and shows its focus ring as soon
      // as the layer opens. Keyboard users still get the ring after Tab.
      dialog.focus()
    }
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      tabIndex={-1}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-auto has-[figure]:overflow-hidden bg-night p-6 text-ivory outline-none!"
    >
      <div className="-mt-3.5 -mr-3 flex justify-end">
        <button
          type="button"
          onClick={close}
          aria-label={t('nav.close')}
          className="grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:text-muted"
        >
          <MenuIcon open={!closing} from="closed" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
