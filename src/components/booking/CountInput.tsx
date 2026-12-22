import { useTranslation } from 'react-i18next'
import { maxCount } from '../../lib/bookingRules.ts'
import ChevronIcon from '../icons/ChevronIcon.tsx'

type Props = {
    id: string
    name: string
    service: string
    count: number
    onChange: (count: number) => void
}

const button =
    'flex h-11 w-9 items-center justify-center touch-manipulation enabled:cursor-pointer not-in-disabled:disabled:opacity-40'

const withinLimits = (count: number) => Math.min(maxCount, Math.max(0, Math.trunc(count)))

export default function CountInput({ id, name, service, count, onChange }: Props) {
    const { t } = useTranslation()

    return (
        <div className="flex shrink-0 rounded-3xl border border-brown/60 outline-offset-4 has-focus-visible:outline">
            <button
                type="button"
                tabIndex={-1}
                aria-label={t('bookingForm.fewer', { service })}
                disabled={count === 0}
                onClick={() => onChange(count - 1)}
                className={button}
            >
                <ChevronIcon />
            </button>
            <input
                id={id}
                name={name}
                type="number"
                inputMode="numeric"
                min={0}
                max={maxCount}
                value={String(count)}
                onFocus={(event) => event.target.select()}
                onWheel={(event) => event.currentTarget.blur()}
                onChange={(event) => onChange(withinLimits(Number(event.target.value)))}
                className="w-7 appearance-none bg-transparent text-center outline-none [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
                type="button"
                tabIndex={-1}
                aria-label={t('bookingForm.more', { service })}
                disabled={count === maxCount}
                onClick={() => onChange(count + 1)}
                className={button}
            >
                <ChevronIcon className="rotate-180" />
            </button>
        </div>
    )
}
