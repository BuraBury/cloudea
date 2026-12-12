import { useLayoutEffect, useRef, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import MenuIcon from './MenuIcon.tsx'

type Props = ComponentProps<'dialog'> & { onDismiss: () => void }

export default function Dialog({ onDismiss, children, ...props }: Props) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    // Otherwise the close button opens with a visible focus ring.
    dialog.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      onCancel={onDismiss}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-auto has-[figure]:overflow-hidden bg-night p-6 text-white outline-none!"
      {...props}
    >
      <div className="-mt-3.5 -mr-3 flex justify-end">
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('nav.close')}
          className="grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:text-muted"
        >
          <MenuIcon open />
        </button>
      </div>
      {children}
    </dialog>
  )
}
