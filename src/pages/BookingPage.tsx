import { useHydrated, useLocation } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import BookingColumn from '../components/BookingColumn.tsx'
import BookingForm from '../components/BookingForm.tsx'
import Header from '../components/Header.tsx'
import { useSession } from '../hooks/useSession.ts'
import { presetSelection } from '../lib/bookingRules.ts'

export default function BookingPage() {
    const { t } = useTranslation()
    const { search } = useLocation()
    const hydrated = useHydrated()
    const session = useSession()

    return (
        <>
            <Header />
            <main className="pt-32 pb-section">
                <BookingColumn>
                    <h1 className="text-heading font-medium text-balance">
                        {t('bookingForm.heading')}
                    </h1>
                    <p className="mt-4 leading-relaxed">{t('bookingForm.intro')}</p>
                </BookingColumn>
                {/* The prerendered page knows no preset, so the form starts over with it. */}
                <BookingForm
                    key={String(hydrated)}
                    preset={hydrated ? presetSelection(search) : {}}
                    session={session}
                />
            </main>
        </>
    )
}
