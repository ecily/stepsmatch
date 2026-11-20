# STEPSMATCH-DEPLOY-003 – produktiver Pre-Alpha-Release

Stand: 2026-11-20, Europe/Berlin. **LIVE – ABNAHME OFFEN.** Repository `ecily/stepsmatch`, Branch `main`. Ausdrücklich freigegebener kontrollierter Push und produktives Deployment; keine Produktcodeänderung in diesem Auftrag.

## Tatsächlicher Produktionsstand

| Bereich | Ergebnis |
| --- | --- |
| Recovery-Branch | **OK:** `recovery/stepsmatch-913fec7`, Remote-SHA `913fec775cb59998a4a9cde5d21630a10e06feb9` |
| Auto-Deploy | **Deaktiviert bei beiden Apps**, bleibt während der Betreiberabnahme aus |
| Backend | **LIVE / ACTIVE**, Deployment `82b88eb7-0c03-4e3e-a5aa-1701dc2f1c81` |
| Frontend | **LIVE / ACTIVE**, Deployment `140d0a05-6987-4667-b94e-2817d613c292` |
| Produktiver Git-SHA beider Apps | **`2fd96caa4418d70d0d2d1d03fd97887d86a3f36b`** |
| MongoDB | **OK**, Datenbank `stepsmatch`, Replica Set `atlas-d44v4c-shard-0` |
| APK 1.0.2 / Build 3 | **Bereit**, Paket `com.ecily.stepsmatch`, NDA-geschützter GET erfolgreich |
| NDA→APK | **Live vorbereitet**, persönlicher vollständiger Ablauf mit neuem individuellen Tester offen |
| Recovery / Rollback | Nicht erforderlich und nicht ausgeführt; vorbereiteter Source-Rückweg erhalten |

## Releaseumfang und Artefakt

Die vollständige lineare Abstammung ab Recovery-Basis wurde geprüft:

`913fec7 → 32d2c55 → 863eaa6 → 89a6c43 → ae71ef5 → ae2035f → a94d6d9 → 27c13dd → 2fd96ca`.

Der freigegebene Produktstand `a94d6d9a69421b49b09fc4094a0e2001290ac4e7` ist Vorfahr. Seine beiden Nachfolger `27c13dd` und `2fd96ca` enthalten einzeln ausschließlich Änderungen unter `docs/`; auch der Gesamtdiff enthält ausschließlich Dokumentation. Keine nachträgliche Produktcodeänderung oder Merge-Abweichung. Ausgangsarbeitsbaum sauber. Deshalb gemäß DEPLOY-003 Gesamtstand `2fd96caa4418d70d0d2d1d03fd97887d86a3f36b` veröffentlicht, ohne Force-Push.

- APK: `backend/private/StepsMatchV2.apk`, **88.189.233 Bytes**.
- SHA-256: **`666f021fedb722857a90d54eafe6753bfde90fb8dc251a8d406479a48669db2d`**.
- `aapt` erneut: **com.ecily.stepsmatch / 1.0.2 / versionCode 3**.
- `apksigner verify --print-certs` erfolgreich; bestehendes Android-Debug-Zertifikat, SHA-256 **`fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`**. Bewusst unveränderte interne Pre-Alpha-Signierung.
- Manifest `backend/private/release.json`: dieselben Metadaten, Mobile-Source `ae71ef5f9ba35571a1c2955383ab76203a94afe3`.
- APK-Git-Blob `1e7f1d9d23f106bfe976abfa8ba5d8d28ee64873` stimmt mit lokaler Datei und Release-Tree überein. APK, Manifest und `backend/scripts/start.mjs` sind im Backend-Source enthalten.
- Alle **36 Backendtests** erneut bestanden, 0 Fehler/Skips, ohne produktive DB-/Mail-Integration. Kein neuer APK-/Android-Build und keine Produktänderung nötig.

## Zwingendes Recovery-Gate – tatsächlich ausgeführt

