# OTvGo6 Native 0.1.1 WGT
Na Q80A aplikacja TizenBrew uruchamia się, ale webapis.avplay jest niedostępne. Ta gałąź zawiera samodzielny projekt Web TV (Tizen 6.0), a nie podpisany pakiet. Testuje publiczne strumienie HLS/DASH bez DRM; nie jest klientem Orange. 
## Windows
1. Zainstaluj Tizen Studio, Samsung TV Extension i Samsung Certificate Extension.
2. Zapisz bieżący Developer Mode Host IP (TizenBrew może wymagać loopback). W Apps -> Developer Mode ustaw adres IPv4 komputera z tej samej sieci i zrestartuj TV. Przywróć poprzedni Host IP, jeśli później TizenBrew go potrzebuje.
3. Połącz TV w Device Manager, utwórz profil certyfikatów Samsung TV z DUID urządzenia. Jeśli dostępne, wybierz Permit to install applications. Zachowaj certyfikat autora prywatnie.
4. Uruchom w PowerShell w katalogu źródeł: .\install-native.ps1 -CertificateProfile "TwojProfil" -TvIp "192.168.25.X". Jeśli SDK w innym katalogu, użyj -SdkRoot. Jeśli SDB podaje inny serial, użyj -DeviceSerial.
5. Alternatywnie utwórz projekt TV Web Basic w Tizen Studio, skopiuj native.html i config.xml, wybierz profil certyfikatu, Run As > Tizen Web Application.
## Test
Sprawdź API, HLS, DASH. PASS oznacza co najmniej 5 s postępu; obraz/dźwięk trzeba potwierdzić na TV. Jeśli API nadal brak, pokaż stan webapis/tizen. Nie udostępniaj certyfikatów i haseł. Skrypt instalacji wymaga lokalnego SDK i nie był uruchomiony na Windows/TV.
