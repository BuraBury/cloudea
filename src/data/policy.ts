import { address, business } from './links.ts'

export type Clause = string | { text: string; points: string[] }

export type ClauseList = { start: number; clauses: Clause[] }

export type PolicySection = {
    number: string
    heading: string
    blocks: (string | ClauseList)[]
}

export const policyTitle = {
    name: 'Regulamin Świadczenia Usług',
    salon: 'Salonu Cloudea Klaudia Schmutzer',
}

export const policySections: PolicySection[] = [
    {
        number: '§1.',
        heading: 'Postanowienia ogólne',
        blocks: [
            {
                start: 1,
                clauses: [
                    `Niniejszy regulamin, zwany dalej „Regulaminem”, został przyjęty dla ${business.name} z siedzibą w Zgorzelcu, ul. ${address.street}, numer NIP: ${business.taxId}, REGON: ${business.registryNumber}`,
                    'Regulamin określa zasady korzystania z usług zwanymi dalej „Usługą lub „Usługami” świadczonymi w salonie zwanym dalej „Salonem”.',
                    `Salon powiązany jest z kontem na Facebooku: https://www.facebook.com/profile.php?id=61595852429050, profilem Instagram cloudea_nails oraz adresem e-mail: ${business.email}`,
                    'Aktualna wersja Regulaminu została zamieszczona w siedzibie Salonu, a także na profilu Facebook, Instagram.',
                    'Klienci korzystający z Usług lub dokonujący zakupu produktów dostępnych w ofercie Salonu mają obowiązek zapoznania się z treścią Regulaminu przed przystąpieniem do skorzystania z oferty Salonu, a przystąpienie jest równoznaczne z zaakceptowaniem postanowień Regulaminu bez konieczności jego podpisania. Klient jest zobowiązany stosować się wprost do postanowień Regulaminu.',
                    'Działalność Salonu opiera się na kompleksowym świadczeniu Usług w zakresie pielęgnacji i stylizacji paznokci.',
                    'Szczegółowy opis Usług świadczonych w Salonie dostępny jest w siedzibie Salonu, a także w mediach społecznościowych (Instagram, Facebook) przypisanych dla działalności Salonu. Ponadto, wszelkich informacji na temat oferty udziela personel Salonu.',
                    'Ceny oferowanych Usług są cenami brutto i zostały szczegółowo opisane w cenniku, który dostępny jest w siedzibie Salonu a także w mediach społecznościowych (Instagram. Facebook).',
                    'Salon zastrzega sobie prawo do zmiany cen Usług znajdujących się w ofercie, wycofania niektórych Usług z oferty oraz wprowadzania nowych Usług i przeprowadzania akcji promocyjnych. Uprawnienie, o którym mowa powyżej nie ma wpływu na rezerwacje złożone przed wejściem w życie zmiany cen lub warunków akcji promocyjnych , będą one realizowane na zasadach dotychczasowych.',
                    'Czas trwania każdej akcji promocyjnej  oraz rabatowej jest ograniczony w czasie na warunkach przewidzianych w regulaminie tej akcji.',
                    'Salon zastrzega możliwość zmiany cen, o czym poinformuje poprzez ujawnienie w cenniku a także portalach społecznościowy Facebook, Instagram.',
                    'Za Usługi płatności można dokonywać: gotówką, kartą, blik, booksy.',
                    'Szczegółowe zasady korzystania z form płatności udostępnianych przed dostawców zewnętrznych określone są w regulaminach udostępnianych przez tych dostawców.',
                    'Korzystanie z oznaczonej formy płatności wiąże się z akceptacją postanowień regulaminów. Salon nie ponosi odpowiedzialności za realizację procesu płatności przez dostawców zewnętrznych.',
                    'Jeżeli Klient korzysta z Usługi jako przedsiębiorca – w razie chęci otrzymania Faktury (zamiast paragonu) zobowiązany jest podać właściwe dane nabywcy do wystawienia faktury.',
                    'Salon świadczy usługi wyłącznie po wcześniejszym umówieniu wizyty. Dni i godziny świadczenia usług ustalane są indywidualnie, w zależności od dostępności terminów.',
                ],
            },
        ],
    },
    {
        number: '§2.',
        heading: 'Zasady świadczenia Usług',
        blocks: [
            {
                start: 1,
                clauses: [
                    'Klientem Salonu może być osoba pełnoletnia. Dopuszcza się możliwość świadczenia Usług w stosunku do osoby niepełnoletniej - powyżej 16 roku życia, za wyraźną zgodą jej rodzica, opiekuna prawnego lub przedstawiciela ustawowego. W takim przypadku osoba świadcząca Usługę jest uprawniona do żądania przedłożenia od niepełnoletniego Klienta zgody pochodzącej od rodzica, opiekuna prawnego lub przedstawiciela ustawowego w przedmiocie potwierdzenia możliwości świadczenia Usługi na rzecz osoby niepełnoletniej. W przypadku braku zgody lub odmowy wyrażenia zgody osoba świadcząca Usługę ma prawo odmówić świadczenia Usługi.',
                    'Świadczący Usługę ma prawo odmówić jej świadczenia w sytuacji gdy jej wykonanie może zagrażać zdrowiu Klienta.',
                    'Przed przystąpieniem do świadczenia Usługi Klient zobowiązany jest zapoznać się z przeciwwskazaniami do zabiegu. W przypadku występujących przeciwwskazań do wykonania Usługi, świadczący Usługę ma prawo odmówić wykonania Usług.',
                    'W razie wątpliwości w zakresie stanu zdrowia Klienta oraz możliwych przeciwwskazań do jej wykonania, świadczący Usługę może żądać od Klienta przedłożenia pisemnej opinii lub zgody lekarza prowadzącego w zakresie braku przeciwwskazań do jej wykonania.',
                    'Złożenie przez Klienta nieprawdziwych oświadczeń w przedmiocie stanu zdrowia oraz przeciwwskazań skutkuje wyłączeniem odpowiedzialności Salonu za wykonaną Usługę.',
                    'Klient przed rozpoczęciem Usługi zobowiązany jest powiadomić osobę świadczącą Usługę o wszelkich dolegliwościach mogących stanowić przeciwwskazanie do wykonania Usługi.',
                    'Klient zobowiązany jest poinformować świadczącego Usługę lub innego pracownika Salonu o pogorszeniu samopoczucia w trakcie jej realizacji.',
                    'Na terenie całego Salonu obowiązuje całkowity zakaz palenia tytoniu, papierosów elektronicznych oraz innych wyrobów tytoniowych oraz spożywania napojów alkoholowych, a także wszelkiego rodzaju używek i środków odurzających.',
                    'Salon ma prawo odmówić wykonania Usługi Klientowi, którego stan zdrowia wskazuje na spożycie alkoholu lub innych środków odurzających.',
                    'Salon dopuszcza możliwość spóźnienia się  do 20 minut. W przypadku dłuższego spóźnienia świadczący Usługę ma prawo do odmowy wykonania Usługi lub wykonania jej w innym zakresie - na ile pozwoli czas. Spóźnienie nie powoduje obniżenia ceny za Usługę.',
                    'W razie dokonania rezerwacji terminu na kilka Usług w danym dniu, Klient zobowiązany jest stawić się na najwcześniej podaną godzinę. W razie późniejszego przybycia na pierwszą Usługę, Salon ma prawo nie zrealizować pozostałych zarezerwowanych Usług.',
                    'Salonu zastrzega, że na Usługi należy przychodzić bez osób towarzyszących.',
                    'Salon nie ponosi odpowiedzialności prawnej i/lub finansowej za utrudnienia, niewykonanie lub nienależyte świadczenie Usług, jeżeli jest to spowodowane okolicznościami niezależnymi od Salonu – wskutek wystąpienia siły wyższej. Za siłę wyższa uznaje się wszelkie zdarzenie poza kontrolą Salonu, w tym m.in. zdarzenie losowe, epidemie, wojnę, powstanie, rozruchy, zamieszki, akty terroryzmu, pożar, wybuch, powódź, umyślną szkodę, strajk, lock-down, warunki atmosferyczne, akty i regulacje organów administracji państwowej lub samorządowej.',
                    'Klient zobowiązany jest do bezpośredniego kierowania wszelkich uwag do właściciela Salonu lub osoby zastępującej właściciela oraz powstrzymania się od zamieszczania opinii i komentarzy dotyczących Salonu i godzących w jego dobre imię na ogólnodostępnych forach, profilach, mediach społecznościowych.',
                ],
            },
        ],
    },
    {
        number: '§3.',
        heading: 'Rezerwacje i anulowanie wizyt',
        blocks: [
            {
                start: 1,
                clauses: [
                    'Klienci mogą dokonywać rezerwacji terminu na realizację Usługi za pośrednictwem: Booksy, Facebook, Instagram, WhatsApp, sms i telefonicznie.',
                    'W terminie 24h od dokonania rezerwacji terminu Usługi, Klient zobowiązany jest uiścić zadatek w wysokości: 50zł (słownie: pięćdziesiąt złotych) na rachunek bankowy przypisany dla Salonu: 37 1090 1968 000 0001 6930 2701',
                    'Brak uiszczenia zadatku w terminie o którym mowa powyżej skutkuje anulowaniem zarezerwowanego terminu. Salon nie informuje o anulowaniu terminu Usługi z uwagi na brak wpłaty zadatku.',
                    'Uiszczony zadatek podlega zaliczeniu na poczet pełnej wartości Usługi pozostałej do zapłaty w dniu jej wykonania.',
                ],
            },
            'Salon - w sytuacjach losowych - zastrzega sobie prawo do zmiany terminu zarezerwowanej Usługi. W przypadku wystąpienia sytuacji o której mowa w zdaniu wcześniejszym Salon niezwłocznie dokona ustalenia innego terminu. W przypadku nie wyrażenia przez Klienta zgody na zaproponowany termin, Salon dokona zwrotu zadatku w wysokości uiszczonej przez Klienta.',
            {
                start: 5,
                clauses: [
                    'Klient może odwołać zarezerwowany termin Usługi najpóźniej na 1 dzień (24h) przed umówionym terminem. W przypadku zachowania terminu o którym mowa w zdaniu poprzedzającym uiszczony zadatek zostanie zwrócony w wysokości uiszczonej przez Klienta.',
                    'W przypadku nie stawienia się na termin zarezerwowanej Usługi i/lub nie odwołanie zarezerwowanego terminu Usługi z zachowaniem terminu o którym mowa w ust. 5 skutkuje przepadkiem zadatku na rzecz Salonu w wysokości uiszczonej przez Klienta.',
                ],
            },
        ],
    },
    {
        number: '§4.',
        heading: 'Przeciwwskazania do zabiegów i działania niepożądane',
        blocks: [
            {
                start: 1,
                clauses: [
                    'Po wykonaniu Usługi, Klient zostaje poinformowany o wszelkich zaleceniach do których zobowiązany jest stosować się.',
                    {
                        text: 'Świadczący Usługę ma prawo odmówić jej wykonania:',
                        points: [
                            'w razie nierealnych oczekiwań Klienta w zakresie jego wykonania,',
                            'jeśli Klient ma oznaki chorób skórnych, chorób zakaźnych lub innych, a także złe samopoczucie,',
                            'jeśli Klient nie kwalifikuje się do wykonania Usługi, w tym w szczególności ze względów  zdrowotnych,',
                            'w przypadku odmowy zapoznania się przez Klienta z przeciwwskazaniami do wykonania Usługi lub informacjami niezbędnymi do jej bezpiecznego przeprowadzenia.',
                        ],
                    },
                    'W razie wystąpienia reakcji niepożądanych lub jakichkolwiek powikłań wpływających na stan zdrowia, Klient zobowiązany jest niezwłocznie skonsultować się ze służbami zdrowia (lekarzem pierwszego kontaktu) oraz o tym fakcie niezwłocznie poinformować Salon.',
                ],
            },
        ],
    },
    {
        number: '§5.',
        heading: 'Procedury świadczenia Usług',
        blocks: [
            {
                start: 1,
                clauses: [
                    'Salon świadczy Usługi z należytą starannością według najszerszej wiedzy i umiejętności. Wszystkie osoby pracujące lub współpracujące z Salonem przy świadczeniu Usług  na podstawie jakiejkolwiek umowy, zobowiązane są przestrzegać procedur sanitarno – higienicznych w nim obowiązujących.',
                    'W Salonie stosowane są wyłącznie preparaty do dezynfekcji dopuszczone do profesjonalnego użytku.',
                    'Do świadczenia Usług wykorzystuje się narzędzia i materiały jednorazowego użytku oraz narzędzia wielokrotnego użytku. Narzędzia jednorazowego użytku są usuwane po każdej Usłudze, natomiast narzędzia wielokrotnego użytku podlegają myciu, dezynfekcji oraz, w zależności od ich przeznaczenia, sterylizacji zgodnie z obowiązującymi procedurami sanitarno-higienicznymi. Stoły, blaty, fotele i podłogi podlegają myciu oraz dezynfekcji zgodnie z przyjętymi procedurami sanitarno-higienicznymi.',
                    'Każdorazowo po wykonanej Usłudze  porządkowane jest stanowisko pracy.',
                ],
            },
        ],
    },
    {
        number: '§6.',
        heading: 'Reklamacje',
        blocks: [
            {
                start: 1,
                clauses: [
                    'Klientowi przysługuje prawo wniesienia reklamacji od wykonanej Usługi.',
                    'W razie stwierdzenia wady Klient zobowiązany jest niezwłocznie powiadomić Salon o okolicznościach powstałej wady. Ponadto, Klient zobowiązany jest stawić się w Salonie w celu dokonania oceny powstałej wady. Salon nie ponosi odpowiedzialności za następstwa normalnego zużycia, a także nie stosowanie się przez Klienta do zaleceń po zabiegowych.',
                    'Jeśli Usługa wykonana przez Salon spełnia podstawy do pozytywnego rozpatrzenia wniesionej reklamacji, Klientowi przysługuje prawo do bezpłatnego wykonania Usługi w zakresie objętej stwierdzoną wadą. Salon wykona Usługę w całości tylko wtedy gdy naprawa w zakresie stwierdzonego uszkodzenia spowodowałaby niezadowalające efekty w zakresie całej Usługi.',
                    'Klient zobowiązany jest składać reklamacje w zakresie niezadowalających efektów Usługi bezpośrednio po jej wykonaniu. Salon dokona nieodpłatnej poprawy w indywidualnie uzgodnionym terminie.',
                    'W przypadku braku wniesienia reklamacji w zakresie efektów Usługi – bezpośrednio po jej wykonaniu jest równoznaczne z prawidłowym i zadowalającym dla Klienta efektem wykonanej Usługi.',
                ],
            },
        ],
    },
    {
        number: '§7.',
        heading: 'Odstąpienie od umowy',
        blocks: [
            {
                start: 1,
                clauses: [
                    'Klient, który zawarł umowę o wykonanie Usługi za pomocą środków porozumiewania się na odległość (dokonał rezerwacji terminu telefonicznie, za pośrednictwem portalu Instagram, Facebook, Booksy) ma prawo odstąpić od umowy bez podawania przyczyny w terminie do 14 dni od dnia zawarcia umowy (rezerwacji terminu).',
                    'W celu odstąpienia od umowy, Klient powinien poinformować Salon o odstąpieniu od umowy w drodze oświadczenia złożonego na piśmie. Na potrzeby niniejszego Regulaminu za formę pisemną rozumie się również wysłanie wiadomości sms czy w formie elektronicznej.',
                    'Klient może także skorzystać ze wzoru formularza odstąpienia od umowy załączonego do niniejszego Regulaminu.',
                    'W przypadku odstąpienia od Umowy, Salon zwróci Klientowi niezwłocznie – nie później niż w terminie 14 dni - wszystkie zrealizowane przez Klienta płatności na rzecz Salonu (zadatek).',
                    'Klientowi, który jest Przedsiębiorcą w rozumieniu art. 43¹ Ustawy Kodeks cywilny tj. osobą fizyczną, osobą prawną i jednostką organizacyjną, która nie jest osobą prawną, a której ustawa przyznaje zdolność prawną, nie przysługuje prawo odstąpienia od umowy zawartej na odległość z uwagi na to, że Klient zawiera umowę w związku z wykonywaną przez siebie działalnością.',
                ],
            },
        ],
    },
    {
        number: '§8.',
        heading: 'Zapisy końcowe',
        blocks: [
            {
                start: 1,
                clauses: [
                    'Salon zastrzega sobie prawo do zmiany postanowień niniejszego Regulaminu, w całości lub w części. W przypadku wprowadzonych zmian Klienci Salonu oraz potencjalni Klienci zostaną poinformowani w formie, którą Salon stosuje do komunikacji.',
                    'Aktualna wersja Regulaminu jest dostępna: w siedzibie salonu, profilu Facebook i Instagram.',
                    'Umowa zostaje zawarta z chwilą zrealizowania Usługi.',
                    'W sprawach nieuregulowanych niniejszym Regulaminem stosuje się obowiązujące przepisy prawa.',
                    'Szczegółowe informacje dotyczące możliwości skorzystania przez Klienta będącego konsumentem z pozasądowych sposobów rozpatrywania reklamacji i dochodzenia roszczeń oraz zasady dostępu do tych procedur dostępne są na stronie internetowej Urzędu Ochrony Konkurencji i Konsumentów pod adresem: https://uokik.gov.pl/pozasadowe_rozwiazywanie_sporow_konsumenckich.php.',
                    'Przy Prezesie Urzędu Ochrony Konkurencji i Konsumentów działa także punkt kontaktowy (telefon: 22 55 60 333, email: kontakt.adr@uokik.gov.pl lub adres pisemny: Pl. Powstańców Warszawy 1, 00-030 Warszawa.), którego zadaniem jest udzielanie pomocy konsumentom w sprawach dotyczących pozasądowego rozwiązywania sporów konsumenckich.',
                    {
                        text: 'Konsument posiada możliwości skorzystania z pozasądowych sposobów rozpatrywania reklamacji i dochodzenia roszczeń poprzez skorzystanie:',
                        points: [
                            'z wniosku o rozstrzygnięcie sporu do stałego polubownego sądu konsumenckiego,',
                            'z wniosku w sprawie pozasądowego rozwiązania sporu do wojewódzkiego inspektora Inspekcji Handlowej oraz',
                            'z pomocy powiatowego (miejskiego) rzecznika konsumentów lub organizacji społecznej, do której zadań statutowych należy ochrona konsumentów.',
                        ],
                    },
                    'Regulamin wchodzi w życie z dniem jego publikacji tj. 11.12.2026.',
                ],
            },
        ],
    },
]
