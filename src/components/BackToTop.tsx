import { useTranslation } from 'react-i18next'
import IconButton from './IconButton.tsx'
import ArrowIcon from './icons/ArrowIcon.tsx'

export default function BackToTop() {
    const { t } = useTranslation()

    return (
        <div className="pointer-events-none absolute right-gutter bottom-0 flex h-[calc(100%-200svh)] items-end">
            <IconButton
                href="#top"
                label={t('care.backToTop')}
                icon={<ArrowIcon direction="up" />}
                className="glass pointer-events-auto sticky bottom-5 -outline-offset-4"
            />
        </div>
    )
}
