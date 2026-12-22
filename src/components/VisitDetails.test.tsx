import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    bookingPath,
    carePath,
    freeTimesPath,
    policyPath,
    privacyPath,
    sessionPath,
    signInCodePath,
    signInPath,
    signOutPath,
    visitRequestPath,
} from '../data/links.ts'
import { renderAt } from '../test/renderAt.tsx'

const email = 'ania@example.com'
const eight = '2027-01-29T07:00:00.000Z'
const noon = '2027-01-29T11:00:00.000Z'
const refill = `${bookingPath}?styling=refill&length=M&simple=3`

const requested = {
    start: eight,
    expiresAt: '2027-01-26T12:00:00+00:00',
    items: [
        { id: 'refill', count: 1, price: 140, length: 'M' },
        { id: 'simple', count: 3, price: 2.5 },
    ],
    price: 147.5,
    minutes: 150,
}

const refused = (status: number, problem: string, more?: object) => async () =>
    Response.json({ problem, ...more }, { status })
const accepted = async () => Response.json({ visit: requested })

let freeStarts: string[]
let session: { email: string | null }
const send = vi.fn<() => Promise<Response>>()
const server = vi.fn<typeof fetch>()

const sentRequests = () =>
    server.mock.calls
        .filter(([path]) => path === visitRequestPath)
        .map(([, init]) => JSON.parse(String(init!.body)))

const signOuts = () => server.mock.calls.filter(([path]) => path === signOutPath)

const field = (name: string | RegExp) => screen.findByRole('textbox', { name })
const button = (name: string) => screen.getByRole('button', { name })
const press = (name: string) => userEvent.click(button(name))
const pickHour = async (name: string) => userEvent.click(await screen.findByRole('radio', { name }))

async function confirmTime(hour: string) {
    await pickHour(hour)
    await press('Potwierdź wybór')
}

async function fillIn(name = 'Ania Testowa', phone = '512 345 678') {
    await userEvent.type(await field('Imię'), name)
    await userEvent.type(await field('Numer telefonu'), phone)
}

async function fillInAndSend() {
    await renderAt(refill)
    await confirmTime('8:00')
    await fillIn()
    await press('Wyślij prośbę o wizytę')
}

async function expectFilledIn() {
    expect(await field('Imię')).toHaveValue('Ania Testowa')
    expect(await field('Numer telefonu')).toHaveValue('512 345 678')
}

beforeEach(() => {
    freeStarts = [eight, noon]
    session = { email }
    send.mockReset().mockImplementation(accepted)
    server.mockReset().mockImplementation(async (input) => {
        const path = String(input)
        if (path.startsWith(freeTimesPath)) return Response.json({ starts: freeStarts })
        if (path === sessionPath) return Response.json(session)
        if (path === signInCodePath) return new Response(null, { status: 204 })
        if (path === signInPath) return Response.json({ email })
        if (path === signOutPath) return new Response(null, { status: 204 })
        return send()
    })
    vi.setSystemTime('2027-01-25T12:00Z')
    vi.spyOn(globalThis, 'fetch').mockImplementation(server)
})

afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
})

it('sends the request with the keyboard and says that it still has to be confirmed', async () => {
    await renderAt(refill)
    await confirmTime('8:00')
    expect(await field('Imię')).toHaveAttribute('autocomplete', 'given-name')
    expect(await field('Numer telefonu')).toHaveAttribute('autocomplete', 'tel')
    expect(await field('Numer telefonu')).toHaveAttribute('type', 'tel')

    await userEvent.type(await field(/^Wiadomość \(opcjonalnie/), 'Proszę o róż.')
    await fillIn(' Ania Testowa ', '512 345 678{Enter}')

    const heading = await screen.findByRole('heading', { level: 1, name: 'Dziękuję za zaufanie' })
    expect(heading).toHaveFocus()
    expect(sentRequests()).toEqual([
        {
            key: expect.stringMatching(/^[0-9a-f]{32}$/),
            selection: { styling: 'refill', length: 'M', simple: 3 },
            start: eight,
            details: { name: 'Ania Testowa', phone: '512 345 678', message: 'Proszę o róż.' },
            language: 'pl',
        },
    ])

    const page = within(screen.getByRole('main'))
    expect(page.getByText(/^Wizyta nie jest jeszcze potwierdzona/)).toHaveTextContent(
        'Poczekaj na potwierdzenie rezerwacji od Cloudea Nail Studio.',
    )
    const shown = page.getAllByRole('definition').map((entry) => entry.textContent)
    expect(shown).toEqual([
        expect.stringMatching(/^piątek, 29 stycznia.*8:00$/),
        'Uzupełnienie, korekta żelowa, M',
        'Proste × 3',
        expect.stringMatching(/^147,50\szł$/),
        expect.stringMatching(/^2\sgodz\. 30\smin$/),
    ])
    expect(screen.queryByRole('textbox')).toBeNull()
})

it('signs the client out once the request is sent, not before', async () => {
    send.mockRejectedValueOnce(new TypeError())
    await fillInAndSend()
    expect(await screen.findByText(/^Coś poszło nie tak/)).toBeVisible()
    expect(signOuts()).toEqual([])

    await press('Wyślij prośbę o wizytę')
    expect(await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })).toBeVisible()
    expect(signOuts()).toHaveLength(1)
})

