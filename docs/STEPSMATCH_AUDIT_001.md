# STEPSMATCH-AUDIT-001 – Pre-Alpha-Systemprüfung

Prüfdatum: 2026-11-20 (Europe/Berlin). Projekt ausschließlich StepsMatch.com.
Repository `ecily/stepsmatch`, Branch `main`, HEAD `913fec775cb59998a4a9cde5d21630a10e06feb9`.
Zu Beginn war ausschließlich `docs/STEPSMATCH_CONTEXT.md` aus STEPSMATCH-DB-001 lokal geändert; diese Ergänzung blieb erhalten.

## A. Ergebnis und Grenzen

**Gesamtstatus ROT für den geforderten Ablauf vom neuen Besucher bis zum APK-Download.** Website, produktive API und MongoDB sind erreichbar. Der Ablauf scheitert an der fehlenden Verbindung zwischen NDA und Download sowie zwei konkret defekten Downloadstationen. Versand und Empfang einer Tester-Anfrage wurden bewusst nicht ausgeführt und sind nicht bestätigt.

| Bereich | Status | Aktuelle Evidenz / Grenze |
| --- | --- | --- |
| Frontpage | GELB | HTTP 200; 37 erreichbare referenzierte JS-/CSS-Ressourcen und 5 erreichbare Bild-/SVG-Ressourcen. Desktop-/Mobile-Rendering und Browserkonsole nicht geprüft. |
| App-testen-Buttons | GELB | Navbar, Hero, Erstbesuchsmodal und unterer CTA zeigen im Code auf `/tester`; relevante Live-Bundles vorhanden. Kein tatsächlicher Klicktest. |
| NDA-Anforderung | GELB | Formular, Pflichtfelder, Einwilligungen, Honeypot, API-Aufruf und Erfolgs-/Fehleransicht implementiert; Live-Formularbundle enthält `/testers/request-key`. Kein echter Request. |
| Admin-Benachrichtigung | GELB | Produktionskonfiguration enthält Graph-Variablen und gewünschten Empfänger; lokaler OAuth-Test erfolgreich mit `Mail.Send`. Kein Versand-/Empfangsnachweis. |
| NDA-Key-Erstellung | ROT | Manuelle `insertOne`-Vorlage vorhanden; individueller Generator, Admin-Oberfläche/API und geregelter Versand an Tester fehlen im geprüften Repository. |
| Key-Validierung | GELB | Lokal mit isoliertem echten Route-Code und In-Memory-Tester geprüft; erfolgreicher Produktionsaufruf wäre schreibend und unterblieb. |
| NDA-Zustimmung | GELB | Lokal mit isolierter Route geprüft; bestehender DB-Datensatz hat Status `accepted`, Zeitstempel und NDA-Version. Das beweist keinen heutigen neuen E2E-Lauf. |
| APK-Freigabe nach NDA | ROT | NDA navigiert nach `/home`; separater APK-Dialog nutzt anderen lokalen Status und Frontend-Key statt Backend-NDA. |
| APK-Download | ROT | Website-Downloadziel liefert HTML; API-Redirect liefert 302 auf Spaces, dessen Ziel mit HEAD und GET 403 `AccessDenied` liefert. |
| Android-App: Start/API | UNBEKANNT | Kein angeschlossenes ADB-Gerät/kein laufender ADB-Emulator; keine Installation oder App-Ausführung. |
| Android-Build | GRÜN | `assembleRelease --offline --console=plain`: BUILD SUCCESSFUL, 2m 7s, 977 Tasks (70 ausgeführt, 907 aktuell). Inkrementeller Build, kein Clean-Build. |
| Backend-Produktion | GRÜN | Health/Ping und lesende DB-gestützte Kategorien-/Angebotsabfragen erfolgreich; `/users/me` ohne JWT korrekt 401. Keine vollständige Auth-/CRUD-Prüfung. |
| MongoDB | GRÜN | Atlas-Replica-Set bestätigt, MongoDB 8.0.39, `stepsmatch.testers` mit genau einem Eintrag; produktive URI entspricht lokal geprüfter URI. |
| Push/Standort heute | UNBEKANNT | Implementierung und historische Belege vorhanden, aber kein aktueller Geräte-/Zustellnachweis. Letzter gespeicherter Heartbeat im Bestand: 2026-09-07. |