1. Vor Schreiboperationen Kontext, DEPLOY-001, DEPLOY-002 und RESTORE-001 vollständig gelesen; aktuelle Git-/DO-Stände geprüft. GitHub-main und beide Apps zunächst exakt `913fec775cb59998a4a9cde5d21630a10e06feb9`, keine laufenden Deployments, Auto-Deploy zunächst true.
2. Recovery-Branch ohne Änderung von main angelegt und gepusht. Separates `git ls-remote origin refs/heads/recovery/stepsmatch-913fec7` bestätigt exakt den vollständigen alten SHA. Ref nach Release erneut unverändert bestätigt.
3. Vollständige Ausgangs-Appobjekte einschließlich Specs lokal **Windows-DPAPI-verschlüsselt** gesichert: `C:\coding\stepsmatch\temp_deploy_003_backup\baseline.dpapi`. Entschlüsselungs-/Inhaltsvergleich im Speicher erfolgreich. Datei/Verzeichnis nur lokal, über `.git/info/exclude` von Git ausgeschlossen. Keine Secretwerte oder vollständigen Specs in Bericht, Git oder Terminal ausgegeben. Zugriff zur Entschlüsselung benötigt denselben Windows-Benutzerkontext.
4. Die Specs der ursprünglichen Deployments `11366412-a4f2-4969-8d7b-1c762f98ad6d` (Backend) und `7404bb57-d0be-4a84-be36-558bf253a9fa` (Frontend) sind weiterhin abrufbar und waren JSON-genau identisch mit den Ausgangs-App-Specs.
5. Beide Recovery-Specs mit dem nun vorhandenen Recovery-Branch und `deploy_on_push=false` erneut per `apps propose` akzeptiert. Keine Änderung von Ressourcen, ENV, Routing, Domains oder Berechtigungen.
6. Auto-Deploy sequenziell per vollständiger Spec **ohne** `--update-sources` ausgeschaltet. Beide dadurch ausgelösten Konfigurationsdeployments vollständig abgewartet und ihren aktiven Source-SHA `913fec7` bestätigt, bevor main geändert wurde.

| Steuerungsschritt | Deployment | Ergebnis vor Release |
| --- | --- | --- |
| Backend Auto-Deploy aus | `0176e871-d5ff-45b6-b4a0-1f3460654b2e` | ACTIVE auf exakt alter Source; später vom Release abgelöst |
| Frontend Auto-Deploy aus | `4e66b639-b8ba-4708-bd67-e106b40d1bd2` | ACTIVE auf exakt alter Source; später vom Release abgelöst |

Der vollständige Specvergleich vor und nach Release bestätigt bei beiden Apps ausschließlich die beabsichtigte Auto-Deploy-Änderung. DigitalOcean lässt den false-Wert im zurückgegebenen JSON weg; er ist damit deaktiviert. Alle anderen Specfelder stimmen mit dem Ausgang überein. Das betrifft auch doppelte ENV-Einträge, Scopes/Typen, Secrets, Region, Ressourcen, Ingress und Domains.

Ein früher CLI-Proposal-Aufruf überschritt das lokale Toolzeitlimit; anschließende Zustandsprüfung zeigte unveränderte Apps. Die beiden Proposals wurden danach einzeln erfolgreich geprüft. Kein unbestätigtes Mutationsresultat wurde blind wiederholt.

## Sequenzielle Veröffentlichung

