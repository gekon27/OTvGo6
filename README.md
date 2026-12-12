# OTvGo6 1.0.0-rc.1 — Samsung Tizen 6.0

Nieoficjalny moduł TizenBrew typu mods. Otwiera oficjalną witrynę https://tvgo.orange.pl/ z własnym abonamentem. Nie jest samodzielnym klientem Orange, nie zmienia UA, nie przechwytuje loginu, cookies, tokenów ani żądań, nie omija DRM. Wydanie RC nie potwierdza odtwarzania na sprzęcie.

## Instalacja
TizenBrew → Module Manager → Add GitHub Module: `gekon27/OTvGo6@v1.0.0-rc.1`. Usuń starszy wpis dodatku (nie konto Orange). Kanał `@preview` może być nieaktualny ze względu na cache jsDelivr. Nie instaluj `@main` przed scaleniem. Rollback: `@v0.9.0-test`, `@v0.8.0-test`, `@v0.6.0-test` (starszy eksperyment UA). Osobny moduł `gekon27/OTvGo6@diagnostics-0.7.1` sprawdza lokalny film i środowisko.

## Pilot
Strzałki / Enter: nawigacja; czerwony/F1: wyłącz/włącz obsługę modułu; zielony/F2: pełny ekran, gdy dostępny; niebieski/F4: panel; Back: zamknięcie panelu; Play/Pause: widoczny odtwarzacz. CH+/CH-: tylko gdy oficjalny DOM ma dokładnie jeden widoczny, jednoznacznie nazwany przycisk następnego/poprzedniego kanału. W innym przypadku klawisz nie jest przechwytywany. Nie potwierdzono takich kontrolek na rzeczywistej stronie Orange. Wprowadzanie tekstu/IME pozostaje natywne.

## Diagnostyka
Raport błędów i zdarzeń HTML video (w tym waitingforkey i encrypted), bez ich treści, URL, kluczy i danych konta. Próby Widevine/PlayReady testują konfigurację EME, nie licencję. Liczniki można wyzerować. Przeładowanie strony nie czyści sesji. Zrób zdjęcie raportu przed logowaniem i po próbie odtwarzania.

## Testy i wydanie
npm test; python tests/browser.py (Playwright z Chromium). CI testuje syntetyczny DOM, nie Tizen 6.0 ani Orange. Weryfikacja jsDelivr porównuje bajty manifestu i skryptu, również dla RC. Warunki 1.0: instalacja na Q80A, logowanie z aktywnym abonamentem, odtwarzanie co najmniej 10 min, dźwięk, pełny ekran, dwa kanały, ponowne uruchomienie i rollback. Nie oznaczaj stabilnego 1.0 bez tych dowodów. Szczegóły: docs/ACCEPTANCE.md.

## Kanał late 1.0.2
Stały adres `gekon27/OTvGo6@late`. Późne wstrzyknięcie i brak rejestracji dodatkowych klawiszy zachowane. UA bez zmian. Raport klasyfikuje ekran błędu i kategorie wyjątków oraz obecność wybranych API. Nie pokazuje treści wyjątków, danych konta ani adresów żądań. Błędy sprzed wstrzyknięcia oraz błędy przechwycone wewnętrznie przez aplikację mogą nie być widoczne. Aktualizacja wymaga ponownego uruchomienia TizenBrew i propagacji CDN; brak własnego updatera.
