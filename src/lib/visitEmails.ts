import { address, bookingPath, panelPath, siteUrl, whatsappUrl } from '../data/links.ts'
import { i18nFor } from '../i18n'
import type { Language } from '../i18n/languages.ts'
import { pathIn } from '../i18n/paths.ts'
import type { ChosenItem } from './bookingRules.ts'
import { chosenByCategory, itemLabel } from './chosenServices.ts'
import { layOutEmail, type EmailBlock, type EmailRow } from './emailLayout.ts'
import { currencyFormat, formatDuration, formatSalonDayAndHour } from './formats.ts'

export type EmailedVisit = {
    start: string
    status: string
    expiresAt: string | null
    items: ChosenItem[]
    price: number
    minutes: number
    name: string | null
    phone: string | null
    email: string | null
    message: string | null
    language: Language
    declineMessage: string | null
    cancelMessage: string | null
}

export type ClientEmailKind =
    | 'received'
    | 'confirmed'
    | 'declined'
    | 'expired'
    | 'moved'
    | 'cancelled'
    | 'reminder'

export type SalonEmailKind = 'newRequest' | 'unanswered'

function visitRows(language: Language, { start, items, price, minutes }: EmailedVisit): EmailRow[] {
    const { t } = i18nFor[language]
    return [
        {
            label: t('visitTime.heading'),
            value: formatSalonDayAndHour(language, start),
            isMain: true,
        },
        { label: t('contact.address'), value: `${address.street}, ${address.city}` },
        ...chosenByCategory(items).map(({ id, chosen }) => ({
            label: t(`services.category.${id}`),
            value: chosen.map((item) => itemLabel(t, item)).join('; '),
        })),
        { label: t('bookingForm.price'), value: currencyFormat(language).format(price) },
        { label: t('bookingForm.time'), value: formatDuration(language, minutes) },
    ]
}

const quote = (label: string, text: string | null): EmailBlock[] =>
    text ? [{ kind: 'quote', label, text }] : []

export function clientEmail(kind: ClientEmailKind, visit: EmailedVisit) {
    const { language, start, declineMessage, cancelMessage } = visit
    const { t } = i18nFor[language]
    const isOff = kind === 'declined' || kind === 'expired' || kind === 'cancelled'

    return layOutEmail({
        language,
        subject: t(`emails.${kind}.subject`, { start: formatSalonDayAndHour(language, start) }),
        heading: { text: t(`emails.${kind}.heading`), isScript: !isOff },
        blocks: [
            { kind: 'text', text: t(`emails.${kind}.text`) },
            ...(isOff ? quote(t('emails.message'), declineMessage ?? cancelMessage) : []),
            { kind: 'rows', rows: visitRows(language, visit) },
            isOff
                ? {
                      kind: 'link',
                      label: t('emails.chooseAgain'),
                      url: siteUrl + pathIn(language, bookingPath),
                  }
                : {
                      kind: 'text',
                      text: t(kind === 'reminder' ? 'emails.cancelLate' : 'emails.cancel'),
                  },
            { kind: 'text', text: t('emails.contact') },
            { kind: 'link', label: t('booking.whatsapp'), url: whatsappUrl },
            { kind: 'signature', name: 'Klaudia' },
        ],
    })
}

function salonTitle(kind: SalonEmailKind, isWaiting: boolean, status: string) {
    if (isWaiting) {
        return kind === 'unanswered' ? 'Prośba bez odpowiedzi' : 'Nowa prośba o wizytę'
    }
    return status === 'confirmed' ? 'Nowa wizyta' : 'Nieaktualna prośba o wizytę'
}

export function salonEmail(kind: SalonEmailKind, visit: EmailedVisit) {
    const { start, status, expiresAt, name, phone, email, message, language } = visit
    const isWaiting =
        status === 'requested' && expiresAt !== null && Date.parse(expiresAt) > Date.now()
    const title = salonTitle(kind, isWaiting, status)
    const contact = [
        { label: 'Imię', value: name },
        { label: 'Telefon', value: phone },
        { label: 'E-mail', value: email },
        { label: 'Język', value: language === 'de' ? 'niemiecki' : 'polski' },
    ].flatMap(({ label, value }) => (value ? [{ label, value }] : []))

    return layOutEmail({
        language: 'pl',
        subject: `${title}: ${formatSalonDayAndHour('pl', start)}`,
        heading: { text: title },
        blocks: [
            ...(isWaiting
                ? ([
                      {
                          kind: 'text',
                          text: `Prośba czeka na odpowiedź do: ${formatSalonDayAndHour('pl', expiresAt)}. Potem wygaśnie.`,
                      },
                      { kind: 'link', label: 'Otwórz panel', url: siteUrl + panelPath },
                  ] as const)
                : []),
            { kind: 'rows', rows: [...contact, ...visitRows('pl', visit)] },
            ...quote('Wiadomość', message),
        ],
    })
}
