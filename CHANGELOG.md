# Changelog

Zmiany w MediaLog, od najnowszych. Nowe zmiany trafiają najpierw do sekcji „Niewdrożone”, a przy wdrożeniu dostają datę wdrożenia.

Sekcje sprzed 2026-10-25 odtworzono z historii gita: daty to dni commitów, nie wdrożeń, a pominięto zmiany niewidoczne dla użytkownika (refaktoryzacje, porządki w kodzie).

## Niewdrożone

- Okładki pobrane ze statystyk leżą w archiwum ZIP w osobnych folderach na każdy typ: „Książki”, „Komiksy”, „Filmy”, „Filmy animowane” itd. Numery plików biegną osobno w każdym folderze. Lista „brakujace-okladki.txt” podaje przy tytule folder i numer.

## 2026-12-29

- W statystykach link „⬇ Okładki” pobiera w jednym pliku ZIP okładki wszystkiego z wybranego roku albo ze wszystkich lat, od najstarszych. Okładki, których nie udało się pobrać, wypisuje plik „brakujace-okladki.txt” w archiwum.

## 2026-12-28

- Obok linku do YouTube podcast może mieć link do Spotify, zmieniany tak samo w oknie edycji.


- Podcast może mieć link do kanału na YouTube: widać go pod tytułem, a zmienia się go w oknie edycji.


- Na półce w statystykach podcast stoi raz, a nie osobno za każdy rok. Obok tytułu jest przedział lat słuchania, np. „2020–2026”.


- Sezonem podcastu jest rok słuchania, a każda sesja może mieć tytuł odcinka. Tytuł widać po najechaniu na dzień w historii, a kliknięcie sezonu pokazuje listę jego odcinków, które można stamtąd edytować.
- Kliknięcie pustego dnia w historii podcastu pyta o tytuł odcinka i samo wybiera sezon z tego roku. Kolejny odcinek z tego samego dnia dodaje się w oknie edycji, a zmiana daty na inny rok przenosi odcinek do właściwego sezonu.
- Odcinki pobrane z Apple Podcasts dodają się z tytułami, a nie jako same daty.
- Scalanie sąsiednich sesji pomija te z tytułem odcinka.


- Płyta łączy się z wykonawcą od razu po dodaniu, a nie dopiero po otwarciu jej strony, i nie traci przy tym roku wydania ani gatunku. Tak samo książki i inne tytuły z autorem; już dodane połączą się przy pierwszym uruchomieniu.
- Wykonawca płyty jest opisany jako „Wykonawca”, a nie „Reżyser”: jego płyty stoją pod nagłówkiem „Płyty”, a na liście osób jest filtr „Wykonawcy”. Twórca podcastu to „Autor”, a podcasty mają na jego stronie własny nagłówek.
- Zmiana typu tytułu (np. z książki na płytę) zmienia też rolę jego autora.
- Masowa synchronizacja pomija typy, których nie obsługuje (książki, komiksy, gry, sztuki), zamiast zgłaszać je jako błędy.
- Kliknięcie ikonki domu (logo MediaLog) w nagłówku przenosi na stronę główną.
- Tytuły zaczynające się symbolem (np. „÷”, „+”) dostają na półce literkę „#” razem z cyframi, zamiast litery z dalszej części tytułu.
- Okładki można wgrywać i pobierać w formacie AVIF.

## 2026-12-19

- Porzucone tytuły nie są już przekreślone na półkach; że są porzucone, widać tylko w opisie po najechaniu.
- Przełącznik „Uniwersa na osobnych półkach” w statystykach stawia każde uniwersum na własnej półce — książki, komiksy, filmy i seriale razem, domyślnie w kolejności dat. Tytuły spoza uniwersów zostają na zwykłych półkach. Kafelki dalej liczą wszystkie tytuły danego rodzaju, także te stojące na półkach uniwersów.
- Na półkach posortowanych po tytule albo autorze widać na desce literki: znaczek z literą stoi pod pierwszym grzbietem każdej litery (przy autorze — litery nazwiska).
- Kliknięcie kafelka w statystykach pokazuje tylko jego półkę, a ponowne kliknięcie wraca do wszystkich. „Kino” pokazuje półkę filmów obejrzanych w kinie.
- W statystykach jest osobna półka „👶 Z dzieckiem” na wszystko, co czytane, oglądane i słuchane z dzieckiem. Tytuł oglądany i sam, i z dzieckiem stoi na obu półkach, a na wspólnej półce raz.
- Liczniki w statystykach zgadzają się z półkami: każda półka ma swój kafelek z tą samą liczbą (np. komiksy liczone są osobno, a każdy tom osobno), a „Kino” liczy filmy obejrzane w kinie.