Computer Use konnte keinen In-App-Browser bereitstellen. Der anschließende native Chrome-Zugriff wurde vom Tool beendet, weil die aktuelle Browser-URL nicht sicher erkannt werden konnte. Es wurden keine weiteren UI-Aktionen und keine Ersatzautomation zur Umgehung dieser Sperre ausgeführt. Deshalb sind Darstellung, JavaScript-Laufzeitfehler, tatsächliche Klicks und die drei Browserzustände ausdrücklich **nicht produktiv getestet**. HTTP 200 oder vorhandener Quellcode ersetzt diese Nachweise nicht.

## B. NDA-Prozess: alle zwölf Schritte

„Lokal isoliert“ bedeutet: unveränderter Route-Code im Speicher mit ersetzten DB-/Mail-Abhängigkeiten, temporärem Loopback-HTTP-Server und synthetischen Daten. Keine Verbindung zu MongoDB und keine echte Mail aus diesen Tests. Es bedeutet keinen lokal gestarteten vollständigen Backend-Service.

| Nr. | Gewünschter Schritt | Vorhanden / Code | Lokal getestet | Produktiv nachgewiesen | Abhängigkeit / Blockade |
| ---: | --- | --- | --- | --- | --- |
| 1 | Neuer Besucher öffnet Website | Ja: React/Vite-Landing | Lint und Build erfolgreich; kein Browser | HTTP 200 und Ressourcen erreichbar | Visuelle Erstbesuchsdarstellung offen; Modal nach 700 ms laut Code. |
| 2 | Klick auf „App testen“ | Ja: Navbar, Hero und Modal linken `/tester`; unterer CTA ebenfalls | Statisch geprüft, kein Klicktest | Live-Bundles enthalten Zielroute | Browserinteraktion nicht verifiziert. |
| 3 | NDA-Zugangsseite erscheint | Ja: `/tester` rendert `TesterGate` | Quellcode und Build geprüft | `/tester` liefert SPA 200; Gate-Bundle 200 | Seite enthält Key-Eingabe und Anfrageformular; eigentliche NDA erst nach Validierung. |
| 4 | Besucher fordert Key an | Ja: `TesterKeyRequestForm`, POST `/api/testers/request-key` | Leere Anfrage 400, ohne Mail; gemockter Konfigurationsfehler 503 | Formularbundle/Endpoint-Aufruf und CORS-Preflight bestätigt, kein POST | Vollständige produktive Verarbeitung nicht ausgelöst. |
| 5 | Anfrage erreicht Administrator | Ja: `graphMailService.js`, Client-Credentials, Graph `sendMail` | Echte lokale OAuth-Authentifizierung 200; Token hat `Mail.Send` | DO-Env-Namen vorhanden, Empfänger stimmt | Kein `sendMail`, kein Inbox-Check, Zustellung unbestätigt. |
| 6 | Administrator erstellt individuellen Key | Nur manuelle Vorlage `tester_token_skript.txt` | Vorlage gelesen, nicht ausgeführt | Ein bestehender Datensatz vorhanden; Herkunft nicht belegt | Kein zufälliger individueller Generator, kein Admin-Workflow, keine API/Oberfläche. |
| 7 | Tester erhält persönlichen Key | Kein implementierter Versandprozess gefunden | Nicht vorhanden / nicht getestet | Nicht nachgewiesen | Aktuelle Erfolgs-Copy kündigt spätere persönliche Antwort an; manuelle Übergabe nötig. |
| 8 | Tester gibt Key ein | Ja: `TesterGate.jsx`, trim + Uppercase | Code geprüft; kein Browserformular | Passendes Bundle erreichbar | Speichert bei erfolgreicher Validierung Key/Testerinfos im Local Storage. |
| 9 | Backend validiert Key | Ja: `Tester.findOne({key})` | Fehlend 400, unbekannt 404, vorhanden 200 und Status-/Zeitstempeländerung mit Stub geprüft | Erfolgreicher produktiver POST nicht ausgeführt | `/validate` schreibt; kein Ablauf-/Sperrkonzept implementiert. |
| 10 | Tester akzeptiert NDA | Ja: Scroll-Ende + Checkbox, NDA-Version `v1.0` | UI nur Codeprüfung; Acceptance-Route isoliert geprüft | Bundle enthält `/testers/accept`, kein Zustimmungsklick | Browser setzt Freigabe bereits vor bestätigtem Servererfolg; Fehler wird toleriert. |
| 11 | Zustimmung wird in MongoDB gespeichert | Ja: `acceptedAt`, `ndaVersion`, `status=accepted`, `save()` | Route setzt Daten im In-Memory-Stub korrekt | Ein vorhandener `accepted`-Datensatz mit passenden Feldtypen gelesen | Kein heutiger neuer Schreibtest; vorhandener Tester blieb unverändert. |
| 12 | Freigegebener Tester lädt Android-APK | Kein durchgängiger Ablauf | Codepfad geprüft; lokales APK analysiert | Weblink 200 HTML; API 302; Spaces 403 | `/home` statt Download; getrenntes Gate; falsches Website-Routing; nicht öffentlich abrufbares Objekt. |

