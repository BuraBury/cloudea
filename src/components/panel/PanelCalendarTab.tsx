import { useState } from 'react'
import { usualHours } from '../../lib/calendarRules.ts'
import { changeBlock } from '../../lib/panel.ts'
import {
    nextOpenDay,
    panelDays,
    type PanelBlock,
    type PanelCalendar,
} from '../../lib/panelCalendar.ts'
import { filledButton } from '../buttonLooks.ts'
import BlockForm from './BlockForm.tsx'
import HoursForm from './HoursForm.tsx'
import PanelDays from './PanelDays.tsx'

export type CalendarOutcome = 'blocked' | 'unblocked' | 'notUnblocked' | 'hoursChanged'

type OpenForm = { kind: 'block'; day: number; block?: PanelBlock } | { kind: 'hours'; day: number }

type Props = {
    calendar: PanelCalendar
    onOutcome: (outcome: CalendarOutcome) => void
    onReload: () => void
}

export default function PanelCalendarTab({ calendar, onOutcome, onReload }: Props) {
    const { visits, changedDays } = calendar
    const [form, setForm] = useState<OpenForm>()
    const days = panelDays(calendar)
    const hoursOn = (day: number) => {
        const change = changedDays.find((changed) => changed.day === day)
        return change ? change.hours : usualHours(day)
    }
    const firstDay = () => nextOpenDay(Date.now(), changedDays)
    const finish = (outcome: CalendarOutcome) => {
        setForm(undefined)
        onReload()
        onOutcome(outcome)
    }
    const removeBlock = async (id: number) => {
        const { problem } = await changeBlock({ change: 'remove', id })
        finish(problem ? 'notUnblocked' : 'unblocked')
    }
    const formKey = form && `${form.kind} ${form.day} ${'block' in form && form.block?.id}`

    return (
        <>
            {!form && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => setForm({ kind: 'block', day: firstDay() })}
                        className={filledButton}
                    >
                        Zablokuj dni
                    </button>
                    <button
                        type="button"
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
                    block={form.block}
                    day={form.day}
                    hours={hoursOn(form.day)}
                    onSaved={() => finish('blocked')}
                    onFailed={onReload}
                    onCancel={() => setForm(undefined)}
                />
            )}
            {form?.kind === 'hours' && (
                <HoursForm
                    key={formKey}
                    day={form.day}
                    visits={visits}
                    changedDays={changedDays}
                    onSaved={() => finish('hoursChanged')}
                    onCancel={() => setForm(undefined)}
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
