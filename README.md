# OTvGo6 — Orange TV Go dla TizenBrew

Wersja 0.6.0 (eksperymentalna). Nieoficjalny moduł typu mods, przeznaczony przede wszystkim do walidacji na Samsung Q80A / Tizen 6.0. Nie jest samodzielnym klientem API Orange. Ładuje oficjalną witrynę https://tvgo.orange.pl/ i dodaje obsługę pilota oraz diagnostykę. Wymaga własnego aktywnego abonamentu; nie omija DRM ani ograniczeń usługi.

## Instalacja i aktualizacje
Do testu 0.6.0 w TizenBrew → Module Manager → Add GitHub Module wpisz `gekon27/OTvGo6@v0.6.0-test`. W polu GitHub nie wpisuj pełnego URL. Kanał preview pozostaje oddzielny. Usuń wcześniejszy wpis `gekon27/OTvGo6@mvp-0.1.0`, jeśli chcesz przejść na aktualizowany kanał. Po opublikowaniu stabilnej wersji użyj `gekon27/OTvGo6@main`. Kanał main nie jest jeszcze gotowy do instalacji przed scaleniem PR.

TizenBrew pobiera manifest i skrypt z jsDelivr; aktualizacje kanału następują za pomocą mechanizmu TizenBrew, nie przez wykonywanie zdalnego kodu z dodatkowego updatera. Zamknij i ponownie uruchom TizenBrew, by sprawdzić aktualną wersję. Cache CDN może opóźniać pobranie zmian. Nie deklarujemy odświeżenia podczas aktywnego odtwarzania ani gwarantowanego czasu aktualizacji. W razie problemu użyj poprzedniej gałęzi wersjonowanej `mvp-0.1.0`. Format @preview wymaga weryfikacji na urządzeniu.

## Pilot
- Strzałki: nawigacja przestrzenna; Enter: wybór.
- Niebieski / F4: panel diagnostyczny, czerwony / F1: przełącz nawigację modułu.
- Back: zamknięcie panelu; poza panelem zachowanie witryny.
- Zielony / F2: przełącz pełny ekran HTML video, jeśli obsługiwany przez stronę i Web API.
- Play/Pause: sterowanie widocznym odtwarzaczem HTML video, jeśli dostępny.
- Logowanie odbywa się na oryginalnej stronie; moduł nie przechowuje ani nie przesyła danych logowania.

## Diagnostyka
Panel pokazuje User-Agent, MSE, EME, H.264/AAC, stan elementu video i kod błędu. Test Widevine sprawdza akceptację konfiguracji EME, nie licencję ani rzeczywistą możliwość odtwarzania Orange. Brak obsługi jednej konfiguracji nie dowodzi całkowitego braku DRM. Jeżeli strona jest pusta lub skrypt nie zostaje wstrzyknięty, niebieski klawisz nie zadziała. Wtedy potrzebna będzie diagnostyka z TizenBrew / Web Inspector.

## Testy
`npm test` (Node.js 18+). Test integracyjny offline: `python -m pip install playwright`, następnie `python tests/browser.py` z zainstalowanym Chromium; ustaw CHROMIUM_PATH w razie potrzeby. Test syntetyczny nie sprawdza strony Orange, DRM ani realnego pilota.

## Status
Walidacja na TV i rzeczywiste odtwarzanie pozostają otwarte. Patrz [plan projektu](docs/PLAN.md).

## Błąd „Twoja przeglądarka nie jest obsługiwana”
Wersja 0.3.0 włącza wcześniejsze wstrzykiwanie skryptu i eksperymentalną zmianę navigator.userAgent na Chrome desktop, wyłącznie w głównym dokumencie Orange TV Go. Nie zmienia nagłówka HTTP ani silnika. W TizenBrew 2.0.2+ dostępne jest wcześniejsze wstrzykiwanie; wydanie 2.0.5 przywróciło obsługę zmiany UA. Jeżeli błąd nadal występuje, sprawdź ustawienia User Agent w TizenBrew i ustaw (jeżeli dostępne) dla modułu:

```
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36
```