### Browserzustände: implementierte Logik, kein realer Sitzungstest

| Zustand | Aus Code und produktivem Bundle ableitbares Verhalten | Tatsächlicher Browsertest |
| --- | --- | --- |
| Neu, ohne Speicherung | `/` öffentlich; Erstbesuchsmodal möglich; App testen führt `/tester`; erfolgreicher Key-POST führt `/nda`; Zustimmung führt standardmäßig `/home`. APK-Dialog öffnet nur bei `?apk=1` oder bedingt `?openApk=1`. | Nicht durchgeführt |
| Vorhandener gültiger NDA-Zugang | `stepsmatch_ndaa_accepted=1` lässt `TesterGate` direkt nach `next` bzw. `/home` navigieren. Es gibt keine erneute Backend-Sitzungsprüfung. `stepsmatchTesterAccessAccepted` ist ein davon unabhängiger APK-Status. | Nicht durchgeführt; kein produktiver Key benutzt |
| Ungültiger/abgelaufener Zugang | Ohne lokalen Zustimmungsstatus prüft Backend nur Existenz des Keys. Kein `expiresAt`, `revoked`, `expired`-Status oder Ablaufcheck implementiert. Mit vorhandenem lokalem Zustimmungsstatus gibt es keine Revalidierung. | Nicht durchgeführt; Schema lehnt `expired` lokal als Enumwert ab |

`BootGuard` in `frontend/src/App.jsx:72` und `TesterGate.jsx:19` vertrauen lokalem Zustimmungsstatus. Speicherung hat keine implementierte TTL. `frontend/src/api/axios.js:110` setzt den Key als `X-Tester-Key`; im geprüften Backend ist kein zentraler Middleware-Guard zur Durchsetzung dieses Headers vorhanden. Cookies ersetzen die NDA-Logik nicht: HTTP-Antworten setzen `__cf_bm` (HttpOnly/Secure/SameSite=None); ein serverseitiger NDA-Session-Cookie ist im geprüften Code nicht implementiert. Ein vorhandener Cookiehinweis betrifft den lokalen Bannerstatus.

### Tester-Datenmodell und Übergänge

`backend/models/Tester.js:5`: `key`, `name`, `email` required Strings; `key` unique. Optional `validatedAt`, `acceptedAt` (Date), `ndaVersion`, `gateModalMessage` (String); Status-Enum `pending|validated|accepted`, Standard `pending`; Mongoose-Timestamps aktiv.

Aktuell `stepsmatch.testers`: **1 Dokument**, **1 String-Key**, Status **accepted**. `validatedAt`, `acceptedAt`, `createdAt`, `updatedAt` sind BSON Date, `ndaVersion` String, `_id` ObjectId, `__v` int. `gateModalMessage` fehlt im aktuellen Dokument. Bestehender Unique-Index wurde im vorausgehenden DB-Audit bestätigt.

