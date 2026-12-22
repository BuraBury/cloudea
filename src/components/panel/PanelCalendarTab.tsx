import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { usualHours } from '../../lib/calendarRules.ts'
import { changeBlock } from '../../lib/panel.ts'
import {
    nextOpenDay,
    panelDays,
    type PanelBlock,
    type PanelCalendar,
} from '../../lib/panelCalendar.ts'
import { daySummaryId } from '../../lib/panelRules.ts'
import { filledButton } from '../buttonLooks.ts'
import BlockForm from './BlockForm.tsx'
import HoursForm from './HoursForm.tsx'
import PanelDays from './PanelDays.tsx'

export type CalendarOutcome = 'blocked' | 'unblocked' | 'notUnblocked' | 'hoursChanged'

type OpenForm = { kind: 'block' | 'hours'; day: number; block?: PanelBlock }

type Props = {
    calendar: PanelCalendar
    onOutcome: (outcome: CalendarOutcome) => void
    onReload: () => void
}

export default function PanelCalendarTab({ calendar, onOutcome, onReload }: Props) {
    const { visits, changedDays } = calendar
    const [form, setForm] = useState<OpenForm>()
    const formTitle = useRef<HTMLHeadingElement>(null)
    const addButtons = {
        block: useRef<HTMLButtonElement>(null),
        hours: useRef<HTMLButtonElement>(null),
    }
    const days = panelDays(calendar)
    const hoursOn = (day: number) => {
        const change = changedDays.find((changed) => changed.day === day)
        return change ? change.hours : usualHours(day)
    }
    const firstDay = () => nextOpenDay(Date.now(), changedDays)

    useEffect(() => {
        if (!form) return
        formTitle.current?.scrollIntoView({ block: 'start' })
        formTitle.current?.focus({ preventScroll: true })
    }, [form])

    const cancel = ({ kind, day, block }: OpenForm) => {
        flushSync(() => setForm(undefined))
        if (block) document.getElementById(daySummaryId(day))?.focus()
        else addButtons[kind].current?.focus()
    }
    const finish = (outcome: CalendarOutcome) => {
        setForm(undefined)
        onReload()
        onOutcome(outcome)
    }
    const removeBlock = async (id: number) => {
        const { problem } = await changeBlock({ change: 'remove', id })
        if (!problem) setForm((open) => (open?.block?.id === id ? undefined : open))
        onReload()
        onOutcome(problem ? 'notUnblocked' : 'unblocked')
    }
    const formKey = form && `${form.kind} ${form.day} ${form.block?.id}`

    return (
        <>
            {!form && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        ref={addButtons.block}
                        onClick={() => setForm({ kind: 'block', day: firstDay() })}
                        className={filledButton}
                    >
                        Zablokuj dni
                    </button>
                    <button
                        type="button"
                        ref={addButtons.hours}
                        onClick={() => setForm({ kind: 'hours', day: firstDay() })}
                        className={filledButton}
                    >
                        Zmień godziny
                    </button>
                </div>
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
            {days.length === 0 ? (
                <p className="mt-6">Nie ma nadchodzących wizyt ani blokad.</p>
            ) : (
                <PanelDays
                    days={days}
                    onChangeBlock={(day, block) => setForm({ kind: 'block', day, block })}
                    onRemoveBlock={(id) => void removeBlock(id)}
                />
            )}
        </>
    )
}