Uruchom TizenBrew ponownie. W panelu (niebieski/F4) sprawdź wersję, UA przy starcie, UA JavaScript i moment wstrzyknięcia. Nie zakładaj zgodności DRM. W razie problemu z uruchomieniem po zmianie trybu wstrzykiwania użyj poprzedniej gałęzi mvp-0.1.0.

## Weryfikacja publikacji CDN
Po opublikowaniu preview/main workflow `Verify CDN publication` wykonuje testy, próbuje odświeżyć dwa pliki i porównuje SHA-256 manifestu oraz skryptu pobranego z CDN z plikami opublikowanego commita. Ręcznie: `npm run cdn:check -- preview --purge` (Node 22). Bez `--purge` sprawdza bez czyszczenia. Kod wyjścia 1 oznacza brak potwierdzenia aktualizacji. jsDelivr może wymagać autoryzacji purge i nie gwarantuje natychmiastowego odświeżenia gałęzi; dokumentacja: https://www.jsdelivr.com/documentation. W razie pilnego testu można użyć dokładnego SHA commita jako ref (jeśli TizenBrew obsługuje takie refy). Powrót do @preview jest potrzebny, aby ponownie otrzymywać aktualizacje.

## Test bez starego cache — 0.4.0
Jeśli preview pokazuje poprzednią wersję, dodaj tymczasowo moduł GitHub `gekon27/OTvGo6@v0.4.0-test`. To oddzielny ref wydania testowego, którego nie aktualizujemy. Po potwierdzeniu działania wróć do `@preview`. Na stronie błędu przeglądarki powinna pojawić się etykieta OTvGo6 0.4.0 — Diagnostyka, jeżeli skrypt został poprawnie wstrzyknięty. Brak etykiety nie dowodzi, że moduł nie działa: możliwe są ograniczenia czasu wstrzyknięcia lub inna treść strony. Panel nadal otwiera niebieski przycisk / F4. Nie ukrywamy komunikatu Orange.

## Test 0.5.0 na telewizorze
Etykieta diagnostyczna jest dostępna także na stronach bez elementu video. Panel liczy błędy JavaScript, błędy ładowania skryptów i odrzucone Promise (bez treści błędów, URL, danych logowania lub tokenów). Pokazuje obsługę MSE H.264, rozdzielczość i czas odtwarzania. Liczniki dotyczą tylko zdarzeń po wstrzyknięciu. Zrób zdjęcie panelu przed logowaniem i po próbie odtworzenia kanału; nie fotografuj danych konta. Zmiana UA nie zmienia silnika ani DRM. Nie zmieniaj certyfikatów lub firmware w celu instalacji aplikacji Orange. Oficjalna aplikacja Orange TV wymaga Tizen 6.5+. Odtwarzanie nadal wymaga testu sprzętowego.

## 0.6.0 — pilot i DRM
Panel reaguje na Enter, także gdy webview nie generuje natywnego kliknięcia; przyciski panelu nie przepuszczają zdarzeń do strony. Strzałki przy krawędzi panelu przewijają raport. Skrót diagnostyczny nie zakłóca zwykłej nawigacji, jeżeli istnieją inne elementy. Wczesne naciśnięcie niebieskiego przycisku jest zapamiętane. Testy Widevine i PlayReady sprawdzają wyłącznie akceptację konfiguracji EME; nie wysyłają żądań licencji. Diagnostyka wyświetla tylko rozpoznane kody/nazwy pilota, nigdy tekst wpisywany przez użytkownika.

## 0.8.0
Domyślnie pozostawia natywny User-Agent. Poprawki focus, odłączonych elementów DOM, obsługi IME i wyłączania sterowania odtwarzaczem. Wersja eksperymentalna 0.6 pozostaje dostępna do porównania; nie zakładamy, że zmiana UA zapewnia kompatybilność.

## 0.9.0
Logowanie pozostaje w oficjalnej witrynie. Nie przechwytujemy sesji, cookies, haseł ani żądań. Liczniki zdarzeń HTML video (w tym waitingforkey i encrypted) pomagają rozróżnić blokadę DRM od buforowania i błędów dekodera. Resetują się przy wymianie odtwarzacza. Nie odczytują danych zdarzenia encrypted.