- `backend/routes/testers.js:92`: `/validate` überschreibt Status und `validatedAt` auch bei bereits akzeptiertem Tester. Lokal bestätigt: `accepted → validated`; `acceptedAt` bleibt dabei stehen.
- `backend/routes/testers.js:127`: `/accept` verlangt weder vorherigen Status `validated` noch eine dokumentierte Validierung; lokal ist auch `pending → accepted` möglich. Wiederholte Zustimmung überschreibt Zeitpunkt/Version.
- Die manuelle Shell-Vorlage umgeht Mongoose-Defaults/-Validierung und erzeugt selbst keine Mongoose-Timestamps. Sie ist eine Anlagehilfe, kein vollständiger Verwaltungsprozess.
- Korrektur zu STEPSMATCH-DB-001: Im Backend selbst wurde kein Generator gefunden; die ergänzende repositoryweite Prüfung fand nun die Root-Datei `tester_token_skript.txt`. Deren versionierter Key stimmt mit dem bestehenden Tester-Datensatz überein. Werte wurden ausschließlich im Speicher verglichen und nicht ausgegeben. Keine Vorlage ausgeführt und nichts rotiert/gelöscht.

## C. Produktive API und DigitalOcean

Über vorhandenen `DIGITALOCEAN_ACCESS_TOKEN` und `doctl apps list/get --output json` ausschließlich lesend geprüft; Ausgaben auf projektrelevante Metadaten und Konfigurationsanwesenheit reduziert.

- Frontend-App `lobster-app-2`, Komponente `stepsmatch-frontend`, Repository `ecily/stepsmatch`, `main`, Source `frontend`, Build `npm ci && npm run build`, Output `dist`, Catchall `index.html`, Domains `www.stepsmatch.com` und `stepsmatch.com`.
- Backend-App `lobster-app`, Komponente `stepsmatch-backend`, Repository `ecily/stepsmatch`, `main`, Source `backend`, Run `npm start`, Domain `api.stepsmatch.com`, Ingress `/` auf Backend.
- Beide Deployments sind `ACTIVE`; beide melden Source-Commit **913fec775cb59998a4a9cde5d21630a10e06feb9**. Automatisches Deploy bei Push ist aktiv; deshalb kein Push.
- Produktions-`MONGO_URI` ist im Speicher exakt mit der lokalen URI verglichen worden: gleich. Datenbankpfad `stepsmatch`. Damit ist die zuvor offene produktive Konfigurationszuordnung jetzt bestätigt. URI und Zugangsdaten wurden nicht ausgegeben.
- `GRAPH_TENANT_ID`, `GRAPH_CLIENT_ID`, `GRAPH_CLIENT_SECRET`, `GRAPH_SENDER_USER`, `GRAPH_RECIPIENT_EMAIL` sind in der App-Konfiguration vorhanden/nicht leer; Empfänger ist der beauftragte Administrator. Die geheimen Graph-Werte werden von DO als Secret geführt. Anwesenheit beweist keine erfolgreiche produktive Graph-Ausführung.
- `APK_TARGET_URL` ist produktiv auf `https://stepsmatch.fra1.digitaloceanspaces.com/StepsMatchV2.apk` gesetzt.
- Kein expliziter HTTP-Healthcheck im ausgelesenen Service-Spec-Feld `health_check`; Plattform-Defaults daraus nicht ableitbar. Die Code-Ready-Route liefert konstant `{ok:true}` und pingt MongoDB nicht. Die heutigen DB-gestützten Antworten sind der stärkere Funktionsbeleg.