it.each([
    ['', 'Wróć na stronę główną', '/', 'Przeczytaj o pielęgnacji paznokci', carePath],
    ['/de', 'Zurück zur Startseite', '/de', 'Mehr über Nagelpflege lesen', `/de${carePath}`],
])(
    'leads on to the website and the nail care page at "%s"',
    async (prefix, back, home, care, path) => {
        await fillInAndSend()
        await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })
        if (prefix) await userEvent.click(screen.getByRole('link', { name: 'de' }))
        expect(await screen.findByRole('link', { name: back })).toHaveAttribute('href', home)
        expect(screen.getByRole('link', { name: care })).toHaveAttribute('href', path)
    },
)

it('says so when the visit was confirmed at once', async () => {
    send.mockImplementation(async () => Response.json({ visit: { ...requested, expiresAt: null } }))
    await fillInAndSend()
    expect(await screen.findByRole('heading', { name: 'Wizyta umówiona' })).toHaveFocus()
    expect(screen.queryByText(/prośb/)).toBeNull()
})

it('links to the privacy page and the salon policy without leaving the form', async () => {
    await renderAt(refill)
    await confirmTime('8:00')
    for (const [name, path] of [
        [/^Polityka prywatności/, privacyPath],
        [/^Regulamin/, policyPath],
    ] as const) {
        const link = screen.getByRole('link', { name })
        expect(link).toHaveAttribute('href', path)
        expect(link).toHaveAttribute('target', '_blank')
    }
})

it('explains wrong details at their fields and goes to the first one', async () => {
    await renderAt(refill)
    await confirmTime('8:00')
    await userEvent.type(await field('Numer telefonu'), '12345')
    await press('Wyślij prośbę o wizytę')

    const name = await field('Imię')
    const phone = await field('Numer telefonu')
    expect(name).toHaveFocus()
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription('Wpisz swoje imię.')
    expect(phone).toHaveAccessibleDescription(/^Wpisz pełny numer telefonu/)

    await userEvent.type(name, 'Ania')
    expect(name).toHaveAttribute('aria-invalid', 'false')
    expect(phone).toHaveAttribute('aria-invalid', 'true')
    expect(sentRequests()).toEqual([])
})

it('lets only the characters of a phone number into its field', async () => {
    await renderAt(refill)
    await confirmTime('8:00')
    const phone = await field('Numer telefonu')
    await userEvent.type(phone, 'rwdf')
    expect(phone).toHaveValue('')
    await userEvent.type(phone, '+48 (512) 345-678')
    expect(phone).toHaveValue('+48 (512) 345-678')

    await userEvent.type(phone, 'x9', { initialSelectionStart: 3, initialSelectionEnd: 3 })
    expect(phone).toHaveValue('+489 (512) 345-678')

    await userEvent.clear(phone)
    await userEvent.paste('tel: 512 345 678')
    expect(phone).toHaveValue(' 512 345 678')
})

it('shows what only the server found wrong at its field', async () => {
    send.mockImplementation(refused(400, 'invalidDetails', { invalidFields: ['phone'] }))
    await fillInAndSend()
    const phone = await field('Numer telefonu')
    await vi.waitFor(() => expect(phone).toHaveFocus())
    expect(phone).toHaveAccessibleDescription(/^Wpisz pełny numer telefonu/)
})

