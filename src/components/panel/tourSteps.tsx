import type { ReactNode } from 'react'
import { dayMs, salonInstant } from '../../lib/calendarRules.ts'
import { nextOpenDay, type PanelCalendar } from '../../lib/panelCalendar.ts'
import { actionButtonId, type PanelAnswer } from '../../lib/panelRules.ts'
import CheckIcon from '../icons/CheckIcon.tsx'
import QuestionIcon from '../icons/QuestionIcon.tsx'
import WarningIcon from '../icons/WarningIcon.tsx'
import { Day, Sign } from './TourSigns.tsx'

const exampleId = 1
const exampleMinutes = 150

export const exampleCalendar = (now: number): PanelCalendar => ({
    visits: [
        {
            id: exampleId,
            status: 'requested',
            start: new Date(salonInstant(nextOpenDay(now + dayMs, []), 10 * 60)).toISOString(),
            expiresAt: new Date(now + 0.9 * dayMs).toISOString(),
            items: [{ id: 'refill', count: 1, price: 140, length: 'M' }],
            price: 140,
            minutes: exampleMinutes,
            name: 'Ania (przykład)',
            phone: '512 345 678',
            email: 'ania@example.com',
            message: 'Poproszę o delikatny róż.',
            language: 'pl',
            inBooksy: false,
        },
    ],
    blocks: [],
    changedDays: [],
    needsTour: false,
})

type TourStep = {
    title: string
    content: ReactNode
    target?: string
    press?: 'open' | PanelAnswer
}