1. Nach bestandenem Recovery-Gate exakt `2fd96caa4418d70d0d2d1d03fd97887d86a3f36b:refs/heads/main` gepusht. Unabhängige Remote-Abfrage bestätigt SHA und unveränderten Recovery-Ref. GitHub meldet die bekannte große APK-Datei als Größenwarnung; Push erfolgreich.
2. Backend in bestehender App `5eed5e23-2fdc-4966-bb0f-9eaebb54d3d5`, Komponente `stepsmatch-backend`, per vollständiger Spec und `doctl apps update --update-sources` bereitgestellt. Source `backend`, Run `npm start` erhalten. Deployment bis **ACTIVE**, exakten Source-SHA und fehlende laufende Deployments geprüft.
3. Backend-Gate vollständig bestanden, einschließlich geschütztem Dateiabruf und Hashvergleich; **erst danach** Frontend in bestehender App `dce9855c-7609-4488-b7b9-54453477d884`, Komponente `stepsmatch-frontend`, analog aktualisiert. Source `frontend`, `npm ci && npm run build`, `dist`, Catchall `index.html` erhalten.
4. Frontend **ACTIVE** auf demselben SHA. Beide Apps ohne pending/in-progress Deployment, Auto-Deploy weiter aus. Keine parallelen Release-Deployments, kein zusätzlicher Rollforwardversuch.

| Release | Angelegt (Europe/Berlin) | Letzte Aktualisierung beim ACTIVE-Nachweis | Deployment |
| --- | --- | --- | --- |
| Backend | 2026-11-20 15:49:50 | 15:51:56 | `82b88eb7-0c03-4e3e-a5aa-1701dc2f1c81` |
| Frontend | 2026-11-20 15:53:49 | 15:55:41 | `140d0a05-6987-4667-b94e-2817d613c292` |

