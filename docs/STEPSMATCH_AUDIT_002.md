# STEPSMATCH-AUDIT-002 – konsolidierte Bestandsaufnahme

Prüfdatum 2026-11-20, Europe/Berlin. Ausschließlich StepsMatch.com, Repository `ecily/stepsmatch`, Arbeitsverzeichnis `C:\coding\stepsmatch`. Read-only-Audit mit Dokumentationsfreigabe. Kein Produktcode, keine produktiven Daten, keine Infrastruktur geändert; keine E-Mails/Pushes versendet. Lokale Tests und inkrementelle Builds wurden ausgeführt.

## 1. Entscheidung und Evidenzgrenzen

**Gesamtstatus GELB für den technischen Bestand; ROT / NO-GO für den nächsten kontrollierten Release.** Infrastruktur und lesende Kern-API funktionieren. Lokale NDA-/Downloadreparaturen sind testgrün, aber nicht live. APK-Identität, Zugriffsschutz, kritische Dependency-Advisories und fehlende aktuelle Browser-/Geräteabnahmen verhindern eine Freigabe.

GRÜN bedeutet einen heute ausgeführten, bestandenen Test innerhalb seines benannten Umfangs. GELB bedeutet Teilnachweis/unvollständig. ROT bedeutet belegte Blockade/Defekt. UNBEKANNT bedeutet fehlende ausreichende Laufzeitevidenz. Kein fehlender Gerätetest wird als nachgewiesener Gerätefehler dargestellt.

Grundlagen vollständig im bisherigen Arbeitskontext gelesen und erneut abgeglichen: `STEPSMATCH_CONTEXT.md`, `STEPSMATCH_AUDIT_001.md`, `STEPSMATCH_FIX_001.md`, `STEPSMATCH_APK_001.md`; ergänzend Web-, Architektur-, Current-State-, Risiko- und Release-Unterlagen, Deploy-Checkliste und Git-Historie. Ältere „grün“-Aussagen sind historische Evidenz. Dieser Bericht hat bei Widersprüchen zum historischen Stand Vorrang.

## 2. Git, GitHub und tatsächliche Produktion

| Ebene | Nachweis |
| --- | --- |
| Lokaler Ausgangsstand | `main`, `863eaa6`, Arbeitsbaum sauber, keine wichtigen untracked Dateien außerhalb der Ignore-Regeln |
| GitHub live | `git ls-remote origin refs/heads/main`: `913fec775cb59998a4a9cde5d21630a10e06feb9` |
| Lokal nicht gepusht | `32d2c55` NDA-/Downloadreparatur und `863eaa6` private APK-Ablage; Ausgangsstand zwei Commits vor GitHub |
| DigitalOcean Backend | App `lobster-app`, Komponente `stepsmatch-backend`, ACTIVE auf `913fec7` |
| DigitalOcean Frontend | App `lobster-app-2`, Komponente `stepsmatch-frontend`, ACTIVE auf `913fec7` |
| Aktive Deployments angelegt | beide 2026-08-16 13:08:54 UTC = 15:08:54 Europe/Berlin; Anlagezeit, nicht belegte Abschlusszeit |
| Vorherige Deployments | am 2026-07-28 u. a. `e358fcd`, `d5e0326`, `d759c52`, heute SUPERSEDED |

**Produktion entspricht GitHub-main, aber nicht dem aktuellen lokalen main.** Die neue `/download`-Komponente, `/api/testers/session`, private APK-Auslieferung und reparierten NDA-Übergänge sind noch nicht produktiv. Live `/api/testers/session` liefert 404. Ein 200-HTML auf Web-`/download` ist lediglich der SPA-Catchall, kein Nachweis der neuen Seite.

Deployment-Historie über `doctl apps list-deployments --output json` gelesen: 422 Backend-/249 Frontend-Datensätze zurückgegeben, aktuelle und drei vorherige Einträge ausgewertet; kein vollständiges Ursachen-Audit aller historischen Deployments. Erste Auswertung überschritt den Node-Outputpuffer, erneute Lesung mit größerem Puffer erfolgreich. Direkter Versuch mit dem Prozess-API-Token lieferte 401; der vorhandene doctl-Kontext funktioniert. Daraus folgt keine generelle Ungültigkeit aller DO-Zugänge.

Weitere lokale Branches/Tags: Release-Baseline `release/v1-stable-baseline-2026-02-20` auf `811f9ce`; alte Rollback-/Restore-Remote-Refs vorhanden, nicht als heutige Basis freigegeben. `meilenstein-2025-09-14` verweist auf `65ddb93`. Der nach Datum benannte Tag `core-proof-2026-06-24` verweist tatsächlich auf Dokumentationscommit `fcf66d1` vom 2026-07-26; Tagname ist kein APK-Buildnachweis.

