# STEPSMATCH-APK-001 – vorhandene APK und private Auslieferung

Stand: 2026-11-20. Repository ecily/stepsmatch, main, Ausgangs-Commit 32d2c55; Arbeitsbaum zu Beginn sauber. Kontext, Audit und Reparaturbericht wurden als Grundlage gelesen.

## Ergebnis

**Ja, eine echte StepsMatch-APK liegt bereits auf DigitalOcean App Platform.** Sie wird unter `https://www.stepsmatch.com/StepsMatchV2.apk` und ohne `www` mit HTTP 200 ausgeliefert. Sie ist bytegleich mit der bisher versionierten `frontend/public/StepsMatchV2.apk`. Das war in AUDIT-001/FIX-001 übersehen worden: Dort wurde nur das konfigurierte Spaces-Redirectziel geprüft. Die Feststellung „APK nicht verfügbar“ gilt für dieses Redirectziel, nicht für alle vorhandenen Speicherorte.

**NO-GO für eine Freigabe als aktueller Release:** Das vorhandene Artefakt ist technisch gültig, aber ein älterer Kandidat mit Paket `com.ecily.mobile`. Aktuelle Mobile-Konfiguration und lokale Juni-APK verwenden `com.ecily.stepsmatch`. Die fachliche Release-Freigabe und heutige Gerätefunktion sind nicht belegt. Kein neuer Build, Upload oder Deployment wurde ausgeführt.

## Identifiziertes Artefakt

| Merkmal | Belegter Wert |
| --- | --- |
| Produktiver Speicher | DigitalOcean App Platform Static Site `lobster-app-2`, Komponente `stepsmatch-frontend`, Source `frontend`, Output `dist` |
| Bisherige öffentliche Datei | `frontend/public/StepsMatchV2.apk`; von Vite nach `dist/StepsMatchV2.apk` kopiert |
| Lokaler neuer privater Speicherort | `backend/private/StepsMatchV2.apk` – unveränderte Datei, Git-Rename |
| Dateigröße | 89.209.753 Bytes |
| SHA-256 (Live-Download und Repo identisch) | `3555278cbc3eae63a9bbc0af9dd4bdd8e7da807449a0ffea6cf41ba25104ec0c` |
| Android-Paket | `com.ecily.mobile` |
| versionName / versionCode | `1.0.1` / `2` |
| Label / Activity | Stepsmatch / `com.ecily.mobile.MainActivity` |
| minSdk / targetSdk | 24 / 35 |
| Zertifikat | `CN=Android Debug, OU=Android, O=Unknown, L=Unknown, ST=Unknown, C=US` |
| Zertifikat SHA-256 | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` |
| Struktur | 1.797 ZIP-Einträge, Manifest und 3 DEX-Dateien vorhanden, ZIP-CRC-Prüfung ohne Fehler |
| Signaturprüfung | `apksigner verify --print-certs` erfolgreich; Debug-Zertifikat, kein Nachweis einer echten Release-Signierung |
| Herkunft | Commit `fbc25ca2eea605483bc396aa340ae980313525c0`, 2026-03-31, „Fix APK download: serve StepsMatchV2.apk from frontend and update QR link“ fügte exakt diese Datei hinzu |
| HTTP Last-Modified | `Sun, 16 Aug 2026 13:09:53 GMT`; CDN-/Deployment-Metadatum, kein belegter ursprünglicher Build-/Uploadzeitpunkt |
| Produktiver Source-Commit | Frontend und Backend laut DO weiterhin ACTIVE auf `913fec775cb59998a4a9cde5d21630a10e06feb9` |

Der Git-Commit belegt die Ablage und Projektreferenz, nicht den ursprünglichen Source-Commit des APK-Builds. `versionName` allein beweist keine Aktualität. `release` als Buildvariante lässt sich aus dem Dateinamen nicht bestätigen; die Debug-Signatur ist belegt.

Die APK wurde ausschließlich nach `temp_STEPSMATCH_APK_001.apk` heruntergeladen (Git-ignored). Keine Produktionsdatei überschrieben. Die Git-Datei wurde anschließend bytegleich in den privaten Backend-Bereich verschoben; Hash nach dem Verschieben erneut bestätigt. Die ignorierte Prüfkopie bleibt lokal.

## Vergleich und Backend-Kompatibilität

- Bisherige lokale Build-APK: `mobile/android/app/build/outputs/apk/release/app-release.apk`, 88.189.237 Bytes, SHA-256 `0df942c88c72b27e30b46f3420296600548ecb394dc49f4bf0662de7f3f8338e`, Paket `com.ecily.stepsmatch`, Version 1.0.1/Code 2, historische Dateizeit 2026-06-24. Sie ist **nicht** bytegleich mit der live gefundenen APK. Beide besitzen dasselbe Debug-Zertifikat laut vorheriger und aktueller Prüfung.
- Eingebettete `assets/app.config` der Live-APK bestätigt `com.ecily.mobile`, Version 1.0.1, Updates deaktiviert und API-Basis `https://lobster-app-ie9a5.ondigitalocean.app/api`.
- JS-Bundle enthält den historischen API-Host sowie Push-Register-/Heartbeat-Routen. Der eingebettete API-Host liefert heute Health 200 JSON mit `ok=true`, `env=production`. Kein URL-Wechsel ist für bloße Erreichbarkeit erforderlich.
- Das ist kein Nachweis aller heutigen API-Verträge oder der Gerätefunktion. Keine Installation, keine Push-/Standort-/User-Requests, kein Android-Gerätetest. Der abweichende Paketname ist ein belegter Unterschied, aber allein kein Beweis, dass die APK nicht starten kann.
- Am besten belegter **vorhandener Live-Kandidat** ist die März-APK: vollständiger Download, Hashgleichheit mit Git und historische Uploadentscheidung belegt. Ihre Eignung als **aktuell gewünschter** Release bleibt offen. Ein Neubau wurde nicht vorschnell vorgenommen; eine Entscheidung zur beabsichtigten App-ID und Geräteabnahme ist zuerst nötig.

