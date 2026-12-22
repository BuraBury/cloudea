import { useState, type ReactNode, type RefObject } from 'react'
import { useSending } from '../../hooks/useSending.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { useVisitStart } from '../../hooks/useVisitStart.ts'
import { salonMinutes } from '../../lib/calendarRules.ts'
import { changeVisit } from '../../lib/panel.ts'
import type { ChangeResult } from '../../lib/panelCalendar.ts'
import { dayOf, type PanelVisit } from '../../lib/panelRules.ts'
import CalendarForm from './CalendarForm.tsx'
import { callTheClient, timePassed } from './panelTexts.ts'
import TimeTaken from './TimeTaken.tsx'
import VisitStartFields from './VisitStartFields.tsx'

function refusalFor({ problem, inTheWay }: ChangeResult) {
    if (problem === 'timeTaken') {
        return <TimeTaken refusal="Nie przeniesiono wizyty" inTheWay={inTheWay} />
    }
    if (problem === 'notFound') return 'Tej wizyty nie można już przenieść.'
    return 'Nie wiadomo, czy wizyta się przeniosła. Sprawdź kalendarz i spróbuj ponownie.'
}

type Props = {
    title: RefObject<HTMLHeadingElement | null>
    visit: PanelVisit
    onSaved: () => void
    onFailed: () => void
    onCancel: () => void
}

export default function MoveVisitForm({ title, visit, onSaved, onFailed, onCancel }: Props) {
    const visitStart = useVisitStart(dayOf(visit), salonMinutes(Date.parse(visit.start)))
    const { start } = visitStart
    const current = useVisitPeriod(visit)
    const chosen = useVisitPeriod({ start, minutes: visit.minutes })
    const { isSending, sending } = useSending()
    const [refusal, setRefusal] = useState<ReactNode>()

    const forgetRefusal = () => setRefusal(undefined)
    const save = async () => {
        if (Date.parse(start) === Date.parse(visit.start)) {
            return setRefusal('Wybierz inny dzień albo godzinę.')
        }
        if (Date.parse(start) <= Date.now()) return setRefusal(timePassed)

        const result = await sending(changeVisit({ change: 'move', id: visit.id, start }))
        if (!result.problem) return onSaved()
        setRefusal(refusalFor(result))
        onFailed()
    }

    return (
        <CalendarForm
            title={title}
            heading="Przenieś wizytę"
            submitLabel="Przenieś"
            isSending={isSending}
            refusal={refusal}
            onSubmit={() => void save()}
            onCancel={onCancel}
        >
            <p className="leading-snug">
                <span className="font-medium wrap-anywhere">{visit.name}</span>
                <span className="block">
                    Teraz: {current.day}, {current.hours}
                </span>
            </p>
            <VisitStartFields visitStart={visitStart} onChange={forgetRefusal} />
            <div className="leading-snug">
                <p aria-live="polite" className="font-medium">
                    Nowy termin: {chosen.day}, {chosen.hours}
                </p>
                <p>{visit.email ? 'Klientka dostanie e-mail z nowym terminem.' : callTheClient}</p>
            </div>
        </CalendarForm>
    )
}
