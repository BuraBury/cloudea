import { useRef, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { useKnownClients } from '../../hooks/useKnownClients.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { useVisitStart } from '../../hooks/useVisitStart.ts'
import { languageCodes, type Language } from '../../i18n/languages.ts'
import { estimate, findProblem, withoutImpossible, type Selection } from '../../lib/bookingRules.ts'
import type { Hours } from '../../lib/calendarRules.ts'
import { changeVisit } from '../../lib/panel.ts'
import { suggestedRange, usualBlock, type ChangeResult } from '../../lib/panelCalendar.ts'
import {
    findInvalidClientFields,
    hasEmail,
    tidyClient,
    type ClientContact,
    type ContactField,
    type KnownClient,
} from '../../lib/panelRules.ts'
import { longest } from '../../lib/visitRules.ts'
import ServiceChoices from '../booking/ServiceChoices.tsx'
import TextField, { SelectField } from '../TextField.tsx'
import CalendarForm from './CalendarForm.tsx'
import KnownClients from './KnownClients.tsx'
import TimeTaken from './TimeTaken.tsx'
import VisitLengthInput from './VisitLengthInput.tsx'
import VisitStartFields from './VisitStartFields.tsx'

const languageLabels = { pl: 'polski', de: 'niemiecki' }

const fields = {
    name: {
        label: 'Imię klientki',
        invalid: 'Wpisz imię klientki.',
        input: { type: 'text', maxLength: longest.name, required: true },
    },
    phone: {
        label: 'Numer telefonu',
        invalid: 'Wpisz pełny numer telefonu.',
        input: { type: 'tel', maxLength: longest.phone, required: true },
    },
    email: {
        label: 'Adres e-mail (opcjonalnie)',
        invalid: 'Popraw adres e-mail albo zostaw to pole puste.',
        input: { type: 'email', spellCheck: false },
    },
}

const contactFields = ['name', 'phone', 'email'] as const

function Refusal({ problem, inTheWay }: ChangeResult) {
    if (problem === 'timeTaken') {
        return <TimeTaken refusal="Nie dodano wizyty" inTheWay={inTheWay} />
    }
    return 'Nie wiadomo, czy wizyta się zapisała. Sprawdź kalendarz i spróbuj ponownie.'
}

type Props = {
    title: RefObject<HTMLHeadingElement | null>
    day: number
    hours: Hours | null
    onSaved: () => void
    onFailed: () => void
    onCancel: () => void
}

export default function AddVisitForm({ title, day, hours, onSaved, onFailed, onCancel }: Props) {
    const { t } = useTranslation()
    const contactArea = useRef<HTMLDivElement>(null)
    const [firstMinutes] = useState(() => suggestedRange(day, hours, Date.now()).from)
    const visitStart = useVisitStart(day, firstMinutes)
    const { start } = visitStart
    const [selection, setSelection] = useState<Selection>({})
    const [chosenMinutes, setChosenMinutes] = useState<number>()
    const minutes = chosenMinutes ?? estimate(selection)?.minutes ?? usualBlock
    const period = useVisitPeriod({ start, minutes })
    const [client, setClient] = useState<ClientContact>({ name: '', phone: '', email: '' })
    const [typedClient, setTypedClient] = useState(client)
    const [chosenClient, setChosenClient] = useState<KnownClient>()
    const { knownClients, findUnseen } = useKnownClients(chosenClient ? typedClient : client)
    const [language, setLanguage] = useState<Language>('pl')
    const [invalidFields, setInvalidFields] = useState<ContactField[]>([])
    const [isSending, setIsSending] = useState(false)
    const [failure, setFailure] = useState<ChangeResult>()
    const [mistake, setMistake] = useState<string>()

    const forgetRefusal = () => {
        setFailure(undefined)
        setMistake(undefined)
    }
    const changeServices = (changes: Selection) => {
        setSelection(withoutImpossible({ ...selection, ...changes }))
        setChosenMinutes(undefined)
        forgetRefusal()
    }
    const changeContact = (field: ContactField, value: string) => {
        setClient({ ...client, [field]: value })
        setInvalidFields(invalidFields.filter((invalid) => invalid !== field))
    }
    const focusContact = (field: ContactField) =>
        contactArea.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus()
    const forgetClient = () => {
        setChosenClient(undefined)
        setClient(typedClient)
        focusContact('name')
    }
    const chooseClient = (known: KnownClient) => {
        setTypedClient(client)
        setChosenClient(known)
        setClient({
            name: known.name,
            phone: known.phone ?? client.phone,
            email: known.email ?? client.email,
        })
        setInvalidFields([])
        forgetRefusal()
    }
    const save = async () => {
        const contact = tidyClient(client)
        const invalid = findInvalidClientFields(contact)
        setInvalidFields(invalid)
        forgetRefusal()
        const problem = findProblem(selection)
        if (problem) return setMistake(t(`bookingForm.problem.${problem}`))
        if (Date.parse(start) <= Date.now()) return setMistake('Ten czas już minął.')
        if (invalid.length > 0) {
            return focusContact(invalid[0])
        }

        setIsSending(true)
        const unseen = chosenClient ? [] : await findUnseen()
        if (unseen.length > 0 && !unseen.some((known) => hasEmail(known, client.email))) {
            setIsSending(false)
            return setMistake(
                'Masz już taką klientkę. Wybierz ją z listy albo zapisz jeszcze raz, żeby dodać nową.',
            )
        }
        const result = await changeVisit({
            change: 'add',
            start,
            minutes,
            selection,
            clientId: chosenClient?.id,
            client: { ...contact, language },
        })
        setIsSending(false)
        if (!result.problem) return onSaved()
        setFailure(result)
        onFailed()
    }

    return (
        <CalendarForm
            title={title}
            heading="Dodaj wizytę"
            submitLabel="Zapisz wizytę"
            isSending={isSending}
            refusal={mistake ?? (failure && <Refusal {...failure} />)}
            onSubmit={() => void save()}
            onCancel={onCancel}
        >
            <VisitStartFields visitStart={visitStart} onChange={forgetRefusal} />
            <div className="[--spacing-section:1.5rem]">
                <ServiceChoices selection={selection} onChange={changeServices} />
            </div>
            <VisitLengthInput
                minutes={minutes}
                hours={period.hours}
                onChange={(next) => {
                    setChosenMinutes(next)
                    forgetRefusal()
                }}
            />
            <div ref={contactArea} className="grid gap-5">
                {contactFields.map((field) => (
                    <TextField
                        key={field}
                        {...fields[field].input}
                        name={field}
                        label={fields[field].label}
                        autoComplete="off"
                        readOnly={field === 'email' && chosenClient?.hasConfirmedEmail}
                        value={client[field]}
                        onChange={(event) => changeContact(field, event.target.value)}
                        message={invalidFields.includes(field) ? fields[field].invalid : undefined}
                        isInvalid={invalidFields.includes(field)}
                    />
                ))}
                <KnownClients
                    clients={knownClients}
                    email={client.email}
                    chosen={chosenClient}
                    onChoose={chooseClient}
                    onForget={forgetClient}
                />
                <SelectField
                    label={t('language')}
                    name="language"
                    value={language}
                    onChange={(event) => setLanguage(event.target.value as Language)}
                >
                    {languageCodes.map((code) => (
                        <option key={code} value={code}>
                            {languageLabels[code]}
                        </option>
                    ))}
                </SelectField>
            </div>
        </CalendarForm>
    )
}
