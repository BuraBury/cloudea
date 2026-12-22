import { useRef, useState, type Ref, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { useDayFormat, useSalonTimeFormat } from '../../hooks/useDateFormat.ts'
import { useMediaQuery } from '../../hooks/useMediaQuery.ts'
import type { VisitTime } from '../../hooks/useVisitTime.ts'
import type { VisitDay } from '../../lib/calendarRules.ts'
import MonthCalendar from './MonthCalendar.tsx'

const hoursShownFirst = 4
const wideScreen = '(width >= 64rem)'

type HoursProps = {
    visitDay: VisitDay
    chosen?: number
    legendRef: Ref<HTMLLegendElement>
    onPick: (start: number) => void
}

function Hours({ visitDay, chosen, legendRef, onPick }: HoursProps) {
    const { t } = useTranslation()
    const formatDay = useDayFormat({ weekday: 'long', day: 'numeric', month: 'long' })
    const formatHour = useSalonTimeFormat({ hour: 'numeric', minute: '2-digit' })
    const hours = useRef<HTMLDivElement>(null)
    const toggle = useRef<HTMLButtonElement>(null)
    const [isOpen, setIsOpen] = useState(false)
    const isWide = useMediaQuery(wideScreen)
    const { starts } = visitDay
    const shownWhenClosed = starts.filter(
        (start, index) => index < hoursShownFirst || start === chosen,
    )

    const open = () => {
        const firstHidden = starts.findIndex((start) => !shownWhenClosed.includes(start))
        flushSync(() => setIsOpen(true))
        hours.current?.querySelectorAll('input')[firstHidden].focus()
    }
    const close = () => {
        flushSync(() => setIsOpen(false))
        toggle.current?.scrollIntoView({ block: 'nearest' })
    }

    return (
        <fieldset className="min-w-0">
            <legend ref={legendRef} className="mb-4 font-medium">
                <span className="sr-only">{t('visitTime.hour')},</span> {formatDay(visitDay.day)}
            </legend>
            <div ref={hours} className="grid grid-cols-4 gap-2">
                {(isWide || isOpen ? starts : shownWhenClosed).map((start) => (
                    <label key={start} className="relative cursor-pointer has-disabled:cursor-auto">
                        <input
                            type="radio"
                            name="time"
                            value={new Date(start).toISOString()}
                            required
                            checked={start === chosen}
                            onChange={() => onPick(start)}
                            className="sr-only"
                        />
                        <span className="choice h-11">{formatHour(start)}</span>
                    </label>
                ))}
            </div>
            {!isWide && shownWhenClosed.length < starts.length && (
                <button
                    ref={toggle}
                    type="button"
                    aria-label={t(isOpen ? 'visitTime.fewerHours' : 'visitTime.moreHours')}
                    onClick={isOpen ? close : open}
                    className="text-link mt-1 ml-auto block min-h-11 min-w-11 text-right enabled:cursor-pointer disabled:opacity-50"
                >
                    {t(isOpen ? 'visitTime.fewer' : 'visitTime.more')}
                </button>
            )}
        </fieldset>
    )
}

type Props = { visitTime: VisitTime; section: RefObject<HTMLFieldSetElement | null> }

export default function VisitTimeChoice({ visitTime, section }: Props) {
    const { t } = useTranslation()
    const hoursLegend = useRef<HTMLLegendElement>(null)
    const { status, days, chosenDay, start } = visitTime
    const isLocked = status === 'loading' || status === 'servicesFirst'

    const pickDay = (day: number) => {
        visitTime.pickDay(day)
        requestAnimationFrame(() => hoursLegend.current?.scrollIntoView({ block: 'nearest' }))
    }
    const retry = () => {
        visitTime.retry()
        section.current?.focus()
    }

    return (
        <fieldset ref={section} tabIndex={-1} className="mt-section min-w-0 outline-hidden">
            <legend className="spaced mb-2">{t('visitTime.heading')}</legend>
            <p
                aria-live="polite"
                className={
                    status === 'loading' && chosenDay ? 'sr-only' : 'leading-snug not-empty:mb-4'
                }
            >
                {status !== 'ready' && t(`visitTime.${status}`)}
            </p>
            {status === 'failed' && (
                <button type="button" onClick={retry} className="text-link min-h-11 cursor-pointer">
                    {t('visitTime.retry')}
                </button>
            )}
            {chosenDay && (
                <fieldset
                    disabled={isLocked}
                    className="grid min-w-0 gap-x-16 gap-y-4 max-lg:max-w-lg lg:grid-cols-2"
                >
                    <MonthCalendar days={days} chosen={chosenDay.day} onPick={pickDay} />
                    <div className="min-w-0 border-grey max-lg:border-t max-lg:pt-6 lg:max-w-sm lg:pt-3">
                        <Hours
                            key={chosenDay.day}
                            visitDay={chosenDay}
                            chosen={start}
                            legendRef={hoursLegend}
                            onPick={visitTime.pickStart}
                        />
                    </div>
                </fieldset>
            )}
        </fieldset>
    )
}