describe('the step after the choice', () => {
    const section = () => screen.queryByRole('region', { name: 'Twoje dane' })
    const confirmButton = () => screen.queryByRole('button', { name: 'Potwierdź wybór' })

    it('opens with a button once the services, the day and the time are chosen', async () => {
        await renderAt(bookingPath)
        await userEvent.click(screen.getByRole('radio', { name: /^Uzupełnienie/ }))
        expect(confirmButton()).toBeNull()
        await userEvent.click(screen.getByRole('radio', { name: /^M / }))
        await screen.findByRole('radio', { name: '8:00' })
        expect(confirmButton()).toBeNull()

        await pickHour('8:00')
        expect(section()).toBeNull()
        await press('Potwierdź wybór')
        expect(section()).toBeVisible()
        expect(screen.getByRole('heading', { level: 1, name: 'Umów wizytę' })).toHaveFocus()
        expect(screen.queryByRole('radio')).toBeNull()
        expect(confirmButton()).toBeNull()
        expect(screen.queryByRole('button', { name: 'Reset' })).toBeNull()
        expect(screen.queryByRole('status')).toBeNull()
    })

    it('shows the whole choice above the form when it is opened', async () => {
        await renderAt(refill)
        await confirmTime('8:00')
        const styling = screen.getByText('Uzupełnienie, korekta żelowa, M')
        expect(styling).not.toBeVisible()
        await userEvent.click(screen.getByText('Wybrane usługi'))
        expect(styling).toBeVisible()
        expect(screen.getAllByRole('definition').map((entry) => entry.textContent)).toEqual([
            'piątek, 29 stycznia 8:00',
            'Uzupełnienie, korekta żelowa, M',
            'Proste × 3',
            '147,50\u00a0zł',
            '2 godz. 30 min',
        ])

        await press('Zmień wybór')
        await screen.findByRole('group', { name: 'Termin' })
        expect(screen.queryByRole('definition')).toBeNull()
    })

    it('goes back to the choice and keeps both', async () => {
        await renderAt(refill)
        await confirmTime('8:00')
        await fillIn()

        await userEvent.click(screen.getByText('Wybrane usługi'))
        await press('Zmień wybór')
        const title = await screen.findByRole('heading', { name: 'Umów wizytę Wybierz usługi' })
        await vi.waitFor(() => expect(title).toHaveFocus())
        expect(section()).toBeNull()
        expect(screen.getByRole('radio', { name: '8:00' })).toBeChecked()

        await confirmTime('12:00')
        await expectFilledIn()
        expect(screen.getByText(/29 stycznia.*12:00$/)).toBeInTheDocument()
    })

    it('stays open when the language changes', async () => {
        await renderAt(refill)
        await confirmTime('8:00')
        await fillIn()
        await userEvent.click(screen.getByRole('link', { name: 'de' }))
        expect(await field('Telefonnummer')).toHaveValue('512 345 678')
    })
})

it('asks for another time when somebody was faster and keeps everything else', async () => {
    send.mockImplementationOnce(async () => {
        freeStarts = [noon]
        return refused(409, 'timeTaken')()
    })
    await fillInAndSend()

    expect(await screen.findByText('Ten termin nie jest już wolny. Wybierz inny.')).toBeVisible()
    await vi.waitFor(() => expect(screen.getByRole('group', { name: 'Termin' })).toHaveFocus())
    expect(screen.queryByRole('radio', { name: '8:00' })).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent(/cena: 147,50 zł/)

    await confirmTime('12:00')
    await expectFilledIn()
    await press('Wyślij prośbę o wizytę')
    expect(await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })).toBeVisible()
    expect(sentRequests().map(({ start }) => start)).toEqual([eight, noon])
})

it.each([
    ['limitReached', 409, /^Masz już dwie nadchodzące wizyty lub prośby/],
    ['notOpen', 403, 'Rezerwacja przez stronę nie jest jeszcze otwarta.'],
    ['invalidRequest', 400, /^Strona się zmieniła/],
])('explains the refusal %s', async (problem, status, text) => {
    send.mockImplementation(refused(status, problem))
    await fillInAndSend()
    const message = await screen.findByText(text)
    expect(message).toHaveAttribute('aria-live', 'polite')
    await expectFilledIn()
})

