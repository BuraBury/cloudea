import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import galaxy from '../assets/gallery/galaxy.webp'

type Props = { isHidden?: boolean; children: ReactNode }

export default function BookingBand({ isHidden, children }: Props) {
    const { t } = useTranslation()

    return (
        <div hidden={isHidden} className="grid bg-blue md:grid-cols-2">
            <div className="min-w-0 px-gutter py-section md:pr-0">
                <div className="mx-auto max-w-2xl md:mr-0 md:pr-8 lg:pr-16 md:max-w-[calc(var(--container-2xl)/2)] lg:max-w-[calc(var(--container-page)/2)]">
                    {children}
                </div>
            </div>
            <div className="relative max-md:aspect-4/3">
                <img
                    src={galaxy}
                    alt={t('gallery.photo.galaxy')}
                    width={1280}
                    height={1280}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover object-[65%_14%]"
                />
            </div>
        </div>
    )
}