Nur Env-Beispiele sind tracked; reale Env-Dateien sind ignoriert. Builds benötigen lokale Node-Module, Java/Android-SDK und geheime Konfiguration außerhalb von Git. Lockfiles vorhanden, aber keine frische Installation/Clean-Build-Reproduktion auf leerem Rechner geprüft. `.github/workflows/project-analysis.yml` ist ein manueller Strukturreport, keine verbindliche Test-/Releasepipeline. Kein Branch-Protection-Audit durchgeführt. Ignorierte Artefakte/Logs einschließlich APK-Prüfkopie und lokaler APK existieren; sie sind keine zusätzlichen uncommitted Produktänderungen.

## 3. Projektweite Funktionsmatrix

| Bereich | Implementiert / Tests | Heute bestätigt | Status und Grenze |
| --- | --- | --- | --- |
| Website | Landing, Navigation, Marketing/Legal, Formulare, responsive CSS | Webrouten 200; 37 JS/CSS- und 5 Bild/SVG-Ressourcen ohne Fehler | GELB: keine visuelle Desktop-/Mobile-Abnahme |
| Testerzugang lokal | Key-Anfrage, Validierung, NDA, Session, Download; isolierte Route-Tests | positive/negative NDA- und APK-Fälle bestanden | GRÜN nur für isolierte Backendkette; Browser-/echte DB-Schreibintegration offen |
| Testerzugang live | alte Gate-Version | Bundle enthält Demo-Fallback, Session-API 404 | ROT: lokale Reparatur nicht deployed |
| E-Mail NDA | Graph Client-Credentials und sendMail, Formular | DO-Variablen vorhanden; früherer lokaler OAuth-Test am selben Tag erfolgreich | GELB: keine heutige produktive Send-/Empfangsprüfung |
| APK lokal | private Datei, Hash- und DB-Autorisierung | exakt 89.209.753 Bytes über isolierte NDA-Route übertragen | GRÜN für Transport/Integrität, keine Releasefreigabe |
| APK produktiv | öffentlicher Static-Link plus falscher Spaces-Redirect | Static 200; API 302 → Spaces 403; Pfad/Hash-ENV fehlen | ROT für NDA-geschützten Download |
| Android-Build | Expo/Gradle, TypeScript/Lint | inkrementeller Offline-Release-Build, Lint und TypeScript bestanden | GRÜN für Build; kein Clean-Build-/Gerätenachweis |
| Android Installation/Start/Auth | Onboarding, Registrierung, Login, Verifikation, Tabs implementiert | kein ADB-Gerät/Emulator verfügbar | UNBEKANNT heute auf Gerät |
| Backend/API | Express, Mongoose, JWT/bcrypt, CRUD, Fehlerhandler | Health/Readiness/Ping, DB-gestützte Reads; ohne JWT /users/me 401 | GELB insgesamt: schreibende Auth-/CRUD-/Owner-Prüfungen nicht durchgeführt, statische Sicherheitslücken |
| MongoDB | Modelle, Geo-/Unique-/TTL-Indizes | Verbindung, Counts, Indizes, Referenzchecks | GRÜN für Zugriff; GELB Datenkonsistenz wegen Legacy-Feldern/Orphans |
| Angebote | Anbieter-/Offer-CRUD, Policy/Visibility, Feed/Nearby, notify-now | 31 Offers lesbar, ActiveNow 0; Policy-/Zeitfiltertests grün | GELB: Erstellung/Änderung/Benachrichtigung heute nicht getestet |
| Push | Expo/FCM, Remote/Local, Receipts, Retry | nur Policy und User-Kontext automatisiert geprüft | UNBEKANNT für aktuelle Zustellung |
| Standort | FG/BG Location, JS/nativer Heartbeat, Service-Control | Code/Build geprüft, letzter gespeicherter Heartbeat September | UNBEKANNT für heutige GPS-/Screen-off-Laufzeit |
| Geofencing | ENTER, lokaler Push, Serverkontakt, Watchdog | statische Implementierung und Build | UNBEKANNT für heutiges ENTER/Ereignis |
| Karten/Route | react-native-maps, Google Maps/Directions, Offer-Details | lokale Key-Anwesenheit/Config und Build, keine API-Key-Werte ausgegeben | UNBEKANNT für aktuelle Tiles/Navigation/Restriktionen |
| Infrastruktur | DO App Platform, Atlas; Spaces-Ziel konfiguriert | aktive Apps, Domänen/API/DB erreichbar | GELB: Spaces-Existenz/ACL und FCM/Google-Konsole nicht zugänglich |
| Release | private Auslieferung lokal vorbereitet | Tests grün, APK nachverfolgt | ROT: Security-/Artifact-/Abnahmegates offen |

## 4. Frontend und Browserzustände

Direkte GETs auf `https://www.stepsmatch.com/`, `/tester`, `/nda`, `/download`, `/apk`, `/app`, `/login`, `/register`, `/privacy`, `/impressum`: jeweils 200 HTML mit SPA-Root. Das bestätigt Server-Erreichbarkeit und Catchall, nicht clientseitige Route, Reloadkorrektheit oder browserinterne Navigation.

Computer Use: In-App-Browserzugang erneut versucht; `browser access host is unavailable`. Vorherige native Prüfung war wegen nicht sicher erkannter URL gesperrt. Keine Umgehungsautomation. **Offen:** alle realen Klick-, Reload-, Zurück-, Fokus-, Scroll-, Layout-/Responsive-, Konsole- und Sessiontests. Die Navbar-/Hero-Navigation wird aktuell nur als automatisierter Quellvertrag nach `/tester` geprüft.

