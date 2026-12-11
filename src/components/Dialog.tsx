import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { prefersReducedMotion } from '../hooks/useReducedMotion.ts'
import MenuIcon, { menuIconSeconds } from './MenuIcon.tsx'

type Props = { label: string; onClose: () => void; children: ReactNode }

export default function Dialog({ label, onClose, children }: Props) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(onClose, menuIconSeconds * 1000)
    return () => clearTimeout(timer)
  }, [closing, onClose])

  const close = () => {
    if (prefersReducedMotion()) onClose()
    else setClosing(true)
  }

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      // Otherwise the close button opens with a visible focus ring.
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
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-auto has-[figure]:overflow-hidden bg-night p-6 text-white outline-none!"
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
