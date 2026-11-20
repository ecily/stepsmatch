# STEPSMATCH-RESTORE-001 – Preflight der Pre-Alpha

Stand: 2026-11-20, Europe/Berlin. **STEPSMATCH-RESTORE-001: READY FOR DEPLOYMENT** – technischer lokaler Kandidat; kein Betreiber-GO, Push oder Deployment ausgeführt. Das ist keine Behauptung einer bereits erfolgreichen produktiven E-Mail-/Browser-/Geräteabnahme.

## Ausgangsstand und Commitzuordnung

- Ausgang: main `89a6c43`, Arbeitsbaum sauber. Grundlagen Kontext, AUDIT-002, FIX-001 und APK-001 abgeglichen; historische Belege nicht als aktuelle Tests bewertet.
- Mobile-Source-Commit: `ae71ef5f9ba35571a1c2955383ab76203a94afe3` – ausschließlich Versionsidentifikation 1.0.2/3, keine Änderung an Paketkennung, Signierschlüsseln oder Mobile-Funktionen.
- Technischer Kandidatencommit: `ae2035fe290ea33ba6293856f5adf5325748cdaa` – private aktuelle APK, Manifest, Startprüfung, kleine Zugriffsschranken und Tests. Nachfolgender Commit enthält nur diesen Preflight und Kontext; sein HEAD-Hash im Abschlussbericht ist der konkret zur Freigabe vorgelegte Gesamtstand. Kein weiteres Code-/APK-Delta nach dem technischen Kandidatencommit vorgesehen.
- Produktion erneut lesend geprüft: beide DO-Apps ACTIVE auf `913fec775cb59998a4a9cde5d21630a10e06feb9`, Auto-Deploy bei Push aktiv. Keine produktive Änderung. Neue Session-API live weiterhin 404; das ist bis zum freigegebenen Deployment erwartbar.

## Status vor Betreiber-GO

| Komponente | Vorbereitung | Beleg / verbleibende Abnahme |
| --- | --- | --- |
| Frontend | READY | Lint/Build erfolgreich, /tester→/nda→/download, beide primären App-testen-Links nach /tester; kein Demo-Key, keine öffentliche APK im Build. Echte Klick-/Responsive-/Zurück-Prüfung nach Deployment offen. |
| Backend | READY | 36 Tests grün, private Start-/Dateiprüfung und NDA-Statuschecks, API-/Datei-Kompatibilität lokal geprüft. Kein vollständiger lokaler Server gegen Live-DB gestartet. |
| MongoDB | READY | read-only Verbindung zur stepsmatch-DB/erwartetem Replica Set, produktive/lokale URI identisch; 1 bestehender akzeptierter Tester unverändert. Keine Migration erforderlich. |
| NDA-Ablauf | READY für Bereitstellung | erfolgreiche/fehlgeschlagene Speicherung und Wiederholungen isoliert geprüft; kein realer produktiver Zustimmungsrequest. |
| APK | READY als interne Testversion | heutiger nativer Release-Build 1.0.2/3 mit aktueller App-ID, bekannte bestehende Debug-Signierung, ZIP/Signatur/Hash geprüft; Gerätetest durch Betreiber offen. |
| DigitalOcean | READY für freigegebenes Deployment | bestehende Apps, npm-start-Runcommand, Backend-Source und Frontend-Catchall kompatibel; keine neuen Ressourcen oder Spaces-Zugänge nötig. Tatsächlicher Containerstart und Live-Download erst nach GO prüfbar. |

## APK-Entscheidung und Herkunft

Bevorzugt wird ausdrücklich die aktuelle Codebasis statt der historischen com.ecily.mobile-APK. Bestehende App-ID **com.ecily.stepsmatch** beibehalten; native Activity/Namespace bleibt com.ecily.mobile. Neue eindeutige Version **1.0.2**, **versionCode 3**, statt alter 1.0.1/2. Kein neuer Signierschlüssel.