Lokaler Stand: `/tester` prüft gespeicherten Key serverseitig; akzeptierte Nutzer gehen `/download`, sonst nach Validierung `/nda`. Erst positiv gespeicherte Zustimmung navigiert zum Download. Session/Datei prüfen DB-Status, keine Freigabe allein durch alte Local-Storage-Flags. Backend-Key bleibt Bearer-Geheimnis im Browser und `X-Tester-Key`-Header. Eine echte Session mit Ablauf/Widerruf ist nicht implementiert. Bei geschützten Webflächen arbeitet `BootGuard` als clientseitiger Redirect; das ersetzt keine API-Autorisierung.

Live-Stand: älterer Local-Storage-NDA-Status und Demo-Fallback, `/accept`-Fehler werden im alten Frontend toleriert, `/validate` kann accepted zurückstufen. Diese Defekte sind durch deployten Source-Commit und Live-Bundle belegt; kein produktiver schreibender Gegenbeweis provoziert. Die separate öffentliche APK umgeht NDA vollständig. Neue lokale `/download`-Fehleransicht behandelt Netzwerk-/Serverfehler ohne positive Freigabe, wurde nicht visuell geprüft.

Cookies laut vorheriger HTTP-Prüfung `__cf_bm` (CDN), lokale Zustimmungs-/Bannerwerte laut Code; keine serverseitige NDA-Session-Cookie-Implementierung. Kein kompletter Tracking-/Cookie-Audit. Hero-/Comicbilder des Builds zusammen ca. 6,7 MB; keine Lighthouse-/Ladezeitmessung. Verbliebener Encodingfehler z. B. `frontend/src/pages/NDA.jsx:50` enthält `best?tigt`; Teile älterer MDs enthalten ebenso ersetzte Zeichen. Im Audit nicht repariert.

## 5. Backend-Komponenten, Autorisierung und Betriebsverhalten

| Komponente / Pfad | Stand, Abhängigkeiten und heutige Evidenz |
| --- | --- |
| `backend/server.js`, `config/db.js` | dotenv/MONGO_URI, Helmet/CORS/Bodylimits/Morgan, API-Routing, Shutdown. Kein produktiver Serverstart lokal, weil Model-Initialisierung und standardmäßiger Offer-Poller Schreibwirkung haben können. Health/Ready konstant ok statt DB-Ping. |
| `routes/userAuth.js` | JWT 7 Tage, bcrypt, Registrierung, E-Mail-Code, Login, Profile, Präferenzen. /users/me ohne JWT korrekt 401. Reale Login-/Registrierungstests unterblieben. Env-gesteuerter Alpha-Masterpfad vorhanden, in gelesener Produktions-Spec nicht aktiviert. |
| `routes/providers.js`, `offers.js`, `categories.js`, `uploads.js` | CRUD, Cloudinary, Legacy-/Ref-Auflösung, Geo-/Zeit-/Policyfilter. In diesen Routern bzw. ihrer Server-Einbindung keine verbindliche JWT-/Rollen-/Eigentümermiddleware für die relevanten schreibenden Pfade gefunden. Z. B. Provider POST/PATCH/PUT, Offer POST/PUT/DELETE und notify-now sind so registriert. Statischer Autorisierungsbefund; keine produktive Ausnutzung/Schreibanfrage getestet. CORS ist keine Eigentümerprüfung. |
| `routes/userAuth.js:486` | Präferenzen verwenden `parseAuthUserId(req) || req.params.userId`; ohne gültige Authentifizierung bleibt eine vom Client gewählte User-ID als Schreibziel. Statisch belegt, nicht produktiv ausgeführt. |
| `routes/location.js`, `push.js`, `notifications.js` | Heartbeat/Geofence/Register/Service-State/Actions und GeoPush; bewusste anonyme Gerätepfade, User-Kontextauflösung in Tests vorhanden. Kein positiver heutiger Laufzeit-/Missbrauchs-/Dedupe-Stresstest. |
| `jobs/offerPoller.js` | Timer, Mongo-Leader und Pushlocks, TTL, laufzeit-/interessen-/geobasierte Kandidaten, Dedupe/Retry. Code erzeugt Lock-Indizes; vorhandene Indizes gelesen. Timer-/Leader-Aktivität nicht aus bloßer Collection-Existenz bestätigt. |
| `utils/offerPolicy.js`, `isOfferActiveNow.js`, `activeDatesPrefilter.js` | heute getestete Zeitfenster-/Radius-/Visibility-/PushEligibility-/Cooldown-Policy, Legacy-Aliase und lokale Tagesgrenzen. |
| `utils/geoPush.js`, Push-Utilities | Expo-Versand/Receipts, DeviceNotRegistered-Behandlung und Retry vorhanden. Kein Versand und keine FCM-Credential-Prüfung durchgeführt. |
| `routes/diag.js:6-12` | Wenn DIAG_READ_TOKEN fehlt, erlaubt canRead alle Leser. DO-Env enthält keinen solchen Token; produktiv GET /api/diag/recent ohne Auth ergibt 200, count=0. Andere Diagnosepfade können Token-/Standortkontext lesen; sensible Antworten nicht abgerufen. Logs schreiben Datenpayloads unredigiert per console.log. |
| `routes/testers.js`, `testerAccess.js` | Mail-Anfrage erhalten; lokal neue bedingte atomare NDA-Updates und private APK-Route. 34 isolierte Tests inkl. Bestands-APK; kein realer produktiver Write. Admin-Key-Erzeugung/-Zustellung weiter nur manuell, keine UI/API. |

