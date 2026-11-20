# STEPSMATCH-FIX-001 – lokale Reparatur und Release-Gates

Nachtrag 2026-11-20, STEPSMATCH-APK-001: Eine vorhandene Live-APK wurde auf DigitalOcean App Platform unter `/StepsMatchV2.apk` gefunden, vollständig heruntergeladen und mit der Git-Datei verglichen. Hash `3555278cbc3eae63a9bbc0af9dd4bdd8e7da807449a0ffea6cf41ba25104ec0c`, 89.209.753 Bytes, Paket `com.ecily.mobile`, Version 1.0.1/Code 2, Debug-Signatur. Der 403 betrifft das separate Spaces-Ziel, dessen Existenz/ACL mangels S3-Rechten weiterhin unbestätigt ist. Die Datei wurde lokal bytegleich nach `backend/private/StepsMatchV2.apk` verschoben und ist nicht mehr im Frontend-Build. Geschützter Download mit genau dieser APK: 34/34 Tests grün. Keine automatische Freigabe als aktueller Release; abweichende App-ID, Geräteabnahme, Deployment und Entfernung des bisher öffentlichen Direktzugriffs bleiben offen. Details: `docs/STEPSMATCH_APK_001.md`. Frühere Angaben unten beschreiben den vorangehenden FIX-Prüfstand.

Stand 2026-11-20; ecily/stepsmatch, main, Ausgangs-HEAD 913fec7. Vorherige Auditdokumentation bleibt als historische Evidenz erhalten.

## Ergebnis

**NO-GO f?r Produktion und vollst?ndige Endabnahme.** Die reparierte Backend-Kette wurde isoliert bis zur hashgleichen ?bertragung einer echten lokalen APK getestet. Ein aktuelles freigegebenes Produktionsartefakt, seine private Bereitstellung und eine Browser-/Ger?teabnahme fehlen. Es wurde kein Produktivsystem ver?ndert.

## Ursachen und Reparatur

- Zwei unabh?ngige Gates: MongoDB-Key/NDA einerseits und Frontend-Demo-Key/APK-Flag andererseits. Demo-Key und lokale APK-Freigabe entfernt; alte Popup-Einstiege f?hren zum Testerprozess.
- NDA navigierte nach /home und ignorierte Speicherfehler. Sie f?hrt erst nach positiver Backend-Best?tigung nach /download; Fehler bleiben sichtbar und erlauben keine Freigabe.
- Wiederholte Validierung schrieb accepted?validated. Bedingte atomare Updates ver?ndern nur pending. Gleichversionige Acceptance-Retries erhalten acceptedAt, validatedAt und ndaVersion. Neue Version verlangt ausdr?ckliche Zustimmung; unterst?tzt ist v1.0 entsprechend vorhandenem NDA-Text.
- TesterGate und gesch?tzte Navigation pr?fen gecachten Key ?ber GET /api/testers/session statt lokaler Zustimmungsflags. Download pr?ft die DB zus?tzlich bei jeder tats?chlichen ?bertragung. Kein zweiter Token-/Testerbestand. Key bleibt bestehendes Bearer-Geheimnis im Browser; separate historische Secret-Datei unver?ndert.
- Website-/apk war SPA-HTML, Backend leitete auf gesperrtes Objekt. Neue SPA-Route /apk f?hrt nach /download. Backend-Aliase und /api/testers/apk streamen nur eine private gepr?fte Datei nach autorisiertem Zugriff; keine ?ffentlichen Links/Redirects. Download erfolgt mit X-Tester-Key ?ber Axios als Blob, nicht ?ber Key in URL. Content-Type Android-Package, Content-Disposition attachment, no-store.
- Key-Anfrageformular und Graph-Mail-Service bleiben unver?ndert; keine Admin-Key-Erstellung implementiert.

## ?nderungen

Backend: routes/testers.js (Mail-Route bleibt), neue routes/testerAccess.js (injizierbares Repository/Dateizugriff), server.js (Download-Aliase), tests/testerAccess.test.mjs, .env.example.
Frontend: App.jsx, pages/TesterGate.jsx, pages/NDA.jsx, neue pages/Download.jsx, pages/LandingPage.jsx, content/siteText.de.js, .env.example. Dokumentation: Kontext, dieser Bericht und vorausgehender Auditbericht.
Keine echten Env-Dateien oder Mobile-Dateien ge?ndert.

## Tests und Grenzen

