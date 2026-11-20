# STEPSMATCH-DEPLOY-001 – Preflight NO-GO

Prüfdatum 2026-11-20, Europe/Berlin. Freigegebener Release-Commit: **a94d6d9a69421b49b09fc4094a0e2001290ac4e7**.

## Ergebnis

**NO-GO vor Veröffentlichung: dokumentierter Rollback konnte über die DigitalOcean-Rollbackvalidierung nicht bestätigt werden.** Gemäß Auftrag keine teilweise Veröffentlichung. Kein GitHub-Push und kein Release-Deployment ausgeführt. Keine produktiven Tester-/NDA-/Mail-Schritte ausgelöst.

## Bestandener Teil des Preflights

- HEAD exakt freigegebener Commit, Arbeitsbaum zu Beginn sauber. GitHub-main erneut live abgefragt: weiterhin `913fec775cb59998a4a9cde5d21630a10e06feb9`.
- Backendtests erneut: **36/36 bestanden**, keine übersprungen/fehlgeschlagen.
- APK 1.0.2 / Build3, Paket **com.ecily.stepsmatch**, **88.189.233 Bytes**; lokale Datei und Manifest geprüft.
- APK SHA-256: **666f021fedb722857a90d54eafe6753bfde90fb8dc251a8d406479a48669db2d**.
- Bestehende Android-Debug-Signatur erneut mit apksigner verifiziert; Zertifikat-SHA-256 fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c. aapt bestätigt Paket/Version/Code.
- Git-Tree des freigegebenen Commits enthält backend/private/StepsMatchV2.apk, backend/private/release.json und backend/scripts/start.mjs. Modulrelative absolute Pfadauflösung und Hashprüfung aus RESTORE-001 unverändert.
- Backend-Spec: Source backend, npm start; keine APK_FILE_PATH/APK_SHA256-Overrides, daher geprüftes gebündeltes Manifest vorgesehen. MONGO_URI, JWT_SECRET und erforderliche Graph-Variablen vorhanden/nicht leer. Kein Versandtest.
- Frontend-Spec: Source frontend, npm ci && npm run build, dist, catchall index.html. Beide Apps: ecily/stepsmatch, main, Auto-Deploy bei Push aktiviert.
- Keine Voraussetzung an APK/ENV/Commit war der Abbruchgrund. Offen ist die belastbare operative Rückkehr zum vorherigen Produktionsstand im Ausfall.

## Konkrete Rollbackvalidierung

API POST `/v2/apps/{app_id}/rollback/validate` ausschließlich zur Vorprüfung verwendet, nicht `/rollback`. Die Prüfung liefert HTTP200 mit einem fachlichen Fehlerobjekt; HTTP200 wurde nicht als bestanden gewertet.

| App / geprüftes Deployment | Zustand laut DO-Inventur | Validierung |
| --- | --- | --- |
| Backend aktives Ausgangsdeployment 11366412-a4f2-4969-8d7b-1c762f98ad6d | ACTIVE, Source913fec7 | `deployment phase "active" is unsuitable for rollback` |
| Backend vorheriges Deployment 387e0ddd-694a-42f5-92bf-e3f0e986691e | SUPERSEDED | `deployment phase "final" is unsuitable for rollback` |
| Frontend vorheriges Deployment 2c8c30e1-2113-4a14-964f-f53b3d487bf4 | SUPERSEDED | `deployment phase "final" is unsuitable for rollback` |

Ein aktuell aktives Deployment ist naturgemäß noch kein Rücksprungziel; dessen Ablehnung allein wäre kein ausreichender Abbruchgrund. Zusätzlich werden aber auch die vorherigen Deployment-Artefakte abgewiesen. Damit ist ein funktionierender Rollbackpfad heute nicht nachgewiesen. Keine Behauptung, Rollbacks seien generell oder dauerhaft unmöglich. Ursache für den internen Phase-Zustand nicht abschließend geklärt; insbesondere kein unbelegtes Ablauf-/Retentionproblem als Tatsache dokumentiert.