| Lesender HTTP-Test | Ergebnis |
| --- | --- |
| `https://stepsmatch.com/`, `/tester`, `/nda`, `/app`, `/login`, `/register`, `/impressum`, `/datenschutz`, `/datenschutz-standort`, `/so-funktionierts`, `/pre-alpha`, `/anbieter` | 200 HTML-SPA; keine Aussage über ausgeführte Clientnavigation |
| `https://stepsmatch.com/api/health` | 200 HTML-SPA, kein Backend-Healthcheck |
| `https://api.stepsmatch.com/api/health` | 200 JSON, `ok=true`, `env=production` |
| API `/_healthz`, `/_readyz` | 200 JSON, `ok=true` |
| API `/ping` | 200, `pong` |
| Historischer DO-Host `/api/health` | 200 JSON, production |
| API `/categories`, `/categories/subcategories` | 200 JSON, 12 bzw. 48 Einträge |
| API `/offers` | 200 JSON, `total=31`, erste Seite `data.length=20` |
| API `/offers?activeNow=1` | 200 JSON, `total=0`, leere `data` zum Prüfzeitpunkt; kein belegter technischer Fehler |
| API `/users/me` ohne Bearer-Token | 401 JSON, nicht autorisiert |
| API `/audit-not-found`, `/ready` | 404 JSON, `not_found`; dokumentierter Ready-Pfad ist `/_readyz` |
| OPTIONS `/api/testers/request-key` für beide Weborigins | 204, jeweiliger Allow-Origin, Credentials und Content-Type/X-Tester-Key erlaubt |
| Website `https://www.stepsmatch.com/apk` und ohne `www` (HEAD) | 200 HTML, kein Downloadredirect |
| API `/apk`, `/api/apk` (HEAD) ohne Zugangsdaten | 302 auf oben genanntes Spaces-Ziel |
| Aktuelles Spaces-Ziel (HEAD und GET ohne Zugangsdaten) | 403, XML `AccessDenied`; Existenz und APK-Inhalt deshalb nicht bestätigt |

Keine produktiven POST-/PUT-/PATCH-/DELETE-Aufrufe, keine Mail, keine Auth-Anmeldung, keine Push-/Heartbeat-Anfrage. Der OAuth-Tokenabruf war separat gegen Microsoft mit vorhandener lokaler App-Konfiguration; kein `sendMail` und keine persistente Berechtigungsänderung.

Die Live-Shell hat noch den Titel „StepsMatch | Angebote finden dich“, der Landing-Code setzt über React Helmet den neueren Titel. Ohne Browser kein Nachweis des tatsächlich sichtbaren Titels. Live-Chunknamen unterscheiden sich teilweise vom lokalen Build; DO-Deployment-Metadaten belegen denselben Source-Commit, keine Bytegleichheit aller Bundles. Hero-/Comic-Bilder des lokalen Builds umfassen zusammen ungefähr 6,7 MB; Mobile-Ladezeit/Lighthouse nicht gemessen. Web-Shell ohne HSTS, API mit HSTS beobachtet.

## D. Mobile-App und lokale Checks

- Expo SDK 53 (`expo ~53.0.20`), React Native 0.79.5, React 19. Dynamic Config `mobile/app.config.js` ist Grundlage; App-Version 1.0.1, Android `applicationId=com.ecily.stepsmatch`, versionCode 2. Native Activity-/Kotlin-Namespace weiterhin `com.ecily.mobile`.
- Feed verwendet `mobile/lib/runtimeConfig.js`, Env/Expo-extra-first mit historischem DO-API-Fallback. Push-/Geofence-Konstanten und einzelne Heartbeat-Pfade sind direkt auf den historischen DO-Host eingestellt (`mobile/components/push/push-constants.ts:4`, `push-location.ts:118`). Dieser Host antwortet heute; zentraler Wechsel der API-Base würde nicht alle Pfade erfassen.
- Standort FG/BG, Notifications, Foreground-Service Location, WakeLock und Ignore-Battery-Optimizations sind konfiguriert. Zusätzlich enthält das native Manifest u. a. Mikrofon, Overlay und Storage-Berechtigungen; Bedarf separat vor breiterem Rollout prüfen. Keine Berechtigung geändert.
- Push-Initialisierung/-Registrierung: `mobile/components/PushInitializer.tsx`, `push/push-state.ts`, `push-token-refresh.ts`; Tokenauflösung, User-Kontext, Retry und Projektbezug vorhanden. Standort-/Geofence-Logik in `push-location.ts`, `push-geofence.ts`, Task-Dateien und nativem `HeartbeatService.kt`; Feed in `mobile/app/(tabs)/index.js:451` nutzt `/offers` mit `activeNow=1`, Interessen und ggf. Geo-Parametern. Keine Runtime-Funktion allein aufgrund dieser Codepfade grün bewertet.
- ADB-Ausgabe: leere Geräteliste. Kein laufendes Gerät/Emulator getestet, kein Build installiert, kein Appstart, kein GPS-/Geofence-/Pushversuch.
- Read-only MongoDB: 8 gespeicherte PushToken-Dokumente; maximaler `lastHeartbeatAt=2026-09-07T07:57:08.439Z`. Das ist ein historischer Bestandswert, kein heutiger Funktionsnachweis und kein Beweis eines defekten Services.
- Tag `meilenstein-2025-09-14` zeigt auf `65ddb93` und beschreibt damals erfolgreichen Hintergrund-Push. Er wird ausschließlich als historische Referenz behandelt.

