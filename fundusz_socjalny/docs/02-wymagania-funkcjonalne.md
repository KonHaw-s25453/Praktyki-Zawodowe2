# Wymagania funkcjonalne

## System obsługi Zakładowego Funduszu Świadczeń Socjalnych PANS w Jarosławiu

## 1. Cel i zakres systemu

### 1.1. Cel systemu

Celem projektu jest opracowanie aplikacji internetowej wspierającej obsługę wniosków o świadczenia finansowane z Zakładowego Funduszu Świadczeń Socjalnych (ZFŚS) w Państwowej Akademii Nauk Stosowanych im. ks. Bronisława Markiewicza w Jarosławiu.

System ma umożliwiać elektroniczną obsługę podstawowych informacji dotyczących osób uprawnionych, rodzajów świadczeń, okresów składania wniosków, dokumentacji, oświadczeń oraz przebiegu rozpatrywania wniosków.

Aplikacja ma wspierać zarówno osoby ubiegające się o świadczenia, jak i osoby upoważnione do obsługi Funduszu.

### 1.2. Zakres funkcjonalny

System obejmuje:

- zarządzanie kontami użytkowników i ich uprawnieniami;
- ewidencję pracowników i pozostałych osób uprawnionych;
- zarządzanie rodzajami świadczeń i okresami ich przyznawania;
- składanie i obsługę wniosków;
- obsługę formularzy i ich wersji;
- ewidencję wymaganych dokumentów;
- rejestrowanie oświadczeń dotyczących sytuacji rodzinnej i materialnej;
- obsługę weryfikacji wniosków;
- rejestrowanie opinii i decyzji dotyczących świadczeń;
- ewidencję przyznanych świadczeń i ich wysokości;
- historię zmian i operacji wykonywanych w systemie.

System nie zastępuje pracowników Uczelni, Komisji Socjalnej, Kwestury ani Kanclerza w podejmowaniu decyzji wymagających oceny merytorycznej lub uznaniowej.

### 1.3. Ograniczenia zakresu

System nie będzie obejmował:

- organizowania i planowania posiedzeń Komisji Socjalnej;
- prowadzenia kalendarza spotkań Komisji;
- obsługi głosowań i protokołowania przebiegu posiedzeń;
- przechowywania nagrań audio ani ich odtwarzania;
- pełnej obsługi księgowej i bankowej;
- zastępowania dokumentacji papierowej tam, gdzie regulamin wymaga jej przedstawienia w określonej formie;
- automatycznego podejmowania uznaniowych decyzji o przyznaniu lub odmowie świadczenia.

---

## 2. Wymagania funkcjonalne

### 2.1. Użytkownicy i uprawnienia

System powinien rozróżniać użytkowników w zależności od ich roli i zakresu uprawnień.

#### Wymagania

- **WF-001:** System powinien umożliwiać tworzenie i obsługę kont użytkowników.
- **WF-002:** System powinien umożliwiać przypisywanie użytkownikom ról określających zakres dostępnych funkcjonalności.
- **WF-003:** System powinien umożliwiać uwierzytelnianie użytkowników.
- **WF-004:** System powinien umożliwiać aktywowanie i dezaktywowanie kont.
- **WF-005:** System powinien ograniczać dostęp do danych i operacji zgodnie z przypisaną rolą.
- **WF-006:** System powinien umożliwiać przypisanie konta użytkownika do rekordu pracownika.
- **WF-007:** System powinien umożliwiać zaproszenie użytkownika do aktywacji konta.

#### Role użytkowników

W systemie przewiduje się następujące podstawowe role:

| Rola                                  | Zakres                                                                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Użytkownik ogólny / niezalogowany   | Dostęp do publicznych informacji i logowania.                                                                                |
| Pracownik / osoba uprawniona          | Obsługa własnego profilu, składanie wniosków i przeglądanie informacji dotyczących własnych spraw.                     |
| Członek Komisji / osoba upoważniona | Obsługa wniosków, weryfikacja dokumentów i danych oraz rejestrowanie opinii i czynności związanych z obsługą Funduszu. |
| Administrator                         | Zarządzanie konfiguracją systemu, kontami, rolami i danymi słownikowymi.                                                   |

Zakres uprawnień powinien być kontrolowany również na poziomie dostępu do poszczególnych danych, a nie wyłącznie przez ukrywanie elementów interfejsu.

### 2.2. Ewidencja pracowników i osób uprawnionych

System powinien umożliwiać prowadzenie ewidencji osób mogących korzystać ze świadczeń ZFŚS.

#### Wymagania

- **WF-008:** System powinien umożliwiać zapisywanie podstawowych danych identyfikacyjnych pracownika.
- **WF-009:** System powinien umożliwiać powiązanie pracownika z kontem użytkownika.
- **WF-010:** System powinien umożliwiać ewidencjonowanie jednostek organizacyjnych Uczelni.
- **WF-011:** System powinien umożliwiać przypisanie pracownika do jednostki organizacyjnej.
- **WF-012:** System powinien umożliwiać przechowywanie informacji o statusie aktywności pracownika.
- **WF-013:** System powinien uwzględniać różne kategorie osób uprawnionych określone w regulaminie ZFŚS.

