import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { lengths, serviceCategories, type ServicePrice } from '../data/services.ts'
import { canHaveExtras, maxCount, withoutImpossible, type Selection } from '../lib/bookingRules.ts'
import BookingSummary from './BookingSummary.tsx'
import ChevronIcon from './icons/ChevronIcon.tsx'
import LengthGuide from './LengthGuide.tsx'
import Price from './Price.tsx'

type Category = (typeof serviceCategories)[number]
type Service = Category['items'][number]
type BaseCategory = Extract<Category, { id: 'styling' | 'pedicure' }>
type CountedService = Extract<Service, { choice: 'count' }>
type OptionalService = Exclude<Service, { choice: 'oneInCategory' }>

type FormProps = {
    selection: Selection
    onChange: (change: Selection) => void
}

const counts = Array.from({ length: maxCount + 1 }, (_, count) => count)

const row =
    'flex min-h-17 items-center gap-x-3 rounded-3xl border px-4 py-3 leading-snug has-disabled:opacity-50 max-xs:px-3 md:px-5'

type GroupProps = { legend: string; lockedReason?: string; children: ReactNode }

function Group({ legend, lockedReason, children }: GroupProps) {
    const reasonId = useId()

    return (
        <fieldset
            disabled={Boolean(lockedReason)}
            aria-describedby={lockedReason && reasonId}
            className="mt-section min-w-0"
        >
            <legend className="spaced mb-5">{legend}</legend>
            {lockedReason && (
                <p id={reasonId} className="mb-5 leading-snug">
                    {lockedReason}
                </p>
            )}
            <div className="grid auto-rows-fr gap-2.5">{children}</div>
        </fieldset>
    )
}

function RowText({ label, price }: { label: string; price?: ServicePrice }) {
    return (
        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
            <span className="min-w-0 wrap-break-word">{label}</span>{' '}
            {price && (
                <span className="ml-auto text-right font-medium xs:whitespace-nowrap">
                    <Price price={price} />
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
    required?: boolean
    onChange: (checked: boolean) => void
}

function ToggleRow({ label, price, onChange, ...input }: ToggleRowProps) {
    return (
        <label
            className={`${row} border-grey transition-colors duration-300 not-has-disabled:cursor-pointer not-has-disabled:hover:border-brown has-checked:border-brown`}
        >
            <input
                {...input}
                onChange={(event) => onChange(event.target.checked)}
                className="size-5 shrink-0 accent-brown enabled:cursor-pointer"
            />
            <RowText label={label} price={price} />
        </label>
    )
}

function CountRow({ service, selection, onChange }: FormProps & { service: CountedService }) {
    const { t } = useTranslation()
    const id = useId()
    const count = selection[service.id] ?? 0

    return (
        <div className="flex gap-2.5 has-disabled:opacity-50">
            <label
                htmlFor={id}
                className={`${row} min-w-0 flex-1 ${count > 0 ? 'border-brown' : 'border-grey'}`}
            >
                <RowText label={t(`services.item.${service.id}`)} price={service.price} />
            </label>
            <div className="relative shrink-0">
                <select
                    id={id}
                    name={service.id}
                    value={count}
                    onChange={(event) =>
                        onChange({ [service.id]: Number(event.target.value) || undefined })
                    }
                    className="size-full min-h-11 appearance-none rounded-3xl border border-brown/60 bg-beige pr-9 pl-4 max-xs:pr-7 max-xs:pl-3 enabled:cursor-pointer"
                >
                    {counts.map((option) => (
                        <option key={option} value={option}>
                            {t('bookingForm.nails', { count: option })}
                        </option>
                    ))}
                </select>
                <ChevronIcon className="pointer-events-none absolute inset-y-0 right-4 my-auto max-xs:right-3" />
            </div>
        </div>
    )
}

function OptionalRow({ service, selection, onChange }: FormProps & { service: OptionalService }) {
    const { t } = useTranslation()

    if (service.choice === 'count') return <CountRow {...{ service, selection, onChange }} />

    return (
        <ToggleRow
            type="checkbox"
            name={service.id}
            value="true"
            label={t(`services.item.${service.id}`)}
            price={service.price}
            checked={selection[service.id] ?? false}
            onChange={(checked) => onChange({ [service.id]: checked || undefined })}
        />
    )
}

function OneInCategory({ category, selection, onChange }: FormProps & { category: BaseCategory }) {
    const { t } = useTranslation()
    const chosen = selection[category.id]

    return (
        <Group legend={t(`services.category.${category.id}`)}>
            <ToggleRow
                type="radio"
                name={category.id}
                value=""
                label={t(`bookingForm.none.${category.id}`)}
                checked={!chosen}
                onChange={() => onChange({ [category.id]: undefined })}
            />
            {category.items.map(({ id, price }) => (
                <ToggleRow
                    key={id}
                    type="radio"
                    name={category.id}
                    value={id}
                    label={t(`services.item.${id}`)}
                    price={price}
                    checked={chosen === id}
                    onChange={() => onChange({ [category.id]: id })}
                />
            ))}
        </Group>
    )
}

function LengthChoice({ category, selection, onChange }: FormProps & { category: BaseCategory }) {
    const { t } = useTranslation()
    const price = category.items.find(({ id }) => id === selection.styling)?.price
    if (price?.kind !== 'perLength') return null

    return (
        <>
            <Group legend={t('bookingForm.length')}>
                {lengths.map((length) => (
                    <ToggleRow
                        key={length}
                        type="radio"
                        name="length"
                        value={length}
                        required
                        label={length}
                        price={{ kind: 'single', amount: price.amounts[length] }}
                        checked={selection.length === length}
                        onChange={() => onChange({ length })}
                    />
                ))}
            </Group>
            <div className="mt-2 flex justify-end px-4 md:px-5">
                <LengthGuide />
            </div>
        </>
    )
}

function CategoryChoices({ category, ...form }: FormProps & { category: Category }) {
    const { t } = useTranslation()

    if (category.id === 'styling' || category.id === 'pedicure') {
        return (
            <>
                <OneInCategory category={category} {...form} />
                <LengthChoice category={category} {...form} />
            </>
        )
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

export default function BookingForm({ preset }: { preset: Selection }) {
    const [selection, setSelection] = useState(preset)
    const change = (changes: Selection) =>
        setSelection(withoutImpossible({ ...selection, ...changes }))

    return (
        <form onSubmit={(event) => event.preventDefault()}>
            {serviceCategories.map((category) => (
                <CategoryChoices
                    key={category.id}
                    category={category}
                    selection={selection}
                    onChange={change}
                />
            ))}
            <BookingSummary selection={selection} />
        </form>
    )
}