- Backend: node --test backend/tests/*.test.mjs, 33 Tests bestanden, keine ?bersprungen. 25 bestehende Tests plus isolierte Route-/Frontend-Quellvertragstests. Testdaten nur im Speicher; kein MongoDB-Server und keine echte Mail.
- Negativf?lle: unbekannter/fehlender Key, pending ohne Zustimmung, /accept vor Validierung, Speicherfehler beim Update, manipulierte Browserflags ohne Key, Legacy-Download ohne Key, fehlende Konfiguration/Datei, falscher Hash und simuliertes EACCES ? kein Download.
- Positivf?lle: pending?validated?accepted, erneute Validierung/Zustimmung ohne Zeitstempel?nderung; read-only Session; echte APK vollst?ndig ?bertragen, L?nge, SHA-256, Cache-/Downloadheader gepr?ft.
- APK-Test nutzt vorhandene Datei mobile/android/app/build/outputs/apk/release/app-release.apk, 88.189.237 Bytes, SHA-256 0df942c88c72b27e30b46f3420296600548ecb394dc49f4bf0662de7f3f8338e. Vorheriger Audit best?tigte Paket com.ecily.stepsmatch, Version 1.0.1/Code 2, Android-Debug-Signatur und historische Dateizeit 2026-06-24. Diese echte Testdatei wird nicht als neuer genehmigter Release eingesetzt. Ohne vorhandene lokale APK ?berspringt die Testsuite den Realdatei-Untertest ausdr?cklich.
- Frontend-Navigationspr?fung ist ein Quellvertrag f?r Navbar-/Landing-Einstieg und entfernte Umgehungsflags; kein realer Klick-/Refresh-/Zur?ck-Test. Kein neuer Browser-/Ger?tetest und kein Nachweis heutiger Installierbarkeit auf einem Zielger?t. Vollst?ndiges UI-E2E bleibt offen.
- Frontend-Lint/Produktionsbuild sowie Backend-Syntax und Diff-Checks werden vor Commit ausgef?hrt. Warnung: bestehende Browserslist-Daten veraltet.

## Deployment-Anforderungen und P0-Blockaden

1. Aktuelle genehmigte APK erzeugen/ausw?hlen, Source-Commit und Buildparameter belegen, aapt/apksigner pr?fen und Ger?teabnahme durchf?hren. Historische Debug-APK nicht stillschweigend ?bernehmen.
2. APK privat auf dem Backend-Dateisystem bereitstellen: absoluter APK_FILE_PATH und SHA-256 als APK_SHA256. Datei f?r den Backend-Prozess lesbar, f?r andere nicht ?ffentlich erreichbar und w?hrend Betrieb unver?nderlich/read-only halten. Kein Bucket ?ffentlich schalten. Keinen langfristigen Downloadlink erstellen. APK-Datei geh?rt nicht in Git.
3. DigitalOcean-App-Platform-Deployment ben?tigt einen dauerhaften reproduzierbaren Weg, die genehmigte Datei privat ins Backend-Image oder beim Start aus autorisiertem Speicher zu beziehen. Dieser Bereitstellungsweg ist derzeit nicht eingerichtet. Alte APK_TARGET_URL wird im neuen Code absichtlich nicht verwendet; ohne neue Variablen liefert autorisierter Download sicher 503. Kein Deployment vor Bereitstellung.
4. Frontend und Backend als abgestimmten Release bereitstellen; zuerst Backend mit neuen Session-/Downloadrouten, dann Frontend. Kein automatischer Push/Deploy aus diesem Auftrag. Neue Frontend-Links verwenden /download, API bleibt api.stepsmatch.com/api. Bestehendes Catchall index.html unterst?tzt Refresh auf /download und /apk.
5. Produktionspr?fung nur lesend wiederholt: DO-Backend ACTIVE, Source 913fec7; APK_FILE_PATH und APK_SHA256 fehlen; bestehendes Spaces-APK-Ziel weiterhin 403. Bestehende Cloud-/MongoDB-Konfiguration nicht ge?ndert.

## Manuelle Abnahme nach gesonderter Release-Freigabe

- Isolierte Testumgebung verwenden, deren Backend auf isoliertes Tester-Repository/isolierte DB und privat bereitgestellte freigegebene APK zeigt. Lokale Frontend-API ausdr?cklich auf diese Umgebung richten; vorhandene lokale Env kann Produktion referenzieren. Keine neuen Keys/Schreibtests gegen Produktiv-MongoDB.
- Frischer Browser: Navbar und Hero App testen ? /tester. Anfrageformular weiterhin verf?gbar; keinen echten Mailversand im automatisierten Test ausl?sen.
- Neuer isolierter Key: Validierung ? /nda. Bei Save-Fehler auf NDA bleiben; Download verweigert. Danach erfolgreicher /accept ? /download ? echte APK; Hash/Paket/Version pr?fen.
- Refresh, Zur?ck und erneutes /tester bei akzeptiertem Key: keine erneute gleichversionige Zustimmung; DB-Zeitstempel unver?ndert. Ung?ltiger Key oder manipuliertes lokales accepted-Flag ohne Berechtigung: Session/Datei verweigert. Direkte Backend-Aliase ebenso pr?fen.
- Fehlende Datei/falscher Hash/fehlendes Leserecht: 503, kein HTML als APK und keine positive Downloadmeldung. Danach aktuelle APK auf freigegebenem Testger?t installieren/starten.
- Erst nach diesen Gates separaten Live-Test freigeben. Bestehenden akzeptierten produktiven Tester nicht f?r automatisierte Tests benutzen. Schl?sseldatei als separaten Befund behandeln, keine Rotation in diesem Auftrag.
