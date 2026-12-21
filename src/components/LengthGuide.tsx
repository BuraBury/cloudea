import { useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { lengths } from '../data/services.ts'
import IconButton from './IconButton.tsx'
import CloseIcon from './icons/CloseIcon.tsx'
import LengthDiagram from './LengthDiagram.tsx'

export default function LengthGuide() {
    const { t } = useTranslation()
    const dialog = useRef<HTMLDialogElement>(null)
    const headingId = useId()

    const open = () => {
        dialog.current!.showModal()
        // Otherwise the close button opens with a visible focus ring.
        dialog.current!.focus()
    }
    const close = () => dialog.current!.close()

    return (
        <>
            <button
                type="button"
                aria-haspopup="dialog"
                onClick={open}
                className="text-link cursor-pointer py-2.5"
            >
                {t('services.lengthGuide.open')}
            </button>
            <dialog
                ref={dialog}
                tabIndex={-1}
                aria-labelledby={headingId}
                onClick={(event) => {
                    // The content covers the whole dialog, so only the backdrop hits it directly.
                    if (event.target === event.currentTarget) close()
                }}
                className="fading-overlay m-auto max-h-[calc(100dvh-2*var(--spacing-gutter))] w-[calc(100%-2*var(--spacing-gutter))] max-w-md overflow-y-auto overscroll-contain rounded-xs bg-beige text-brown outline-none! backdrop:bg-dark-brown/70"
            >
                <div className="grid gap-5 p-gutter">
                    <div className="flex items-center justify-between gap-4">
                        <h2 id={headingId} className="text-2xl font-medium text-balance">
                            {t('services.lengthGuide.heading')}
                        </h2>
                        <IconButton label={t('close')} icon={<CloseIcon />} onClick={close} />
                    </div>
                    <LengthDiagram className="max-h-[55dvh] min-h-64 w-full" />
                    <p className="text-center leading-relaxed text-balance">
                        {t('services.lengthGuide.description')}
                    </p>
                    <dl className="grid grid-cols-3 text-center">
                        {lengths.map((size) => (
                            <div key={size} className="border-grey not-first:border-l">
                                <dt className="text-xl font-medium">{size}</dt>
                                <dd>{t(`services.lengthGuide.range.${size}`)}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </dialog>
        </>
    )
}
