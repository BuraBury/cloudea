import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Session } from '../../hooks/useSession.ts'
import { useConfirmedChoice } from '../../hooks/useConfirmedChoice.ts'
import { usePhotoChoice } from '../../hooks/usePhotoChoice.ts'
import { useVisitTime } from '../../hooks/useVisitTime.ts'
import { chosenItems, estimate, withoutImpossible, type Selection } from '../../lib/bookingRules.ts'
import { createRequestKey } from '../../lib/visitRequest.ts'
import type { ClientDetails, SavedVisit } from '../../lib/visitRules.ts'
import { textButton } from '../buttonLooks.ts'
import BookingBand from './BookingBand.tsx'
import BookingColumn from './BookingColumn.tsx'
import BookingSummary from './BookingSummary.tsx'
import ChevronIcon from '../icons/ChevronIcon.tsx'
import PageTitle from '../PageTitle.tsx'
import SignIn from '../SignIn.tsx'
import ServiceChoices from './ServiceChoices.tsx'
import VisitDetails from './VisitDetails.tsx'
import VisitRows from './VisitRows.tsx'
import VisitTimeChoice from './VisitTimeChoice.tsx'

const slideIn =
    'entrance [--from:0_100vh] motion-safe:animate-[slide-in_0.6s_var(--ease-settle)_backwards]'

const noDetails: ClientDetails = { name: '', phone: '', message: '' }

type Props = { preset: Selection; session: Session; onSent: (visit: SavedVisit) => void }

export default function BookingForm({ preset, session, onSent }: Props) {
    const { t } = useTranslation()
    const [changedSelection, setSelection] = useState<Selection>()
    const selection = changedSelection ?? preset
    const visitTime = useVisitTime(selection)
    const totals = estimate(selection)
    const start = totals && visitTime.start
    const [details, setDetails] = useState(noDetails)
    const photoChoice = usePhotoChoice()
    const [requestKey] = useState(createRequestKey)
    const choice = useConfirmedChoice(requestKey)
    const isConfirmed = choice.isConfirmed && start !== undefined
    const wasConfirmed = useRef(false)
    const [isTimeTaken, setIsTimeTaken] = useState(false)
    const heading = useRef<HTMLHeadingElement>(null)
    const form = useRef<HTMLFormElement>(null)
    const timeSection = useRef<HTMLFieldSetElement>(null)
    const canConfirm = start !== undefined && visitTime.status !== 'loading'
    const change = (changes: Selection) =>
        setSelection(withoutImpossible({ ...selection, ...changes }))
    const reset = () => {
        setSelection({})
        visitTime.reset()
        form.current?.querySelector('input')?.focus()
    }
    const askForAnotherTime = () => {
        visitTime.refuseStart()
        setIsTimeTaken(true)
        choice.change()
    }
    const confirm = () => {
        setIsTimeTaken(false)
        choice.confirm()
    }

    useEffect(() => {
        if (wasConfirmed.current === isConfirmed) return
        wasConfirmed.current = isConfirmed
        const target = !isConfirmed && isTimeTaken ? timeSection.current : heading.current
        target?.scrollIntoView()
        target?.focus({ preventScroll: true })
    }, [isConfirmed, isTimeTaken])

    return (
        <>
            <BookingColumn className={`overflow-x-clip ${isConfirmed ? 'pb-6' : ''}`}>
                <PageTitle
                    key={isConfirmed ? 'details' : 'services'}
                    ref={heading}
                    tabIndex={-1}
                    title={t('bookingForm.heading')}
                    accent={
                        !isConfirmed && (
                            <span className="text-blue">{t('bookingForm.headingAccent')}</span>
                        )
                    }
                    className="scroll-mt-32 text-[clamp(2.5rem,13vw,3.5rem)] outline-hidden md:text-[clamp(3.5rem,8.5vw,6.5rem)]"
                />
                {isConfirmed && totals && (
                    <details className="entrance group mt-4 leading-snug [--from:2rem] motion-safe:animate-[drift_0.8s_ease-out_backwards]">
                        <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-x-2 font-medium [&::-webkit-details-marker]:hidden">
                            {t('bookingForm.chosen')}
                            <ChevronIcon className="transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" />
                        </summary>
                        <dl className="grid gap-x-16 gap-y-4 pt-2 pb-4 sm:flex sm:flex-wrap">
                            <VisitRows start={start} items={chosenItems(selection)} {...totals} />
                        </dl>
                        <button type="button" onClick={choice.change} className={textButton}>
                            {t('bookingForm.change')}
                        </button>
                    </details>
                )}
            </BookingColumn>
            <div id="rezerwacja" hidden={isConfirmed} className={isTimeTaken ? undefined : slideIn}>
                <BookingColumn className="pb-section">
                    <form ref={form} onSubmit={(event) => event.preventDefault()}>
                        <ServiceChoices selection={selection} onChange={change} />
                        <VisitTimeChoice visitTime={visitTime} section={timeSection} />
                    </form>
                </BookingColumn>
                {!isConfirmed && (
                    <BookingSummary
                        selection={selection}
                        start={start}
                        onReset={reset}
                        onConfirm={canConfirm ? confirm : undefined}
                    />
                )}
            </div>
            <div hidden={!isConfirmed} className={slideIn}>
                <BookingBand>
                    <SignIn session={session} texts={t('signIn', { returnObjects: true })}>
                        {start !== undefined && (
                            <VisitDetails
                                requestKey={requestKey}
                                selection={selection}
                                start={start}
                                details={details}
                                onDetailsChange={setDetails}
                                photoChoice={photoChoice}
                                onTimeTaken={askForAnotherTime}
                                onSessionEnded={session.expire}
                                onSent={onSent}
                            />
                        )}
                    </SignIn>
                </BookingBand>
            </div>
        </>
    )
}
