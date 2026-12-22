import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { useMediaQuery } from '../../hooks/useMediaQuery.ts'
import { useNow } from '../../hooks/useNow.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { sendAnswer } from '../../lib/panel.ts'
import { nextOpenDay, type PanelCalendar } from '../../lib/panelCalendar.ts'
import {
    daySummaryId,
    monthId,
    type AnswerResult,
    type PanelAction,
    type PanelAnswer,
    type PanelVisit,
    type RequestAnswer,
} from '../../lib/panelRules.ts'
import BooksyTasks from './BooksyTasks.tsx'
import { mainButton } from '../buttonLooks.ts'
import PanelActions from './PanelActions.tsx'
import PanelCalendarTab, { type OpenForm } from './PanelCalendarTab.tsx'
import PanelMonth from './PanelMonth.tsx'
import PanelRequest from './PanelRequest.tsx'
import RemoveClient from './RemoveClient.tsx'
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
    added: 'Wizyta dodana. Zablokuj teraz ten czas w Booksy.',
    moved: 'Wizyta przeniesiona. Zwolnij w Booksy stary termin i zablokuj nowy.',
    cancelled: 'Wizyta odwołana. Zwolnij ten termin także w Booksy.',
    clientRemoved: 'Dane klientki są usunięte.',
    notCancelled: 'Nie wiadomo, czy wizyta została odwołana. Sprawdź kalendarz i spróbuj ponownie.',
}

type Note = { kind: keyof typeof noteTexts; oldVisit?: PanelVisit }

function OldTime({ visit }: { visit: PanelVisit }) {
    const { day, hours } = useVisitPeriod(visit)
    return (
        <p className="-mt-2 mb-4 leading-snug font-medium wrap-anywhere">
            {visit.name}, {day}, {hours}
        </p>
    )
}

function noteAfter({ answer }: RequestAnswer, problem: AnswerResult['problem']) {
    if (problem) return problem === 'notWaiting' ? problem : 'unknown'
    return answer === 'decline' ? 'declined' : 'confirmed'
}

const byDeadline = (one: PanelVisit, other: PanelVisit) =>
    Date.parse(one.expiresAt!) - Date.parse(other.expiresAt!)

export type PanelHandle = { showMonth: () => void; removeClient: () => void }

type Props = {
    ref?: Ref<PanelHandle>
    calendar: PanelCalendar
    onAnswer: (answer: PanelAnswer) => void
    onReload: () => void
}

export default function PanelVisits({ ref, calendar, onAnswer, onReload }: Props) {
    const { visits } = calendar
    const now = useNow()
    const isWide = useMediaQuery('(width >= 64rem)')
    const noteArea = useRef<HTMLDivElement>(null)
    const removalArea = useRef<HTMLDivElement>(null)
    const [answerCount, setAnswerCount] = useState(0)
    const [tab, setTab] = useState('requests')
    const [note, setNote] = useState<Note>()
    const [form, setForm] = useState<OpenForm>()
    const [removalCount, setRemovalCount] = useState(0)
    const [isRemoving, setIsRemoving] = useState(false)
    const requests = visits.filter(({ status }) => status === 'requested').sort(byDeadline)
    const visitsToBlock = visits.filter(
        ({ status, inBooksy }) => status === 'confirmed' && !inBooksy,
    )

    useEffect(() => {
        if (answerCount === 0) return
        noteArea.current?.scrollIntoView({ block: 'center' })
        noteArea.current?.focus({ preventScroll: true })
    }, [answerCount])

    const showOutcome = (kind: Note['kind'], oldVisit?: PanelVisit) => {
        setNote({ kind, oldVisit })
        setAnswerCount((count) => count + 1)
    }
    const closeNote = () => {
        setNote(undefined)
        noteArea.current?.focus({ preventScroll: true })
    }
    const closeRemoval = () => {
        setIsRemoving(false)
        noteArea.current?.focus({ preventScroll: true })
    }
    const openTab = (id: string) => {
        setTab(id)
        setNote(undefined)
    }
    const openForm = (kind: PanelAction) => {
        openTab('calendar')
        setForm({ kind, day: nextOpenDay(Date.now(), calendar.changedDays) })
    }
    const openDay = (day: number) => {
        flushSync(() => openTab('calendar'))
        const summary = document.getElementById(daySummaryId(day))
        const details = summary?.closest('details')
        details?.setAttribute('open', '')
        ;(details ?? summary)?.scrollIntoView({ block: 'start' })
        summary?.focus({ preventScroll: true })
    }
    useImperativeHandle(ref, () => ({
        showMonth: () => {
            flushSync(() => openTab('calendar'))
            const month = document.getElementById(monthId)
            month?.scrollIntoView({ block: 'start' })
            month?.focus({ preventScroll: true })
        },
        removeClient: () => {
            flushSync(() => {
                setNote(undefined)
                setIsRemoving(true)
                setRemovalCount((count) => count + 1)
            })
            removalArea.current?.scrollIntoView({ block: 'start' })
        },
    }))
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

    const month = (
        <section
            id={monthId}
            aria-label="Miesiąc"
            tabIndex={-1}
            className="max-w-sm scroll-mt-28 self-start outline-hidden max-lg:mt-4 max-lg:mb-4 lg:sticky lg:top-28"
        >
            <PanelMonth calendar={calendar} onPick={openDay} />
        </section>
    )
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
                <PanelCalendarTab
                    calendar={calendar}
                    month={!isWide && month}
                    form={form}
                    setForm={setForm}
                    onOutcome={showOutcome}
                    onReload={onReload}
                />
            ),
        },
    ]

    return (
        <div className="mt-8 gap-x-16 lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)]">
            <div className="max-w-xl min-w-0">
                <div className="mb-10">
                    <PanelActions onOpen={openForm} />
                </div>
                <div
                    ref={noteArea}
                    tabIndex={-1}
                    role="group"
                    aria-label="Powiadomienia"
                    className="outline-hidden not-empty:mb-10"
                >
                    {note && (
                        <div className="rounded-xs bg-blue p-5">
                            <p className="mb-4 leading-snug">{noteTexts[note.kind]}</p>
                            {note.oldVisit && <OldTime visit={note.oldVisit} />}
                            {note.kind === 'confirmed' || note.kind === 'added' ? (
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
                {isRemoving && (
                    <div ref={removalArea} className="mb-10 scroll-mt-28">
                        <RemoveClient
                            key={removalCount}
                            onRemoved={() => {
                                setIsRemoving(false)
                                showOutcome('clientRemoved')
                            }}
                            onClose={closeRemoval}
                        />
                    </div>
                )}
                <PanelTabs tabs={tabs} selected={tab} onSelect={openTab} />
            </div>
            {isWide && month}
        </div>
    )
}
