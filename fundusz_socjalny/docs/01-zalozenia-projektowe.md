# 1. Założenia projektu

## 1.1. Cel systemu

Celem projektu jest stworzenie aplikacji wspomagającej obsługę wniosków o świadczenia finansowane z Zakładowego Funduszu Świadczeń Socjalnych (ZFŚS) w Państwowej Akademii Nauk Stosowanych im. ks. Bronisława Markiewicza w Jarosławiu.

System ma ułatwiać pracownikom składanie wniosków, sprawdzanie ich statusu oraz uzyskiwanie informacji o wyniku rozpatrzenia. Ma również wspierać osoby uprawnione do obsługi wniosków w zakresie ewidencji, weryfikacji dokumentów i aktualizacji statusów.

Podstawą funkcjonowania systemu jest Regulamin Gospodarowania Środkami Zakładowego Funduszu Świadczeń Socjalnych obowiązujący w PANS w Jarosławiu.

## 1.2. Główny użytkownik systemu

Głównym użytkownikiem systemu jest pracownik uczelni ubiegający się o świadczenie.

Z perspektywy pracownika system powinien umożliwiać przede wszystkim:

- zapoznanie się z dostępnymi rodzajami świadczeń;
- złożenie wniosku;
- przekazanie wymaganych informacji i dokumentów;
- sprawdzenie aktualnego statusu wniosku;
- uzyskanie informacji o zatwierdzeniu lub odrzuceniu wniosku;
- zapoznanie się z informacją o brakach lub konieczności uzupełnienia wniosku.

Pozostałe funkcje systemu mają wspierać obsługę tych procesów.

## 1.3. Charakter systemu

System jest narzędziem wspomagającym obsługę wniosków, a nie autonomicznym systemem podejmowania decyzji socjalnych.

Nie zastępuje on osób ani organów uprawnionych do rozpatrywania wniosków. Nie dokonuje samodzielnej oceny sytuacji życiowej, rodzinnej i materialnej wnioskodawcy.

System może natomiast:

- przechowywać dane dotyczące wniosków;
- sprawdzać kompletność wymaganych informacji;
- kontrolować terminy i daty;
- wykonywać jednoznaczne obliczenia wynikające z regulaminu;
- ewidencjonować dostarczenie i weryfikację dokumentów;
- rejestrować zmiany statusów oraz osoby wykonujące poszczególne operacje.

Ocena okoliczności wymagających uznaniowości pozostaje po stronie uprawnionych osób.

## 1.4. Automatyzacja i decyzje

Przyjęto zasadę rozdzielenia czynności możliwych do jednoznacznej automatyzacji od czynności wymagających oceny człowieka.

Automatyzacji mogą podlegać między innymi:

- sprawdzanie terminów składania wniosków;
- obliczanie wieku na określony dzień;
- sprawdzanie okresów zatrudnienia;
- kontrola obecności wymaganych informacji i dokumentów;
- wykonywanie obliczeń na podstawie określonych danych.

System nie powinien samodzielnie rozstrzygać kwestii wymagających indywidualnej oceny sytuacji wnioskodawcy.

Wynik automatycznej kontroli może stanowić informację pomocniczą dla osoby rozpatrującej wniosek. Niespełnienie automatycznie sprawdzanego warunku nie musi oznaczać automatycznego odrzucenia wniosku, jeżeli regulamin dopuszcza indywidualne rozpatrzenie lub wyjątki.

## 1.5. Uprawnienia użytkowników

Dostęp do funkcji systemu będzie zależał od przypisanych użytkownikowi uprawnień.

System nie musi odwzorowywać w pełni struktury organizacyjnej ani hierarchii stanowisk uczelni. Wystarczający jest uproszczony mechanizm ról lub uprawnień, którym zarządza administrator.

Operacje wykonywane przez użytkowników powinny być możliwe do zidentyfikowania w historii systemu, w szczególności w zakresie:

- osoby wykonującej operację;
- rodzaju wykonanej operacji;
- daty i czasu jej wykonania;
- opcjonalnego komentarza lub uzasadnienia.

## 1.6. Zakres i ograniczenia

Projekt ma charakter praktycznej aplikacji wspomagającej obsługę ZFŚS.

Nie zakłada się tworzenia rozbudowanego systemu klasy ERP ani pełnej cyfryzacji wszystkich procesów administracyjnych uczelni.

W szczególności:

- system nie zastępuje obowiązujących procedur i regulaminów;
- system nie podejmuje samodzielnie uznaniowych decyzji socjalnych;
- nie zakłada się tworzenia osobnych terminali dla poszczególnych członków komisji i osób decyzyjnych;
- zakres funkcji powinien odpowiadać rzeczywistym potrzebom projektu;
- istniejąca struktura bazy danych i zaimplementowane moduły powinny być zachowane, o ile nie ma uzasadnionej potrzeby ich zmiany.

## 1.7. Zasady projektowe

Podczas projektowania i implementacji przyjmuje się następujące zasady:

1. **Prostota (KISS)** — należy unikać niepotrzebnego komplikowania systemu.
2. **Zgodność ze źródłami** — funkcje systemu powinny wynikać z regulaminów, rzeczywistych potrzeb lub świadomych decyzji projektowych.
3. **Minimalizacja zmian** — istniejące rozwiązania należy rozwijać zamiast przebudowywać bez uzasadnienia.
4. **Rozdzielenie odpowiedzialności** — system wspiera obsługę wniosków, natomiast decyzje uznaniowe podejmują uprawnione osoby.
5. **Historia operacji** — istotne zmiany powinny być ewidencjonowane.
6. **Ochrona danych** — system powinien przetwarzać wyłącznie informacje potrzebne do realizacji jego funkcji.
7. **Stopniowa implementacja** — kolejne moduły powinny być realizowane z uwzględnieniem zależności między nimi.

## 1.8. Oznaczenia statusu ustaleń

W dokumentacji stosowane będą następujące oznaczenia:

- **USTALONE** — wynika z dokumentów źródłowych lub wspólnych decyzji projektowych.
- **ZAIMPLEMENTOWANE** — rozwiązanie istnieje już w kodzie lub bazie danych.
- **DO USTALENIA** — wymaga dalszej analizy lub decyzji.
