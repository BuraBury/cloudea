import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNow } from '../hooks/useNow.ts'
import { useVisitPeriod } from '../hooks/useVisitPeriod.ts'
import type { AnswerResult, PanelVisit, RequestAnswer } from '../lib/panelRules.ts'
import { mainButton } from './buttonLooks.ts'
import PanelDays from './PanelDays.tsx'
import PanelRequest from './PanelRequest.tsx'

type NoteProps = { button: string; onClose: () => void; children: ReactNode }

function Note({ button, onClose, children }: NoteProps) {
    return (
        <div className="rounded-xs bg-blue p-5">
            <p className="mb-4 leading-snug">{children}</p>
            <button type="button" onClick={onClose} className={mainButton}>
                {button}
            </button>
        </div>
    )
}

function BooksyReminder({ visit, onClose }: { visit: PanelVisit; onClose: () => void }) {
    const { day, hours } = useVisitPeriod(visit)

    return (
        <Note button="Zablokowane" onClose={onClose}>
            <span className="block font-medium wrap-anywhere">
                Wizyta potwierdzona: {visit.name}
            </span>
            Zablokuj teraz ten czas w Booksy: {day}, {hours}.
        </Note>
    )
}

const noteTexts = {
    declined: 'Prośba odrzucona. Termin jest znowu wolny.',
    notWaiting: 'Ta prośba nie czeka już na odpowiedź.',
    unknown:
        'Nie wiadomo, czy odpowiedź się zapisała. Jeśli prośba nadal czeka, odpowiedz jeszcze raz.',
}

function noteAfter({ answer }: RequestAnswer, problem: AnswerResult['problem']) {
    if (problem) return problem === 'notWaiting' ? problem : 'unknown'
    return answer === 'decline' ? 'declined' : undefined
}

const byDeadline = (one: PanelVisit, other: PanelVisit) =>
    Date.parse(one.expiresAt!) - Date.parse(other.expiresAt!)

type Props = {
    visits: PanelVisit[]
    onAnswer: (answer: RequestAnswer) => void
    onReload: () => void
}

export default function PanelVisits({ visits, onAnswer, onReload }: Props) {
    const now = useNow()
    const notes = useRef<HTMLDivElement>(null)
    const [answerCount, setAnswerCount] = useState(0)
    const [note, setNote] = useState<keyof typeof noteTexts>()
    // Also the ones whose answer got lost: the calendar shows whether they were confirmed.
    const [idsToBlock, setIdsToBlock] = useState<number[]>([])
    const requests = visits.filter(({ status }) => status === 'requested').sort(byDeadline)
    const visitsToBlock = visits.filter(
        ({ id, status }) => status === 'confirmed' && idsToBlock.includes(id),
    )

    useEffect(() => {
        if (answerCount === 0) return
        notes.current?.scrollIntoView({ block: 'center' })
        notes.current?.focus({ preventScroll: true })
    }, [answerCount])

    const finish = (answer: RequestAnswer, problem: AnswerResult['problem']) => {
        onReload()
        if (problem === 'timeTaken') return
        if (!problem) onAnswer(answer)
        if (answer.answer === 'confirm') setIdsToBlock((ids) => [...ids, answer.id])
        setNote(noteAfter(answer, problem))
        setAnswerCount((count) => count + 1)
    }
    const close = (change: () => void) => {
        change()
        notes.current?.focus({ preventScroll: true })
    }

    return (
        <div className="mt-8 max-w-xl">
            <div
                ref={notes}
                tabIndex={-1}
                role="group"
                aria-label="Powiadomienia"
                className="grid gap-4 outline-hidden not-empty:mb-10"
            >
                {note && (
                    <Note button="OK" onClose={() => close(() => setNote(undefined))}>
                        {noteTexts[note]}
                    </Note>
                )}
                {visitsToBlock.map((visit) => (
                    <BooksyReminder
                        key={visit.id}
                        visit={visit}
                        onClose={() =>
                            close(() => setIdsToBlock((ids) => ids.filter((id) => id !== visit.id)))
                        }
                    />
                ))}
            </div>
            <h2 className="spaced">Do odpowiedzi</h2>
            {requests.length === 0 && <p className="mt-3">Nie ma nowych próśb.</p>}
            {requests.map((request) => (
                <PanelRequest key={request.id} request={request} now={now} onAnswered={finish} />
            ))}
            <h2 className="spaced mt-section">Kalendarz</h2>
            {visits.length === 0 && <p className="mt-3">Nie ma nadchodzących wizyt.</p>}
            <PanelDays visits={visits} />
        </div>
    )
}