#### Kategorie osób uprawnionych

Regulamin przewiduje możliwość korzystania z Funduszu przez:

- pracowników zatrudnionych na podstawie umowy o pracę, niezależnie od wymiaru czasu pracy;
- pracowników przebywających na określonych urlopach oraz pobierających zasiłki chorobowe i rehabilitacyjne;
- emerytów i rencistów, którzy spełniają warunki określone w regulaminie;
- członków rodzin osób uprawnionych.

Uprawnienia emerytów i rencistów nie są identyczne z uprawnieniami pracowników. System powinien uwzględniać ograniczenia dotyczące poszczególnych kategorii osób i rodzajów świadczeń.

### 2.3. Rodzaje świadczeń i okresy

System powinien umożliwiać definiowanie rodzajów świadczeń oraz okresów, w których można ubiegać się o ich przyznanie.

#### Wymagania

- **WF-014:** System powinien umożliwiać ewidencjonowanie rodzajów świadczeń z ZFŚS.
- **WF-015:** System powinien umożliwiać aktywowanie i dezaktywowanie rodzajów świadczeń.
- **WF-016:** System powinien umożliwiać definiowanie okresów obowiązywania poszczególnych świadczeń.
- **WF-017:** System powinien umożliwiać określenie budżetu przeznaczonego na dany okres świadczenia.
- **WF-018:** System powinien umożliwiać określenie terminów otwarcia i zamknięcia naboru wniosków.

#### Rodzaje świadczeń

System powinien uwzględniać następujące rodzaje pomocy:

1. Dofinansowanie do wypoczynku pracownika („wczasy pod gruszą”).
2. Dofinansowanie wypoczynku dzieci i młodzieży.
3. Dofinansowanie imprez dla dzieci, paczek świątecznych i kart podarunkowych.
4. Pomoc finansowa w sytuacjach losowych.
5. Pożyczka na cele mieszkaniowe.
6. Dofinansowanie działalności kulturalno-oświatowej i sportowo-rekreacyjnej organizowanej przez Uczelnię.
7. Dofinansowanie wycieczek organizowanych przez Uczelnię.
8. Pomoc finansowa na zwiększone wydatki w okresach świątecznych.
9. Zapomoga z tytułu długotrwałej choroby.
10. Zapomoga z powodu śmierci członka rodziny.
11. Zapomoga z tytułu urodzenia dziecka.
12. Zapomoga z tytułu trudnej sytuacji materialnej.

Nie wszystkie rodzaje świadczeń muszą być obsługiwane w identyczny sposób. System powinien umożliwiać przypisanie im odpowiednich formularzy, dokumentów i warunków.

### 2.4. Formularze wniosków

System powinien umożliwiać obsługę formularzy dostosowanych do rodzaju świadczenia.

#### Wymagania

- **WF-019:** System powinien umożliwiać definiowanie formularzy dla poszczególnych rodzajów świadczeń.
- **WF-020:** System powinien umożliwiać określanie pól formularza i ich typów.
- **WF-021:** System powinien umożliwiać oznaczanie pól jako wymagane lub opcjonalne.
- **WF-022:** System powinien umożliwiać walidację danych wprowadzanych do formularzy.
- **WF-023:** System powinien umożliwiać przechowywanie kolejnych wersji formularzy.
- **WF-024:** System powinien zachowywać powiązanie z wersją formularza wykorzystaną przy składaniu konkretnego wniosku.

Formularze mogą zawierać dane tekstowe, daty, wartości liczbowe, pola wyboru oraz inne informacje niezbędne do obsługi danego świadczenia.

Zmiana formularza nie powinna powodować utraty danych zapisanych we wcześniejszych wnioskach.

### 2.5. Terminy składania wniosków i kompletność dokumentacji

System powinien umożliwiać kontrolowanie terminów składania wniosków oraz ewidencjonowanie kompletności wymaganych dokumentów.

#### Wymagania

- **WF-025:** System powinien umożliwiać określanie terminów składania wniosków dla poszczególnych rodzajów świadczeń lub okresów.
- **WF-026:** System powinien zapisywać datę złożenia wniosku.
- **WF-027:** System powinien umożliwiać sprawdzenie, czy wniosek został złożony w wymaganym terminie.
- **WF-028:** System powinien uwzględniać szczególne terminy określone dla poszczególnych świadczeń.
- **WF-029:** System powinien umożliwiać określenie dokumentów wymaganych przy ubieganiu się o dane świadczenie.
- **WF-030:** System powinien umożliwiać odnotowanie dostarczenia dokumentu lub okazania go do wglądu.
- **WF-031:** System powinien umożliwiać odnotowanie braków w dokumentacji oraz wezwania do ich uzupełnienia.
- **WF-032:** System powinien umożliwiać zapisanie wyniku weryfikacji kompletności dokumentacji.

