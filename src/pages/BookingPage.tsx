import { useHydrated, useLocation } from '@tanstack/react-router'
import { useState } from 'react'
import BookingForm from '../components/booking/BookingForm.tsx'
import Header from '../components/Header.tsx'
import VisitSent from '../components/booking/VisitSent.tsx'
import { useSession } from '../hooks/useSession.ts'
import { presetSelection } from '../lib/bookingRules.ts'
import { signOut } from '../lib/signIn.ts'
import type { SavedVisit } from '../lib/visitRules.ts'

function Booking({ onSent }: { onSent: (visit: SavedVisit) => void }) {
    const { search } = useLocation()
    const hydrated = useHydrated()
    const session = useSession()

    return (
        <BookingForm
            // The prerendered page knows no preset.
            preset={hydrated ? presetSelection(search) : {}}
            session={session}
            onSent={onSent}
        />
    )
}

export default function BookingPage() {
    const [visit, setVisit] = useState<SavedVisit>()
    const finish = (sent: SavedVisit) => {
        setVisit(sent)
        void signOut()
    }

    return (
        <>
            <Header hasBookingLink={false} />
            <main className="sliding-page pt-32 pb-section">
                {visit ? <VisitSent visit={visit} /> : <Booking onSent={finish} />}
            </main>
        </>
    )
}