### Weitere belegte Auth-/Mail-Konfiguration

Produktive Resend-Variablen fehlen in der gelesenen App-Spec. `sendVerificationEmail` fällt ohne API-Key/Absender auf Logausgabe des Codes zurück (`userAuth.js:81-87`). `needsCodePreview` gibt auch in Produktion bei nicht zugestellter Mail true zurück (`:75-78`); Registrierung/Resend können dann `verificationCodePreview` in der Antwort liefern (`:252`, `:358`). Damit ist eine E-Mail-Inhaberschaftsprüfung in dieser Konfiguration statisch nicht belastbar. Keine Registrierung ausgelöst, kein realer Verifizierungscode gelesen. Resend ist vom Graph-NDA-Maildienst getrennt.

Klartext-NDA-Key in DB/Local Storage und versionierter Root-Vorlage bleibt bekannter Befund; keine Rotation/Löschung autorisiert. Produktions-MONGO_URI ist in der gelesenen Spec nicht als SECRET markiert; `JWT_SECRE` ist eine zusätzliche ungenutzte Service-Variable, während global JWT_SECRET vorhanden ist. Keine daraus erfundene Login-Störung.

## 6. MongoDB: aktueller Bestand

Direkter nativer MongoDB-Treiber, keine Model-/Server-/Job-Imports; nur `hello`, `buildInfo`, Listen/Indexlisten, Counts und Aggregationen ohne `$out`/`$merge`. Atlas Replica Set `atlas-d44v4c-shard-0`, MongoDB `8.0.39`, DB `stepsmatch`; produktive URI in DO entspricht der lokalen Konfiguration im sicheren Speichervergleich. Keine Keys, Namen, E-Mails, IDs oder Koordinaten ausgegeben.

| Collection | Dokumente | Relevante Struktur/Indizes |
| --- | ---: | --- |
| categories | 12 | unique name/slug |
| subcategories | 48 | category-Ref, unique category+slug |
| users | 11 | Auth/Interessen, unique email/username |
| providers | 59 | Geo/Owner/Kategorie; location 2dsphere, Seed-/Visibility-Indizes |
| offers | 31 | Provider, Geo/Zeit/Policy; location 2dsphere, Provider/Datum/Ref-/Policy-Indizes |
| pushtokens | 8 | unique token, Geo lastLocation 2dsphere, Device-/Projekt-/Recency-Indizes |
| offervisibility | 35 | unique deviceToken+offerId, Status-/Inside-/Zeit-/Dedupe-Indizes |
| testers | 1 | unique key, accepted mit String-Key/v1.0 und Date-Zeitstempeln |
| clientdiaglogs | 0 | TTL createdAt 1.209.600 Sekunden = 14 Tage |
| notificationlogs | 0 | nur _id-Index sichtbar |
| diagnostics | 0 | nur _id-Index sichtbar |
| offer_poller_leader | 1 | unique key, TTL expiresAt 0 |
| offer_poller_pushlocks | 0 | unique offerId+deviceTokenId, TTL expiresAt 0 |

Alle 13 Collection-Indexlisten gelesen; diese Tabelle nennt die wesentlichen, nicht jeden Index einzeln. Vorhandene Geometrieindizes sind kein Beweis für eine erfolgreiche heutige GPS-/Pushkette.

**Datenkonsistenz:**

- 25 Offers und 50 Provider haben nichtleeren demoSeedTag, passend zum dokumentierten Demo-Bestand; keine automatische Bereinigung vorgenommen.
- 25 Offers und 55 Provider haben categoryId null/fehlend. Legacy-Kategorietexte sind implementiert; das ist ein unvollständig referenzierter Übergangsbestand, kein Beweis für 80 kaputte Dokumente. Keine fehlende location auf diesen beiden Collections.
- Referenzen offers.provider→providers, providers.user→users, subcategories.category→categories und offervisibility.deviceToken→pushtokens: jeweils 0 fehlende Ziele.
- offervisibility.offerId→offers: **2 fehlende Ziele**. Das sind bestätigte verwaiste Zustände; Ursache/Zeitpunkt der Löschung nicht rekonstruiert, nichts bereinigt.
- Ein Tester, Status accepted, key String, ndaVersion v1.0, validatedAt/acceptedAt Date; kein Ablauf-/Sperrstatus im Modell. Andere Personen-/Keywerte nicht gelesen/ausgegeben. Der heutige Bestand beweist keine heute durchlaufene Zustimmung.
- Maximaler lastHeartbeatAt und lastSeenAt der 8 Token: 2026-09-07T07:57:08.439Z. Keine heutige Gerätekette im Bestand belegt. Alter Datensatz ist allein kein Defektnachweis.
- Counts sind zeitpunktbezogene lesende Abfragen ohne transaktionsübergreifenden Snapshot. Nicht alle dynamischen Payloads, Datenformen oder beliebigen Testnamen wurden volltextlich geprüft; keine globale Behauptung, alle Daten seien valide/frei von Altdaten.

