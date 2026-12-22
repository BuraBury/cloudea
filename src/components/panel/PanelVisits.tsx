import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { useMediaQuery } from '../../hooks/useMediaQuery.ts'
import { usePanelNote } from '../../hooks/usePanelNote.ts'
import { sendAnswer } from '../../lib/panel.ts'
import { nextOpenDay, type PanelCalendar } from '../../lib/panelCalendar.ts'
import type { AnswerResult, PanelAnswer, PanelVisit, RequestAnswer } from '../../lib/panelRules.ts'
import BooksyTasks from './BooksyTasks.tsx'
import PanelActions from './PanelActions.tsx'
import PanelCalendarTab, { type OpenForm } from './PanelCalendarTab.tsx'
import { showDay, showMonth, tabId, type PanelAction } from './panelElements.ts'
import PanelMonth from './PanelMonth.tsx'
import PanelNote from './PanelNote.tsx'
import PanelRequests from './PanelRequests.tsx'
import PanelTabs, { type PanelTab } from './PanelTabs.tsx'
import RemoveClient from './RemoveClient.tsx'

function noteAfter({ answer }: RequestAnswer, problem: AnswerResult['problem']) {
    if (problem) return problem === 'notWaiting' ? problem : 'unknown'
    return answer === 'decline' ? 'declined' : 'confirmed'
}

export type PanelHandle = { showMonth: () => void; removeClient: () => void }

type Props = {
    ref?: Ref<PanelHandle>
    calendar: PanelCalendar
    onAnswer: (answer: PanelAnswer) => void
    onReload: () => void
}

export default function PanelVisits({ ref, calendar, onAnswer, onReload }: Props) {
    const { visits, changedDays } = calendar
    const isWide = useMediaQuery('(width >= 64rem)')
    const notes = usePanelNote()
    const removalArea = useRef<HTMLDivElement>(null)
    const [removalCount, setRemovalCount] = useState(0)
    const [isRemoving, setIsRemoving] = useState(false)
    const [tab, setTab] = useState('requests')
    const [form, setForm] = useState<OpenForm>()
    const requests = visits.filter(({ status }) => status === 'requested')
    const visitsToBlock = visits.filter(
        ({ status, inBooksy }) => status === 'confirmed' && !inBooksy,
    )

    const closeNote = () => {
        notes.clear()
        notes.focusArea()
    }
    const closeRemoval = () => {
        setIsRemoving(false)
        notes.focusArea()
    }
    const openTab = (id: string) => {
        setTab(id)
        notes.clear()
    }
    const openForm = (kind: PanelAction) => {
        openTab('calendar')
        setForm({ kind, day: nextOpenDay(Date.now(), changedDays) })
    }
    const openDay = (day: number) => {
        flushSync(() => openTab('calendar'))
        showDay(day)
    }
    const showBooksyTasks = () => {
        openTab('booksy')
        document.getElementById(tabId('booksy'))?.focus()
    }
    useImperativeHandle(ref, () => ({
        showMonth: () => {
            flushSync(() => openTab('calendar'))
            showMonth()
        },
        removeClient: () => {
            flushSync(() => {
                notes.clear()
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
        notes.show(noteAfter(answer, problem))
    }
    const markBlocked = async ({ id }: PanelVisit) => {
        const answer: PanelAnswer = { id, answer: 'blockedInBooksy' }
        const { problem } = await sendAnswer(answer)
        if (problem) {
            onReload()
            return notes.show('notBlocked')
        }
        onAnswer(answer)
        closeNote()
    }

    const month = <PanelMonth calendar={calendar} onPick={openDay} />
    const tabs: PanelTab[] = [
        {
            id: 'requests',
            label: 'Do odpowiedzi',
            count: requests.length,
            content: <PanelRequests requests={requests} onAnswered={finish} />,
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
                    onOutcome={notes.show}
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
                <PanelNote
                    area={notes.area}
                    note={notes.note}
                    onClose={closeNote}
                    onShowBooksy={showBooksyTasks}
                />
                {isRemoving && (
                    <div ref={removalArea} className="mb-10 scroll-mt-28">
                        <RemoveClient
                            key={removalCount}
                            onRemoved={() => {
                                setIsRemoving(false)
                                notes.show('clientRemoved')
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
