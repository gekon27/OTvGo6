# OTvGo6 Diagnostics 0.7.1

Osobny, samodzielny moduł TizenBrew typu app, nie modyfikuje Orange. Instalacja: gekon27/OTvGo6@diagnostics-0.7.1. Uruchom jako osobny moduł obok OTvGo6. Działa na lokalnym serwerze TizenBrew, nie pobiera streamów Orange, nie zapisuje danych i nie wysyła telemetrii. Test filmowy: wygenerowany lokalnie 2-sekundowy MP4 H.264 Baseline 128x72 (niebieski obraz z białym kwadratem). Web Audio: krótki cichy ton. EME: wyłącznie test konfiguracji, nie licencji. Kontekst lokalny różni się od HTTPS Orange, dlatego wynik negatywny nie jest rozstrzygający dla strony operatora. Testy: npm test. Wersja eksperymentalna, bez walidacji na TV.

0.7.1: cały interfejs i film w jednym HTML. Po pobraniu pliku test nie wymaga zewnętrznych zasobów ani obsługi HTTP Range przez proxy TizenBrew. Film jest ładowany jako Blob URL (fallback data URL). Oryginalny sample.mp4 pozostaje w repo do weryfikacji.