#### Szczególne terminy

Regulamin przewiduje między innymi:

- złożenie wniosku o dofinansowanie wypoczynku pracownika co najmniej 14 dni przed rozpoczęciem urlopu;
- składanie wniosków o dofinansowanie wypoczynku dzieci wraz z fakturami lub rachunkami do końca listopada danego roku;
- składanie wniosków o zapomogę z tytułu urodzenia dziecka lub śmierci członka rodziny w terminie 3 miesięcy od zdarzenia.

W przypadku wniosków złożonych po terminie regulamin przewiduje zasadniczo negatywne rozpatrzenie. W sytuacjach szczególnych, gdy opóźnienie wynika z przyczyn niezależnych od wnioskodawcy, możliwe jest indywidualne rozpatrzenie uzasadnionego wniosku.

System nie powinien automatycznie rozstrzygać takich wyjątków.

#### Dokumentacja

W przypadku niektórych świadczeń wymagane jest przedstawienie dokumentów do wglądu, a nie przekazanie ich kopii do przechowywania.

System powinien zatem rozróżniać:

- dokument dostarczony;
- dokument okazany do wglądu;
- dokument zweryfikowany;
- dokument wymagający uzupełnienia.

Nie należy zakładać, że wszystkie dokumenty muszą być przechowywane w postaci elektronicznych załączników.

### 2.6. Uprawnienia rodzinne i dane dotyczące gospodarstwa domowego

System powinien umożliwiać zapisanie informacji dotyczących członków rodziny, jeżeli są one niezbędne do ustalenia prawa do konkretnego świadczenia.

#### Wymagania

- **WF-033:** System powinien umożliwiać powiązanie wniosku z osobą uprawnioną.
- **WF-034:** System powinien umożliwiać weryfikację uprawnień z uwzględnieniem kategorii osoby i rodzaju świadczenia.
- **WF-035:** System powinien umożliwiać zapisanie danych członków rodziny niezbędnych do weryfikacji uprawnienia.
- **WF-036:** System powinien umożliwiać uwzględnienie wieku członka rodziny na odpowiedni dzień.
- **WF-037:** System powinien umożliwiać uwzględnienie kontynuowania nauki oraz innych wyjątków określonych w regulaminie.
- **WF-038:** System powinien umożliwiać odnotowanie dokumentów potwierdzających okoliczności rodzinne i edukacyjne.

#### Zasady uprawnienia członków rodziny

Do członków rodziny zalicza się:

- dzieci własne, przysposobione i przyjęte na wychowanie w ramach rodziny zastępczej, pozostające na utrzymaniu i wychowaniu osoby uprawnionej;
- dzieci współmałżonka, jeżeli spełniają warunki określone w regulaminie;
- współmałżonka.

Dzieci mogą być uznawane za uprawnione do ukończenia 18. roku życia, a w przypadku kontynuowania nauki do ukończenia nauki, nie dłużej jednak niż do ukończenia 26. roku życia.

Dzieci posiadające aktualne orzeczenie o znacznym lub umiarkowanym stopniu niepełnosprawności mogą być uwzględniane niezależnie od wieku.

W przypadku ubiegania się o świadczenie dla dziecka regulamin wymaga odpowiednich oświadczeń lub zaświadczeń dotyczących nauki, pozostawania na wyłącznym utrzymaniu osoby uprawnionej oraz wspólnego zamieszkiwania, z uwzględnieniem wyjątków przewidzianych w regulaminie.

System powinien gromadzić tylko dane niezbędne do ustalenia uprawnienia.

### 2.7. Oświadczenia i dochody

System powinien umożliwiać ewidencjonowanie oświadczeń o dochodach oraz danych niezbędnych do ustalenia sytuacji materialnej osoby uprawnionej.

#### Wymagania

- **WF-039:** System powinien umożliwiać odnotowanie złożenia oświadczenia o dochodach.
- **WF-040:** System powinien uwzględniać termin złożenia oświadczenia oraz okres, w którym stanowi ono podstawę ustalania wysokości świadczeń.
- **WF-041:** System powinien umożliwiać zapisanie danych dotyczących dochodów i liczby osób we wspólnym gospodarstwie domowym.
- **WF-042:** System powinien umożliwiać obliczenie dochodu na osobę zgodnie z zasadami właściwymi dla danego rodzaju świadczenia.
- **WF-043:** System powinien umożliwiać odnotowanie wezwania do przedstawienia dokumentów potwierdzających dane zawarte w oświadczeniu.
- **WF-044:** System powinien umożliwiać odnotowanie wyniku weryfikacji oświadczenia.

#### Okresy uwzględniania dochodu

