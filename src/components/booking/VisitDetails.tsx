import { useRef, useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { policyPath, privacyPath } from '../../data/links.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { useLocalizedPath } from '../../hooks/useLocalizedPath.ts'
import type { PhotoChoice } from '../../hooks/usePhotoChoice.ts'
import { useSending } from '../../hooks/useSending.ts'
import type { Selection } from '../../lib/bookingRules.ts'
import { uploadPhotos } from '../../lib/visitPhotos.ts'
import { sendVisitRequest } from '../../lib/visitRequest.ts'
import {
    findInvalidFields,
    longest,
    onlyPhoneCharacters,
    requestsNeedConfirmation,
    tidyDetails,
    type ClientDetails,
    type DetailField,
    type SavedVisit,
    type VisitProblem,
} from '../../lib/visitRules.ts'
import Button from '../Button.tsx'
import ExternalLink from '../ExternalLink.tsx'
import PhotoField from './PhotoField.tsx'
import SlidingArrow from '../SlidingArrow.tsx'
import TextField, { TextArea } from '../TextField.tsx'

const kind = requestsNeedConfirmation ? 'requested' : 'confirmed'

function DocumentLinks() {
    const { t } = useTranslation()
    const links = [
        { href: useLocalizedPath(privacyPath), label: t('privacy.link') },
        { href: useLocalizedPath(policyPath), label: t('policy.link') },
    ]

    return (
        <ul className="leading-snug">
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
    )
}

function dropOtherCharacters(input: HTMLInputElement) {
    const allowed = onlyPhoneCharacters(input.value)
    if (allowed === input.value) return
    const beforeCaret = input.value.slice(0, input.selectionStart ?? undefined)
    const caret = onlyPhoneCharacters(beforeCaret).length
    input.value = allowed
    input.setSelectionRange(caret, caret)
}

type ShownProblem =
    | Extract<
          VisitProblem,
          'notOpen' | 'invalidRequest' | 'limitReached' | 'photosMissing' | 'unavailable'
      >
    | 'tooManyPhotos'

type Props = {
    requestKey: string
    selection: Selection
    start: number
    details: ClientDetails
    onDetailsChange: (details: ClientDetails) => void
    photoChoice: PhotoChoice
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
    photoChoice,
    onTimeTaken,
    onSessionEnded,
    onSent,
}: Props) {
    const { t } = useTranslation()
    const language = useLanguage()
    const form = useRef<HTMLFormElement>(null)
    const [invalidFields, setInvalidFields] = useState<DetailField[]>([])
    const [problem, setProblem] = useState<ShownProblem>()
    const { isSending, sending } = useSending()
    const { photos, setPhotos, isPreparing } = photoChoice

    const refuseFields = (fields: DetailField[]) => {
        setInvalidFields(fields)
        form.current?.querySelector<HTMLElement>(`[name="${fields[0]}"]`)?.focus()
    }
    const sendPhotos = async () => {
        const uploaded = await uploadPhotos(photos)
        setPhotos(uploaded.photos)
        if (!uploaded.problem) return uploaded.photos.flatMap(({ link }) => link?.id ?? [])

        const { problem } = uploaded
        if (problem === 'signedOut') onSessionEnded()
        else if (problem === 'notOpen' || problem === 'tooManyPhotos') setProblem(problem)
        else setProblem('photosMissing')
    }
    const send = async () => {
        const photoIds = await sending(sendPhotos())
        if (!photoIds) return
        const { visit, ...refusal } = await sending(
            sendVisitRequest({
                key: requestKey,
                selection,
                start: new Date(start).toISOString(),
                details: tidyDetails(details),
                photos: photoIds,
                language,
            }),
        )
        if (visit) return onSent(visit)

        switch (refusal.problem) {
            case 'signedOut':
                return onSessionEnded()
            case 'timeTaken':
                return onTimeTaken()
            case 'invalidDetails':
                return refuseFields(refusal.invalidFields ?? [])
            case 'photosMissing':
                setPhotos(photos.map(({ key, file }) => ({ key, file })))
                return setProblem('photosMissing')
            default:
                setProblem(refusal.problem ?? 'unavailable')
        }
    }
    const submit = (event: SubmitEvent) => {
        event.preventDefault()
        if (isSending || isPreparing) return
        const fields = findInvalidFields(tidyDetails(details))
        setInvalidFields(fields)
        setProblem(undefined)

        if (fields.length > 0) refuseFields(fields)
        else void send()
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

    const phone = fieldProps('phone')

    return (
        <form ref={form} noValidate onSubmit={submit} className="grid gap-5">
            <TextField
                {...fieldProps('name')}
                type="text"
                autoComplete="given-name"
                maxLength={longest.name}
                required
            />
            <TextField
                {...phone}
                onChange={(event) => {
                    dropOtherCharacters(event.target)
                    phone.onChange(event)
                }}
                type="tel"
                autoComplete="tel"
                maxLength={longest.phone}
                required
            />
            <TextArea {...fieldProps('message')} rows={4} />
            <PhotoField choice={photoChoice} isLocked={isSending} />
            <div>
                <Button
                    type="submit"
                    variant="primary"
                    aria-disabled={isSending || isPreparing}
                    className="w-full"
                >
                    {t(isSending ? 'visitDetails.sending' : `visitDetails.${kind}.send`)}
                    <SlidingArrow className="max-xs:hidden" />
                </Button>
                <p aria-live="polite" className="leading-snug text-red not-empty:mt-3">
                    {problem && t(`visitDetails.problem.${problem}`)}
                </p>
            </div>
            <DocumentLinks />
        </form>
    )
}