### APK-Artefakt und Herkunft

Vorhanden: `mobile/android/app/build/outputs/apk/release/app-release.apk`, **88.189.237 Bytes**, Dateizeit **2026-06-24 12:18:40** (lokale Dateisystemanzeige). Dieser Zeitstempel blieb nach dem erfolgreichen inkrementellen Build bestehen; es wird kein frisch neu paketiertes Artefakt behauptet.

`aapt dump badging` bestätigt Paket `com.ecily.stepsmatch`, Version 1.0.1 / Code 2, minSdk 24, targetSdk 35, startbare Activity `com.ecily.mobile.MainActivity`. `apksigner verify --print-certs` erfolgreich; Zertifikat **Android Debug**, entsprechend `mobile/android/app/build.gradle:131`. Keine echte Release-Signierung bestätigt.

SHA-256 des lokalen Artefakts: `0df942c88c72b27e30b46f3420296600548ecb394dc49f4bf0662de7f3f8338e`.

Das lokale Artefakt ist als APK strukturell/signaturseitig geprüft. Der genaue ursprüngliche Source-Commit ist darin nicht nachgewiesen. Die produktive Datei `StepsMatchV2.apk` konnte wegen 403 nicht heruntergeladen, gehasht oder mit dieser APK verglichen werden.

### Ausgeführte lokale Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| `node --test backend/tests/*.test.mjs` | 25/25 bestanden: ActiveNow/Datumslogik, Policy, PushToken/User-Kontext; keine NDA- oder Geräte-E2E-Suite |
| `node --check` auf server.js, routes/testers.js, services/graphMailService.js | Bestanden |
| Frontend `npm run lint`, `npm run build` | Bestanden, 1719 transformierte Module; Browserslist-Daten veraltet |
| Mobile `npm run lint`, `tsc --noEmit` | Bestanden |
| Android `./gradlew.bat assembleRelease --offline --console=plain` | Bestanden, inkrementell; Warnungen zu nicht gesetztem NODE_ENV und Gradle-9-Inkompatibilität veralteter Features |
| Isolierte NDA-/Schema-Checks, inline ohne neue Testdatei | 9 Prüfungen bestanden, darunter 400/404, pending→validated→accepted, 503 bei gemocktem Mail-Konfigurationsfehler; bestätigte problematische Übergänge accepted→validated und pending→accepted |
| Lokaler Graph-OAuth mit bestehender Konfiguration | HTTP 200, Token empfangen, `Mail.Send` im Rollenclaim; Token nie ausgegeben, keine Mail gesendet |

Vollständiger lokaler Backend-Start wurde bewusst nicht ausgeführt: Der Server lädt produktive DB-Konfiguration, Mongoose-Modelle und standardmäßig den schreibenden Offer-Poller. Isolierte Route-Tests erlauben die Diagnose ohne diese Seiteneffekte.

## E. Priorisierte notwendige Maßnahmen – nicht implementiert

