import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    bookingPath,
    freeTimesPath,
    sessionPath,
    signInCodePath,
    signInPath,
    signOutPath,
    visitPhotosPath,
    visitRequestPath,
} from '../../data/links.ts'
import { fakeTurnstile } from '../../test/fakeTurnstile.ts'
import { renderAt } from '../../test/renderAt.tsx'

vi.mock('../../lib/shrinkPhoto.ts', () => ({
    shrinkPhoto: async (file: File) => {
        if (file.name === 'broken.jpg') throw new Error()
        return file
    },
}))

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
const send = vi.fn<() => Promise<Response>>()
const upload = vi.fn<() => Promise<Response>>()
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
    fakeTurnstile()
    freeStarts = [eight, noon]
    send.mockReset().mockImplementation(accepted)
    let photoCount = 0
    upload.mockReset().mockImplementation(async () => Response.json({}))
    URL.createObjectURL = () => 'blob:preview'
    URL.revokeObjectURL = () => {}
    server.mockReset().mockImplementation(async (input, init) => {
        const path = String(input)
        if (path.startsWith(freeTimesPath)) return Response.json({ starts: freeStarts })
        if (path === sessionPath) return Response.json({ email })
        if (path === signInCodePath) return new Response(null, { status: 204 })
        if (path === signInPath) return Response.json({ email })
        if (path === visitPhotosPath) {
            const { count } = JSON.parse(String(init!.body))
            const links = Array.from({ length: count }, () => {
                const id = `photo-${++photoCount}`
                return { id, uploadUrl: `https://storage.test/${id}` }
            })
            return Response.json({ links })
        }
        if (path.startsWith('https://storage.test/')) return upload()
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
            photos: [],
            language: 'pl',
        },
    ])

    const page = within(screen.getByRole('main'))
    expect(page.getByText(/^Wizyta nie jest jeszcze potwierdzona/)).toBeVisible()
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

it('says so when the visit was confirmed at once', async () => {
    send.mockImplementation(async () => Response.json({ visit: { ...requested, expiresAt: null } }))
    await fillInAndSend()
    expect(await screen.findByRole('heading', { name: 'Wizyta umówiona' })).toHaveFocus()
    expect(screen.queryByText(/prośb/)).toBeNull()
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
    expect(phone).toHaveAccessibleDescription('Wpisz numer telefonu.')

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
    expect(phone).toHaveAccessibleDescription('Wpisz numer telefonu.')
})

