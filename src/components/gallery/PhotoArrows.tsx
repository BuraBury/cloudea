import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import IconButton from '../IconButton.tsx'
import ArrowIcon from '../icons/ArrowIcon.tsx'

type Props = {
    onMove: (step: 1 | -1) => void
    atStart?: boolean
    atEnd?: boolean
    children?: ReactNode
}

export default function PhotoArrows({ onMove, atStart, atEnd, children }: Props) {
    const { t } = useTranslation()

    return (
        <div className="flex items-center justify-center gap-4">
            <IconButton
                label={t('gallery.previous')}
                icon={<ArrowIcon direction="left" />}
                onClick={() => onMove(-1)}
                disabled={atStart}
            />
            {children}
            <IconButton
                label={t('gallery.next')}
                icon={<ArrowIcon />}
                onClick={() => onMove(1)}
                disabled={atEnd}
            />
        </div>
    )
}