Verfahren gemäß [DigitalOcean – Manage Deployments](https://docs.digitalocean.com/products/app-platform/how-to/manage-deployments/) und [App Platform API](https://docs.digitalocean.com/products/app-platform/reference/api/). Keine Sicherheitsprüfung umgangen und kein fehlgeschlagener Rollback tatsächlich ausgeführt.

## Tatsächlich ausgeführte und unterbliebene Schritte

Geplant war: Frontend-Auto-Deploy vorübergehend anhalten, exakt freigegebenen Commit pushen, Backend deployen und prüfen, danach Frontend aktualisieren und ursprüngliche Auto-Deploy-Einstellung wiederherstellen. Ein lokaler temporärer Ablauf wurde während der Vorprüfung gestartet, jedoch **vor Push und vor beobachteter Konfigurationsmutation beendet**, als die Rollback-Ablehnungen vorlagen. Nachprüfung bestätigt beide Original-Deployment-IDs, Source913fec7, keine laufenden Deployments und Auto-Deploy weiterhin true. Keine Vorbereitungsänderung musste zurückgesetzt werden.

Ein nur lokal vorhandenes ignoriertes Hilfsskript enthielt keine ausgeschriebenen Credentials und wurde nicht versioniert. Vollständige App-Specs/Token wurden nicht in Git oder Dokumentation übernommen. Nur Metadaten wurden ausgegeben.

Weder Backend- noch Frontend-Release gestartet; keine autorisierte Live-APK-Prüfung mit echtem Tester ausgeführt, weil die neue Route nicht bereitgestellt wurde. Kein /validate- oder /accept-Aufruf, kein neuer Tester, keine E-Mail/NDA-Anfrage, keine DB-Änderung. Die bestehende produktive Laufzeit blieb unangetastet.

## Produktionsstand nach Abbruch

| Bereich | Tatsächlicher Stand |
| --- | --- |
| Produktiver Backend-Commit | **913fec775cb59998a4a9cde5d21630a10e06feb9** |
| Backend-Deployment | **11366412-a4f2-4969-8d7b-1c762f98ad6d**, ACTIVE |
| Produktiver Frontend-Commit | **913fec775cb59998a4a9cde5d21630a10e06feb9** |
| Frontend-Deployment | **7404bb57-d0be-4a84-be36-558bf253a9fa**, ACTIVE |
| GitHub-main | weiterhin **913fec7** |
| Auto-Deploy | beide Apps unverändert true |
| Neue APK 1.0.2/3 | lokal geprüft und im freigegebenen Git-Commit enthalten, **nicht produktiv bereitgestellt** |
| Live-APK | weiterhin historische 1.0.1/2, com.ecily.mobile, öffentlicher Static-Link, 89.209.753 Bytes; Hash aus APK-001 3555278cbc3eae63a9bbc0af9dd4bdd8e7da807449a0ffea6cf41ba25104ec0c |
| Rollbackstatus | kein Rollback nötig/ausgeführt, da kein Release stattfand; Vorprüfung blockiert |

## Live-Smokes nach Abbruch

- `https://www.stepsmatch.com/`: HTTP200, text/html.
- `https://api.stepsmatch.com/api/health`: HTTP200, application/json.
- `/api/testers/session`: weiterhin HTTP404, erwartbar beim alten Produktionsstand.
- `https://www.stepsmatch.com/StepsMatchV2.apk`: weiterhin HTTP200, application/vnd.android.package-archive, Content-Length89209753. Der alte öffentliche Zugang wurde **nicht** als entfernt bestätigt.
- Keine Behauptung einer neuen produktiven /download-/NDA-/APK-Funktion. Buttons und Anfrageformular bleiben auf dem älteren deployten Code; keine erneuten echten Browserklicks oder Schreibtests durchgeführt.

## Notwendige Maßnahmen vor Wiederaufnahme

1. Rollbackfähigkeit in App Platform klären: akzeptiertes Rücksprungziel für beide Apps vorweisen oder einen explizit dokumentierten, ausführbaren sourcebasierten Wiederherstellungsweg für den alten freigegebenen Stand vorbereiten. Die internen Phase-Ablehnungen gegebenenfalls mit DigitalOcean klären. Keine zufälligen weiteren Deployments als Experiment.
2. Danach Preflight erneut ausführen und Reihenfolge technisch steuern: Frontend-Auto-Deploy vor Push kontrolliert anhalten; Backend zuerst. Bisherige Freigabe betrifft ausschließlich a94d6d9; dieser neue Dokumentationscommit darf nicht versehentlich als zusätzlicher Release mitgepusht werden.
3. Nach tatsächlicher Bereitstellung: gleiche Commit-SHAs auf beiden Apps, Session/APK ohne Key401, bestehende APIs/CORS, alter öffentlicher APK-Link ohne APK-Bytes. Wenn sicherer akzeptierter Testzugang verwendet wird, nur lesende Session-/Datei-GETs und Hashvergleich; kein /validate oder /accept für diese technische Prüfung.

Offene manuelle Abnahmen unverändert: echte Anfrage und Mail-Empfang, manuelle neue individuelle Keyvergabe durch Betreiber, NDA-Zustimmung mit neuem Tester, autorisierter Download, Installation und App-/Push-/Standort-/Geofencefunktion. Keine erfolgreiche Abnahme behauptet.

Nur lokale Dokumentation aktualisiert; kein zusätzlicher Produktcode und kein Push.