## 7. Android, Paketidentität und historische Kernfunktionen

Stack: Expo SDK 53 (`~53.0.20`), React Native 0.79.5, React 19, Expo Router, native Android-Kotlin-Heartbeat-Komponenten. Aktuelle Gradle-/Expo-App-ID `com.ecily.stepsmatch`, native namespace/Activity `com.ecily.mobile`. Version 1.0.1/Code 2; package.json nennt daneben 1.0.0. Gleichbleibende Versionsnummern trotz verschiedener Artefakte erschweren Releasezuordnung.

**Wann und warum geändert:** Commit `7e09f721960acd27c02174111f0d8d65c1097b48`, 2026-06-20 10:16:52 +0200, „chore: align mobile Android identity“, änderte applicationId und beide Expo-package-Werte von com.ecily.mobile auf com.ecily.stepsmatch sowie scheme auf stepsmatch. Namespace wurde absichtlich nicht umbenannt. Projektkontext vom 2026-06-19 dokumentiert die bewusste StepsMatch-Test-/Baseline-ID und einen passenden Firebase-Client; kein Beleg für einen damals vollständig durchgeführten produktiven App-ID-Migrationsprozess. Expo-Slug wurde zunächst ebenfalls geändert und später wegen Zuordnung zur bestehenden EAS-projectId wieder auf mobile zurückgestellt. Keine Paketnamenänderung in diesem Audit.

Beide Paketnamen stehen heute in `mobile/google-services.json`; Client für aktuelle ID vorhanden. Das bestätigt Konfigurationszuordnung, nicht Credentials-Gültigkeit, Maps-Key-Restriktionen oder FCM-Zustellung. Gradle release nutzt weiterhin signingConfigs.debug. APK-Metadatenprüfung bestätigt Debug-Zertifikat. Kein neuer Signierschlüssel erzeugt.

FG/BG Location, Foreground-Service Location, Notifications, WakeLock, Ignore-Battery-Optimizations und Boot Receiver vorhanden; Manifest enthält zusätzlich Mikrofon-/Overlay-/Storage-Berechtigungen. Deren heutige Notwendigkeit/Least-Privilege bleibt offen. API-URLs sind geteilt: Runtime Env/Expo-first, aber mehrere Push-/Heartbeat-Konstanten hart auf dem historischen DO-Host. Dieser ist erreichbar; ein späterer API-Wechsel wäre nicht zentral vollständig wirksam.

Auth/Verifikation und Interessen-Cache, Feed mit activeNow/Interessen/Geo, Karten-/Directions-Start und Lifecycle-/Service-State-Code sind vorhanden. Native/JS-Heartbeat, Single-Flight, Token-Backoff und AppState-Watchdogs sind im Code nachgewiesen. Fehler-/Retrypfade existieren; ihre reale Robustheit ist nicht allein durch Lint/Build bestätigt.

| Kernfunktion | Historischer Beleg | Heute automatisiert | Heute Gerät |
| --- | --- | --- | --- |
| Foreground-Push | ältere Push-/Juni-Dokumentation | nur Code: aktuelle App unterdrückt systemweite Banner/Ton im Vordergrund und nutzt In-App-Signal | offen; anderes Verhalten als pauschal „Foreground-Push grün“ |
| Background/Closed-App/Screen-off | Tag 14.09.2025, detaillierte Juni-2026-Gerätetests | Policy/Dedupe-Bausteine teilweise, keine Transport-/OEM-Suite | offen |
| Neues Offer im Radius | historische Web→App-E2E-/Sofort-Push-Belege | Policy/ActiveNow/Radiustests, kein neuer Offer angelegt | offen |
| Geofence ENTER | historische Juni-Gerätebelege | Code/Build, kein Eventtest | offen |
| Lokaler Sofort-Push | historischer Strong-/Inside-Test | keine Notification-Runtime-Suite | offen |
| Heartbeat-Fallback | historischer nativer Screen-off-HTTP-200-Test | Code/Build, kein Scheduler-/GPS-Simulationstest | offen |
| Token-Registrierung | historische gespeicherte Token/E2E | User-Kontext-/Interessen-/Bearer-Prioritätstests | offen |
| Token-Self-Heal | historischer Juni-Hardeningstand | Single-Flight/Backoff im Code, keine vollständige Token-Lifecycle-Suite | offen |
| Ungültige Token | Receipt-/DeviceNotRegistered-Code und historische Prüfungen | kein heutiger echter Expo-Receipt-Test | offen |