1. **P0 – Download erreichbar machen:** Website-Downloadziel auf den tatsächlichen Backend-Redirect abstimmen oder explizite `/apk`-Weiterleitung konfigurieren. Separat das konkrete APK-Objekt bzw. seine beabsichtigte Downloadberechtigung prüfen: aktuell 403 `AccessDenied`. Es wurden keine ACLs oder Netzwerkfreigaben verändert. Erfolgskriterium: freigegebener Download liefert echte APK-Bytes, Paket/Version/Signatur sind prüfbar.
2. **P0 – Einen durchgängigen NDA→Download-Pfad herstellen:** Nach erfolgreicher Backend-Zustimmung zur APK-Freigabe führen und das dortige Gate an denselben Tester-/NDA-Zustand anbinden. Das separate Frontend-Key-Gate darf gültige individuelle DB-Keys nicht weiterhin ausschließen. Minimaler Ablauf muss ohne manuelles Setzen von Local-Storage-Flags funktionieren.
3. **P0 – Admin-Vergabe definieren:** Für den kleinen Pre-Alpha-Kreis genügt zunächst ein ausdrücklich freigegebener manueller Prozess für neue, zufällige, individuelle Keys mit eindeutigem Testerbezug und dokumentierter Zustellung. Vorhandene Vorlage enthält einen bestehenden Schlüssel und darf nicht unverändert wiederverwendet werden. Eine spätere kleine Admin-Funktion kann Vergabe/Zustellung zusammenführen; kein großer Auth-Umbau nötig.
4. **P1 – Einen freigegebenen echten Anfrage-/Zustimmungs-Lauf ausführen:** Lokaler OAuth und produktive Env-Anwesenheit ersetzen weder Mailzustellung noch produktive Keyvalidierung/NDA-Speicherung. Dafür den untenstehenden Plan verwenden; bei Fehlern 503/504/502 gezielt Graph-Konfiguration/Timeout/Upstream untersuchen.
5. **P1 – Bestehende Gate-Fehler klein korrigieren:** Lokale Zustimmung erst nach bestätigtem Backend-Erfolg setzen; erfolgte Zustimmung nicht bei erneuter Validierung zurückstufen; definieren, ob Ablauf/Widerruf benötigt wird. Diese Punkte wurden nur diagnostiziert.
6. **P1 – Aktueller Geräte-Smoke:** Verifizierte APK installieren und Start/API/Permissions/Feed/Screen-off-Push am Testgerät prüfen. Keine allgemeine Funktionszusage aus dem historischen Push-Meilenstein ableiten. Für einen positiven Matchingtest muss kontrollierter, aktuell gültiger Inhalt vorhanden sein; heute liefert ActiveNow leer.

Weitere dokumentierte Pre-Alpha-Risiken: Klartext-Key in DB und Browser, personenbezogene Validierungsantwort, fehlende zentrale Tester-Header-Durchsetzung, unverifizierte lokale Freigaben, öffentlicher API-APK-Redirect ohne NDA-Prüfung (trotz derzeit gesperrtem Ziel), Debug-Signatur. Die versionierte Root-Vorlage enthält einen tatsächlich bestehenden NDA-Key; separat freigegebene Bereinigung/Rotation erforderlich, ohne den bestehenden Tester in diesem Audit zu ändern. Produktive `MONGO_URI` ist in der gelesenen DO-Spec nicht als `SECRET` markiert; zusätzlich existiert die ungenutzte Service-Variable `JWT_SECRE`, während der korrekt benannte globale `JWT_SECRET` vorhanden ist. Keine daraus unbewiesene Login-Störung abgeleitet. Diese Befunde blockieren keine Diagnose und wurden nicht behoben.

## F. Manueller E2E-Testplan – schreibend, in diesem Audit NICHT ausgeführt

**Nur vom Betreiber nach gesonderter Freigabe ausführen.** Dieser Plan sendet eine echte E-Mail, legt einen neuen Tester an und verändert ausschließlich dessen Status/Zeitstempel. Den bestehenden Tester nicht verwenden oder verändern. Solange die P0-Downloadblockaden bestehen, ist ein erfolgreicher Gesamtlauf nicht zu erwarten. Keine Sicherheitskontrollen umgehen und keine Browserflags manuell setzen.

