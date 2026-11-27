import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type Props = { label: string; onClose: () => void; children: ReactNode }

/** Full-screen layer. The native dialog handles focus and the Escape key. */
export default function Dialog({ label, onClose, children }: Props) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-auto bg-cream p-6 text-ink"
    >
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer text-sm tracking-widest uppercase"
        >
          {t('nav.close')}
        </button>
      </div>
      {children}
    </dialog>
  )
}