Regulamin przewiduje następujące zasady:

- W przypadku większości świadczeń podstawą jest średni miesięczny dochód przypadający na jedną osobę w gospodarstwie domowym, obliczony na podstawie dochodów z poprzedniego roku kalendarzowego.
- W przypadku świadczeń wymienionych w §7 ust. 1 pkt 4, 5, 9 i 12 podstawą jest miesięczny dochód przypadający na jedną osobę w rodzinie z miesiąca poprzedzającego złożenie wniosku, z wyjątkiem pożyczki mieszkaniowej, dla której obowiązuje odrębna zasada.
- W przypadku pożyczki mieszkaniowej podstawą jest informacja Kwestury o możliwości spłaty zobowiązań przez pożyczkobiorcę i poręczycieli, ustalana na podstawie wynagrodzenia netto.

#### Terminy składania oświadczeń

- Oświadczenie o dochodach z poprzedniego roku należy złożyć do 10 maja danego roku.
- Oświadczenie stanowi podstawę ustalania wysokości świadczeń w okresie od 11 maja danego roku do 10 maja roku następnego.
- Osoby nowo zatrudnione składają oświadczenie w terminie jednego miesiąca od nawiązania stosunku pracy.
- Niezłożenie oświadczenia w wymaganym terminie skutkuje brakiem możliwości przyznania świadczeń.

#### Weryfikacja dochodów

Regulamin przewiduje możliwość zażądania przez Komisję lub Kanclerza dokumentów potwierdzających dane zawarte w oświadczeniu.

Mogą to być między innymi:

- zaświadczenia o dochodach osób prowadzących wspólne gospodarstwo domowe;
- zeznania roczne PIT i PIT-11;
- zaświadczenia z Urzędu Pracy o pobranym zasiłku dla bezrobotnych;
- odcinki emerytury lub renty albo decyzje ZUS.

Regulamin określa również sposób postępowania w przypadku braku możliwości udokumentowania określonych przychodów.

Nieudokumentowanie dochodu na żądanie Komisji lub Kanclerza może skutkować pozbawieniem możliwości korzystania z dofinansowania do końca bieżącego okresu rozliczeniowego. Na czas kontroli może zostać wstrzymana wypłata świadczeń.

Podanie nieprawdziwych danych może skutkować odrzuceniem wniosku i utratą prawa do korzystania z pomocy socjalnej przez okres dwóch lat. Nienależnie otrzymane świadczenie podlega zwrotowi w terminie określonym w regulaminie.

Szczegółowy wzór obliczania dochodu określa załącznik nr 7 do regulaminu. Przed implementacją obliczeń należy przeanalizować jego treść.

System powinien rozróżniać dane zadeklarowane przez wnioskodawcę od informacji potwierdzonych dokumentami. Nie powinien samodzielnie podejmować uznaniowych decyzji dotyczących przyznania świadczenia.

### 2.8. Rodzaje świadczeń i szczególne zasady ich obsługi

System powinien uwzględniać różnice w warunkach ubiegania się o poszczególne rodzaje świadczeń.

#### Wymagania

- **WF-045:** System powinien umożliwiać rozróżnianie rodzajów świadczeń określonych w regulaminie ZFŚS.
- **WF-046:** System powinien umożliwiać przypisanie do rodzaju świadczenia właściwych warunków ubiegania się o pomoc oraz wymaganych dokumentów.
- **WF-047:** System powinien umożliwiać zapisanie informacji o spełnieniu szczególnych warunków przyznania danego świadczenia.
- **WF-048:** System powinien umożliwiać zapisanie kwoty wnioskowanego świadczenia oraz kwoty ostatecznie przyznanej, jeżeli dotyczy.
- **WF-049:** System powinien umożliwiać ewidencjonowanie świadczeń przyznanych danej osobie w celu sprawdzenia ograniczeń dotyczących częstotliwości korzystania z pomocy.

#### Szczególne warunki poszczególnych świadczeń

