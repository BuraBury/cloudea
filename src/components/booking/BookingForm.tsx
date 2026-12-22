import { useEffect, useId, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
    lengths,
    serviceCategories,
    type LengthAmounts,
    type ServicePrice,
} from '../../data/services.ts'
import type { Session } from '../../hooks/useSession.ts'
import { useConfirmedChoice } from '../../hooks/useConfirmedChoice.ts'
import { useVisitTime } from '../../hooks/useVisitTime.ts'
import {
    canHaveExtras,
    canHaveRemoval,
    chosenItems,
    estimate,
    withoutImpossible,
    type Selection,
} from '../../lib/bookingRules.ts'
import { createRequestKey } from '../../lib/visitRequest.ts'
import type { ClientDetails, SavedVisit } from '../../lib/visitRules.ts'
import { textButton } from '../buttonLooks.ts'
import BookingBand from './BookingBand.tsx'
import BookingColumn from './BookingColumn.tsx'
import BookingSummary from './BookingSummary.tsx'
import CountInput from './CountInput.tsx'
import ChevronIcon from '../icons/ChevronIcon.tsx'
import LengthGuide from '../LengthGuide.tsx'
import PageTitle from '../PageTitle.tsx'
import Price from '../Price.tsx'
import SignIn from '../SignIn.tsx'
import VisitDetails from './VisitDetails.tsx'
import VisitRows from './VisitRows.tsx'
import VisitTimeChoice from './VisitTimeChoice.tsx'

type Category = (typeof serviceCategories)[number]
type Service = Category['items'][number]
type BaseCategory = Extract<Category, { id: 'styling' | 'pedicure' }>
type CountedService = Extract<Service, { choice: 'count' }>
type OptionalService = Exclude<Service, { choice: 'oneInCategory' }>

type FormProps = {
    selection: Selection
    onChange: (change: Selection) => void
}

const row = 'flex min-h-16 items-center gap-x-3 py-2 leading-snug in-disabled:opacity-50'

type GroupProps = { legend: string; note?: string; lockedReason?: string; children: ReactNode }

function Group({ legend, note, lockedReason, children }: GroupProps) {
    const descriptionId = useId()
    const description = lockedReason ?? note

    return (
        <fieldset
            disabled={Boolean(lockedReason)}
            aria-describedby={description && descriptionId}
            className="mt-section min-w-0"
        >
            <legend className="spaced mb-2">{legend}</legend>
            {description && (
                <p id={descriptionId} className="mb-2 leading-snug">
                    {description}
                </p>
            )}
            <div className="divide-y divide-grey">{children}</div>
        </fieldset>
    )
}

function BookingPrice({ price }: { price: ServicePrice }) {
    const { t } = useTranslation()
    if (price.kind !== 'perLength') return <Price price={price} />

    const lowest = Math.min(...Object.values(price.amounts))
    return (
        <>
            {t('bookingForm.from')} <Price price={{ kind: 'single', amount: lowest }} />
        </>
    )
}

type RowTextProps = { label: string; price?: ServicePrice; className: string }

function RowText({ label, price, className }: RowTextProps) {
    return (
        <span className={`flex min-w-0 flex-1 items-center justify-between gap-x-3 ${className}`}>
            <span className="min-w-0 wrap-break-word">{label}</span>{' '}
            {price && (
                <span className="shrink-0 font-medium whitespace-nowrap">
                    <BookingPrice price={price} />
                </span>
            )}
        </span>
    )
}

type ToggleRowProps = {
    type: 'radio' | 'checkbox'
    name: string
    value?: string
    label: string
    price?: ServicePrice
    checked: boolean
    lockedReason?: string
    onChange: (checked: boolean) => void
}

function ToggleRow({ label, price, lockedReason, onChange, ...input }: ToggleRowProps) {
    const reasonId = useId()

    return (
        <div>
            <label
                className={`${row} cursor-pointer has-disabled:cursor-auto has-disabled:opacity-50`}
            >
                <input
                    {...input}
                    disabled={Boolean(lockedReason)}
                    aria-describedby={lockedReason && reasonId}
                    onChange={(event) => onChange(event.target.checked)}
                    className={`size-5 shrink-0 enabled:cursor-pointer ${input.type === 'radio' ? 'liquid-radio' : 'cross-checkbox'}`}
                />
                <RowText label={label} price={price} className="max-xs:flex-wrap" />
            </label>
            {lockedReason && (
                <p id={reasonId} className="pb-4 pl-8 leading-snug">
                    {lockedReason}
                </p>
            )}
        </div>
    )
}

