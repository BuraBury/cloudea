import { useState } from 'react'
import { useDaySpan } from '../../hooks/useDaySpan.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { salonDay, salonInstant, type Hours } from '../../lib/calendarRules.ts'
import { changeBlock } from '../../lib/panel.ts'
import {
    blockEnd,
    blockStep,
    earliest,
    isWholeDay,
    latest,
    longestNote,
    longestSpan,
    movedTo,
    rangeOf,
    wholeDay,
    type ChangeResult,
    type InTheWay,
    type PanelBlock,
    type TimeRangeValue,
} from '../../lib/panelCalendar.ts'
import TextField from '../TextField.tsx'
import CalendarForm from './CalendarForm.tsx'
import DateField from './DateField.tsx'
import { TimeField } from './TimeRange.tsx'

const minuteMs = 60_000

const usualLength = 150

const kinds = { requested: 'prośba', confirmed: 'wizyta', blocked: 'blokada' }

function Obstacle({ entry }: { entry: InTheWay }) {
    const { day, hours } = useVisitPeriod(entry)
    return (
        <li className="wrap-anywhere">
            {kinds[entry.status]}
            {entry.name && ` – ${entry.name}`}, {day}, {hours}
        </li>
    )
}

function Refusal({ problem, inTheWay = [] }: ChangeResult) {
    if (problem === 'timeTaken') {
        return (
            <>
                <p>Nie zablokowano. W tym czasie jest już:</p>
                <ul className="my-2 list-disc pl-5 font-medium">
                    {inTheWay.map((entry) => (
                        <Obstacle key={entry.start} entry={entry} />
                    ))}
                </ul>
                <p>Wybierz inne godziny albo najpierw zwolnij ten termin.</p>
            </>
        )
    }
    if (problem === 'notFound') return 'Tej blokady już nie ma. Dodaj nową.'
    return 'Nie wiadomo, czy blokada się zapisała. Sprawdź kalendarz i spróbuj ponownie.'
}

function rangeFrom(hours: Hours | null): TimeRangeValue {
    const from = hours ? Math.max(hours.opens * 60, earliest) : 8 * 60
    return { from, to: Math.min(from + usualLength, latest) }
}

type Props = {
    block?: PanelBlock
    day: number
    hours: Hours | null
    onSaved: () => void
    onFailed: () => void
    onCancel: () => void
}

export default function BlockForm({ block, day, hours, onSaved, onFailed, onCancel }: Props) {
    const span = useDaySpan(day, block && salonDay(blockEnd(block)))
    const [blocksWholeDay, setBlocksWholeDay] = useState(
        block !== undefined && isWholeDay(rangeOf(block)),
    )
    const [range, setRange] = useState(block && !blocksWholeDay ? rangeOf(block) : rangeFrom(hours))
    const [note, setNote] = useState(block?.note ?? '')
    const [isSending, setIsSending] = useState(false)
    const [failure, setFailure] = useState<ChangeResult>()
    const [mistake, setMistake] = useState<string>()

    const { from } = blocksWholeDay ? wholeDay : range
    const chosenEnd = blocksWholeDay ? wholeDay.to : range.to
    const to = span.isOneDay && chosenEnd <= from ? Math.min(from + usualLength, latest) : chosenEnd

    const forgetRefusal = () => {
        setFailure(undefined)
        setMistake(undefined)
    }
    const changeStart = (start: number) => {
        setRange(span.isOneDay ? movedTo(start, { from, to }) : { from: start, to })
        forgetRefusal()
    }
    const save = async () => {
        const start = salonInstant(span.start, from)
        const end = salonInstant(span.end, to)
        if (end <= Date.now()) return setMistake('Ten czas już minął.')
        if (end - start > longestSpan) return setMistake('Zablokuj najwyżej rok naraz.')

        setIsSending(true)
        const result = await changeBlock({
            change: 'save',
            id: block?.id,
            start: new Date(start).toISOString(),
            minutes: (end - start) / minuteMs,
            note,
        })
        setIsSending(false)
        if (!result.problem) return onSaved()
        setFailure(result)
        onFailed()
    }

    return (
        <CalendarForm
            heading={block ? 'Zmień blokadę' : 'Zablokuj dni'}
            submitLabel={block ? 'Zapisz' : 'Zablokuj'}
            isSending={isSending}
            refusal={mistake ?? (failure && <Refusal {...failure} />)}
            onSubmit={() => void save()}
            onCancel={onCancel}
        >
            <label className="-my-2 flex min-h-12 w-fit cursor-pointer items-center gap-3">
                <input
                    type="checkbox"
                    name="wholeDay"
                    checked={blocksWholeDay}
                    onChange={(event) => {
                        setBlocksWholeDay(event.target.checked)
                        forgetRefusal()
                    }}
                    className="cross-checkbox size-5 shrink-0 cursor-pointer"
                />
                Cały dzień
            </label>
            <div className="grid gap-x-4 gap-y-5 min-[22rem]:grid-cols-2">
                <DateField
                    label="Od dnia"
                    value={span.from}
                    min={span.earliestDate}
                    onChange={(date) => {
                        span.changeFrom(date)
                        forgetRefusal()
                    }}
                />
                <TimeField
                    label="Od godziny"
                    disabled={blocksWholeDay}
                    value={from}
                    last={latest - blockStep}
                    step={blockStep}
                    onChange={changeStart}
                />
                <DateField
                    label="Do dnia"
                    value={span.to}
                    min={span.from}
                    onChange={(date) => {
                        span.changeTo(date)
                        if (span.isOneDay && date > span.from) setRange({ ...range, to: latest })
                        forgetRefusal()
                    }}
                />
                <TimeField
                    label="Do godziny"
                    disabled={blocksWholeDay}
                    value={to}
                    first={span.isOneDay ? from + blockStep : undefined}
                    step={blockStep}
                    onChange={(end) => {
                        setRange({ from, to: end })
                        forgetRefusal()
                    }}
                />
            </div>
            <TextField
                label="Notatka dla Ciebie (opcjonalnie, bez danych klientek)"
                type="text"
                name="note"
                autoComplete="off"
                maxLength={longestNote}
                value={note}
                onChange={(event) => setNote(event.target.value)}
            />
        </CalendarForm>
    )
}