| Rodzaj świadczenia                                         | Warunki i wymagane informacje                                                                                                                                                                                                         |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wczasy pod gruszą                                          | Co najmniej 14 kolejnych dni kalendarzowych urlopu wypoczynkowego. Wniosek papierowy składany co najmniej 14 dni przed urlopem. Świadczenie wypłacane przed urlopem. Nie wymaga opinii Komisji.                                    |
| Wypoczynek dzieci i młodzieży                             | Wymagane potwierdzenie zorganizowanego wypoczynku oraz faktura lub rachunek. Dla osób powyżej 18 lat wymagane potwierdzenie kontynuowania nauki. Wnioski z fakturami należy składać do końca listopada.                         |
| Imprezy dla dzieci, paczki świąteczne i karty podarunkowe | Przysługują na każde dziecko do ukończenia 14 lat. Uwzględnia się datę 1 czerwca lub 6 grudnia. Wysokość świadczenia wynika z rocznego planu finansowego.                                                                   |
| Pomoc w sytuacjach losowych                                 | Wymagane jest oświadczenie o sytuacji losowej. Komisja może zażądać dokumentów potwierdzających zdarzenie, poniesione koszty lub wysokość szkody.                                                                            |
| Pożyczka mieszkaniowa                                      | Świadczenie wyłącznie dla pracowników, w formie pożyczki zwrotnej. Maksymalna kwota wynosi 20 000 zł, a okres spłaty nie może przekraczać 4 lat. Wymagane są umowa i poręczyciel lub poręczyciele.                        |
| Działalność kulturalno-oświatowa i sportowo-rekreacyjna | Możliwość wielokrotnego korzystania w roku. O udziale decyduje kolejność zapisów, z pierwszeństwem dla pracowników PANS.                                                                                                      |
| Wycieczki organizowane przez Uczelnię                      | Udział w wycieczkach organizowanych przez Uczelnię.                                                                                                                                                                                 |
| Zwiększone wydatki w okresach świątecznych               | Przyznawane według obowiązującego wzoru i zasad wynikających z regulaminu oraz planu finansowego.                                                                                                                                 |
| Długotrwała choroba                                       | Wymagane oświadczenie o sytuacji zdrowotnej. Komisja może zażądać dokumentacji potwierdzającej chorobę i ponoszone koszty leczenia lub opieki.                                                                                 |
| Śmierć członka rodziny                                   | Wymagane oświadczenie oraz okazanie aktu zgonu i dokumentów potwierdzających pokrewieństwo lub powinowactwo. Termin złożenia wniosku wynosi 3 miesiące od zdarzenia.                                                           |
| Urodzenie dziecka                                           | Wymagane oświadczenie oraz okazanie aktu urodzenia dziecka. Termin złożenia wniosku wynosi 3 miesiące od zdarzenia.                                                                                                               |
| Trudna sytuacja materialna                                  | Wymagany wniosek i oświadczenie o sytuacji życiowej. Komisja może zażądać dokumentów potwierdzających okoliczności wskazane w oświadczeniu. Świadczenie może być przyznane nie częściej niż raz w roku kalendarzowym. |

Nie wszystkie świadczenia wymagają takiego samego procesu obsługi. Przykładowo „wczasy pod gruszą” nie wymagają opinii Komisji, a w przypadku zapomogi z tytułu urodzenia dziecka lub śmierci członka rodziny wystarczające może być odnotowanie okazania dokumentów, bez przechowywania ich kopii.

### 2.9. Obsługa wniosków i ich statusów

System powinien umożliwiać prowadzenie wniosku od momentu jego utworzenia do zakończenia obsługi.

#### Wymagania

- **WF-050:** System powinien umożliwiać utworzenie wniosku przypisanego do osoby uprawnionej i rodzaju świadczenia.
- **WF-051:** System powinien umożliwiać zapisanie wniosku jako wersji roboczej.
- **WF-052:** System powinien umożliwiać przesłanie wniosku do obsługi.
- **WF-053:** System powinien umożliwiać aktualizację danych wniosku przed jego złożeniem.
- **WF-054:** System powinien umożliwiać zachowanie historii kolejnych wersji wniosku.
- **WF-055:** System powinien umożliwiać prezentowanie aktualnego statusu wniosku.
- **WF-056:** System powinien umożliwiać zmianę statusu wniosku przez uprawnionego użytkownika.
- **WF-057:** System powinien umożliwiać zapisanie historii zmian statusu wraz z datą i osobą dokonującą zmiany.

#### Przykładowe statusy

- `DRAFT` — wersja robocza;
- `SUBMITTED` — złożony;
- `UNDER_VERIFICATION` — w trakcie weryfikacji;
- `WAITING_FOR_DOCUMENTS` — oczekuje na dokumenty lub uzupełnienie;
- `READY_FOR_REVIEW` — gotowy do dalszego rozpatrzenia;
- `APPROVED` — przyznano świadczenie;
- `REJECTED` — odmówiono przyznania świadczenia;
- `WITHDRAWN` — wycofany;
- `CLOSED` — zakończony.

Lista statusów może zostać doprecyzowana podczas implementacji. Statusy powinny odzwierciedlać rzeczywisty stan sprawy, a nie szczegółowy przebieg posiedzenia Komisji.

### 2.10. Weryfikacja i rozpatrywanie wniosków

System powinien wspierać czynności wykonywane przez Komisję Socjalną i osoby upoważnione.

#### Wymagania