function CountRow({ service, selection, onChange }: FormProps & { service: CountedService }) {
    const { t } = useTranslation()
    const id = useId()
    const label = t(`services.item.${service.id}`)

    return (
        <div className={row}>
            <label htmlFor={id} className="flex min-w-0 flex-1">
                <RowText
                    label={label}
                    price={service.price}
                    className="max-sm:flex-col max-sm:items-start"
                />
            </label>
            <CountInput
                id={id}
                name={service.id}
                service={label}
                count={selection[service.id] ?? 0}
                onChange={(count) => onChange({ [service.id]: count || undefined })}
            />
        </div>
    )
}

function OptionalRow({ service, selection, onChange }: FormProps & { service: OptionalService }) {
    const { t } = useTranslation()

    if (service.choice === 'count') return <CountRow {...{ service, selection, onChange }} />

    const isLocked = service.id === 'removal' && !canHaveRemoval(selection)

    return (
        <ToggleRow
            type="checkbox"
            name={service.id}
            value="true"
            label={t(`services.item.${service.id}`)}
            price={service.price}
            checked={selection[service.id] ?? false}
            lockedReason={isLocked ? t('bookingForm.problem.removalWithStyling') : undefined}
            onChange={(checked) => onChange({ [service.id]: checked || undefined })}
        />
    )
}

function LengthChoice({ amounts, selection, onChange }: FormProps & { amounts: LengthAmounts }) {
    const { t } = useTranslation()

    return (
        <fieldset className="min-w-0 pb-4 xs:pl-8">
            <legend className="sr-only">{t('bookingForm.length')}</legend>
            <div className="flex justify-between gap-x-2 sm:justify-start sm:gap-x-10">
                {lengths.map((length) => (
                    <label
                        key={length}
                        className="flex min-h-11 cursor-pointer items-center gap-x-1 leading-snug xs:gap-x-2"
                    >
                        <input
                            type="radio"
                            name="length"
                            value={length}
                            required
                            checked={selection.length === length}
                            onChange={() => onChange({ length })}
                            className="liquid-radio size-5 shrink-0 cursor-pointer"
                        />
                        <span className="flex flex-col sm:flex-row sm:gap-x-2">
                            <span>{length}</span>{' '}
                            <span className="font-medium whitespace-nowrap">
                                <Price price={{ kind: 'single', amount: amounts[length] }} />
                            </span>
                        </span>
                    </label>
                ))}
            </div>
            <div className="mt-3 flex">
                <LengthGuide />
            </div>
        </fieldset>
    )
}

function keepInView({ currentTarget }: ChangeEvent<HTMLElement>) {
    requestAnimationFrame(() => currentTarget.scrollIntoView({ block: 'nearest' }))
}

function OneInCategory({ category, selection, onChange }: FormProps & { category: BaseCategory }) {
    const { t } = useTranslation()
    const chosen = selection[category.id]

    return (
        <Group
            legend={t(`services.category.${category.id}`)}
            note={category.id === 'styling' ? t('services.note.renewal') : undefined}
        >
            <ToggleRow
                type="radio"
                name={category.id}
                value=""
                label={t(`bookingForm.none.${category.id}`)}
                checked={!chosen}
                onChange={() => onChange({ [category.id]: undefined })}
            />
            {category.items.map(({ id, price }) => (
                <div key={id} onChange={keepInView}>
                    <ToggleRow
                        type="radio"
                        name={category.id}
                        value={id}
                        label={t(`services.item.${id}`)}
                        price={price}
                        checked={chosen === id}
                        onChange={() => onChange({ [category.id]: id })}
                    />
                    {chosen === id && price.kind === 'perLength' && (
                        <LengthChoice
                            amounts={price.amounts}
                            selection={selection}
                            onChange={onChange}
                        />
                    )}
                </div>
            ))}
        </Group>
    )
}

function CategoryChoices({ category, ...form }: FormProps & { category: Category }) {
    const { t } = useTranslation()

    if (category.id === 'styling' || category.id === 'pedicure') {
        return <OneInCategory category={category} {...form} />
    }

    const isLocked = category.id !== 'services' && !canHaveExtras(form.selection)

    return (
        <Group
            legend={t(`services.category.${category.id}`)}
            lockedReason={isLocked ? t('bookingForm.problem.extrasNeedBase') : undefined}
        >
            {category.items.map((service) => (
                <OptionalRow key={service.id} service={service} {...form} />
            ))}
        </Group>
    )
}

const [styling, effects, decorations, services, pedicure] = serviceCategories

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

    const choicesFor = (category: Category) => (
        <CategoryChoices
            key={category.id}
            category={category}
            selection={selection}
            onChange={change}
        />
    )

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
                        <div className="grid gap-x-16 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr]">
                            {choicesFor(styling)}
                            <div className="min-w-0 lg:col-start-2 lg:row-span-3 lg:row-start-1">
                                {[effects, decorations].map(choicesFor)}
                            </div>
                            <div className="min-w-0 lg:row-start-3">{choicesFor(services)}</div>
                            {choicesFor(pedicure)}
                        </div>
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