Verfahren gemäß [doctl apps update](https://docs.digitalocean.com/reference/doctl/reference/apps/update/) und [App-Spec-Referenz](https://docs.digitalocean.com/products/app-platform/reference/app-spec/). Kein CLI-/Framework-Upgrade vorgenommen. Die bestehenden Buildpacks wählen ihre Runtime selbst; kein bitidentischer Build zum lokalen Windows-Artefakt behauptet.

## ENV, MongoDB und private APK

- Erforderliche produktive MONGO_URI/JWT/Graph-Konfiguration vorhanden und nicht leer; Expo/Cloudinary und alle weiteren vorhandenen Variablen erhalten. Kein Mailtest.
- Effektive produktive MONGO_URI im Speicher exakt mit der lokalen geprüften Backend-URI verglichen. Nativer MongoDB-Client bestätigt `stepsmatch` und `atlas-d44v4c-shard-0`; keine Modelle/Server/Jobs für den Prüfclient importiert.
- Keine expliziten `APK_FILE_PATH`-/`APK_SHA256`-Overrides vorhanden. Das ist hier korrekt: `npm start` → `scripts/start.mjs` prüft private Datei gegen mitgeliefertes Manifest, löst den absoluten Containerpfad auf und setzt beide Runtimewerte vor Server-/DB-Import. Keine neuen Pflicht-ENV-Werte nötig; alte `APK_TARGET_URL` wird vom privaten Download nicht verwendet.
- Neue Runtime-Logs bestätigen `node scripts/start.mjs`, anschließend erfolgreiche MongoDB-Verbindung und Serverstart. Zusätzlich belegt der vollständige produktive autorisierte GET mit korrektem Hash, dass die Datei tatsächlich im neuen Backend-Artefakt vorhanden ist.
- Ausschließlich vorhandenen akzeptierten Tester für lesende Session-/APK-GETs verwendet, Key nur im Requestheader, nicht in URL/Logs/Report. Kein validate-/accept-Aufruf mit gültigem Key. Alle Tester-Dokumente vor Release und nach GETs/Abschluss vollständig im Speicher verglichen: **1 Dokument, unverändert**. Es wurden keine Personendaten oder Keywerte ausgegeben.
- Kein direkter Datenbankwrite, keine Migration/Indexänderung und keine Testeranlage oder Zustimmung. Der normale vorhandene Pollerbetrieb der bereitgestellten Anwendung bleibt aktiv; dessen Runtimeaktivität wird nicht als vollständige Unverändertheit aller Datenbanken ausgegeben.

## Produktive Smoke-Tests

| Prüfung | Tatsächliches Ergebnis |
| --- | --- |
| `https://www.stepsmatch.com/` | HTTP200, HTML |
| `/tester`, `/nda`, `/download`, `/impressum`, `/datenschutz` | HTTP200, SPA-Shell; erforderliche JS-Bundles separat HTTP200 |
| App-testen-Links | Live-Navbar-/Landingpage-Bundles enthalten `/tester`, passend zur geprüften Source; kein tatsächlicher Browser-Klicknachweis |
| Anfrageformular | Live-TesterGate-Bundle enthält Formular und `/testers/request-key`; keine Anfrage gesendet |
| NDA-Validierung/-Zustimmung | Live-Bundles an `/testers/validate` bzw. `/testers/accept` angebunden; POST mit `{}` jeweils HTTP400 **vor DB-Zugriff** |
| `/download` | Live-Download-Bundle verwendet `/testers/session`, Backend-accepted-Status und `/testers/apk`; kein lokales Zustimmungsflag als Freigabe |
| `/api/health`, `/_healthz`, `/_readyz`, `/ping` | jeweils HTTP200; Health ok. Ready allein ist kein DB-Ping |
| `/api/offers` | HTTP200, total31; ActiveNow-Abfrage HTTP200, total0 wie vor Release |
| Kategorien / Subkategorien / Provider | HTTP200, 12 / 48 / 59 Einträge |
| `/api/users/me` ohne Auth | HTTP401 |
| Session ohne Tester-Key | HTTP401 |
| `/api/testers/apk`, `/api/apk`, `/apk` ohne Freigabe | jeweils HTTP401, keine APK/kein öffentlicher Redirect |
| Bestehender akzeptierter Zugang, Session-GET | HTTP200, accepted=true, keine Zustandsänderung |
| Autorisierter APK-GET | HTTP200, application/vnd.android.package-archive, **88.189.233 Bytes**, SHA-256 exakt freigegeben |
| Alter `/StepsMatchV2.apk`-Link auf www und Rootdomain | HTTP200 **text/html, 557 Bytes**, keine APK-/ZIP-Signatur. Der SPA-Catchall ist keine APK-Auslieferung |
| `/private/StepsMatchV2.apk` am Backend | HTTP404, keine APK |
| Historischer Backend-DO-Host | Health200, geschützter APK-Endpunkt ohne Key401; mobile API-Basis weiterhin erreichbar |
| CORS für www und Rootdomain | OPTIONS204, jeweils passende Access-Control-Allow-Origin |

Ausgelieferte Frontend-Bundles: Root `index-DB-jYacM.js`, Navbar `Navbar-DH1GTTv1.js`, Landing `LandingPage-4JPtYUPi.js`, Tester `TesterGate-BkAo8pxz.js`, NDA `NDA-CmVR4ydw.js`, Download `Download-Baxdnxf3.js`. Die neue Frontend-Buildausgabe enthält keine öffentliche `StepsMatchV2.apk`.

Zusätzlicher DO-Frontend-Standardhost `/StepsMatchV2.apk`: erster Versuch lokaler ECONNRESET, Wiederholung HTTP403 JSON ohne APK. Ursache der 403-Antwort nicht weiter verifiziert; keine Umgehung versucht. Kanonische Domains und sämtliche kritischen Gates bestanden. Keine Behauptung eines dortigen HTML200.

Browsergrenze: Browser-Access-Host war nicht verfügbar. Native Chrome-Automation meldete laufende Benutzereingaben und wurde ohne Navigation/Formulareingabe beendet. Deshalb sind HTTP-/Bundleprüfungen belegt, echte Klicks, Rendering, Refresh/Zurück und Viewports bleiben persönliche Abnahme. Verwendeter [Computer-Use-Skill](C:/Users/Nutzer/.codex/plugins/cache/openai-bundled/computer-use/26.1111.21308/skills/computer-use/SKILL.md).

## Recoverystatus und weitere Steuerung

**Kein kritischer Releasefehler, kein Recovery ausgelöst.** Recovery-Ref und verschlüsselte Ausgangskonfiguration erhalten. DEPLOY-002 bleibt der konkrete Rückweg: Original-Spec pro bestehender App, nur `github.branch=recovery/stepsmatch-913fec7` und `deploy_on_push=false`, dann `--update-sources`; tatsächlich aktiven alten SHA und API-Gates prüfen, Backend zuerst. Keine Datenbankwiederherstellung/Keyänderung, kein main-Reset/Force-Push.

Nun tatsächlich verifiziert: Git-Ref-Anlage, App-Update-Rechte, Cloud-Build/Runtime der alten Source während der Steuerungsdeployments und der neuen Source während des Releases. **Eine echte Umschaltung auf den Recovery-Branch wurde weiterhin nicht ausgeführt**; Recovery als Gesamtverfahren nicht fälschlich als getestet markiert. Die historische Basis bringt alte NDA-/Public-APK-/Spaces-Probleme zurück und ist nur Verfügbarkeitsfallback.

Auto-Deploy bleibt aus. Die abschließenden ausschließlich dokumentarischen Änderungen dieses Auftrags werden auf main gepusht, ohne ein zusätzliches Deployment auszulösen. Der spätere GitHub-Dokumentations-HEAD ist deshalb vom oben angegebenen produktiven Source-SHA zu unterscheiden. Vor erneuter Aktivierung von Auto-Deploy oder einem weiteren Release den dann freigegebenen SHA bewusst wählen und tatsächliche Source erneut prüfen.

Bekannte interne Pre-Alpha-Risiken aus RESTORE-001 bleiben bestehen: Debug-Signing, bestehende Key-/Auth-/Dependencybefunde, fehlende persönliche Mail-/Geräteabnahme. GitHub meldete beim Push 350 Dependencywarnungen; keine neue Analyse der produktiven Ausnutzbarkeit und keine Upgrades im Deploymentauftrag. Keine zusätzlichen Produktänderungen.

## Persönliche Betreiberabnahme – jeder Schritt OFFEN

1. **OFFEN:** `https://www.stepsmatch.com` selbst öffnen; Desktop/Mobilansicht prüfen.
2. **OFFEN:** beide „App testen“-Buttons anklicken, `/tester`, Reload und Zurück prüfen.
3. **OFFEN:** NDA-Key mit `andreas.franz@ecily.com` anfordern; Formular bewusst einmal absenden.
4. **OFFEN:** echten Eingang der Anforderungs-E-Mail prüfen.
5. **OFFEN:** administrativ einen neuen individuellen zufälligen Tester-Key anlegen; bestehenden Tester unberührt lassen. Kein Generator/Admin-Workflow neu implementiert.
6. **OFFEN:** diesen neuen Key als Tester eingeben und erfolgreiche Validierung prüfen.
7. **OFFEN:** NDA bewusst akzeptieren und Speicherung ausschließlich beim neuen Tester prüfen.
8. **OFFEN:** als dieser neue Tester APK herunterladen und obigen SHA-256 prüfen. Der technische GET mit bestehendem akzeptiertem Zugang ersetzt diesen persönlichen Schritt nicht.
9. **OFFEN:** APK auf Android installieren; Paket/Version prüfen. Bestehende com.ecily.stepsmatch-Installation nur bei gleicher Signatur aktualisierbar; keine automatische Deinstallation ausgeführt.
10. **OFFEN:** App starten, Angebote, Interessen, Standort, Push, Background/Screen-off und Geofencing testen. Aktuell ActiveNow0; positive Feldtests brauchen bewusst vom Betreiber vorbereitete gültige Inhalte.

Erst nach tatsächlicher Durchführung diese Punkte als bestanden markieren. Technische Bereitstellung ist abgeschlossen; persönliche End-to-End-Abnahme ist nicht vorweggenommen.
