import { useTranslation } from 'react-i18next'
import { booksyUrls, whatsappLink } from '../data/links.ts'
import { useLanguage } from './useLanguage.ts'

export function useBookingLinks() {
    const { t } = useTranslation()
    const language = useLanguage()

    return {
        booksy: booksyUrls[language],
        whatsapp: whatsappLink(t('booking.whatsappMessage')),
    }
}
