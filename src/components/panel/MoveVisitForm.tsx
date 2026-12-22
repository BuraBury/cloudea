import { useState, type RefObject } from 'react'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { useVisitStart } from '../../hooks/useVisitStart.ts'
import { salonMinutes } from '../../lib/calendarRules.ts'
import { changeVisit } from '../../lib/panel.ts'
import type { ChangeResult } from '../../lib/panelCalendar.ts'
import { dayOf, type PanelVisit } from '../../lib/panelRules.ts'
import CalendarForm from './CalendarForm.tsx'
import TimeTaken from './TimeTaken.tsx'
import VisitStartFields from './VisitStartFields.tsx'

function Refusal({ problem, inTheWay }: ChangeResult) {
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
    const [isSending, setIsSending] = useState(false)
    const [failure, setFailure] = useState<ChangeResult>()
    const [mistake, setMistake] = useState<string>()

    const forgetRefusal = () => {
        setFailure(undefined)
        setMistake(undefined)
    }
    const save = async () => {
        if (Date.parse(start) === Date.parse(visit.start)) {
            return setMistake('Wybierz inny dzień albo godzinę.')
        }
        if (Date.parse(start) <= Date.now()) return setMistake('Ten czas już minął.')

        setIsSending(true)
        const result = await changeVisit({ change: 'move', id: visit.id, start })
        setIsSending(false)
        if (!result.problem) return onSaved()
        setFailure(result)
        onFailed()
    }

    return (
        <CalendarForm
            title={title}
            heading="Przenieś wizytę"
            submitLabel="Przenieś"
            isSending={isSending}
            refusal={mistake ?? (failure && <Refusal {...failure} />)}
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
                <p>
                    {visit.email
                        ? 'Klientka dostanie e-mail z nowym terminem.'
                        : 'Klientka nie podała adresu e-mail. Daj jej znać telefonicznie.'}
                </p>
            </div>
        </CalendarForm>
    )
}