`adb devices -l` heute leer. Kein Emulator/physisches Gerät installiert/gestartet, keine Permissions geändert. Die historische Core-Stärke bleibt erhalten, wird aber nicht als heutige Laufzeitzusage fortgeschrieben.

## 8. APK-Entscheidung und Reproduzierbarkeit

| Artefakt | Prüfergebnis |
| --- | --- |
| Vorhandene Live-/private Repo-APK | 89.209.753 Bytes, Paket com.ecily.mobile, 1.0.1/2, minSdk24/targetSdk35, Debug-Signatur; SHA-256 `3555278cbc3eae63a9bbc0af9dd4bdd8e7da807449a0ffea6cf41ba25104ec0c` |
| Lokales Gradle-Artefakt | 88.189.237 Bytes, com.ecily.stepsmatch, 1.0.1/2; SHA-256 `0df942c88c72b27e30b46f3420296600548ecb394dc49f4bf0662de7f3f8338e`; nach inkrementellem Build gleich |

Live-Datei heute HEAD 200 mit korrekter Länge; vollständige Download-/Git-Hashgleichheit und ZIP-CRC wurden in APK-001 am selben Tag geprüft, heute nicht erneut komplett heruntergeladen. Private Repo-Datei heute erneut gehasht, aapt und apksigner erfolgreich. Kein Prüf-Build als neue Veröffentlichung behandelt.

Historisches Live-Artefakt durch Git-Einfügung `fbc25ca` vom 2026-03-31 zugeordnet, ursprünglicher Build-Source-Commit/Buildzeit nicht belegt. HTTP Last-Modified 2026-08-16 ist Deployment-/CDN-Metadatum. Eingebettetes API-Ziel ist der noch funktionierende historische Backendhost; das beweist nur Erreichbarkeit, nicht alle aktuellen App-Verträge. Die aktuelle Mobile-Codebasis enthält spätere Juni-Fixes (Token-Kontext, Routen, Push-Token-Fetch), die nicht allein aus Version 1.0.1 im alten APK nachgewiesen werden können.

**Entscheidung:** Alte APK als bewusst begrenzter Legacy-Pre-Alpha-Kandidat technisch prüfbar und privat transportierbar; keine automatische Einstufung als aktuelle Testbasis. Für Tests der heutigen com.ecily.stepsmatch-Codebasis die aktuelle Buildlinie mit eindeutigem Source-/Hashmanifest und Geräteabnahme verwenden. Kein zwingender Neubau nur wegen des Spaces-403; ein kontrollierter neuer Kandidat ist sinnvoll, wenn ausdrücklich der heutige Code getestet werden soll. Keine APK ausgetauscht oder veröffentlicht.

`APK_FILE_PATH` und `APK_SHA256` fehlen produktiv. Die lokale Route erwartet absolute lokale Datei und genehmigten Hash, keine Spaces-URL. Datei liegt lokal seit 863eaa6 unter backend/private; Frontend-Build enthält sie nicht mehr. Eine containerseitige Pfadauflösung aus dem Backend-Arbeitsverzeichnis und Bereitstellung im Backend-Paket ist vorbereitet, nicht deployed. Der noch öffentliche produktive Static-Link muss in einem freigegebenen Release entfernt werden; CDN-/Altlinks anschließend prüfen. Historisch verteilte/Git-Kopien lassen sich damit nicht zurückrufen.

## 9. Externe Dienste und Betrieb

- **DigitalOcean:** Apps/Spec/Deployment-Historie lesbar über vorhandenen doctl-Kontext. Frontend Build `npm ci && npm run build`, dist/catchall index.html; Backend Source backend, npm start. Auto-Deploy auf Push aktiv. Expliziter HTTP-health_check in gelesener Service-Spec fehlt; Defaults unbekannt. Alerts DEPLOYMENT_FAILED/DOMAIN_FAILED vorhanden; kein damit belegtes fachliches API-/Push-/Mail-Monitoring.
- **Spaces:** anonymer Objekt-/Listingzugriff 403; S3-Key-Liste im bisherigen APK-Audit leer, keine nutzbaren S3-Credentials in geprüften Projekt-/Standardkonfigurationen. Objekt existiert vs. privat vs. falscher Pfad bleibt unbekannt. Kein ACL-/Policy-Änderungsversuch.
- **Atlas:** nativer Zugriff und Index-/Bestandsprüfung erfolgreich; Atlas-Backup-/Restorekonfiguration, Atlas-Verwaltungsrollen und Netzwerkregeln nicht auditiert. Keine Sicherheitseinstellungen geändert.
- **Expo/EAS:** lokale CLI vorhanden, `eas whoami` heute Exit 1, keine erfolgreiche Authentifizierung bestätigt. Buildprofile vorhanden (APK), Projekt-ID im Code, Updates deaktiviert. Kein Zugriff auf aktuelle EAS-Build-/FCM-Credentials belegt.
- **Firebase FCM:** lokale google-services-Clients für beide Paketnamen, Expo-Config und historischer FCM-Proof vorhanden; aktuelle Service-Account-Zuweisung und Delivery ungeprüft. Keine Firebase-Konsole/FCM-API benutzt.
- **Google Maps/Directions:** lokale Schlüsselanwesenheit/Manifest-Placeholder und API-Aufrufpfade vorhanden. Cloud-Key-Restriktionen, Quoten, Billing und aktuelle Karten-/Routenfunktion nicht geprüft; keine kostenpflichtigen Funktionsrequests ausgelöst.
- **Graph:** notwendige Variablennamen produktiv vorhanden, gewünschter Empfänger laut vorangehendem sicheren Vergleich. AUDIT-001 am selben Tag lokaler OAuth 200/Mail.Send; in AUDIT-002 kein neuer Tokenabruf und kein Versand-/Empfangstest. Nicht mit erfolgreicher produktiver Zustellung gleichsetzen.
- **Resend/Cloudinary:** Resend-Konfiguration fehlt (siehe Authbefund). Cloudinary-Variablen vorhanden, echter Upload/Versand nicht getestet.