## Spaces und Ursache von HTTP 403

Produktives Backend hat `APK_TARGET_URL=https://stepsmatch.fra1.digitaloceanspaces.com/StepsMatchV2.apk`. `/apk` liefert noch den alten 302 auf diesen Pfad. Der Link ist eine einfache URL ohne Signatur-/Ablaufparameter, kein erkennbar abgelaufener Presigned-Link.

| Prüfung | Ergebnis / belastbare Aussage |
| --- | --- |
| Spaces `/StepsMatchV2.apk` | 403 XML `AccessDenied`: anonymer Zugriff verweigert |
| Historisches Spaces `/Stepsmatch_Alpha_V1_1.apk` | ebenfalls 403; keine Objektmetadaten verfügbar |
| Bucket-Listing mit Prefix StepsMatch | 403; keine Objektliste lesbar |
| Redirect | syntaktisch korrektes 302 auf konfiguriertes Ziel; Ziel liefert 403 |
| App-Platform-Datei gleichen Namens | 200, echte APK, vollständig geprüft |
| `doctl spaces keys list` | erfolgreiche leere Liste im verfügbaren DO-Kontokontext |
| Prozess, Projekt-Env, Backend-/Frontend-App-Env | keine AWS-/S3-/Spaces-Zugangskonfiguration gefunden |
| Übliche lokale S3-Konfiguration | `.aws/credentials`, `.aws/config`, `.s3cfg` nicht vorhanden |

**Exakte Grenze:** Mit anonymem 403 lässt sich nicht feststellen, ob das Spaces-Objekt existiert, privat ist, der Bucketpfad falsch ist oder das Objekt fehlt und die Objektliste verborgen ist. Es wäre unzutreffend, „privates vorhandenes Objekt“ oder „Objekt gelöscht“ als Ursache zu bestätigen. Für diese Unterscheidung fehlen vorhandene nutzbare Spaces-S3-Zugangsdaten mit `ListBucket` für `stepsmatch` und `GetObject`/HEAD für den konkreten Key sowie Einsicht in Bucket-/Objektpolicy bzw. ACL. Ein App-Platform-Managementtoken ist kein nachgewiesener S3-Objektzugang; keine Keys angelegt oder angefordert.

Die belegte Applikationsfehlkonfiguration ist präziser: **Der alte Backend-Redirect zeigt auf ein nicht lesbares Spaces-Ziel, obwohl dieselbe benannte APK über die Frontend-Static-Site verfügbar ist.** Eine private Spaces-Auslieferung durch das Backend mit bestehenden Berechtigungen konnte nicht bestätigt werden. ACL, Bucketpolicy und Netzfreigaben blieben unverändert.

## Lokale Vorbereitung des geschützten Downloads