- Statystyki pokazują teraz półki: książki i komiksy jako grzbiety z tytułem i autorem, filmy, seriale i anime jako pudełka DVD, płyty jako pudełka CD, a do tego półki na sztuki teatralne, gry i podcasty. Każdą półkę można osobno posortować po tytule, autorze albo dacie, a „Wszystko na jednej półce” ustawia wszystko razem według daty. Każdy tom komiksu czy sezon serialu to osobny grzbiet z numerem, a po najechaniu na grzbiet widać okładkę.
- Półki zastąpiły w statystykach listę tytułów, więc nie widać już przy nich dat, kina, „z dzieckiem” ani tagów; porzucone tytuły mają przekreślony grzbiet. Zamiast pigułek z miesiącami są pigułki „Wszystko” i kolejne lata, w których coś zapisano.
- Ekran główny pokazuje już tylko kalendarz — oś czasu została usunięta.

## 2026-12-18

- „Uzupełnij z lubimyczytac.pl” przyjmuje też sam tytuł: pokazuje listę wyników wyszukiwania z okładkami i autorami, z której wybierasz właściwą książkę.
- „Uzupełnij z TMDB” po tytule pokazuje listę pasujących seriali i filmów do wyboru, zamiast brać pierwszy wynik.
- Książka albo komiks może pobrać wszystkie tomy cyklu z lubimyczytac.pl: wklej link do cyklu pod „Częściami”, a każdy tom dojdzie jako numerowana część z okładką (tomy już dodane nie są dublowane).
- Opis pobrany z lubimyczytac.pl nie pokazuje już kodów HTML w rodzaju „&ndash;” — zamiast nich są właściwe znaki (myślnik, cudzysłów itp.).

## 2026-11-26

- Na liście „Do obejrzenia” każdy serial jest już tylko raz: trafia pod platformę, na której jest najwięcej seriali z listy, a pod tytułem widać wszystkie serwisy, gdzie jest dostępny.

## 2026-11-21

- Seriale na liście „Do obejrzenia” są pogrupowane według platformy streamingowej (najliczniejsze najpierw); serial dostępny w kilku serwisach pojawia się pod każdym z nich, a te bez VOD trafiają na koniec do „Niedostępne w VOD”.

## 2026-10-29

- Podświetlenie po najechaniu na dzień w kalendarzu ma osobny kolor dla każdego tytułu z tego dnia (dni z kilkoma tytułami dzielą się na paski), a nad miesiącami pojawia się legenda kolorów z tytułami.


- W kalendarzu dziennika najechanie na dzień znów podświetla wszystkie dni tytułów z tego dnia (także innych sezonów).


- Dziennik otwiera się na osi czasu: rok jako wykres Gantta, w którym każda sesja to pasek od początku do końca, osobno czytanie, ekran i oglądanie z dzieckiem. Sesje jednego tytułu z przerwą do tygodnia łączą się w jeden pasek. Po najechaniu na pasek widać okładkę, daty i liczbę sesji, a kliknięcie otwiera tytuł. Kalendarz (przełącznik obok) służy już tylko do dodawania sesji: jasne dni z fioletową kropką przy czytaniu i pomarańczową przy oglądaniu, bez kolorowych pasków.
- Kliknięcie w kalendarzu dnia, w którym już jest sesja, pozwala nie tylko ją otworzyć, ale też dodać nową sesję w tym dniu (np. oglądanie do dnia z czytaniem).
- Przełącznik roku w nagłówku nie cofa się dalej niż do pierwszego roku z zapisaną sesją.


- Publikacja na stronę (`publish-medialog.sh`) eksportuje też zakończone lata od 2024 do `data/medialog-RRRR.json`.

## 2026-10-28

- Większe kafelki dni w kalendarzu dziennika: 4 miesiące w rzędzie zamiast 6.


- Dziennik ma jeden kalendarz zamiast dwóch: książki, komiksy, filmy i seriale razem. Dzień z kilkoma tytułami jest podzielony na poziome paski, po jednym na tytuł.


- Przy dodawaniu sesji z dziennika serialu (lub książki) z kilkoma sezonami (częściami) pojawia się wybór sezonu, a nie zawsze pierwszy. Można też zaznaczyć „w kinie” i „z dzieckiem”. Przy serialach można tam od razu dodać nowy sezon o wybranym numerze.

## 2026-10-27