- Native Variante `release`, minSdk24/targetSdk35.
- Bestehendes Android-Debug-Zertifikat, SHA-256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`.
- APK **88.189.233 Bytes**, SHA-256 **`666f021fedb722857a90d54eafe6753bfde90fb8dc251a8d406479a48669db2d`**.
- Mitgelieferte Datei `backend/private/StepsMatchV2.apk`; Manifest `backend/private/release.json` mit Mobile-Source-Commit, Paket/Version, Hash/Größe/Zertifikat. Manifest builtAt bezeichnet Paketierungszeit, keine unabhängige Build-Zeitattestation.
- JS-Bundle absichtlich neu erzeugt: `NODE_ENV=production ./gradlew.bat :app:createBundleReleaseJsAndAssets --rerun-tasks --offline --console=plain`, erfolgreich 1m16s, alle 34 Aufgaben ausgeführt. Danach `assembleRelease --offline --console=plain`, erfolgreich 39s, 977 Aufgaben, davon 71 ausgeführt. Kein vollständiger Clean-Build behauptet.
- `aapt` bestätigt com.ecily.stepsmatch/1.0.2/3; `apksigner verify` erfolgreich. ZIP-CRC fehlerfrei, eingebettete Expo-Config bestätigt Version/Paket. API-Basis weiterhin funktionierender historischer DO-Host; keine Push-/Standort-/Geofence-Logik geändert.
- Vorherige historische Datei bleibt über Git-Historie 863eaa6 wiederherstellbar, wird im Kandidaten nicht mehr ausgeliefert. Der feste interne Dateiname StepsMatchV2.apk ist kein Versionsbeweis; Manifest/Hash sind maßgeblich.

Die Debug-Signierung ist eine bewusst beibehaltene interne Pre-Alpha-Konfiguration, kein öffentlicher/Play-Store-Release. Die neue App-ID ist nicht identisch mit com.ecily.mobile; sie aktualisiert diese alte Installation nicht in-place. Eine vorhandene com.ecily.stepsmatch-App mit gleicher Signatur kann aktualisiert werden. Keine Installation/Deinstallation durch den Agenten ausgeführt.

## Minimale Integration und Schutz

- `npm start` startet nun `scripts/start.mjs`: lädt bestehende ENV, prüft Paketdatei und Hash **vor** Import von Server/Modellen und DB-Verbindung, setzt APK_FILE_PATH/APK_SHA256 und startet erst dann den bestehenden Server.
- Ohne explizite Overrides werden Pfad und genehmigter Hash aus dem mitversionierten privaten Manifest aufgelöst. Pfad ist modulrelativ zu absolut konvertiert, unabhängig vom Container-Arbeitsverzeichnis. Beide Datei und Manifest liegen im Source-Verzeichnis backend und werden mit jedem normalen Source-Deployment neu bereitgestellt; keine verlorengehende nachträgliche Containerkopie und kein Storage-Upload nötig.
- Overrides bleiben möglich: **beide** APK_FILE_PATH (absoluter lokaler Pfad) und APK_SHA256 angeben. Nur eine Variable, falscher Hash oder fehlende Datei führt zum Startfehler; kein stiller Fallback auf fremde APK. Die DO-Spec hat aktuell keine solchen Overrides. APK_TARGET_URL ist für diesen Release wirkungslos.
- Private Dateiübertragung bleibt GET /api/testers/apk (auch Backend-Aliase /apk und /api/apk), ausschließlich nach geprüftem X-Tester-Key und gespeicherter v1.0-Zustimmung. Kein öffentlicher oder langfristiger Link, kein Key in Download-URL. Der Browser empfängt einen Blob mit APK-Content-Type/Attachment.
- Bereits lokal reparierte Validierung und Zustimmung bleiben erhalten; accepted wird nicht zurückgestuft, Zeitstempel bei Wiederholung erhalten. Fehler werden nicht mehr als positive Freigabe behandelt. Kleiner Encodingfehler in NDA-Fehlertext korrigiert.
- Unmittelbar öffentliche Web-Mutationen von providers/offers/categories/uploads einschließlich notify-now erhalten eine kleine Schranke über denselben bereits vorhandenen NDA-Testerstatus. Kein neues Rollenmodell. GET/HEAD/OPTIONS und die lesenden POST-Aliase offers/nearby und offers/nearby-noauth bleiben kompatibel. Bestehende Axios-Anfragen senden bereits X-Tester-Key. Registrierung/interne Provideranlage und mobile Location-/Pushpfade bleiben unverändert.
- Diagnose-Reads ohne konfigurierten DIAG_READ_TOKEN sind jetzt gesperrt; optionaler Token wird nur über Header akzeptiert. Keine sensiblen Diagnosedaten neu freigegeben. Diagnose-POST-Logging bleibt unverändert.

## Tests und Preflight-Nachweise

| Prüfung | Ergebnis |
| --- | --- |
| `node --test backend/tests/*.test.mjs` | **36/36**, 0 übersprungen/fehlgeschlagen; NDA, idempotente Wiederholung, fehlgeschlagene Updates, manipulierte Browserflags, 401/403, echte neue APK, Hash-/Datei-/Lesefehler, Web-Schreibschranke, Diagnosezugriff, Startprüfung |
| Startfehler mit falschem Hash | Exit1 vor MongoDB-/Pollerimport, isolierter Kindprozess; kein produktiver Start/Write |
| Reale neue APK im geschützten Download | gesamte Datei mit exakt obigem Hash und Länge, keine Ersatzbytes |
| Frontend npm run lint / npm run build | erfolgreich; öffentlicher APK-Dateipfad fehlt im neuen dist |
| Mobile npm run lint / tsc --noEmit | erfolgreich |
| Android JS-Neubundle / assembleRelease | erfolgreich, s. oben |
| Backend-Syntax und git diff --check | erfolgreich |
| Produktive read-only Smokes | Health200, Offers200/total31, ActiveNow0; CORS-Preflight von www204 mit passender Origin |
| MongoDB | erwartetes Replica Set atlas-d44v4c-shard-0, stepsmatch erreichbar, Testerbestand unverändert1/accepted1 |
| DO-Konfiguration | backend: source backend, npm start, AutoDeploy; frontend: source frontend, catchall index.html; Graph-Variablen vorhanden; keine APK-Overrides |

Kein produktiver Tester angelegt/geändert, keine Mail/Pushnachricht gesendet, keine vorhandenen Keys verändert. NDA-Integration nutzt ein In-Memory-Repository, keine echte produktive Speicherung. Ein separates direktes Prüfsnippet hatte zunächst einen falschen relativen Importpfad; korrigierter Aufruf und Tests bestanden. Keine Appfunktion auf Gerät oder Mailzustellung behauptet. Browserzugang war in den vorausgehenden Audits nicht verfügbar; visueller UI-E2E bleibt Teil der Betreiberabnahme.

## Exakte Bereitstellungsanforderungen – erst nach separatem GO

1. Freigegebenen HEAD/Hash festhalten; lokale Änderungen vollständig committet. Kein weiterer Code-/APK-Austausch zwischen GO und Push.
2. Bestehendes Backend `lobster-app` / stepsmatch-backend: Source backend, Run `npm start` beibehalten. Neuer Startwrapper und private APK/Manifest sind Bestandteil des Releases. Keine Secrets übertragen/neu im Repo ablegen. Bestehende MONGO_URI/JWT/Graph/Expo/Cloudinary-Variablen erhalten. Alte APK_TARGET_URL kann zunächst verbleiben, wird nicht genutzt. Keine neuen Pflicht-ENV-Werte nötig; falls Overrides gesetzt werden, exakt zum neuen Hash/Pfad passend und zusammen.
3. Optional DIAG_READ_TOKEN nur dann separat konfigurieren, wenn Diagnose-Reads gebraucht werden. Ohne Token bewusst gesperrt, normale App-Heartbeat-/Pushregistrierung nicht betroffen.
4. Bestehendes Frontend `lobster-app-2`: npm ci && npm run build, dist, catchall index.html und API-Subdomain erhalten. Alte öffentliche StepsMatchV2.apk darf nicht mehr in der aktiven Ausgabe/CDN liegen. Nach Deployment alten Link prüfen: kein APK-Content-Type/keine APK-Bytes; SPA-HTML200 allein ist keine Rückkehr der alten APK.
5. **Beide Apps deployen bei main-Push automatisch.** Ein Push ist daher bereits Deploymentauslösung und erfordert das separate GO. Ein einzelner Push kann die Reihenfolge nicht garantieren; nach Freigabe kontrolliert bereitstellen und die Gesamtabnahme erst beginnen, wenn beide Apps denselben freigegebenen Commit ACTIVE melden. Bei zeitversetzten Starts verweigert der Download sicher, statt öffentlich auf Spaces auszuweichen. Keine garantierte unterbrechungsfreie Reihenfolge behauptet.
6. Danach API-Health/Readiness/Offers und Session401 ohne Key, geschützter APK401 ohne Key, CORS und alten öffentlichen Link prüfen. Keine echten Keys in URLs/Logs. Anschließend Betreiberabnahme unten.

## Bestehende Risiken – ausdrücklich begrenzter Pre-Alpha-Scope

- Keine umfassende Dependency-/Auth-/API-Sanierung. Kritische Advisories aus AUDIT-002 bleiben ohne pauschales Update dokumentiert; keine neue produktive Exploitability in diesem Lauf behauptet.
- Web-Schreibschranke begrenzt auf eingeladene NDA-Tester, ist **kein** Eigentümer-/Rollenmodell. Freigegebene Tester können weiterhin gemeinsame Inhalte bearbeiten. Bestehende User-/Geräte-/Pushschreibpfade einschließlich Präferenz-Fallbacks sind nicht vollständig gehärtet. Nur enger Betreiber-/Testerkreis, kein breiter Rollout.
- Bekannter versionierter Tester-Key, Klartext-/Browser-Keyhaltung und fehlender Ablauf/Widerruf bleiben bestehen; keine Rotation ohne Freigabe. Bei Verdacht auf öffentliche Kenntnis dieses Keys ist ein separates Secret-GO nötig, bevor Dritte eingeladen werden.
- Resend fehlt; E-Mail-Verifikation kann weiterhin auf Preview/Logcode zurückfallen. Das ist ein bestehender Auth-Befund, keine nachgewiesene echte E-Mail-Inhaberschaftsprüfung. Graph-NDA-Anfrage ist davon getrennt. Kein Versandtest in diesem Auftrag.
- Historische Daten/2 Visibility-Orphans und leere aktive Angebote werden nicht bereinigt. Ein leerer Appfeed ist daher zunächst erwartbar; für Feldtests kontrollierte gültige Inhalte durch Betreiber anlegen.
- Debug-Signing, Geräte-/OEM-/FCM-/Maps-Restriktionsrisiken und Browserabnahme offen. Nutzer akzeptiert keine behauptete Gerätefunktion durch bloß erfolgreichen Build.

Diese Punkte wurden nach dem ausdrücklich engeren RESTORE-Auftrag von einer allgemeinen Sanierung getrennt. Die hier unmittelbar adressierten öffentlichen Webschreib- und Diagnoselesepfade sind lokal mit kleinsten Zugriffsschranken begrenzt. Kein bestehender Zugriffsschutz abgeschaltet, keine neuen offenen Schreibpfade eingeführt. Die Freigabe betrifft einen technischen Kandidaten für persönliche interne Pre-Alpha-Abnahme, nicht ein sicherheitsgehärtetes öffentliches Produkt.

## Rollback

- Aktive Ausgangsdeployments/Source `913fec7` und zugehörige Specs vor einem GO sichern, ohne Secretwerte in Git/Logs zu kopieren. Vorherige Bereitstellungen sind über DO verfügbar; kein Rollback jetzt ausgeführt.
- Keine DB-Migration/Keyänderung nötig: Schema bleibt rückwärtskompatibel. Neue legitime Zustimmungen müssen beim Rollback erhalten bleiben, keine Datenwiederherstellung/Reset durchführen.
- Bevorzugt problematischen App-Teil gezielt zurücksetzen oder korrigierten Commit bereitstellen, neue private Download-/Zugriffskontrolle beibehalten. Ein vollständiger Rollback auf 913fec7 würde alte NDA-Fehler und den öffentlichen APK-Link zurückbringen und ist deshalb **kein sicherer Standardfallback**. Nur bewusste Betreiberentscheidung im Ausfall; notfalls Download temporär nicht anbieten statt öffentliches APK-Fallback.
- Alte APK und Source bleiben lokal/Git-Historie verfügbar; kein Geräte-Downgrade/Uninstall automatisch ausführen. Paket com.ecily.mobile und com.ecily.stepsmatch sind getrennte Installationen.

## Persönliche Abnahme nach Deployment

1. Frisches privates Browserfenster, StepsMatch.com öffnen. Navbar- und Hero-Button „App testen“ jeweils prüfen; Ziel /tester, Formular sichtbar. Auf Mobilgröße scrollen, Reload/Zurück prüfen.
2. Mit **andreas.franz@ecily.com** selbst eine Anfrage ausfüllen, Einwilligungen bewusst bestätigen, einmal absenden. Erfolgsanzeige und tatsächlichen Eingang im Postfach getrennt prüfen. Bei 503/504/502 Graph-Konfiguration/Timeout untersuchen, nicht UI-Erfolg als Zustellung werten.
3. **Noch kein Admin-Generator/Versandworkflow:** Betreiber legt manuell in MongoDB Compass/Atlas ausschließlich einen neuen individuellen Tester an (neuer zufälliger Key, Name, kontrollierte E-Mail, status pending); bestehendes Dokument unberührt lassen. Key vertraulich persönlich übergeben, nicht die versionierte Vorlage mit altem Key kopieren. Keine solche Anlage wurde vom Agenten durchgeführt.
4. Neuen Key eingeben: Backendvalidierung muss erfolgreich sein, /nda erscheint. NDA vollständig lesen/scrollen, akzeptieren. In Mongo nur neuen Testdatensatz prüfen: validatedAt, acceptedAt, ndaVersion v1.0, status accepted. Bei Fehler darf kein Download freigeschaltet werden.
5. Auf /download APK herunterladen, SHA-256 `666f021fedb722857a90d54eafe6753bfde90fb8dc251a8d406479a48669db2d` prüfen. Ohne Key/ohne Zustimmung kein Dateizugriff; alter öffentlicher Link liefert keine APK mehr. Wiederholte Validierung/Zustimmung verändert den angenommenen Status und Erstzeitpunkt nicht.
6. APK auf eigenes Android-Gerät übertragen/installieren; bestehendes com.ecily.stepsmatch kann bei gleicher Signatur aktualisiert werden. Versionsanzeige/Metadaten 1.0.2/3. Keine automatische Deinstallation der alten App; bei parallelem com.ecily.mobile bewusst die neue StepsMatch-Installation auswählen.
7. App starten, Registrierung/Login und Interessen prüfen. Notifications, Vordergrund-/Hintergrundstandort bewusst erlauben. Feed/Karte/Route und API-Verbindung testen. Für positiven Match kontrolliert ein gültiges Angebot über den freigegebenen Anbieterflow erstellen; ActiveNow ist aktuell leer. Danach Background/Screen-off/ENTER/Push und Notification-Tap mit Gerätezeitpunkten dokumentieren.
8. Fehler mit Zeitpunkt/Route/HTTP-Status melden, ohne Key, JWT, Koordinaten oder personenbezogene Payloads zu veröffentlichen. Mail-/Geräteabnahme erst nach tatsächlichem Erfolg als bestanden markieren.

## Abschluss

Produktive Wiederherstellung wurde vorbereitet, nicht ausgeführt. Der konkrete Gesamt-HEAD im Abschlussbericht ist Gegenstand des separaten Betreiber-GO gemäß Abschnitt9 des Auftrags. Kein Push, Deployment, kostenpflichtiger neuer Dienst, APK-Upload außerhalb lokaler Git-Artefakte oder produktiver DB-Test durchgeführt.
