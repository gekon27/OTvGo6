# Plan projektu OTvGo6

## Architektura
TizenBrew → oficjalna witryna Orange TV Go po HTTPS → wstrzyknięty, lokalny skrypt nawigacji i diagnostyki. Zwykła autoryzacja Orange i odtwarzacz serwisu pozostają niezmienione. Brak proxy, backendu, dodatkowych zależności runtime, zbierania danych czy obchodzenia zabezpieczeń. Kod ES2015/ES5-compatible style bez nowych operatorów wymagających nowszego Chromium. Skrypt ograniczony do głównego dokumentu HTTPS Orange TV Go.

## Etapy i kryteria akceptacji
1. MVP 0.1.0: poprawny manifest TizenBrew, nawigacja, przyciski pilota, lokalne testy. Walidacja instalacji na urządzeniu pozostaje otwarta.
2. PoC na Tizen 6.0: instalacja, załadowanie strony, możliwość wprowadzenia danych i zalogowania, wyświetlenie katalogu, odtwarzanie przynajmniej jednego kanału przez 5 minut, zmiana kanału. Sprawdzenie panelu diagnostycznego, powrotu i ponownego uruchomienia.
3. Dostosowanie UI po inspekcji rzeczywistej strony: focus na kafelkach, lista kanałów, EPG, pełny ekran, ostatni kanał — jeśli witryna udostępnia potrzebne funkcje. Nie deklarować ich działania przed testem. Nie zapisywać danych logowania.
4. Stabilizacja: nawigacja z pilotem Smart Remote, błędy sieciowe, ponowne logowanie, konflikt z natywnymi handlerami, test kilku kanałów i sesji 30 min.
5. Wydanie: scalony main, tag po walidacji sprzętowej, instrukcja instalacji/aktualizacji/usuwania, opis wspieranych modeli.

## Test sprzętowy
Samsung QE65Q80AA / Tizen 6.0 jest celem, nie potwierdzonym wspieranym modelem. Spisać wersję TizenBrew i firmware. Zgłosić, czy pojawia się strona, logowanie i obraz/dźwięk. Po błędzie otworzyć niebieskim panel i sfotografować wynik bez prywatnych danych. Jeśli nie ma niebieskiego przycisku na pilocie, użyć wirtualnych kolorowych przycisków lub klawiatury F4, jeżeli dostępne.

## Ryzyka
Chromium 76 może być za stary dla aplikacji Orange. Moduł nie aktualizuje silnika ani DRM. Nawet obsługa Widevine EME nie dowodzi możliwości uzyskania licencji. W przypadku niezgodności odtwarzania należy ustalić udokumentowaną, zgodną ścieżkę odtwarzania lub oznaczyć Tizen 6.0 jako niewspierany, nie obchodzić DRM.

## Dystrybucja i aktualizacje (0.2.0)
- `preview`: ruchoma gałąź testowa; publikacja po testach lokalnych, niezależnie od zatwierdzenia PR.
- `main`: kanał stabilny, dostępny po akceptacji i walidacji sprzętowej.
- `mvp-0.1.0`: zachowana gałąź wersji poprzedniej. Nie nadpisywać.
- Aktualizację realizuje TizenBrew przez jsDelivr. Nie implementujemy zewnętrznego eval ani samodzielnego instalatora. Cache i zachowanie konkretnej wersji TizenBrew wymagają testu na TV.
- Każde wydanie zwiększa wersję package.json i wersję wyświetlaną w diagnostyce; po aktualizacji użytkownik sprawdza numer w panelu.
- Test urządzenia: zainstalować @preview, opublikować następną wersję, ponownie uruchomić TizenBrew i sprawdzić numer; przetestować powrót do poprzedniego identyfikatora. Nie zmieniać kanału main bez akceptacji.
Źródła: https://github.com/reisxd/TizenBrew/issues/235 oraz https://github.com/reisxd/TizenBrew/blob/main/docs/MODULES.md

## Incydent kompatybilności 0.3.0
Test użytkownika: strona wyświetla komunikat o niewspieranej przeglądarce. Hipoteza: kontrola UA przed inicjalizacją. Eksperyment JS + ustawienie User Agent w TizenBrew; wynik niepotwierdzony. Nie modyfikować EME, mechanizmu licencji ani zabezpieczeń Orange. Jeżeli kontrola wynika z braku funkcji silnika, udokumentować brak zgodności zamiast ukrywać błąd.

## Kontrola dystrybucji
Workflow po push na preview/main wykonuje testy, best-effort purge i weryfikację SHA-256 obu plików. Nie wykonuje zdalnego kodu ani nie korzysta z sekretów. Niepowodzenie odświeżenia jest jawne. Brak gwarancji odświeżenia po stronie jsDelivr; test na TV nadal wymagany.

## Test 0.4.0
Ref wydania `v0.4.0-test` ma umożliwić próbę instalacji bez korzystania z wcześniej zbuforowanego URL gałęzi preview. Test urządzenia: sprawdzić etykietę na ekranie błędu, otworzyć diagnostykę pilotem i zanotować UA, moment wstrzyknięcia i EME; powrócić do preview po zakończeniu. Nie deklarować odtwarzania przed pozytywnym testem.