- APK bytegleich von `frontend/public/StepsMatchV2.apk` nach `backend/private/StepsMatchV2.apk` verschoben. Damit wird sie beim nächsten Frontend-Build nicht mehr öffentlich kopiert. Sie liegt im Backend-Source-Verzeichnis und kann ohne zusätzlichen Spaces-Zugriff mit diesem Source-Artefakt bereitgestellt werden.
- Die Backend-Dateiroute aus FIX-001 bleibt unverändert: `APK_FILE_PATH` muss ein **absoluter lokaler Dateipfad** sein; `APK_SHA256` ist der freigegebene Hash. Eine `https://...`-Spaces-URL funktioniert dort ausdrücklich nicht.
- Nach einer ausdrücklichen Entscheidung zugunsten dieses Artefakts kann der Backend-Run-Command den tatsächlichen Containerpfad unabhängig vom Host ermitteln, z. B. aus dem Backend-Arbeitsverzeichnis: `APK_FILE_PATH="$PWD/private/StepsMatchV2.apk" npm start`; dazu `APK_SHA256` auf den oben geprüften Hash setzen. Dies ist ein Vorbereitungsvorschlag, wurde nicht produktiv ausgeführt. Keine automatische Hash-Freigabe im Code.
- APK liegt dadurch im Backend-Image, nicht hinter einer öffentlichen Static-Route. Der Server registriert keine öffentliche Static-Auslieferung dieses Verzeichnisses. Jeder Download benötigt gültigen `X-Tester-Key` und gespeicherte aktuelle NDA-Zustimmung.
- Konfiguration und geschützte Route müssen vor dem Frontend bereitgestellt werden. Anschließend alte öffentliche Datei aus dem Static-Deployment entfernen und gegebenenfalls CDN-Cache bereinigen; eine normale SPA-200-HTML-Antwort auf den alten Namen darf nicht als APK-Verfügbarkeit missverstanden werden. Bereits heruntergeladene Kopien und die historische Git-Datei werden dadurch nicht zurückgerufen.
- **Produktion ist unverändert und der alte öffentliche Direktlink derzeit weiterhin erreichbar.** Die lokale Verschiebung ist noch keine produktive Absicherung. Kein öffentlicher Link wurde neu eingeführt; der bestehende wurde als Lücke dokumentiert und lokal aus dem nächsten Build entfernt.

## Tests

- `aapt dump badging`, `apksigner verify --print-certs`, ZIP-CRC und SHA-256 auf vorhandener APK erfolgreich.
- Live-Download stimmt exakt mit Git-Datei und privater Kopie überein.
- Backendtests verwenden nun standardmäßig **genau diese private APK** und prüfen zusätzlich ihren bekannten Hash. 34/34 Tests bestanden, keine übersprungen. Isolierter synthetischer Tester im Speicher, keine DB-Verbindung und keine echten Mails.
- Unberechtigt 401, validiert ohne Zustimmung 403; nach gespeicherter Zustimmung 200 mit genau 89.209.753 Bytes und SHA-256 `3555278...04ec0c`. Fehlende Datei, falscher Hash und simulierte Leserechtsfehler geben keinen Download frei. Keine Langzeit-/öffentlichen Downloadlinks.
- Zusätzlicher Regressionstest prüft, dass die APK nicht mehr unter `frontend/public` liegt. Frontend-Produktionsbuild erfolgreich; `frontend/dist/StepsMatchV2.apk` fehlt nachweislich. Bestehende Browserslist-Warnung unverändert.
- Keine neue APK gebaut, kein Upload, kein neuer Signierschlüssel, keine produktiven Tester-/Storage-/Infrastrukturänderungen.

## GO / NO-GO und verbleibende Schritte

**GO:** vorhandene DigitalOcean-App-Platform-APK gefunden, technisch prüfbar, lokal mit reparierter NDA-Route exakt ausgeliefert. Kein Neubau nötig, um diese Datei zu lokalisieren oder die Auslieferung zu testen.

**NO-GO:** Freigabe als heutiger Release und Livebetrieb. P0: Entscheidung, ob ältere App-ID `com.ecily.mobile` bewusst unterstützt werden soll; heutige Geräte-/API-Abnahme dieses Artefakts; privates Backend-Paket und Pfad/Hash produktiv konfigurieren; abgestimmtes Backend-/Frontend-Deployment inklusive Entfernung des öffentlichen APK-Direktzugriffs. Die Spaces-Objektfrage bleibt mangels S3-Rechten offen, blockiert aber die alternative private Auslieferung der vorhandenen Git-/App-Platform-Datei technisch nicht.

Lokale Codeänderung nur am Testpfad und Regressionstest, dazu bytegleiche APK-Verschiebung und Dokumentation. Änderungen werden lokal committet. Kein Push und kein Deployment.
