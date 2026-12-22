import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNow } from '../../hooks/useNow.ts'
import { sendAnswer } from '../../lib/panel.ts'
import type { PanelCalendar } from '../../lib/panelCalendar.ts'
import {
    daySummaryId,
    type AnswerResult,
    type PanelAnswer,
    type PanelVisit,
    type RequestAnswer,
} from '../../lib/panelRules.ts'
import BooksyTasks from './BooksyTasks.tsx'
import { mainButton } from '../buttonLooks.ts'
import PanelCalendarTab from './PanelCalendarTab.tsx'
import PanelMonth from './PanelMonth.tsx'
import PanelRequest from './PanelRequest.tsx'
import PanelTabs, { type PanelTab } from './PanelTabs.tsx'

const noteTexts = {
    confirmed: 'Wizyta potwierdzona. Zablokuj teraz ten czas w Booksy.',
    declined: 'Prośba odrzucona. Termin jest znowu wolny.',
    notWaiting: 'Ta prośba nie czeka już na odpowiedź.',
    unknown:
        'Nie wiadomo, czy odpowiedź się zapisała. Jeśli prośba nadal czeka, odpowiedz jeszcze raz.',
    notBlocked: 'Nie udało się zapisać, że termin jest zablokowany w Booksy. Spróbuj ponownie.',
    blocked: 'Czas jest zablokowany. Strona już go nie proponuje.',
    unblocked: 'Blokada usunięta. Termin jest znowu wolny.',
    notUnblocked: 'Nie wiadomo, czy blokada się usunęła. Sprawdź kalendarz i spróbuj ponownie.',
    hoursChanged: 'Godziny otwarcia są zmienione.',
}

function noteAfter({ answer }: RequestAnswer, problem: AnswerResult['problem']) {
    if (problem) return problem === 'notWaiting' ? problem : 'unknown'
    return answer === 'decline' ? 'declined' : 'confirmed'
}

const byDeadline = (one: PanelVisit, other: PanelVisit) =>
    Date.parse(one.expiresAt!) - Date.parse(other.expiresAt!)

type Props = {
    calendar: PanelCalendar
    onAnswer: (answer: PanelAnswer) => void
    onReload: () => void
}

export default function PanelVisits({ calendar, onAnswer, onReload }: Props) {
    const { visits } = calendar
    const now = useNow()
    const noteArea = useRef<HTMLDivElement>(null)
    const [answerCount, setAnswerCount] = useState(0)
    const [tab, setTab] = useState('requests')
    const [note, setNote] = useState<keyof typeof noteTexts>()
    const requests = visits.filter(({ status }) => status === 'requested').sort(byDeadline)
    const visitsToBlock = visits.filter(
        ({ status, inBooksy }) => status === 'confirmed' && !inBooksy,
    )

    useEffect(() => {
        if (answerCount === 0) return
        noteArea.current?.scrollIntoView({ block: 'center' })
        noteArea.current?.focus({ preventScroll: true })
    }, [answerCount])

    const showOutcome = (next: keyof typeof noteTexts) => {
        setNote(next)
        setAnswerCount((count) => count + 1)
    }
    const closeNote = () => {
        setNote(undefined)
        noteArea.current?.focus({ preventScroll: true })
    }
    const openTab = (id: string) => {
        setTab(id)
        setNote(undefined)
    }
    const openDay = (day: number) => {
        flushSync(() => openTab('calendar'))
        const summary = document.getElementById(daySummaryId(day))
        summary?.closest('details')?.setAttribute('open', '')
        summary?.focus()
    }
    const finish = (answer: RequestAnswer, problem: AnswerResult['problem']) => {
        onReload()
        if (problem === 'timeTaken') return
        if (!problem) onAnswer(answer)
        showOutcome(noteAfter(answer, problem))
    }
    const markBlocked = async ({ id }: PanelVisit) => {
        const answer: PanelAnswer = { id, answer: 'blockedInBooksy' }
        const { problem } = await sendAnswer(answer)
        if (problem) {
            onReload()
            return showOutcome('notBlocked')
        }
        onAnswer(answer)
        closeNote()
    }

    const tabs: PanelTab[] = [
        {
            id: 'requests',
            label: 'Do odpowiedzi',
            count: requests.length,
            content:
                requests.length === 0 ? (
                    <p className="mt-3">Nie ma nowych próśb.</p>
                ) : (
                    requests.map((request) => (
                        <PanelRequest
                            key={request.id}
                            request={request}
                            now={now}
                            onAnswered={finish}
                        />
                    ))
                ),
        },
        {
            id: 'booksy',
            label: 'Zablokuj w Booksy',
            count: visitsToBlock.length,
            content: (
                <BooksyTasks
                    visits={visitsToBlock}
                    onBlocked={(visit) => void markBlocked(visit)}
                />
            ),
        },
        {
            id: 'calendar',
            label: 'Kalendarz',
            content: (
                <PanelCalendarTab calendar={calendar} onOutcome={showOutcome} onReload={onReload} />
            ),
        },
    ]

    return (
        <div className="mt-8 gap-x-16 lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)]">
            <div className="max-w-xl min-w-0">
                <div
                    ref={noteArea}
                    tabIndex={-1}
                    role="group"
                    aria-label="Powiadomienia"
                    className="outline-hidden not-empty:mb-10"
                >
                    {note && (
                        <div className="rounded-xs bg-blue p-5">
                            <p className="mb-4 leading-snug">{noteTexts[note]}</p>
                            {note === 'confirmed' ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        openTab('booksy')
                                        document.getElementById('tab-booksy')?.focus()
                                    }}
                                    className={mainButton}
                                >
                                    Pokaż listę
                                </button>
                            ) : (
                                <button type="button" onClick={closeNote} className={mainButton}>
                                    OK
                                </button>
                            )}
                        </div>
                    )}
                </div>
                <PanelTabs tabs={tabs} selected={tab} onSelect={openTab} />
            </div>
            <aside aria-label="Miesiąc" className="sticky top-28 max-w-sm self-start max-lg:hidden">
                <PanelMonth calendar={calendar} onPick={openDay} />
            </aside>
        </div>
    )
}
