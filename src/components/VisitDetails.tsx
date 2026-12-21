import { useRef, useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { policyPath, privacyPath } from '../data/links.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'
import { findProblem, type Selection } from '../lib/bookingRules.ts'
import { sendVisitRequest } from '../lib/visitRequest.ts'
import {
    findInvalidFields,
    longest,
    requestsNeedConfirmation,
    tidyDetails,
    type ClientDetails,
    type DetailField,
    type SavedVisit,
    type VisitProblem,
} from '../lib/visitRules.ts'
import { mainButton } from './buttonLooks.ts'
import ExternalLink from './ExternalLink.tsx'
import TextField, { TextArea } from './TextField.tsx'

const kind = requestsNeedConfirmation ? 'requested' : 'confirmed'

function DocumentLinks() {
    const { t } = useTranslation()
    const links = [
        { href: useLocalizedPath(privacyPath), label: t('privacy.link') },
        { href: useLocalizedPath(policyPath), label: t('policy.link') },
    ]

    return (
        <div className="leading-snug">
            <p>{t('visitDetails.documents')}</p>
            <ul>
                {links.map(({ href, label }) => (
                    <li key={href}>
                        <ExternalLink
                            href={href}
                            className="inline-block py-2 underline underline-offset-4 hover:decoration-2"
                        >
                            {label}
                        </ExternalLink>
                    </li>
                ))}
            </ul>
        </div>
    )
}

type ShownProblem =
    | Extract<VisitProblem, 'notOpen' | 'invalidRequest' | 'limitReached' | 'unavailable'>
    | 'servicesMissing'

type Props = {
    requestKey: string
    selection: Selection
    start?: number
    details: ClientDetails
    onDetailsChange: (details: ClientDetails) => void
    onServicesMissing: () => void
    onTimeMissing: () => void
    onTimeTaken: () => void
    onSessionEnded: () => void
    onSent: (visit: SavedVisit) => void
}

export default function VisitDetails({
    requestKey,
    selection,
    start,
    details,
    onDetailsChange,
    onServicesMissing,
    onTimeMissing,
    onTimeTaken,
    onSessionEnded,
    onSent,
}: Props) {
    const { t } = useTranslation()
    const language = useLanguage()
    const form = useRef<HTMLFormElement>(null)
    const [invalidFields, setInvalidFields] = useState<DetailField[]>([])
    const [problem, setProblem] = useState<ShownProblem>()
    const [isSending, setIsSending] = useState(false)
    const servicesProblem = findProblem(selection)

    const refuseFields = (fields: DetailField[]) => {
        setInvalidFields(fields)
        form.current?.querySelector<HTMLElement>(`[name="${fields[0]}"]`)?.focus()
    }
    const send = async (visitStart: number) => {
        setIsSending(true)
        const { visit, ...refusal } = await sendVisitRequest({
            key: requestKey,
            selection,
            start: new Date(visitStart).toISOString(),
            details: tidyDetails(details),
            language,
        })
        setIsSending(false)
        if (visit) return onSent(visit)

        switch (refusal.problem) {
            case 'signedOut':
                return onSessionEnded()
            case 'timeTaken':
                return onTimeTaken()
            case 'invalidDetails':
                return refuseFields(refusal.invalidFields ?? [])
            default:
                setProblem(refusal.problem ?? 'unavailable')
        }
    }
    const submit = (event: SubmitEvent) => {
        event.preventDefault()
        if (isSending) return
        const fields = findInvalidFields(tidyDetails(details))
        setInvalidFields(fields)
        setProblem(servicesProblem && 'servicesMissing')

        if (servicesProblem) onServicesMissing()
        else if (start === undefined) onTimeMissing()
        else if (fields.length > 0) refuseFields(fields)
        else void send(start)
    }

    const fieldProps = (field: DetailField) => ({
        name: field,
        label: t(`visitDetails.${field}`, { longest: longest[field] }),
        value: details[field],
        onChange: ({ target }: { target: { value: string } }) => {
            onDetailsChange({ ...details, [field]: target.value })
            setInvalidFields(invalidFields.filter((invalid) => invalid !== field))
        },
        message: invalidFields.includes(field)
            ? t(`visitDetails.invalid.${field}`, { longest: longest[field] })
            : undefined,
        isInvalid: invalidFields.includes(field),
    })
    const problemText = () => {
        if (problem !== 'servicesMissing') return problem && t(`visitDetails.problem.${problem}`)
        return servicesProblem && t(`bookingForm.problem.${servicesProblem}`)
    }

    return (
        <form ref={form} noValidate onSubmit={submit} className="mt-6 grid gap-5">
            <p className="leading-snug">{t(`visitDetails.${kind}.intro`)}</p>
            <TextField
                {...fieldProps('name')}
                type="text"
                autoComplete="name"
                maxLength={longest.name}
                required
            />
            <TextField
                {...fieldProps('phone')}
                type="tel"
                autoComplete="tel"
                maxLength={longest.phone}
                required
            />
            <TextArea {...fieldProps('message')} rows={4} />
            <DocumentLinks />
            <div>
                <button type="submit" className={mainButton}>
                    {t(isSending ? 'visitDetails.sending' : `visitDetails.${kind}.send`)}
                </button>
                <p aria-live="polite" className="leading-snug not-empty:mt-3">
                    {problemText()}
                </p>
            </div>
        </form>
    )
}
