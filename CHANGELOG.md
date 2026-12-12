# Changelog

## 0.4.0
- Widoczny identyfikator wersji i przycisk diagnostyki na rozpoznanym ekranie niewspieranej przeglądarki.
- Przywracanie panelu i przycisku po usunięciu przez SPA, odpinanie listenera video po zniknięciu odtwarzacza.
- Diagnostyka rozpoznanego komunikatu i platformy, dodatkowy scenariusz testowy offline.
- Osobny ref `v0.4.0-test` do testów przy nieaktualnym cache preview.

## 0.3.0
- Eksperymentalna identyfikacja Chrome desktop w JavaScript (tylko domena Orange TV Go).
- Wczesne wstrzykiwanie skryptu przez TizenBrew.
- Diagnostyka pierwotnego i efektywnego UA oraz momentu wstrzyknięcia.
- Instrukcja ręcznej zmiany UA na poziomie TizenBrew, gdy dostępna.

## 0.2.0
- Kanał preview i dokumentacja natywnych aktualizacji TizenBrew.
- Pełny ekran przez zielony klawisz / F2, obsługa braku API.
- Ignorowanie powtórzeń klawiszy przełączających; obsługa nazw kolorowych klawiszy w fazie capture.
- Informacja o aktualizacjach w diagnostyce; rozszerzone testy syntetyczne.

## 0.1.0
- Pierwszy moduł nawigacji i diagnostyki.

## 0.5.0 (hardware test)
- Diagnostic launcher visible without video, including blank/unsupported pages when injection works.
- Privacy-safe JavaScript and script-load error counters, MSE codec and video progress checks.
- Synthetic browser test updated; hardware playback not verified.

## 0.6.0
- Obsługa Enter i przewijania panelu, zapamiętanie wczesnego otwarcia, izolacja skrótu od nawigacji.
- Rozpoznawanie kodów pilota bez zapisu tekstu, test konfiguracji PlayReady oraz Widevine z ochroną przed równoległymi wynikami.
- Rozszerzenie testu przeglądarkowego.

## 0.8.0
- Natywny UA, poprawki nawigacji, zachowanie IME, naprawa stylu po zmianach SPA.

## 0.9.0
- Pasywna obserwacja odtwarzacza i postępu, poprawki logowania/IME, brak ingerencji w sesję.

## 1.0.0-rc.1 (0.10–0.12 scope)
- Conditional channel controls using unambiguous official UI, modal focus and diagnostic reset.
- Versioned CDN verification and explicit rollback / hardware acceptance gate.
- No claim of live Orange playback or confirmed channel selectors.
