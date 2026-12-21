import { useHydrated, useLocation } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import BookingForm from '../components/BookingForm.tsx'
import Header from '../components/Header.tsx'
import PrivacyLink from '../components/PrivacyLink.tsx'
import { presetSelection } from '../lib/bookingRules.ts'

export default function BookingPage() {
    const { t } = useTranslation()
    const { search } = useLocation()
    const hydrated = useHydrated()

    return (
        <>
            <Header />
            <main className="px-gutter pt-32 pb-section">
                <div className="page-width max-lg:max-w-2xl">
                    <h1 className="text-heading font-medium text-balance">
                        {t('bookingForm.heading')}
                    </h1>
                    <p className="mt-4 leading-relaxed">{t('bookingForm.intro')}</p>
                    <p className="mt-2">
                        <PrivacyLink />
                    </p>
                    {/* The prerendered page knows no preset, so the form starts over with it. */}
                    <BookingForm
                        key={String(hydrated)}
                        preset={hydrated ? presetSelection(search) : {}}
                    />
                </div>
            </main>
        </>
    )
}