- Aplikacja używa systemowej czcionki zamiast Ariala. Pola formularzy mają jednolite obramowanie i niebieską obwódkę po kliknięciu (także te, które dotąd nie miały żadnej), a niebieskie przyciski jeden wygląd. Wskaźniki ładowania i etykiety pól w oknach edycji też wyglądają wszędzie tak samo.

## 2026-10-26

- Przy dodawaniu sesji z kalendarza okienko pokazuje okładkę książki lub filmu (gdy nie ma osobnych części) zamiast pustego kafelka czy wiersza „1”.


- Przy serialach na liście „✨ Nowe seriale” widać ich gatunki (np. „Dramat, Kryminał”).


- Tytuł serialu na liście „✨ Nowe seriale” otwiera jego stronę na TMDB w nowej karcie.


- Przy serialach na liście „✨ Nowe seriale” widać średnią ocenę z TMDB i liczbę głosów (np. „★ 7,4 (12)”), o ile ktoś już oceniał.


- Na liście „✨ Nowe seriale” można zaznaczyć „Bez seriali z biblioteki”, żeby ukryć seriale, które już są w bibliotece. Wybór zapisuje się w adresie strony.


- Zakładkę „✨ Nowe seriale” można zawęzić do kraju (Polska, USA, Wielka Brytania) i platformy lub stacji dostępnej w Polsce (np. Netflix, HBO Max, Disney+, SkyShowtime, TVP). Seriale z Hulu i FX są pod Disney+, z HBO i Max pod HBO Max, a z Paramount+ i Peacock pod SkyShowtime. Miesiąc i filtry zapisują się w adresie strony, więc zostają po odświeżeniu i w skopiowanym linku.

- Serial na liście „✨ Nowe seriale” można ukryć przyciskiem „ukryj”: znika we wszystkich miesiącach, a „Pokaż ukryte (n)” pod listą pozwala go przywrócić.

- Na liście „✨ Nowe seriale” każdy serial ma krótki opis (do dwóch linijek, pełny po najechaniu): po polsku, a gdy TMDB nie ma polskiego, po angielsku.

- „✨ Nowe seriale” mają własną zakładkę w nawigacji (obok „Do obejrzenia”) z przełącznikiem miesięcy; link „✨ Nowe seriale →” w rozkładzie jazdy otwiera ją w tym samym miesiącu. Rozkład jazdy pokazuje już tylko premiery kolejnych sezonów śledzonych seriali.


- Rozkład jazdy pokazuje też „✨ Nowe seriale”: premiery w danym miesiącu seriali z Polski, USA i Wielkiej Brytanii od stacji i platform dostępnych w Polsce (bez reality show, talk show i programów informacyjnych). Przycisk „+ do obejrzenia” dodaje serial do biblioteki i listy z datą premiery; seriale, które już są w bibliotece, mają link „✓ w bibliotece”.
- Na liście „Do obejrzenia” serial ma jedną kartę z sezonami w środku (każdy z własnym ▶ i ×), zamiast osobnej karty dla każdego sezonu.

## 2026-10-25

- Serialowy rozkład jazdy: na stronie „Do obejrzenia” lista premier kolejnych sezonów śledzonych seriali i anime w danym miesiącu (z przełączaniem miesięcy i przyciskiem „Sprawdź nowe sezony”), a w dzwonku wpis „Premiery w tym miesiącu”. Serwer sam sprawdza nowe sezony w TMDB na początku miesiąca i raz w tygodniu.
- Biblioteka w panelu admina ma filtry „🎮 Gra”, „🎙️ Podcast” i „🎵 Płyta” — dotąd te typy były widoczne tylko pod „Wszystkie”.


- W panelu admina jest zakładka „🌌 Uniwersa”: lista uniwersów z liczbą pozycji, podgląd członków, dodawanie i usuwanie pozycji, zmiana nazwy, usuwanie uniwersum (pozycje zostają) oraz propozycje grupowania mediów o podobnych tytułach.
- Dziennik (dymki w kalendarzu i wybór sesji) nie dopisuje już numeru sezonu do książek, komiksów, filmów i bajek.
- Bajki są traktowane jak filmy pełnometrażowe: kolejne seanse nie dostają numerów sezonów, można zaznaczyć kino, sprawdzanie VOD szuka filmu, a nie serialu, w kalendarzu „do obejrzenia” są wśród filmów i nie trafiają do filtrów ani sprawdzania nowych sezonów seriali.


- Okna dialogowe (edycja sesji, medium i sezonu, dodawanie sesji, łączenie mediów) zamykają się klawiszem Esc i są oznaczone jako dialogi dla czytników ekranu.
- Kalendarze na stronach pozycji i osoby skracają sobotę jako „Sb”, tak jak kalendarz główny.
- Synchronizacja z TMDB pojedynczej pozycji (i ręczny wybór kandydata w synchronizacji zbiorczej) zapisuje identyfikatory TMDB aktorów, więc ten sam aktor z różnych pozycji jest łączony w jedną osobę także przy zmienionej pisowni nazwiska.


