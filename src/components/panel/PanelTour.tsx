import {
    useEffect,
    useId,
    useRef,
    useState,
    type KeyboardEvent,
    type MouseEvent,
    type SyntheticEvent,
} from 'react'
import { flushSync } from 'react-dom'
import { withAnswer, type PanelVisit } from '../../lib/panelRules.ts'
import { filledButton } from '../buttonLooks.ts'
import ArrowIcon from '../icons/ArrowIcon.tsx'
import CloseIcon from '../icons/CloseIcon.tsx'
import IconButton from '../IconButton.tsx'
import PanelVisits from './PanelVisits.tsx'
import { exampleCalendar, tourSteps, type TourStep } from './tourSteps.tsx'

const noChange = () => {}

const visitsAfter = (steps: TourStep[], visits: PanelVisit[]) =>
    steps.reduce(
        (current, { press }) => (press && press !== 'open' ? withAnswer(current, press) : current),
        visits,
    )

function stop(event: SyntheticEvent) {
    event.preventDefault()
    event.stopPropagation()
}

const stopArrows = (event: KeyboardEvent) => {
    if (event.key.startsWith('Arrow')) event.stopPropagation()
}

type Props = { onClose: () => void; onFinish: () => void }

export default function PanelTour({ onClose, onFinish }: Props) {
    const panel = useRef<HTMLDivElement>(null)
    const heading = useRef<HTMLHeadingElement>(null)
    const headingId = useId()
    const isReplaying = useRef(false)
    const [example] = useState(() => exampleCalendar(Date.now()))
    const [index, setIndex] = useState(0)
    const [timesBack, setTimesBack] = useState(0)
    const [timesReopened, setTimesReopened] = useState(0)
    const visits = visitsAfter(tourSteps.slice(0, index), example.visits)
    const calendar = { ...example, visits }
    const { title, content, target, press } = tourSteps[index]
    const isLast = index === tourSteps.length - 1
    const next = () => setIndex(index + 1)
    const openAsBefore = (steps: TourStep[]) => {
        isReplaying.current = true
        for (const { target, press } of steps) {
            if (press !== 'open') continue
            panel.current!.querySelector<HTMLElement>(target!)?.click()
        }
        isReplaying.current = false
    }
    const back = () => {
        // A new panel has everything closed.
        flushSync(() => {
            setIndex(index - 1)
            setTimesBack(timesBack + 1)
        })
        openAsBefore(tourSteps.slice(0, index - 1))
        setTimesReopened(timesReopened + 1)
    }

    useEffect(() => {
        const element = target ? panel.current!.querySelector(target) : null
        element?.setAttribute('data-highlighted', '')
        // A pressed row opens only after this effect.
        const frame = requestAnimationFrame(() => {
            element?.scrollIntoView({ block: 'start' })
            heading.current?.focus({ preventScroll: true })
        })
        return () => {
            cancelAnimationFrame(frame)
            element?.removeAttribute('data-highlighted')
        }
    }, [target, timesReopened])

    // Only the highlighted control reacts, and answers change the example instead of being sent.
    const guardPress = (event: MouseEvent) => {
        if (isReplaying.current) return
        const isTarget = target && (event.target as Element).closest(target)
        if (!press || !isTarget) return stop(event)
        if (press !== 'open') stop(event)
        next()
    }

    return (
        <>
            <div
                ref={panel}
                onClickCapture={guardPress}
                onSubmitCapture={stop}
                onKeyDownCapture={stopArrows}
            >
                <PanelVisits
                    key={timesBack}
                    calendar={calendar}
                    onAnswer={noChange}
                    onReload={noChange}
                />
            </div>
            {!target && <div className="fixed inset-0 z-40 bg-dark-brown/60" />}
            <section
                role="dialog"
                aria-labelledby={headingId}
                className="sticky bottom-4 z-50 mt-10 grid max-h-[55dvh] max-w-xl gap-3 overflow-y-auto overscroll-contain rounded-xs border border-brown bg-beige p-5 leading-snug shadow-lg"
            >
                <div className="flex items-center justify-between gap-4">
                    <p>
                        Krok {index + 1} z {tourSteps.length}
                    </p>
                    <IconButton label="Zamknij" icon={<CloseIcon />} onClick={onClose} />
                </div>
                <h2
                    ref={heading}
                    id={headingId}
                    tabIndex={-1}
                    className="text-xl font-medium text-balance outline-hidden"
                >
                    {title}
                </h2>
                {content}
                <div className="flex gap-3">
                    {index > 0 && (
                        <button
                            type="button"
                            onClick={back}
                            className="flex min-h-12 cursor-pointer items-center gap-2 transition-colors duration-300 hover:text-blue"
                        >
                            <ArrowIcon direction="left" />
                            Wstecz
                        </button>
                    )}
                    {!press && (
                        <button
                            type="button"
                            onClick={isLast ? onFinish : next}
                            className={`${filledButton} ml-auto`}
                        >
                            {isLast ? 'Gotowe' : 'Dalej'}
                        </button>
                    )}
                </div>
            </section>
        </>
    )
}
