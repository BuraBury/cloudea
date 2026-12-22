import { useDayFormat } from '../../hooks/useDateFormat.ts'
import { salonDay } from '../../lib/calendarRules.ts'
import { fullDay } from '../../lib/formats.ts'
import {
    entryEnd,
    isWholeDay,
    rangeOf,
    type PanelBlock,
    type PanelDay,
} from '../../lib/panelCalendar.ts'
import type { PanelVisit } from '../../lib/panelRules.ts'
import CalendarBlock, { BlockActions } from './CalendarBlock.tsx'
import CalendarVisit from './CalendarVisit.tsx'
import DayDetails from './DayDetails.tsx'

const byStart = (one: { start: string }, other: { start: string }) =>
    Date.parse(one.start) - Date.parse(other.start)

type Actions = {
    onChangeBlock: (day: number, block: PanelBlock) => void
    onRemoveBlock: (id: number) => void
    onMoveVisit: (day: number, visit: PanelVisit) => void
    onCancelVisit: (visit: PanelVisit, message: string) => Promise<void>
}

type DayProps = Actions & { entry: PanelDay; startsOpen: boolean }

function BlockedDays({ entry, block, startsOpen, ...actions }: DayProps & { block: PanelBlock }) {
    const { day, change } = entry
    const formatDate = useDayFormat({ day: 'numeric', month: 'long' })
    const lastDay = salonDay(entryEnd(block))
    const span = [...new Set([day, lastDay])].map(formatDate).join(' – ')

    return (
        <DayDetails {...{ day, change, startsOpen }} heading={`Zablokowane ${span}`}>
            <div className="py-2 leading-snug">
                {block.note && <p className="py-2 wrap-anywhere">{block.note}</p>}
                <BlockActions
                    onChange={() => actions.onChangeBlock(day, block)}
                    onRemove={() => actions.onRemoveBlock(block.id)}
                />
            </div>
        </DayDetails>
    )
}

function Day({ entry, startsOpen, ...actions }: DayProps) {
    const { day, visits, blocks, change } = entry
    const entries = [...visits, ...blocks].sort(byStart)
    const formatDay = useDayFormat(fullDay)

    return (
        <DayDetails {...{ day, change, startsOpen }} heading={formatDay(day)} count={visits.length}>
            {entries.length > 0 && (
                <ul className="divide-y divide-brown/30 border-b border-brown/30">
                    {entries.map((item) => (
                        <li key={item.id}>
                            {'status' in item ? (
                                <CalendarVisit
                                    visit={item}
                                    onMove={() => actions.onMoveVisit(day, item)}
                                    onCancel={(message) => actions.onCancelVisit(item, message)}
                                />
                            ) : (
                                <CalendarBlock
                                    block={item}
                                    onChange={() => actions.onChangeBlock(day, item)}
                                    onRemove={() => actions.onRemoveBlock(item.id)}
                                />
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </DayDetails>
    )
}

type Props = Actions & { days: PanelDay[] }

export default function PanelDays({ days, ...actions }: Props) {
    return days.map((entry, index) => {
        const block = entry.blocks.find((dayBlock) => isWholeDay(rangeOf(dayBlock)))
        const shared = { entry, startsOpen: index === 0, ...actions }
        return block ? (
            <BlockedDays key={entry.day} block={block} {...shared} />
        ) : (
            <Day key={entry.day} {...shared} />
        )
    })
}