- **WF-058:** System powinien umożliwiać przeglądanie wniosków dostępnych dla uprawnionych osób.
- **WF-059:** System powinien umożliwiać sprawdzenie kompletności wniosku i wymaganych oświadczeń.
- **WF-060:** System powinien umożliwiać odnotowanie wyniku weryfikacji formalnej i merytorycznej.
- **WF-061:** System powinien umożliwiać zapisanie uwag dotyczących wniosku.
- **WF-062:** System powinien umożliwiać zapisanie opinii Komisji dotyczącej przyznania lub odmowy przyznania świadczenia.
- **WF-063:** System powinien umożliwiać zapisanie uzasadnienia opinii negatywnej.
- **WF-064:** System powinien umożliwiać zapisanie informacji o osobie dokonującej weryfikacji lub opiniowania.

System nie musi odtwarzać organizacji posiedzeń Komisji. Wymagane jest jedynie odnotowanie czynności związanych z obsługą konkretnego wniosku.

### 2.11. Decyzje i odwołania

Decyzje dotyczące przyznawania świadczeń podejmowane są przez uprawnione osoby zgodnie z regulaminem ZFŚS.

#### Wymagania

- **WF-065:** System powinien umożliwiać zapisanie decyzji dotyczącej wniosku.
- **WF-066:** System powinien umożliwiać zapisanie kwoty przyznanego świadczenia.
- **WF-067:** System powinien umożliwiać zapisanie daty decyzji i osoby odpowiedzialnej za jej zatwierdzenie.
- **WF-068:** System powinien umożliwiać zapisanie przyczyny odmowy przyznania świadczenia.
- **WF-069:** System powinien umożliwiać odnotowanie przekazania informacji o decyzji wnioskodawcy.
- **WF-070:** System powinien umożliwiać odnotowanie wniosku o ponowne rozpatrzenie sprawy przez Rektora.
- **WF-071:** System powinien umożliwiać zapisanie rozstrzygnięcia dotyczącego ponownego rozpatrzenia sprawy.

Zgodnie z regulaminem odmowa przyznania świadczenia wymaga powiadomienia wnioskodawcy na piśmie wraz z podaniem przyczyny. Wnioskodawca może w terminie 7 dni od otrzymania powiadomienia wystąpić do Rektora o ponowne rozpatrzenie sprawy.

System powinien umożliwiać odnotowanie tych czynności. Nie zastępuje jednak formalnego obiegu dokumentów, jeżeli wymagane jest zachowanie formy pisemnej.

### 2.12. Ewidencja przyznanych świadczeń i budżetów

System powinien umożliwiać ewidencjonowanie przyznanych świadczeń oraz kontrolowanie informacji o dostępnych środkach.

#### Wymagania

- **WF-072:** System powinien umożliwiać zapisanie rodzaju i wysokości przyznanego świadczenia.
- **WF-073:** System powinien umożliwiać powiązanie świadczenia z osobą uprawnioną i właściwym okresem.
- **WF-074:** System powinien umożliwiać ewidencjonowanie budżetu przeznaczonego na dany rodzaj świadczenia lub okres.
- **WF-075:** System powinien umożliwiać prezentowanie sumy przyznanych świadczeń w odniesieniu do dostępnego budżetu.
- **WF-076:** System powinien umożliwiać prezentowanie informacji o wykorzystaniu środków.
- **WF-077:** System powinien umożliwiać odnotowanie informacji o realizacji wypłaty, jeżeli jest ona dostępna dla użytkownika systemu.

System wspiera ewidencję i kontrolę wykorzystania środków. Nie zastępuje Kwestury w prowadzeniu pełnej księgowości ani realizacji przelewów.

### 2.13. Pożyczki mieszkaniowe

Pożyczka mieszkaniowa stanowi odrębny rodzaj świadczenia, dla którego regulamin przewiduje dodatkowe warunki.

#### Wymagania

- **WF-078:** System powinien umożliwiać rozpoznanie wniosku o pożyczkę mieszkaniową jako odrębnego rodzaju sprawy.
- **WF-079:** System powinien umożliwiać zapisanie wnioskowanej i przyznanej kwoty pożyczki.
- **WF-080:** System powinien umożliwiać odnotowanie informacji o poręczycielach.
- **WF-081:** System powinien umożliwiać odnotowanie informacji o zawarciu umowy pożyczki.
- **WF-082:** System powinien umożliwiać zapisanie podstawowych warunków pożyczki, w tym oprocentowania i okresu spłaty.
- **WF-083:** System powinien umożliwiać odnotowanie informacji o przekazaniu pożyczki do realizacji.
- **WF-084:** System powinien umożliwiać odnotowanie informacji o zawieszeniu lub zmianie warunków spłaty, jeżeli taka zmiana została zatwierdzona.

Regulamin przewiduje pożyczki do 20 000 zł na okres nieprzekraczający 4 lat, oprocentowane w wysokości 2% rocznie.

Warunki dotyczące poręczycieli, maksymalnego okresu spłaty, możliwości zawieszenia spłaty oraz innych ograniczeń powinny być uwzględniane przy obsłudze wniosku.

Pełna obsługa harmonogramu potrąceń z wynagrodzenia i księgowania spłat pozostaje poza podstawowym zakresem systemu.