export const tourSteps: TourStep[] = [
    {
        title: 'Poznaj swój panel',
        content: (
            <p>
                Przejdziemy razem przez jedną wizytę. To tylko przykład: nic się nie zapisze i nikt
                nie dostanie e-maila.
            </p>
        ),
    },
    {
        title: 'Przyszła nowa prośba',
        content: (
            <>
                <p>
                    Prośby klientek czekają w „Do odpowiedzi”. Masz na odpowiedź najwyżej 24
                    godziny. Potem prośba znika, a termin znowu jest wolny.
                </p>
                <p className="font-medium">Naciśnij prośbę Ani.</p>
            </>
        ),
        target: '#panel-requests summary',
        press: 'open',
    },
    {
        title: 'Szczegóły prośby',
        content: (
            <p>
                Tu widzisz telefon, usługi, cenę i wiadomość. Niżej możesz zmienić długość wizyty,
                zanim ją potwierdzisz.
            </p>
        ),
        target: '#panel-requests dl',
    },
    {
        title: 'Gdy termin Ci nie pasuje',
        content: (
            <p>
                „Odrzuć” zwalnia termin. Możesz dopisać wiadomość, a klientka dostanie ją e-mailem.
            </p>
        ),
        target: '[data-tour=decline]',
    },
    {
        title: 'Gdy termin Ci pasuje',
        content: (
            <>
                <p>Klientka od razu dostanie e-mail z potwierdzeniem.</p>
                <p className="font-medium">Naciśnij „Potwierdź wizytę”.</p>
            </>
        ),
        target: '[data-tour=confirm]',
        press: { id: exampleId, answer: 'confirm', minutes: exampleMinutes },
    },
    {
        title: 'Teraz Booksy',
        content: (
            <>
                <p>
                    Booksy nie wie o wizytach z tej strony. Każda potwierdzona wizyta trafia więc na
                    listę do zablokowania.
                </p>
                <p className="font-medium">Naciśnij „Zablokuj w Booksy”.</p>
            </>
        ),
        target: '#tab-booksy',
        press: 'open',
    },
    {
        title: 'Zablokuj ten czas w Booksy',
        content: (
            <>
                <p>
                    Najpierw otwórz Booksy i zablokuj tam ten dzień i godziny, żeby nikt nie zajął
                    ich drugi raz. Dopiero potem odznacz wizytę tutaj. Ten przycisk sam niczego w
                    Booksy nie zmienia.
                </p>
                <p className="font-medium">
                    Teraz to przykład, więc od razu naciśnij „Zablokowane”.
                </p>
            </>
        ),
        target: '#panel-booksy li button',
        press: { id: exampleId, answer: 'blockedInBooksy' },
    },
    {
        title: 'Wszystkie wizyty',
        content: (
            <>
                <p>W kalendarzu są wizyty, prośby i blokady, dzień po dniu.</p>
                <p className="font-medium">Naciśnij „Kalendarz”.</p>
            </>
        ),
        target: '#tab-calendar',
        press: 'open',
    },
    {
        title: 'Znaki przy wizytach',
        content: (
            <>
                <ul className="grid gap-2">
                    <Sign sign={<QuestionIcon className="text-red" />}>
                        Prośba czeka na Twoją odpowiedź.
                    </Sign>
                    <Sign sign={<WarningIcon className="text-yellow" />}>
                        Potwierdzona, ale jeszcze niezablokowana w Booksy.
                    </Sign>
                    <Sign sign={<CheckIcon className="text-green" />}>
                        Potwierdzona i zablokowana w Booksy.
                    </Sign>
                </ul>
                <p className="font-medium">Naciśnij wizytę Ani.</p>
            </>
        ),
        target: '#panel-calendar li summary',
        press: 'open',
    },
    {
        title: 'Przenoszenie i odwoływanie',
        content: (
            <p>
                Tu wybierzesz wizycie nowy termin albo ją odwołasz. Klientka dostanie e-mail, a
                jeśli nie podała adresu, daj jej znać telefonicznie. Pamiętaj, żeby poprawić to też
                w Booksy.
            </p>
        ),
        target: '[data-tour=visit-actions]',
    },
    {
        title: 'Klientka dzwoni lub pisze',
        content: (
            <>
                <p>Jej wizytę wpiszesz sama.</p>
                <p className="font-medium">Naciśnij „Dodaj wizytę”.</p>
            </>
        ),
        target: `#${actionButtonId('visit')}`,
        press: 'open',
    },
    {
        title: 'Nowa wizyta',
        content: (
            <p>
                Wybierz dzień, godzinę i usługi, a potem wpisz imię i telefon. E-mail nie jest
                potrzebny. Zapisana wizyta jest od razu potwierdzona i trafia na listę do
                zablokowania w Booksy.
            </p>
        ),
        target: '#panel-calendar form',
    },
    {
        title: 'Urlop albo zajęty czas',
        content: (
            <p>
                „Zablokuj dni” zajmuje kilka godzin, cały dzień albo cały urlop. Użyj go też, gdy
                ktoś umówi się przez Booksy, bo ta strona o tym nie wie.
            </p>
        ),
        target: `#${actionButtonId('block')}`,
    },
    {
        title: 'Inne godziny otwarcia',
        content: (
            <p>
                „Zmień godziny” zamyka wybrane dni, zmienia ich godziny albo otwiera dzień, który
                zwykle jest zamknięty. Wizyty, które już są w kalendarzu, zostają.
            </p>
        ),
        target: `#${actionButtonId('hours')}`,
    },
    {
        title: 'Kolory w kalendarzu',
        content: (
            <>
                <p>Na komputerze obok zakładek widać cały miesiąc:</p>
                <ul className="grid gap-2">
                    <Sign sign={<Day className="border-2 border-blue" />}>
                        Niebieska obwódka: są wolne terminy i nie ma jeszcze wizyt.
                    </Sign>
                    <Sign sign={<Day className="bg-blue" />}>
                        Niebieskie tło: jest już wizyta lub prośba. Naciśnij taki dzień, żeby ją
                        zobaczyć.
                    </Sign>
                    <Sign sign={<Day className="opacity-40" />}>
                        Blada liczba: nie ma wizyt ani wolnych terminów.
                    </Sign>
                </ul>
            </>
        ),
        target: 'aside',
    },
    {
        title: 'To już wszystko',
        content: <p>Po naciśnięciu „Gotowe” zobaczysz swoje prawdziwe wizyty.</p>,
    },
]
