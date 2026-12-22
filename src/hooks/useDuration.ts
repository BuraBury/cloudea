import { useTranslation } from 'react-i18next'
import { formatDuration } from '../lib/formats.ts'

export function useDuration(minutes: number) {
    const { i18n } = useTranslation()
    return formatDuration(i18n.language, minutes)
}