it('asks for the email again when the session has ended and keeps everything', async () => {
    send.mockImplementationOnce(refused(401, 'signedOut'))
    await fillInAndSend()

    const address = await field('Adres e-mail')
    expect(address).toHaveFocus()
    expect(screen.getByText(/^Twoje logowanie wygasło/)).toHaveAttribute('aria-live', 'polite')
    await userEvent.type(address, `${email}{Enter}`)
    await userEvent.type(await field('Kod potwierdzający'), '12345678{Enter}')

    await field('Numer telefonu')
    await expectFilledIn()
    expect(screen.queryByText(/^Twoje logowanie wygasło/)).toBeNull()
    expect(screen.getByText(/29 stycznia.*8:00$/)).toBeInTheDocument()
    await press('Wyślij prośbę o wizytę')
    expect(await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })).toBeVisible()
})

it('can be sent again after a lost answer as the same request', async () => {
    send.mockRejectedValueOnce(new TypeError())
    await fillInAndSend()
    expect(await screen.findByText(/^Coś poszło nie tak\. Wyślij jeszcze raz/)).toBeVisible()

    await press('Wyślij prośbę o wizytę')
    expect(await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })).toBeVisible()
    const [first, second] = sentRequests()
    expect(second).toEqual(first)
})

it('sends once on a double click', async () => {
    let answer!: (response: Response) => void
    send.mockReturnValue(new Promise((resolve) => (answer = resolve)))
    await renderAt(refill)
    await confirmTime('8:00')
    await fillIn()
    await userEvent.dblClick(button('Wyślij prośbę o wizytę'))

    expect(button('Wysyłam…')).toBeVisible()
    expect(sentRequests()).toHaveLength(1)
    answer(await accepted())
    expect(await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })).toBeVisible()
})

describe('in German', () => {
    const fillInGerman = async (phone: string) => {
        await renderAt(`/de${refill}`)
        await pickHour('8:00')
        await press('Auswahl bestätigen')
        await userEvent.type(await field('Vorname'), 'Anna Beispiel')
        await userEvent.type(await field('Telefonnummer'), `${phone}{Enter}`)
    }

    it('sends the request and explains what happens next', async () => {
        await fillInGerman('01512 3456789')
        expect(
            await screen.findByRole('heading', { name: 'Danke für dein Vertrauen' }),
        ).toHaveFocus()
        expect(screen.getByText(/^Der Termin ist noch nicht bestätigt/)).toHaveTextContent(
            'Bitte warte auf die Buchungsbestätigung von Cloudea Nail Studio.',
        )
        expect(screen.getByText('Auffüllen, Gel-Korrektur, M')).toBeVisible()
        expect(sentRequests()[0]).toMatchObject({ language: 'de' })
    })

    it('explains wrong details, a taken time, the limit and an ended session', async () => {
        await fillInGerman('123')
        const phone = await field('Telefonnummer')
        expect(phone).toHaveAccessibleDescription(/^Gib die ganze Telefonnummer ein/)
        await userEvent.clear(phone)
        await userEvent.type(phone, '+49 1512 3456789')

        send.mockImplementationOnce(refused(409, 'limitReached'))
        await press('Terminanfrage senden')
        expect(await screen.findByText(/^Du hast schon zwei bevorstehende/)).toBeVisible()

        send.mockImplementationOnce(async () => {
            freeStarts = [noon]
            return refused(409, 'timeTaken')()
        })
        await press('Terminanfrage senden')
        expect(await screen.findByText(/^Dieser Termin ist nicht mehr frei/)).toBeVisible()

        await pickHour('12:00')
        await press('Auswahl bestätigen')
        send.mockImplementationOnce(refused(401, 'signedOut'))
        await press('Terminanfrage senden')
        expect(await screen.findByText(/^Deine Anmeldung ist abgelaufen/)).toBeVisible()
    })
})

it('shows the nail photo after the form in every step', async () => {
    session = { email: null }
    await renderAt(refill)
    await confirmTime('8:00')
    const address = await field('Adres e-mail')
    const photo = () => screen.getByRole('img', { name: /^French w odcieniach granatu/ })
    expect(address.compareDocumentPosition(photo())).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(photo()).toHaveAttribute('loading', 'lazy')

    await userEvent.type(address, `${email}{Enter}`)
    await userEvent.type(await field('Kod potwierdzający'), '12345678{Enter}')
    await field('Numer telefonu')
    expect(photo()).toBeVisible()
    await fillIn()
    await press('Wyślij prośbę o wizytę')
    await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })
    expect(photo()).toBeVisible()
})