### 2.14. Informacje dla użytkowników

System powinien umożliwiać użytkownikom dostęp do informacji związanych z obsługą ich spraw.

#### Wymagania

- **WF-085:** System powinien umożliwiać wnioskodawcy przeglądanie własnych wniosków.
- **WF-086:** System powinien umożliwiać wnioskodawcy sprawdzenie aktualnego statusu wniosku.
- **WF-087:** System powinien umożliwiać prezentowanie informacji o brakujących dokumentach lub wymaganych uzupełnieniach.
- **WF-088:** System powinien umożliwiać prezentowanie informacji o wyniku rozpatrzenia wniosku.
- **WF-089:** System powinien umożliwiać prezentowanie informacji o dostępnych rodzajach świadczeń i warunkach ubiegania się o nie.

Podstawowym kanałem dostępu do informacji jest panel użytkownika. Nie zakłada się obowiązkowej integracji z zewnętrznymi usługami SMS lub poczty elektronicznej.

### 2.15. Historia operacji i audyt

System powinien umożliwiać odtworzenie najważniejszych czynności wykonanych w związku z obsługą wniosków.

#### Wymagania

- **WF-090:** System powinien rejestrować istotne zmiany dotyczące wniosków.
- **WF-091:** System powinien zapisywać użytkownika wykonującego daną operację.
- **WF-092:** System powinien zapisywać datę i rodzaj wykonanej operacji.
- **WF-093:** System powinien umożliwiać przeglądanie historii statusów wniosku.
- **WF-094:** System powinien umożliwiać zapisanie komentarza lub uzasadnienia przy wybranych operacjach.

Historia powinna obejmować w szczególności:

- utworzenie i złożenie wniosku;
- zmianę statusu;
- odnotowanie dokumentów;
- weryfikację danych;
- zapisanie opinii;
- zapisanie decyzji;
- zmianę kwoty świadczenia.

System powinien ograniczać możliwość nieuprawnionego modyfikowania historii operacji.

### 2.16. Konfiguracja systemu

System powinien umożliwiać zarządzanie podstawowymi danymi konfiguracyjnymi.

#### Wymagania

- **WF-095:** System powinien umożliwiać zarządzanie słownikiem rodzajów świadczeń.
- **WF-096:** System powinien umożliwiać zarządzanie słownikiem rodzajów dokumentów.
- **WF-097:** System powinien umożliwiać zarządzanie formularzami i ich wersjami.
- **WF-098:** System powinien umożliwiać zarządzanie okresami świadczeń.
- **WF-099:** System powinien umożliwiać zarządzanie budżetami.
- **WF-100:** System powinien umożliwiać zarządzanie jednostkami organizacyjnymi.
- **WF-101:** System powinien umożliwiać zarządzanie kontami i rolami użytkowników.

Dostęp do funkcji konfiguracyjnych powinien być ograniczony do uprawnionych użytkowników.

---

## 3. Powiązanie wymagań z istniejącą bazą danych

Poniższe zestawienie przedstawia wstępną ocenę możliwości wykorzystania obecnego schematu bazy danych.

Nie stanowi ono jeszcze decyzji o konieczności modyfikacji bazy.

| Obszar                    | Istniejące tabele                                                            | Ocena                                                                               |
| ------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Użytkownicy i role       | `users`, `roles`, `user_roles`, `account_invitations`                 | Podstawowa obsługa kont, ról i zaproszeń jest przewidziana.                      |
| Pracownicy                | `employees`, `departments`, `employee_assignments`                      | Dostępna jest ewidencja pracowników i przypisań organizacyjnych.                 |
| Rodzaje świadczeń       | `benefit_types`                                                             | Dostępny model rodzajów świadczeń.                                              |
| Okresy świadczeń        | `benefit_periods`                                                           | Dostępny model okresów i terminów składania wniosków.                          |
| Budżety                  | `benefit_budgets`                                                           | Dostępny model budżetów.                                                         |
| Formularze                | `benefit_form_versions`, `application_versions`                           | Możliwa obsługa wersjonowanych formularzy i danych wniosków.                     |
| Wnioski                   | `applications`                                                              | Dostępny podstawowy model wniosków i ich statusów.                               |
| Dokumenty                 | `document_types`, `benefit_required_documents`, `application_documents` | Dostępny model typów, wymagań i ewidencji dokumentów.                           |
| Historia statusów        | `application_status_history`                                                | Dostępny model historii zmian statusów.                                           |
| Dane rodzinne i dochodowe | `application_versions.form_data`                                            | Możliwe przechowywanie danych formularza; brak osobnych tabel dla tych informacji. |
| Opinie i decyzje          | `application_status_history` oraz dane wniosku                              | Możliwa częściowa obsługa; szczegółowy model wymaga dalszej analizy.          |
| Pożyczki                 | Brak dedykowanych tabel                                                       | Wymaga ustalenia zakresu danych potrzebnych do ewidencji.                           |

