# OTvGo6 — Orange TV Go dla TizenBrew

Wersja 0.1.0 (eksperymentalna). Nieoficjalny moduł typu mods, przeznaczony przede wszystkim do walidacji na Samsung Q80A / Tizen 6.0. Nie jest samodzielnym klientem API Orange. Ładuje oficjalną witrynę https://tvgo.orange.pl/ i dodaje obsługę pilota oraz diagnostykę. Wymaga własnego aktywnego abonamentu; nie omija DRM ani ograniczeń usługi.

## Instalacja
W TizenBrew → Module Manager → Add GitHub Module wpisz `gekon27/OTvGo6@feat/tizenbrew-mvp` na czas testów (jeżeli dana wersja TizenBrew obsługuje gałęzie przez @ref). Po scaleniu: `gekon27/OTvGo6`. Następnie uruchom moduł. Nie wymaga roota ani dodatkowego serwera. Obsługa gałęzi oraz instalacja na TV nie zostały jeszcze sprawdzone.

## Pilot
- Strzałki: nawigacja przestrzenna; Enter: wybór.
- Niebieski / F4: panel diagnostyczny, czerwony / F1: przełącz nawigację modułu.
- Back: zamknięcie panelu; poza panelem zachowanie witryny.
- Play/Pause: sterowanie widocznym odtwarzaczem HTML video, jeśli dostępny.
- Logowanie odbywa się na oryginalnej stronie; moduł nie przechowuje ani nie przesyła danych logowania.

## Diagnostyka
Panel pokazuje User-Agent, MSE, EME, H.264/AAC, stan elementu video i kod błędu. Test Widevine sprawdza akceptację konfiguracji EME, nie licencję ani rzeczywistą możliwość odtwarzania Orange. Brak obsługi jednej konfiguracji nie dowodzi całkowitego braku DRM. Jeżeli strona jest pusta lub skrypt nie zostaje wstrzyknięty, niebieski klawisz nie zadziała. Wtedy potrzebna będzie diagnostyka z TizenBrew / Web Inspector.

## Testy
`npm test` (Node.js 18+). Test integracyjny offline: `python -m pip install playwright`, następnie `python tests/browser.py` z zainstalowanym Chromium; ustaw CHROMIUM_PATH w razie potrzeby. Test syntetyczny nie sprawdza strony Orange, DRM ani realnego pilota.

## Status
Walidacja na TV i rzeczywiste odtwarzanie pozostają otwarte. Patrz [plan projektu](docs/PLAN.md).
