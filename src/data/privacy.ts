import type { Language } from '../i18n/languages.ts'
import { address, business } from './links.ts'

export type PrivacyBlock = string | string[]

type PrivacySection = { heading: string; blocks: PrivacyBlock[] }

const street = `ul. ${address.street}`
const email = `mailto:${business.email}`

export const privacySections: Record<Language, PrivacySection[]> = {
    pl: [
        {
            heading: 'Kto odpowiada za Twoje dane',
            blocks: [
                `Mam na imię Klaudia i prowadzę salon Cloudea. Administratorem Twoich danych osobowych jest ${business.name}, ${street}, ${address.city}, NIP: ${business.taxId}, REGON: ${business.registryNumber}.`,
                `W sprawach związanych z danymi napisz do mnie: ${email}.`,
                'Ta polityka dotyczy mojej strony i rezerwacji przez nią. Jeśli umówisz się przez telefon lub w wiadomości, mogę dodać Twoją wizytę do tego samego kalendarza. Wtedy obowiązują te same zasady.',
                'Booksy, WhatsApp, Instagram i Facebook to osobne serwisy, które mają własne zasady ochrony danych.',
            ],
        },
        {
            heading: 'Jakie dane zbieram',
            blocks: [
                [
                    'imię lub imię i nazwisko, numer telefonu i adres e-mail,',
                    'wiadomość i zdjęcia, jeśli je dodasz,',
                    'Twoje wizyty: termin, wybrane usługi i ich ceny oraz to, czy wizyta jest potwierdzona lub odwołana,',
                    'jednorazowy kod do logowania i plik cookie, który pamięta Twoje logowanie,',
                    'dane techniczne, które wysyła Twoja przeglądarka, na przykład adres IP.',
                ],
            ],
        },
        {
            heading: 'Po co mi te dane i na jakiej podstawie',
            blocks: [
                [
                    'Rezerwacja i wizyta. Dzięki danym kontaktowym odpowiadam na Twoją prośbę o wizytę, wysyłam potwierdzenia i przypomnienia i mogę dać znać, gdy coś się zmieni. Wiadomość i zdjęcia pomagają mi zrozumieć, jakiej stylizacji chcesz. Podstawa: umowa o wykonanie usługi i działania na Twoją prośbę przed jej zawarciem (art. 6 ust. 1 lit. b RODO).',
                    'Logowanie. Kod potwierdza, że adres e-mail należy do Ciebie, a plik cookie pozwala Ci wrócić do swoich wizyt bez nowego kodu. Podstawa jest ta sama (art. 6 ust. 1 lit. b RODO).',
                    'Czas po wizycie. Przechowuję dane, żeby odpowiadać na pytania i reklamacje oraz ułatwić Ci kolejną rezerwację. To mój prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO).',
                    'Bezpieczeństwo. Dane techniczne pozwalają wyświetlić stronę i chronić ją przed botami. To również mój prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO).',
                ],
            ],
        },
        {
            heading: 'Kto jeszcze ma do nich dostęp',
            blocks: [
                'Panel z rezerwacjami mogą otworzyć tylko wybrane osoby. Strona i rezerwacje działają też dzięki tym firmom:',
                [
                    'Supabase przechowuje bazę danych i zdjęcia oraz obsługuje logowanie.',
                    'Cloudflare udostępnia stronę i chroni ją przed botami narzędziem Turnstile. Gdy prosisz o kod do logowania, Turnstile sprawdza między innymi adres IP i dane przeglądarki. Cloudflare używa ich też we własnym celu: żeby lepiej rozpoznawać boty. Więcej: https://www.cloudflare.com/turnstile-privacy-policy/',
                    'Google dostarcza Gmail, przez który wysyłam i odbieram e-maile, także te ze szczegółami Twojej wizyty. Google przetwarza je według własnej polityki prywatności: https://policies.google.com/privacy?hl=pl',
                ],
            ],
        },
        {
            heading: 'Czy dane trafiają poza Unię Europejską',
            blocks: [
                'Baza danych i zdjęcia są przechowywane w Unii Europejskiej. Firmy, z których korzystam, działają jednak na całym świecie, więc część danych może trafić także poza nią. Chronią je wtedy zabezpieczenia przewidziane w RODO. Ich treść znajdziesz pod podanymi adresami.',
                [
                    'Supabase (Singapur i USA): standardowe klauzule umowne przyjęte przez Komisję Europejską. https://supabase.com/legal/customer-resources/data-processing-addendum',
                    'Cloudflare (USA i inne kraje): decyzja Komisji Europejskiej o Ramach ochrony danych UE–USA, a gdy nie ma ona zastosowania, standardowe klauzule umowne. https://www.cloudflare.com/cloudflare-customer-dpa/',
                    'Google (USA i inne kraje): decyzje Komisji Europejskiej o odpowiednim poziomie ochrony, w tym o Ramach ochrony danych UE–USA, a w pozostałych przypadkach standardowe klauzule umowne. https://policies.google.com/privacy/frameworks?hl=pl',
                ],
            ],
        },
        {
            heading: 'Jak długo przechowuję dane',
            blocks: [
                'Imię i nazwisko, telefon, adres e-mail, wiadomości i zdjęcia usuwam z systemu rezerwacji 12 miesięcy po Twojej ostatniej wizycie.',
                'Możesz poprosić o wcześniejsze usunięcie. Dłużej zachowam tylko to, czego wymagają przepisy.',
                'Zapis wizyty bez danych, po których można Cię rozpoznać, może zostać w systemie.',
            ],
        },
        {
            heading: 'Czy musisz podawać dane',
            blocks: [
                'Nie musisz, ale bez imienia, numeru telefonu i adresu e-mail nie zarezerwujesz wizyty przez stronę. Wiadomość i zdjęcia są zawsze dobrowolne.',
                'Jeśli nie masz jeszcze 18 lat, pamiętaj, że zgodnie z regulaminem przyjmuję osoby powyżej 16 roku życia za zgodą rodzica lub opiekuna prawnego.',
            ],
        },
        {
            heading: 'Jakie masz prawa',
            blocks: [
                'Możesz poprosić mnie o:',
                [
                    'dostęp do swoich danych i ich kopię,',
                    'poprawienie danych, które są błędne lub niepełne,',
                    'usunięcie danych,',
                    'ograniczenie ich przetwarzania,',
                    'przekazanie danych Tobie lub innej firmie w formacie, który odczyta komputer.',
                ],
                'Prawo do sprzeciwu: jeśli używam danych na podstawie prawnie uzasadnionego interesu, możesz w każdej chwili się temu sprzeciwić ze względu na swoją szczególną sytuację.',
                `Wystarczy, że napiszesz: ${email}. To nic nie kosztuje, a odpowiedź dostaniesz najpóźniej w ciągu miesiąca.`,
                'Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych, ul. Stanisława Moniuszki 1A, 00-014 Warszawa, https://uodo.gov.pl. Jeśli mieszkasz lub pracujesz w innym kraju Unii Europejskiej, możesz zwrócić się do tamtejszego urzędu.',
            ],
        },
        {
            heading: 'Cookies i pamięć przeglądarki',
            blocks: [
                'Po zalogowaniu strona zapisuje plik cookie, który pamięta Twoje logowanie. Jest potrzebny do rezerwacji, a skrypty na stronie nie mogą go odczytać.',
                'W pamięci Twojej przeglądarki strona zapisuje też wybrany język, to, które podpowiedzi nie są Ci już potrzebne, i miejsce, do którego przewinięto stronę. Te informacje zostają na Twoim urządzeniu. Możesz je usunąć w ustawieniach przeglądarki.',
                'Nie używam cookies do reklam ani statystyk.',
            ],
        },
        {
            heading: 'Czy decyzje zapadają automatycznie',
            blocks: [
                'Nie. System pokazuje wolne terminy i pilnuje zasad rezerwacji, ale każdą prośbę o wizytę sprawdzam osobiście. Prośba, na którą nie odpowiem na czas, wygasa. Nie profiluję Cię i nie podejmuję wobec Ciebie decyzji wyłącznie automatycznie w rozumieniu art. 22 RODO.',
            ],
        },
    ],
    de: [
        {
            heading: 'Wer für deine Daten verantwortlich ist',
            blocks: [
                `Ich heiße Klaudia und führe das Nagelstudio Cloudea. Verantwortlich für deine personenbezogenen Daten ist ${business.name}, ${street}, ${address.city}, Polen, Steuernummer (NIP): ${business.taxId}, Unternehmensnummer (REGON): ${business.registryNumber}.`,
                `Wenn es um deine Daten geht, schreib mir: ${email}.`,
                'Diese Erklärung gilt für meine Website und für Buchungen über sie. Wenn du telefonisch oder per Nachricht buchst, kann ich deinen Termin in denselben Kalender eintragen. Dann gelten dieselben Regeln.',
                'Booksy, WhatsApp, Instagram und Facebook sind eigene Dienste mit eigenen Datenschutzregeln.',
            ],
        },
        {
            heading: 'Welche Daten ich erhebe',
            blocks: [
                [
                    'deinen Vornamen oder Vor- und Nachnamen, deine Telefonnummer und E-Mail-Adresse,',
                    'deine Nachricht und deine Fotos, wenn du welche hinzufügst,',
                    'deine Termine: Zeitpunkt, gewählte Leistungen und ihre Preise sowie die Angabe, ob der Termin bestätigt oder abgesagt ist,',
                    'einen einmaligen Anmeldecode und ein Cookie, das sich merkt, dass du angemeldet bist,',
                    'technische Daten, die dein Browser sendet, zum Beispiel die IP-Adresse.',
                ],
            ],
        },
        {
            heading: 'Wofür ich sie brauche und auf welcher Grundlage',
            blocks: [
                [
                    'Buchung und Termin. Mit deinen Kontaktdaten beantworte ich deine Terminanfrage, schicke dir Bestätigungen und Erinnerungen und kann dir Bescheid geben, wenn sich etwas ändert. Nachricht und Fotos helfen mir zu verstehen, welches Design du möchtest. Grundlage: der Vertrag über die Leistung und Schritte vor dem Vertrag, um die du mich bittest (Art. 6 Abs. 1 Buchst. b DSGVO).',
                    'Anmeldung. Der Code bestätigt, dass die E-Mail-Adresse dir gehört, und mit dem Cookie kommst du ohne neuen Code zu deinen Terminen zurück. Die Grundlage ist dieselbe (Art. 6 Abs. 1 Buchst. b DSGVO).',
                    'Die Zeit nach dem Termin. Ich speichere die Daten, um Fragen und Reklamationen zu beantworten und dir die nächste Buchung zu erleichtern. Das ist mein berechtigtes Interesse (Art. 6 Abs. 1 Buchst. f DSGVO).',
                    'Sicherheit. Mit den technischen Daten wird die Website angezeigt und vor Bots geschützt. Auch das ist mein berechtigtes Interesse (Art. 6 Abs. 1 Buchst. f DSGVO).',
                ],
            ],
        },
        {
            heading: 'Wer sonst noch Zugriff hat',
            blocks: [
                'Die Buchungsübersicht können nur ausgewählte Personen öffnen. Außerdem laufen die Website und die Buchungen über diese Firmen:',
                [
                    'Supabase speichert die Datenbank und die Fotos und kümmert sich um die Anmeldung.',
                    'Cloudflare stellt die Website bereit und schützt sie mit dem Werkzeug Turnstile vor Bots. Wenn du einen Anmeldecode anforderst, prüft Turnstile unter anderem deine IP-Adresse und Browserdaten. Cloudflare nutzt sie auch für einen eigenen Zweck: um Bots besser zu erkennen. Mehr dazu: https://www.cloudflare.com/turnstile-privacy-policy/',
                    'Google stellt Gmail bereit. Darüber sende und empfange ich E-Mails, auch die mit den Einzelheiten deines Termins. Google verarbeitet sie nach der eigenen Datenschutzerklärung: https://policies.google.com/privacy?hl=de',
                ],
            ],
        },
        {
            heading: 'Ob Daten die Europäische Union verlassen',
            blocks: [
                'Die Datenbank und die Fotos werden in der Europäischen Union gespeichert. Die Firmen, mit denen ich arbeite, sind aber weltweit tätig, daher kann ein Teil der Daten auch in andere Länder gelangen. Dann schützen sie die Garantien, die die DSGVO vorsieht. Den Wortlaut findest du unter den angegebenen Adressen.',
                [
                    'Supabase (Singapur und USA): Standardvertragsklauseln der Europäischen Kommission. https://supabase.com/legal/customer-resources/data-processing-addendum',
                    'Cloudflare (USA und andere Länder): Beschluss der Europäischen Kommission zum Datenschutzrahmen EU–USA und, wo er nicht gilt, Standardvertragsklauseln. https://www.cloudflare.com/cloudflare-customer-dpa/',
                    'Google (USA und andere Länder): Angemessenheitsbeschlüsse der Europäischen Kommission, auch der zum Datenschutzrahmen EU–USA, und in den übrigen Fällen Standardvertragsklauseln. https://policies.google.com/privacy/frameworks?hl=de',
                ],
            ],
        },
        {
            heading: 'Wie lange ich die Daten speichere',
            blocks: [
                'Name, Telefonnummer, E-Mail-Adresse, Nachrichten und Fotos lösche ich 12 Monate nach deinem letzten Termin aus dem Buchungssystem.',
                'Du kannst mich bitten, das früher zu tun. Länger behalte ich nur, was das Gesetz verlangt.',
                'Der Eintrag eines Termins ohne Daten, an denen man dich erkennen kann, darf im System bleiben.',
            ],
        },
        {
            heading: 'Ob du deine Daten angeben musst',
            blocks: [
                'Du musst nicht, aber ohne Namen, Telefonnummer und E-Mail-Adresse kannst du über die Website keinen Termin buchen. Nachricht und Fotos sind immer freiwillig.',
                'Wenn du noch keine 18 bist, denk daran: Laut meinen AGB empfange ich Personen über 16 Jahren mit Zustimmung eines Elternteils oder Vormunds.',
            ],
        },
        {
            heading: 'Welche Rechte du hast',
            blocks: [
                'Du kannst von mir verlangen:',
                [
                    'Auskunft über deine Daten und eine Kopie davon,',
                    'die Berichtigung falscher oder unvollständiger Daten,',
                    'die Löschung deiner Daten,',
                    'die Einschränkung ihrer Verarbeitung,',
                    'die Übergabe deiner Daten an dich oder eine andere Firma in einem maschinenlesbaren Format.',
                ],
                'Widerspruchsrecht: Wenn ich Daten auf Grundlage meines berechtigten Interesses nutze, kannst du dem jederzeit aus Gründen widersprechen, die sich aus deiner besonderen Situation ergeben.',
                `Schreib mir einfach: ${email}. Das kostet nichts, und du bekommst spätestens innerhalb eines Monats eine Antwort.`,
                'Du kannst dich auch bei der polnischen Datenschutzbehörde beschweren: Prezes UODO, ul. Moniuszki 1A, 00-014 Warszawa, Polen, https://uodo.gov.pl. Wenn du in einem anderen Land der Europäischen Union wohnst oder arbeitest, kannst du dich an die Behörde dort wenden.',
            ],
        },
        {
            heading: 'Cookies und Browserspeicher',
            blocks: [
                'Nach der Anmeldung speichert die Website ein Cookie, das sich deine Anmeldung merkt. Es ist für die Buchung nötig, und Skripte auf der Website können es nicht lesen.',
                'Im Speicher deines Browsers merkt sich die Website außerdem die gewählte Sprache, welche Hinweise du nicht mehr brauchst und bis wohin die Seite gescrollt wurde. Diese Angaben bleiben auf deinem Gerät. Du kannst sie in den Einstellungen deines Browsers löschen.',
                'Ich verwende keine Cookies für Werbung oder Statistik.',
            ],
        },
        {
            heading: 'Ob Entscheidungen automatisch fallen',
            blocks: [
                'Nein. Das System zeigt freie Zeiten und achtet auf die Buchungsregeln, aber jede Terminanfrage prüfe ich persönlich. Eine Anfrage, die ich nicht rechtzeitig beantworte, verfällt. Ich erstelle kein Profil von dir und treffe keine Entscheidungen über dich, die ausschließlich automatisch im Sinne von Art. 22 DSGVO fallen.',
            ],
        },
    ],
}