### 3.1. Wnioski z analizy

Obecny schemat zawiera podstawowe elementy niezbędne do realizacji głównego procesu obsługi świadczeń.

Szczególnie istotne są:

- `applications` — główna ewidencja wniosków;
- `application_versions` — dane formularzy i kolejne wersje wniosku;
- `benefit_form_versions` — definicje formularzy;
- `benefit_required_documents` — wymagane dokumenty;
- `application_documents` — ewidencja dokumentów;
- `application_status_history` — historia zmian statusów;
- `benefit_periods` — okresy składania wniosków;
- `benefit_budgets` — budżety.

Nie należy automatycznie tworzyć nowych tabel dla wszystkich informacji występujących w regulaminie. W pierwszej kolejności należy sprawdzić, czy dane mogą być przechowywane w istniejących, wersjonowanych formularzach.

---

## 4. Główne widoki aplikacji

Na podstawie wymagań funkcjonalnych przewiduje się następujące podstawowe widoki.

### 4.1. Widoki ogólne

- strona logowania;
- strona główna;
- informacje o dostępnych świadczeniach;
- profil użytkownika;
- zmiana danych konta;
- wylogowanie.

##### Widok katalogu świadczeń i formularzy (publiczny)

Dostępny bez logowania. Umożliwia:

* przegląd dostępnych rodzajów świadczeń;
* zapoznanie się z formularzami wymaganymi dla poszczególnych świadczeń;
* podgląd wymaganej dokumentacji i załączników;
* zapoznanie się z podstawowymi warunkami i terminami składania wniosków.

Widok ma charakter informacyjny. Nie umożliwia składania wniosków ani dostępu do danych osobowych innych użytkowników.

### 4.2. Panel osoby uprawnionej

- pulpit użytkownika;
- lista własnych wniosków;
- szczegóły wniosku;
- formularz nowego wniosku;
- formularz uzupełnienia wniosku;
- informacje o wymaganych dokumentach;
- informacje o statusie i wyniku rozpatrzenia sprawy.

### 4.3. Panel Komisji i osób upoważnionych

- lista wniosków;
- filtrowanie i wyszukiwanie wniosków;
- szczegóły wniosku;
- przegląd danych i oświadczeń;
- ewidencja dokumentów;
- weryfikacja kompletności;
- zapisanie uwag i opinii;
- zapisanie decyzji i jej uzasadnienia;
- przegląd historii wniosku.

### 4.4. Panel administracyjny

- zarządzanie użytkownikami;
- zarządzanie rolami;
- zarządzanie pracownikami;
- zarządzanie rodzajami świadczeń;
- zarządzanie okresami świadczeń;
- zarządzanie formularzami;
- zarządzanie dokumentami wymaganymi;
- zarządzanie budżetami;
- przegląd podstawowych danych ewidencyjnych.

---

## 5. Uwagi i kwestie wymagające dalszej analizy

Poniższe zagadnienia nie powinny być traktowane jako zatwierdzone wymagania implementacyjne bez wcześniejszego sprawdzenia dokumentacji i istniejącego modelu.

1. Dokładny wzór obliczania dochodu określony w załączniku nr 7 do regulaminu.
2. Zakres danych dotyczących członków rodziny i wspólnego gospodarstwa domowego.
3. Sposób przechowywania informacji o dochodach z różnych źródeł.
4. Szczegółowa obsługa pożyczek mieszkaniowych i poręczycieli.
5. Sposób ewidencjonowania opinii Komisji i decyzji Kanclerza.
6. Sposób rejestrowania informacji o wypłacie świadczenia.
7. Zakres raportów potrzebnych Komisji i Kwesturze.
8. Zakres danych, które mogą być widoczne dla poszczególnych ról.
9. Sposób obsługi dokumentów przedstawianych wyłącznie do wglądu.
10. Sposób przechowywania i ograniczania dostępu do danych szczególnych kategorii, w tym danych dotyczących zdrowia.

Rozwiązania techniczne powinny zostać dobrane po zakończeniu analizy wymagań i porównaniu ich z istniejącym schematem bazy.

---

## 6. Podstawa opracowania

Dokument opracowano na podstawie:

- Zarządzenia nr 40/2024 Rektora PANS w Jarosławiu w sprawie Regulaminu Gospodarowania Środkami Zakładowego Funduszu Świadczeń Socjalnych;
- Regulaminu Gospodarowania Środkami Zakładowego Funduszu Świadczeń Socjalnych PANS w Jarosławiu;
- Regulaminu pracy Komisji Socjalnej PANS w Jarosławiu;
- istniejącego schematu bazy danych projektu;
- ustaleń dotyczących zakresu i sposobu realizacji aplikacji.

Dokument opisuje wymagania funkcjonalne systemu. Nie stanowi pełnej specyfikacji technicznej ani projektu końcowego bazy danych.