1. Neues privates Browserfenster öffnen, Website auf Desktop und anschließend 390-px-Mobile-Viewport prüfen. Erstbesuchsmodal schließen/„Später“ testen; Navbar- und Hero-Button „App testen“ jeweils separat prüfen. Erwartet `/tester`, vollständig bedienbares Formular, keine Konsole-/Netzwerkfehler. Zusätzlich untere und Modal-CTAs prüfen.
2. Im Anfrageformular eindeutigen Testbetreff/-Hinweis `STEPSMATCH-AUDIT-001` verwenden; als kontrollierte Testeradresse `andreas.franz@ecily.com` nur durch den Betreiber selbst einsetzen, Einwilligungen bewusst bestätigen und einmal absenden. Network: POST `/api/testers/request-key`, erwartete 200; danach tatsächlichen Empfang im gewünschten Postfach prüfen. UI-Erfolg allein ist kein Zustellnachweis. Rate-Limit beachten: 3 Versuche / 15 Minuten / Prozess-IP.
3. Administrator erstellt nach Freigabe **einen neuen individuellen** Tester-Key und einen neuen Datensatz in `stepsmatch.testers` mit eigenem Testmarker/Name, kontrollierter E-Mail und `status=pending`. Key sicher zufällig erzeugen und vertraulich übergeben; nie die versionierte bestehende Vorlage samt Schlüssel kopieren. Keine Anleitung dieses Audits wurde ausgeführt; Key nicht im Testprotokoll speichern.
4. Tester erhält Key über den bewusst gewählten persönlichen Kanal. Im frischen Browser eingeben: POST `/api/testers/validate` erwartet 200, Navigation `/nda`. In Atlas ausschließlich neuen Testdatensatz prüfen: `status=validated`, `validatedAt` gesetzt.
5. NDA vollständig lesen/scrollen und bewusst akzeptieren. POST `/api/testers/accept` erwartet 200. Atlas: neuer Tester `status=accepted`, `acceptedAt` und `ndaVersion` korrekt. Bei Fehler darf die Freigabe nach Korrektur nicht erfolgen; vorhandener Code ist hier bekanntermaßen fehlerhaft.
6. Ohne zusätzliche Demo-Key-Eingabe und ohne Manipulation lokaler Speicherwerte zum vorgesehenen Download gelangen. Network: Redirectkette bis APK, Ende 200 mit echten APK-Bytes, kein HTML und kein 403. Paket, Version, Signatur und Hash protokollieren; keine Key-/Personendaten dokumentieren.
7. Browser schließen/neu öffnen: gültige Freigabe und Widerrufs-/Ablaufverhalten nach der dann definierten Regel prüfen. Separat frisches Fenster mit unbekanntem Key muss abgewiesen werden. Falls kein Ablauf vorgesehen ist, „abgelaufen“ als nicht unterstützten Zustand protokollieren. Bereits akzeptierten Tester nur in eigens freigegebenen Fehlerszenarien verwenden; aktuelles `/validate` stuft den Status zurück.
8. APK auf freigegebenem Android-Testgerät installieren/starten, Permissions bewusst erteilen, API/Feed prüfen; erst nach Freigabe der dabei entstehenden Geräte-/PushToken-/Heartbeat-Schreibvorgänge einen Standort-/Push-Feldtest durchführen. Aktive passende Inhalte sicherstellen. Screen-off-Zustellung und Notification-Tap dokumentieren. Kein aktueller Gerätebeweis liegt aus diesem Audit vor.
9. Ergebnis pro Station mit Zeitpunkt, HTTP-Status und PASS/FAIL festhalten; Secrets und personenbezogene Formulardaten weglassen. Neue Testdaten nur nach separater Cleanup-Freigabe entfernen. Bestehenden Tester unangetastet lassen.

## G. Dokumentation und Git

Geändert werden ausschließlich diese neue Auditdatei und die operative `docs/STEPSMATCH_CONTEXT.md`. Builds erzeugten/prüften ignorierte lokale Build-Ausgaben. Keine Produktionsdaten-, Code-, Env-, Index-, Berechtigungs-, Infrastrukturänderung, kein Commit, Push oder Deployment. Keine persistente Audit-Testdatei und keine heruntergeladene APK (Download wegen 403 fehlgeschlagen).