describe('the step after the choice', () => {
    const section = () => screen.queryByRole('region', { name: 'Twoje dane' })
    const confirmButton = () => screen.queryByRole('button', { name: 'Potwierdź wybór' })

    it('opens with a button once the services, the day and the time are chosen', async () => {
        await renderAt(bookingPath)
        await userEvent.click(screen.getByRole('checkbox', { name: /^Uzupełnienie/ }))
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
    })

    it('goes back to the choice and keeps both', async () => {
        await renderAt(refill)
        await confirmTime('8:00')
        await fillIn()

        await userEvent.click(screen.getByText('Wybrane usługi'))
        expect(screen.getByText('Uzupełnienie, korekta żelowa, M')).toBeVisible()
        await press('Zmień wybór')
        const title = await screen.findByRole('heading', { name: 'Umów wizytę Wybierz usługi' })
        await vi.waitFor(() => expect(title).toHaveFocus())
        expect(section()).toBeNull()
        expect(screen.getByRole('radio', { name: '8:00' })).toBeChecked()

        await confirmTime('12:00')
        await expectFilledIn()
        expect(screen.getByText(/29 stycznia.*12:00$/)).toBeInTheDocument()
    })

    it('stays open when the language changes and sends the new one', async () => {
        await renderAt(refill)
        await confirmTime('8:00')
        await fillIn()
        await userEvent.click(screen.getByRole('link', { name: 'de' }))
        expect(await field('Telefonnummer')).toHaveValue('512 345 678')

        await press('Terminanfrage senden')
        await screen.findByRole('heading', { name: 'Danke für dein Vertrauen' })
        expect(sentRequests()).toMatchObject([{ language: 'de' }])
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

it('explains a refusal and keeps the details', async () => {
    send.mockImplementation(refused(409, 'limitReached'))
    await fillInAndSend()
    expect(await screen.findByText('Masz już dwie nadchodzące wizyty.')).toBeVisible()
    await expectFilledIn()
})

it('asks for the email again when the session has ended and keeps everything', async () => {
    send.mockImplementationOnce(refused(401, 'signedOut'))
    await fillInAndSend()

    const address = await field('Adres e-mail')
    expect(address).toHaveFocus()
    expect(screen.getByText(/^Twoje logowanie wygasło/)).toBeVisible()
    await userEvent.type(address, `${email}{Enter}`)
    await userEvent.type(await field('Kod potwierdzający'), '12345678{Enter}')

    await field('Numer telefonu')
    await expectFilledIn()
    expect(screen.queryByText(/^Twoje logowanie wygasło/)).toBeNull()
    expect(screen.getByText(/29 stycznia.*8:00$/)).toBeInTheDocument()
    await press('Wyślij prośbę o wizytę')
    expect(await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })).toBeVisible()
})

it('sends the same request again after a lost answer and signs out only once it is saved', async () => {
    send.mockRejectedValueOnce(new TypeError())
    await fillInAndSend()
    expect(await screen.findByText(/^Coś poszło nie tak\. Wyślij jeszcze raz/)).toBeVisible()
    expect(signOuts()).toEqual([])

    await press('Wyślij prośbę o wizytę')
    expect(await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })).toBeVisible()
    const [first, second] = sentRequests()
    expect(second).toEqual(first)
    expect(signOuts()).toHaveLength(1)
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

describe('photos', () => {
    const photo = (name = 'nails.jpg') => new File([name], name, { type: 'image/jpeg' })
    const previews = () => screen.queryAllByRole('img', { name: /^Zdjęcie \d$/ })
    const sentPhotos = () => sentRequests().map(({ photos }) => photos)
    const pick = (...photos: File[]) =>
        userEvent.upload(screen.getByLabelText('Dodaj zdjęcia', { selector: 'input' }), photos)

    beforeEach(async () => {
        await renderAt(refill)
        await confirmTime('8:00')
        await fillIn()
    })

    it('can be added and removed, and leave the phone only with the request', async () => {
        await pick(photo(), photo(), photo())
        await vi.waitFor(() => expect(previews()).toHaveLength(3))
        await press('Usuń zdjęcie 2')
        expect(previews()).toHaveLength(2)
        expect(upload).not.toHaveBeenCalled()

        await press('Wyślij prośbę o wizytę')
        await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })
        expect(sentPhotos()).toEqual([['photo-1', 'photo-2']])
    })

    it('are limited to three, and unreadable ones are explained', async () => {
        await pick(photo('broken.jpg'))
        expect(await screen.findByText(/^Nie udało się otworzyć zdjęcia/)).toBeVisible()
        await pick(photo(), photo(), photo(), photo())
        expect(await screen.findByText('Możesz dodać najwyżej 3 zdjęcia.')).toBeVisible()
        await vi.waitFor(() => expect(previews()).toHaveLength(3))
    })

    it('that failed are sent again without the others, and the form stays', async () => {
        await pick(photo(), photo())
        await vi.waitFor(() => expect(previews()).toHaveLength(2))
        upload.mockRejectedValueOnce(new TypeError())
        await press('Wyślij prośbę o wizytę')
        expect(await screen.findByText(/^Zdjęcia się nie wysłały/)).toBeVisible()
        await expectFilledIn()
        expect(previews()).toHaveLength(2)
        expect(sentRequests()).toEqual([])

        await press('Wyślij prośbę o wizytę')
        await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })
        expect(upload).toHaveBeenCalledTimes(3)
        expect(sentPhotos()).toEqual([['photo-1', 'photo-2']])
    })

    it('that arrived although the answer was lost are not sent twice', async () => {
        await pick(photo())
        await vi.waitFor(() => expect(previews()).toHaveLength(1))
        upload
            .mockRejectedValueOnce(new TypeError())
            .mockImplementationOnce(async () =>
                Response.json({ code: 'KeyAlreadyExists' }, { status: 400 }),
            )
        await press('Wyślij prośbę o wizytę')
        await screen.findByText(/^Zdjęcia się nie wysłały/)
        await press('Wyślij prośbę o wizytę')
        await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })
        expect(sentPhotos()).toEqual([['photo-1']])
    })

    it('that the server no longer has are uploaded again', async () => {
        await pick(photo())
        await vi.waitFor(() => expect(previews()).toHaveLength(1))
        send.mockImplementationOnce(refused(409, 'photosMissing'))
        await press('Wyślij prośbę o wizytę')
        await screen.findByText(/^Zdjęcia się nie wysłały/)

        await press('Wyślij prośbę o wizytę')
        await screen.findByRole('heading', { name: 'Dziękuję za zaufanie' })
        expect(sentPhotos()).toEqual([['photo-1'], ['photo-2']])
    })
})
