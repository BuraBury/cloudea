import type { PanelVisit } from '../../lib/panelRules.ts'

export const noteTexts = {
    confirmed: 'Wizyta potwierdzona. Zablokuj teraz ten czas w Booksy.',
    declined: 'Prośba odrzucona. Termin jest znowu wolny.',
    notWaiting: 'Ta prośba nie czeka już na odpowiedź.',
    unknown:
        'Nie wiadomo, czy odpowiedź się zapisała. Jeśli prośba nadal czeka, odpowiedz jeszcze raz.',
    notBlocked: 'Nie udało się zapisać, że termin jest zablokowany w Booksy. Spróbuj ponownie.',
    blocked: 'Czas jest zablokowany. Strona już go nie proponuje.',
    unblocked: 'Blokada usunięta. Termin jest znowu wolny.',
    notUnblocked: 'Nie wiadomo, czy blokada się usunęła. Sprawdź kalendarz i spróbuj ponownie.',
    hoursChanged: 'Godziny otwarcia są zmienione.',
    added: 'Wizyta dodana. Zablokuj teraz ten czas w Booksy.',
    moved: 'Wizyta przeniesiona. Zwolnij w Booksy stary termin i zablokuj nowy.',
    cancelled: 'Wizyta odwołana. Zwolnij ten termin także w Booksy.',
    clientRemoved: 'Dane klientki są usunięte.',
    notCancelled: 'Nie wiadomo, czy wizyta została odwołana. Sprawdź kalendarz i spróbuj ponownie.',
}

export type NoteKind = keyof typeof noteTexts

export const leadsToBooksy = (kind: NoteKind) => kind === 'confirmed' || kind === 'added'

export type Note = { kind: NoteKind; oldVisit?: PanelVisit }
