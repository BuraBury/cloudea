import { useState, type ReactNode, type SyntheticEvent } from 'react'
import { useDayFormat } from '../../hooks/useDateFormat.ts'
import { useNow } from '../../hooks/useNow.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { salonDay, type ChangedDay } from '../../lib/calendarRules.ts'
import {
    entryEnd,
    isWholeDay,
    rangeOf,
    type PanelBlock,
    type PanelDay,
} from '../../lib/panelCalendar.ts'
import { clockTime } from '../../lib/formats.ts'
import { daySummaryId, type PanelVisit } from '../../lib/panelRules.ts'
import { textButton } from '../buttonLooks.ts'
import CheckIcon from '../icons/CheckIcon.tsx'
import ChevronIcon from '../icons/ChevronIcon.tsx'
import PlusMinusIcon from '../icons/PlusMinusIcon.tsx'
import QuestionIcon from '../icons/QuestionIcon.tsx'
import WarningIcon from '../icons/WarningIcon.tsx'
import MessageForm from './MessageForm.tsx'
import PanelVisitRows from './PanelVisitRows.tsx'

function WaitingVisit({ visit }: { visit: PanelVisit }) {
    const { hours } = useVisitPeriod(visit)

    return (
        <p className="py-3 leading-snug">
            {hours} <span className="wrap-anywhere">{visit.name}</span>
            <QuestionIcon className="ml-2 inline align-text-bottom text-red" />
            <span className="block text-red">czeka na odpowiedź</span>
        </p>
    )
}

type VisitProps = {
    visit: PanelVisit
    onMove: () => void
    onCancel: (message: string) => Promise<void>
}

function VisitActions({ visit, onMove, onCancel }: VisitProps) {
    const [isCancelling, setIsCancelling] = useState<boolean>()
    const [isSending, setIsSending] = useState(false)

    const cancel = async (message: string) => {
        setIsSending(true)
        await onCancel(message)
        setIsSending(false)
    }

    if (isCancelling) {
        return (
            <MessageForm
                question={
                    <p className="leading-snug">
                        <span className="block font-medium">Na pewno odwołać tę wizytę?</span>
                        {visit.email
                            ? 'Klientka dostanie e-mail.'
                            : 'Klientka nie podała adresu e-mail. Daj jej znać telefonicznie.'}
                    </p>
                }
                canWrite={visit.email !== null}
                submitLabel="Tak, odwołaj wizytę"
                backLabel="Nie, zostaw"
                isSending={isSending}
                onSubmit={(message) => void cancel(message)}
                onBack={() => setIsCancelling(false)}
            />
        )
    }
    return (
        <div data-tour="visit-actions" className="flex flex-wrap gap-x-8">
            <button type="button" onClick={onMove} className={textButton}>
                Przenieś wizytę
            </button>
            <button
                type="button"
                autoFocus={isCancelling === false}
                onClick={() => setIsCancelling(true)}
                className={textButton}
            >
                Odwołaj wizytę
            </button>
        </div>
    )
}

function ConfirmedVisit(props: VisitProps) {
    const { visit } = props
    const isUpcoming = Date.parse(visit.start) > useNow()
    const { hours } = useVisitPeriod(visit)
    const StatusIcon = visit.inBooksy ? CheckIcon : WarningIcon

    return (
        <details className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 leading-snug [&::-webkit-details-marker]:hidden">
                <span>
                    {hours} <span className="font-medium wrap-anywhere">{visit.name}</span>
                    <StatusIcon
                        className={`ml-2 inline align-text-bottom ${visit.inBooksy ? 'text-green' : 'text-yellow'}`}
                    />
                    <span className="sr-only">, potwierdzona</span>
                    {!visit.inBooksy && <span className="block">zablokuj ten czas w Booksy</span>}
                </span>
                <ChevronIcon className="shrink-0 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="grid gap-4 pt-1 pb-5">
                <PanelVisitRows visit={visit} />
                {isUpcoming && <VisitActions {...props} />}
            </div>
        </details>
    )
}

type BlockProps = { block: PanelBlock; onChange: () => void; onRemove: () => void }

const BlockActions = ({ onChange, onRemove }: Omit<BlockProps, 'block'>) => (
    <div className="flex flex-wrap gap-x-8">
        <button type="button" onClick={onChange} className={textButton}>
            Zmień blokadę
        </button>
        <button type="button" onClick={onRemove} className={textButton}>
            Usuń blokadę
        </button>
    </div>
)

function BlockedTime({ block, ...actions }: BlockProps) {
    const { hours } = useVisitPeriod(block)

    return (
        <details className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 leading-snug [&::-webkit-details-marker]:hidden">
                <span>
                    {hours} zablokowane
                    {block.note && <span className="block wrap-anywhere">{block.note}</span>}
                </span>
                <ChevronIcon className="shrink-0 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="pb-4">
                <BlockActions {...actions} />
            </div>
        </details>
    )
}

function changedHours({ hours }: ChangedDay) {
    if (!hours) return 'zamknięte'
    return `otwarte ${clockTime(hours.opens * 60)}–${clockTime(hours.closes * 60)}`
}

const Visit = (props: VisitProps) =>
    props.visit.status === 'confirmed' ? (
        <ConfirmedVisit {...props} />
    ) : (
        <WaitingVisit visit={props.visit} />
    )

const byStart = (one: { start: string }, other: { start: string }) =>
    Date.parse(one.start) - Date.parse(other.start)

// Closing the day above moves this one up, and not every browser corrects the scroll position.
function keepInView({ currentTarget: day }: SyntheticEvent<HTMLDetailsElement>) {
    if (day.open && day.getBoundingClientRect().top < 0) day.scrollIntoView()
}

type DayDetailsProps = {
    day: number
    heading: string
    count?: number
    change?: ChangedDay
    startsOpen: boolean
    children?: ReactNode
}

const dayRow =
    'flex min-h-12 items-center justify-between gap-4 border-b border-brown/30 font-medium'

function DayDetails({ day, heading, count = 0, change, startsOpen, children }: DayDetailsProps) {
    const title = (
        <span className="py-2 leading-snug">
            <span className="flex gap-1">
                <h2 className="first-letter:uppercase">{heading}</h2>
                {count > 0 && <span>({count})</span>}
            </span>
            {change && <span className="font-normal">{changedHours(change)}</span>}
        </span>
    )

    if (!children) {
        return (
            <div id={daySummaryId(day)} tabIndex={-1} className={`mt-4 scroll-mt-28 ${dayRow}`}>
                {title}
            </div>
        )
    }
    return (
        <details
            name="day"
            open={startsOpen}
            onToggle={keepInView}
            className="group/day mt-4 scroll-mt-28"
        >
            <summary
                id={daySummaryId(day)}
                className={`cursor-pointer list-none [&::-webkit-details-marker]:hidden ${dayRow}`}
            >
                {title}
                <PlusMinusIcon className="shrink-0" plusClassName="group-open/day:hidden" />
            </summary>
            {children}
        </details>
    )
}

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
    const formatDay = useDayFormat({ weekday: 'long', day: 'numeric', month: 'long' })

    return (
        <DayDetails {...{ day, change, startsOpen }} heading={formatDay(day)} count={visits.length}>
            {entries.length > 0 && (
                <ul className="divide-y divide-brown/30 border-b border-brown/30">
                    {entries.map((item) => (
                        <li key={item.id}>
                            {'status' in item ? (
                                <Visit
                                    visit={item}
                                    onMove={() => actions.onMoveVisit(day, item)}
                                    onCancel={(message) => actions.onCancelVisit(item, message)}
                                />
                            ) : (
                                <BlockedTime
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
