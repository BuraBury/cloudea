import { useEffect, useRef, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { flushSync } from 'react-dom'
import { usualHours } from '../../lib/calendarRules.ts'
import { changeBlock, changeVisit } from '../../lib/panel.ts'
import { panelDays, type PanelBlock, type PanelCalendar } from '../../lib/panelCalendar.ts'
import {
    actionButtonId,
    daySummaryId,
    type PanelAction,
    type PanelVisit,
} from '../../lib/panelRules.ts'
import AddVisitForm from './AddVisitForm.tsx'
import BlockForm from './BlockForm.tsx'
import HoursForm from './HoursForm.tsx'
import MoveVisitForm from './MoveVisitForm.tsx'
import PanelDays from './PanelDays.tsx'

export type CalendarOutcome =
    | 'blocked'
    | 'unblocked'
    | 'notUnblocked'
    | 'hoursChanged'
    | 'added'
    | 'moved'
    | 'cancelled'
    | 'notCancelled'

export type OpenForm =
    | { kind: PanelAction; day: number; block?: PanelBlock }
    | { kind: 'move'; day: number; visit: PanelVisit }

function changedEntry(form: OpenForm) {
    if (form.kind === 'move') return form.visit
    return form.block
}

type Props = {
    calendar: PanelCalendar
    month?: ReactNode
    form?: OpenForm
    setForm: Dispatch<SetStateAction<OpenForm | undefined>>
    onOutcome: (outcome: CalendarOutcome, oldVisit?: PanelVisit) => void
    onReload: () => void
}

export default function PanelCalendarTab(props: Props) {
    const { calendar, month, form, setForm, onOutcome, onReload } = props
    const { visits, changedDays } = calendar
    const formTitle = useRef<HTMLHeadingElement>(null)
    const days = panelDays(calendar)
    const hoursOn = (day: number) => {
        const change = changedDays.find((changed) => changed.day === day)
        return change ? change.hours : usualHours(day)
    }

    useEffect(() => {
        if (!form) return
        formTitle.current?.scrollIntoView({ block: 'start' })
        formTitle.current?.focus({ preventScroll: true })
    }, [form])

    const cancel = (closed: OpenForm) => {
        flushSync(() => setForm(undefined))
        const opener =
            closed.kind === 'move' || closed.block
                ? daySummaryId(closed.day)
                : actionButtonId(closed.kind)
        document.getElementById(opener)?.focus()
    }
    const closeFormOf = (id: number) =>
        setForm((open) => (open && changedEntry(open)?.id === id ? undefined : open))
    const finish = (outcome: CalendarOutcome, oldVisit?: PanelVisit) => {
        setForm(undefined)
        onReload()
        onOutcome(outcome, oldVisit)
    }
    const cancelVisit = async (visit: PanelVisit, message: string) => {
        const { problem } = await changeVisit({ change: 'cancel', id: visit.id, message })
        if (!problem) closeFormOf(visit.id)
        onReload()
        if (problem) onOutcome('notCancelled')
        else onOutcome('cancelled', visit)
    }
    const removeBlock = async (id: number) => {
        const { problem } = await changeBlock({ change: 'remove', id })
        if (!problem) closeFormOf(id)
        onReload()
        onOutcome(problem ? 'notUnblocked' : 'unblocked')
    }
    const formKey = form && `${form.kind} ${form.day} ${changedEntry(form)?.id}`

    return (
        <>
            {form?.kind === 'visit' && (
                <AddVisitForm
                    key={formKey}
                    title={formTitle}
                    day={form.day}
                    hours={hoursOn(form.day)}
                    onSaved={() => finish('added')}
                    onFailed={onReload}
                    onCancel={() => cancel(form)}
                />
            )}
            {form?.kind === 'move' && (
                <MoveVisitForm
                    key={formKey}
                    title={formTitle}
                    visit={form.visit}
                    onSaved={() => finish('moved', form.visit)}
                    onFailed={onReload}
                    onCancel={() => cancel(form)}
                />
            )}
            {form?.kind === 'block' && (
                <BlockForm
                    key={formKey}
                    title={formTitle}
                    block={form.block}
                    day={form.day}
                    hours={hoursOn(form.day)}
                    onSaved={() => finish('blocked')}
                    onFailed={onReload}
                    onCancel={() => cancel(form)}
                />
            )}
            {form?.kind === 'hours' && (
                <HoursForm
                    key={formKey}
                    title={formTitle}
                    day={form.day}
                    visits={visits}
                    changedDays={changedDays}
                    onSaved={() => finish('hoursChanged')}
                    onCancel={() => cancel(form)}
                />
            )}
            {month}
            {days.length === 0 ? (
                <p className="mt-6">Nie ma nadchodzących wizyt ani blokad.</p>
            ) : (
                <div className="max-lg:pb-[50dvh]">
                    <PanelDays
                        days={days}
                        onChangeBlock={(day, block) => setForm({ kind: 'block', day, block })}
                        onRemoveBlock={(id) => void removeBlock(id)}
                        onMoveVisit={(day, visit) => setForm({ kind: 'move', day, visit })}
                        onCancelVisit={cancelVisit}
                    />
                </div>
            )}
        </>
    )
}