## 10. Ausgeführte Tests und technische Qualität

| Befehl / Methode | Ergebnis und Umfang |
| --- | --- |
| `node --test backend/tests/*.test.mjs` | 34 bestanden, 0 fehlgeschlagen, 0 übersprungen; ActiveNow/Policy/PushToken-Kontext und NDA-/Realdatei-HTTP-Integration |
| `node --check backend/server.js`, `node --check backend/routes/testerAccess.js` | bestanden |
| `cd frontend && npm run lint` | bestanden |
| `cd frontend && npm run build` | bestanden, 1719 Module, Warnung veraltete Browserslist; keine öffentlichen APK-Bytes im neuen dist |
| `cd mobile && npm run lint`, `tsc --noEmit` | bestanden |
| `cd mobile/android && ./gradlew.bat assembleRelease --offline --console=plain` | BUILD SUCCESSFUL in 27s, 977 Tasks (48 ausgeführt/929 aktuell); inkrementell, kein Clean-Build |
| `adb devices -l` | keine Geräte/Emulatoren |
| `aapt dump badging`, `apksigner verify --print-certs` auf privater APK | bestanden; Metadaten/Debug-Signatur bestätigt |
| lokale SHA-256 beider APKs | oben genannte Werte bestätigt |
| GET/HEAD/OPTIONS-Smokes | siehe Infrastruktur-/Funktionsbefunde; keine produktiven POST/PUT/PATCH/DELETE |
| MongoDB native Read-only-Abfragen | 13 Counts/Indexlisten, Demo-/Referenz-/NDA-/Freshnesschecks erfolgreich; erstes Inline-Script hatte Syntaxfehler vor Verbindungsaufbau, korrigierter Prüflauf erfolgreich |
| `git ls-remote`, doctl app get/list-deployments | Live-Source-Abgleich erfolgreich; keine Remoteänderung |
| `npm audit --json` in allen drei Paketen, Prozess-CA-Konfiguration | Registry-Audit erfolgreich, Ergebnisse unten; kein npm audit fix/install/update |
| `git diff --check` | vor Dokumentationscommit erforderlich; keine Produktcodeänderung |

Keine eigene Frontend-Verhaltenssuite im package.json. Vorhandener Test prüft Quellverträge von Buttons und Guardpfaden, keine gerenderte UI. Mocks ersetzen Tester-Repository/Dateifehler; dadurch kein Beweis atomarer MongoDB-Integration unter echten konkurrierenden Requests. Kein vollständiger Server-E2E mit isolierter MongoDB. Keine Browser-/Geräte-/E-Mail-/Push-/Auth-CRUD-Schreibabnahme. Backend-Package hat keinen test-Script-Eintrag, Tests werden direkt über Node ausgeführt.

Android-Warnungen: NODE_ENV nicht gesetzt, veraltete Gradlefeatures inkompatibel mit Gradle9. Node v22.22.0 und Java17/Android SDK35 aus lokaler Umgebung genutzt. Lockfiles plus erfolgreicher inkrementeller Build sind kein bitidentischer Neubau ohne Cache/Umgebungsmanifest.

### Dependency-Advisories am Prüfdatum

| Paketbaum | low | moderate | high | critical | gesamt |
| --- | ---: | ---: | ---: | ---: | ---: |
| backend | 0 | 5 | 14 | 4 | 23 |
| frontend | 3 | 5 | 16 | 1 | 25 |
| mobile | 1 | 22 | 24 | 3 | 50 |

Kritisch gemeldet: Backend form-data, **mongoose (direkte Dependency)**, proxy-addr, tar; Frontend form-data; Mobile fast-xml-parser, shell-quote, tar. Registry meldet verfügbare Fixpfade, nicht notwendigerweise kompatible automatische Updates. Counts betreffen jeweils den kompletten Baum einschließlich Tooling, überlappen zwischen Projekten und sind keine Anzahl ausgenutzter Lücken. Keine produktive Exploitability oder exakte Laufzeitversion im DO-Image nachgewiesen; insbesondere Runtime-Mongoose muss vor Release gezielt bewertet werden. Keine pauschale Upgrade-/Audit-fix-Aktion ausgeführt.

