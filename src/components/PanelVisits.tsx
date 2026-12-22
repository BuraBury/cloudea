import { useEffect, useRef, useState } from 'react'
import { useNow } from '../hooks/useNow.ts'
import { useVisitPeriod } from '../hooks/useVisitPeriod.ts'
import type { AnswerResult, PanelVisit, RequestAnswer } from '../lib/panelRules.ts'
import { mainButton } from './buttonLooks.ts'
import PanelDays from './PanelDays.tsx'
import PanelRequest from './PanelRequest.tsx'

function BooksyReminder({ visit }: { visit: PanelVisit }) {
    const { day, hours } = useVisitPeriod(visit)

    return (
        <>
            <span className="block font-medium">Wizyta potwierdzona</span>
            Zablokuj teraz ten czas w Booksy: {day}, {hours}.
        </>
    )
}

const problemTexts = {
    notWaiting: 'Ta prośba nie czeka już na odpowiedź.',
    other: 'Nie udało się zapisać odpowiedzi. Spróbuj ponownie.',
}

type Outcome =
    | { kind: 'confirmed'; visit: PanelVisit }
    | { kind: 'declined' }
    | { kind: 'problem'; problem: keyof typeof problemTexts }

function outcomeOf(
    request: PanelVisit,
    answer: RequestAnswer,
    problem: AnswerResult['problem'],
): Outcome {
    if (problem) {
        return { kind: 'problem', problem: problem === 'notWaiting' ? problem : 'other' }
    }
    return answer.answer === 'confirm'
        ? { kind: 'confirmed', visit: { ...request, minutes: answer.minutes } }
        : { kind: 'declined' }
}

function OutcomeNote({ outcome, onClose }: { outcome: Outcome; onClose: () => void }) {
    const note = useRef<HTMLDivElement>(null)

    useEffect(() => {
        note.current?.scrollIntoView({ block: 'center' })
        note.current?.focus({ preventScroll: true })
    }, [outcome])

    return (
        <div ref={note} tabIndex={-1} className="mb-10 rounded-xs bg-blue p-5 outline-hidden">
            <p className="mb-4 leading-snug">
                {outcome.kind === 'confirmed' && <BooksyReminder visit={outcome.visit} />}
                {outcome.kind === 'declined' && 'Prośba odrzucona. Termin jest znowu wolny.'}
                {outcome.kind === 'problem' && problemTexts[outcome.problem]}
            </p>
            <button type="button" onClick={onClose} className={mainButton}>
                {outcome.kind === 'confirmed' ? 'Zablokowane' : 'OK'}
            </button>
        </div>
    )
}

const byDeadline = (one: PanelVisit, other: PanelVisit) =>
    Date.parse(one.expiresAt!) - Date.parse(other.expiresAt!)

export default function PanelVisits({
    visits,
    onChange,
}: {
    visits: PanelVisit[]
    onChange: () => void
}) {
    const now = useNow()
    const [outcome, setOutcome] = useState<Outcome>()
    const requests = visits.filter(({ status }) => status === 'requested').sort(byDeadline)

    return (
        <div className="mt-8 max-w-xl">
            {outcome && <OutcomeNote outcome={outcome} onClose={() => setOutcome(undefined)} />}
            <h2 className="spaced">Do odpowiedzi</h2>
            {requests.length === 0 && <p className="mt-3">Nie ma nowych próśb.</p>}
            {requests.map((request) => (
                <PanelRequest
                    key={request.id}
                    request={request}
                    now={now}
                    onAnswered={(answer, problem) => {
                        setOutcome(outcomeOf(request, answer, problem))
                        onChange()
                    }}
                />
            ))}
            <h2 className="spaced mt-section">Kalendarz</h2>
            {visits.length === 0 && <p className="mt-3">Nie ma nadchodzących wizyt.</p>}
            <PanelDays visits={visits} />
        </div>
    )
}
