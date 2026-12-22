import {
    useEffect,
    useId,
    useRef,
    useState,
    type KeyboardEvent,
    type MouseEvent,
    type SyntheticEvent,
} from 'react'
import { withAnswer } from '../../lib/panelRules.ts'
import { filledButton } from '../buttonLooks.ts'
import CloseIcon from '../icons/CloseIcon.tsx'
import IconButton from '../IconButton.tsx'
import PanelVisits from './PanelVisits.tsx'
import { exampleCalendar, tourSteps } from './tourSteps.tsx'

const noChange = () => {}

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
    const [calendar, setCalendar] = useState(() => exampleCalendar(Date.now()))
    const [index, setIndex] = useState(0)
    const { title, content, target, press } = tourSteps[index]
    const isLast = index === tourSteps.length - 1
    const next = () => setIndex(index + 1)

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
    }, [target])

    // Only the highlighted control reacts, and answers change the example instead of being sent.
    const guardPress = (event: MouseEvent) => {
        const isTarget = target && (event.target as Element).closest(target)
        if (!press || !isTarget) return stop(event)
        if (press !== 'open') {
            stop(event)
            setCalendar((last) => ({ ...last, visits: withAnswer(last.visits, press) }))
        }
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
                <PanelVisits calendar={calendar} onAnswer={noChange} onReload={noChange} />
            </div>
            <section
                role="dialog"
                aria-labelledby={headingId}
                className="sticky bottom-4 z-10 mt-10 grid max-h-[55dvh] max-w-xl gap-3 overflow-y-auto overscroll-contain rounded-xs border border-brown bg-beige p-5 leading-snug shadow-lg"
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
                {!press && (
                    <button
                        type="button"
                        onClick={isLast ? onFinish : next}
                        className={`${filledButton} justify-self-end`}
                    >
                        {isLast ? 'Gotowe' : 'Dalej'}
                    </button>
                )}
            </section>
        </>
    )
}