## 11. Priorisierte Risiken – keine Reparaturen in diesem Audit

| Priorität / Typ | Konkreter Befund / Konsequenz |
| --- | --- |
| P0 Sicherheitslücke | Fehlende verbindliche Auth-/Owner-Prüfung relevanter CRUD-/Upload-/notify-/Präferenzpfade statisch belegt; produktiver Write-Test bewusst unterlassen. Vor erneutem kontrollierten Release Berechtigungsmatrix und isolierte Negativtests nötig. |
| P0 Sicherheitskonfiguration | DIAG_READ_TOKEN fehlt; Diagnose-Read live ohne Auth 200. E-Mail-Verifikation ohne Resend fällt auf Log/Response-Code zurück. Keine sensiblen Datensätze/Codes abgerufen. |
| P0 bekannter Secretbefund | Versionierte Vorlage enthält bestehenden NDA-Key laut vorangehendem DB-Audit; keine Rotation hier. Geheimnislebenszyklus separat freigeben. |
| P0 Release-/Integrationsblockade | NDA-Reparatur nicht live, Session-Route live 404; produktiver Demo-/LocalStorage-Gate und öffentlicher APK-Link bleiben. Spaces-Redirect 403 und private Pfad/Hash-Konfiguration fehlt. |
| P0 Artefakt-/Abnahmeblockade | Alte App-ID/Debug-Signatur/unklarer Build-Source; keine heutige Browser-/Geräte-/E2E-Abnahme. Endgültige Identität/Testbasis und dokumentiertes Signing-/Pre-Alpha-Risiko entscheiden. |
| P0 Sicherheits-Triage | Mehrere kritische npm-Advisories, darunter direktes Backend-Mongoose. Erreichbarkeit im Release prüfen und kompatible Maßnahmen separat umsetzen, keine Ausnutzung behaupten. |
| P1 fehlende Funktion | Individuelle NDA-Key-Erstellung/Zustellung kein fertiger Admin-Workflow; manuelle Vergabe erfordert klaren freigegebenen Prozess. |
| P1 Daten-/Zuverlässigkeitsrisiko | 2 OfferVisibility-Orphans; Ref-Migration unvollständig; kein heutiger Token-/Push-/Schedulerbeweis; ActiveNow leer. Kein automatischer Cleanup. |
| P1 Betrieb/Privacy | Payload-/Verifizierungscode-Logs, fehlender fachlicher Monitor/Fehleralarm; Cloud-/FCM-/Maps-Credential- und Restriktionsprüfung offen. |
| P2 technische Schulden | mehrere API-URL-Quellen, Slug-/Namespace-/Versionierungsdrift, große Bilder, alte Browserdaten/Gradlewarnings, fehlende CI-Gates, Encodingfehler und veraltete Runbooks. |

## 12. Maximal fünf Folgeaufträge

1. **Security-/Autorisierungsgate:** Zugriffsmatrix für API/Diagnose/Uploads/Präferenzen/Pushaktionen, E-Mail-Verifikation und Secretbefund erstellen; isolierte Positiv-/Negativtests und kritische Dependency-Triage, anschließend nur ausdrücklich freigegebene Korrekturen. Kein Exploit gegen Produktion.
2. **APK-Identität und Testbasis festlegen:** heutige com.ecily.stepsmatch-Buildlinie vs. bewusst unterstützte Legacy-ID entscheiden; Source-/Hash-/Signingmanifest, Geräteinstallation/Start/API-Test. Nur bei Wahl des heutigen Codes einen reproduzierbaren Kandidaten bauen, nicht bloß wegen des 403.
3. **Isolierte Gesamtabnahme:** echtes Test-MongoDB-Setup, vollständige Browsermatrix inklusive Refresh/Zurück/manipulierter Persistenz, NDA/Fehler/Download; freigegebene Mail- und Key-Vergabe-Abnahme. Bestehenden produktiven Tester unangetastet lassen.
4. **Mobile-Core-Feldtest:** kontrollierte gültige Inhalte und Testgerät, GPS/Maps/FG/BG/Screen-off/ENTER/Sofort-Push/Token-Self-Heal/Receipts mit nachvollziehbaren Logs; zugehörige Schreib-/Versandfreigabe separat einholen. Danach Daten-/Monitoringbefunde gezielt bearbeiten.
5. **Erst nach bestandenen Gates Release vorbereiten:** geprüfte APK privat im Backend, korrekter absoluter Pfad/Hash, abgestimmte Backend-/Frontend-Reihenfolge, Entfernung/Cachingprüfung öffentlicher APK, Health-/Rollback-/Credentialplan. Push/Deploy erst separat freigeben.

## 13. Dokumentationsabschluss

Nur dieser neue Bericht und der kompakte aktuelle Kopf der Kontextdatei werden geändert und lokal committet. Historische Abschnitte bleiben erhalten und ausdrücklich historisch. Kein Push, Deployment, Mobile-/Backend-/Frontend-Codefix, Paketupdate, neue APK-Veröffentlichung, DB-/Index-/Berechtigungs-/Konfigurationsänderung.