- Usunięto jednorazowy endpoint `/api/sessions/placeholders` (sprzątanie zostało wykonane).


- Filmy nie mają już przycisku „Daty emisji TMDB” (pokazywał przypadkowy serial o tym samym identyfikatorze TMDB) ani siatki z jednym sezonem „1”; „chcę obejrzeć” nie nadaje filmom i książkom numeru sezonu.
- Dodanie prawdziwej sesji usuwa ukrytą sesję „kiedyś w roku RRRR” (placeholder) z tego samego roku, więc licznik sesji nie pokazuje już jednej sesji za dużo; istniejące takie sesje zostały posprzątane (69).


### Nowe
- Sezony seriali wyświetlają się jako siatka okładek, tak jak tomy mangi; akcje sezonu są w panelu po kliknięciu kafelka.
- Odcinki specjalne z TMDB (sezon 0) pojawiają się w oknie „Daty emisji TMDB” i można je dodać jako sezon.
- Numery sezonów są zapisywane w bazie: istniejące sezony seriali zostały ponumerowane (594), a nowe dostają kolejny wolny numer. Filmy, książki i komiksy (kolejne seanse i czytania) zostają bez numeru.

### Usunięte
- Jednorazowy endpoint `/api/seasons/numbering` (uzupełnianie numerów zostało wykonane).

### Poprawki
- Sprawdzanie VOD pomija oferty bez polskich napisów ani dźwięku (gdy JustWatch podaje języki).
- Numeracja sezonów nie przesuwa się, gdy specjale obejrzano między sezonami; specjale mają etykietę „Speciale” / „Sp.”.
- Zapis samej okładki sezonu nie kasuje już jego numeru i tytułu.
- Kafelki sezonów i tomów są czytelne dla czytników ekranu (opis, stan „chcę obejrzeć”, „nieobejrzany”).

## 2026-10-24

### Nowe
- Lista życzeń zastąpiona flagą „chcę obejrzeć” / „chcę przeczytać” przy sezonach, z przyciskami „Zaczynam” i „Usuń z listy”; istniejące wpisy przeniesiono automatycznie.
- Wieloczęściowe książki i mangi: części jako siatka okładek, z edycją, usuwaniem i scalaniem każdej części.
- Eksport MediaLog do JSON z publikacją na GitHub Pages (skrypt `export:medialog`).
- Rok wydania przy pozycjach, także w eksporcie CSV.

### Usunięte
- Typ YouTube razem z jego danymi i polem adresu źródła.

### Poprawki
- Powiadomienia VOD wyświetlają się w poprawnym formacie.

## 2026-10-14

### Nowe
- Eksport kalendarza do HTML.

## 2026-10-10 – 2026-10-11

### Nowe
- Pobieranie okładek i drukowanie kalendarza.
- Sesje z dzieckiem widoczne w statystykach.
- Nowy układ zakładek pozycji i listy życzeń.

### Poprawki
- Kolidujące wpisy w kalendarzu „do obejrzenia” przesuwają się na najbliższy wolny dzień.

## 2026-09-06

### Nowe
- Filtr ukrywający porzucone pozycje.
- Numery sezonów na liście „do obejrzenia”.

## 2026-08-23 – 2026-08-29

### Nowe
- Sesje z dzieckiem: oznaczenie przy sesji i znacznik przy pozycjach oraz sezonach.
- Filtr sesji w kinie.
- Flaga „chcę obejrzeć” przy sezonach; znika po dodaniu prawdziwej sesji.
- Sortowanie po dacie ostatniej sesji.
- Rozszerzona obsługa YouTube (adresy i identyfikatory).

## 2026-05-23 – 2026-06-15

### Nowe
- Stronicowanie i filtrowanie pozycji, pole z adresem źródła.
- Scalanie osób („⇄ Scal z osobą”).
- Daty odcinków podcastów z Apple Podcasts.
- Filtr kategorii w galerii kalendarza.
- Sekcja spektakli w statystykach, z autorami.
- Czyszczenie pozycji z YouTube razem z ich danymi.

### Poprawki
- Lepsze grupowanie w statystykach i wyszukiwanie pozycji.

## 2026-05-03

### Nowe
- Pierwsza wersja MediaLog.
- Pole opisu pozycji (zamiast notatek), informacje o uniwersum przy pozycjach.
