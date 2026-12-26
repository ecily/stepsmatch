# STEPSMATCH-FIELD-002 – öffentlicher Pre-Alpha-Feldtest

Stand **2026-11-20, Europe/Berlin**. Repository `ecily/stepsmatch`, Branch `main`, Ausgang `7147bd3`, Arbeitsbaum zunächst sauber. **Vorbereitung READY; genau drei Testanbieter und drei Testangebote produktiv angelegt. Smartphone-Abnahme offen.** Kein Push nach GitHub, kein Code-Deployment, keine neue APK, keine Änderung von Produktcode, ENV, Schemas oder Indizes.

**Archivhinweis SYNC-002:** Das Testfenster ist abgelaufen. Die folgenden Ergebnisse und Anweisungen beziehen sich auf den damaligen Lauf. Kein erneuter Apply ohne neuen Auftrag.

## 1. Verbindliche Produktentscheidung und Ergebnis

Die ausdrückliche FIELD-002-Freigabe hebt die frühere Exklusivitätsbedingung aus FIELD-001 auf. **Öffentliche individuelle Relevanz ist beabsichtigt:** Andere Nutzer mit passenden Interessen/Ort/Zeit dürfen dieselben Angebote sehen und Benachrichtigungen erhalten. Keine Audience-Isolierung implementiert. ARCH-001 bleibt die technische Rekonstruktion; sein früherer exklusiver Seed-Blocker gilt unter dieser neuen Produktentscheidung nicht mehr als Anlagehindernis. Historische Berichte bleiben unverändert.

Bestehende Mechanismen verwendet: Nutzer-/Tokenkontext, Gerätekennung, Profilinteressen, öffentliche Offer-API, bestehende Kategorien/Policies, native/JS-Heartbeats, lokales Geofencing sowie GeoPush/Poller. Aktive Android-Quelle weiterhin `mobile/components/PushInitializer.tsx`.

**Status:** App READY für den manuellen Feldtest; Heartbeat, Geofencing und sichtbare Benachrichtigungen **GERÄTETEST OFFEN**. Kein neuer belegter Produktcodefehler erfordert für diesen Testsatz eine Reparatur oder neue APK. Das ist keine Behauptung eines heute vollständig bestandenen Geräte-E2E.

## 2. Produktive Anlage und tatsächlich gespeicherte Daten

Anlage über die **bestehenden** NDA-geschützten `POST /api/providers` und `POST /api/offers`. Vorab native MongoDB-Reads bestätigen `stepsmatch`, Replica Set `[geprüftes Replica Set]`, identische lokale/produktive Mongo-Konfiguration und Backend ACTIVE auf `2fd96caa4418d70d0d2d1d03fd97887d86a3f36b`.

Vor jedem Schreiben wurden Zielmarker/Dubletten, Eigentümer, Taxonomie, Payload und Beziehungen geprüft. Bestehendes eindeutig identifiziertes verifiziertes Betreiber-Appkonto als Besitzer verwendet; vorhandenes Registrierungs-Providerprofil erhalten. Vorhandener akzeptierter NDA-Tester authentifiziert die API-Schreibzugriffe über X-Tester-Key. **Keine neue Registrierung, Zustimmung, Keyvergabe oder Mail.** Keine privaten Kontodaten/Keys in diesem Bericht.

Abschließende lesende DO-Prüfung: Frontend und Backend weiterhin ACTIVE auf demselben2fd96ca-Source-SHA, identische Deployment-IDs, Auto-Deploy jeweils aus. Website/API weiter200;33 Offers/62 Provider. Die Datenanlage hat kein Deployment ausgelöst.

| Punkt | Anbieter / Angebot | Latitude / Longitude | Radius | Unterkategorie / Interesse |
| --- | --- | --- | ---: | --- |
| P1 | **TEST Café Gratwein** / **TEST Kaffee und Kuchen – 4,90 € – fiktiv** | 47.1292998 / 15.3182350 | 100m | Cafe / cafe |
| P2 | **TEST Restaurant Judendorf** / **TEST Mittagsmenü – 9,90 € – fiktiv** | 47.1184200 / 15.3440500 | 150m | Restaurant / restaurant |
| P3 | **TEST Bäckerei Gratwein** / **TEST Frühstücksaktion – 3,90 € – fiktiv** | 47.1294000 / 15.3227700 | 100m | Baeckerei / baeckerei |

Kategorie **Gastronomie / gastronomie** und die drei Unterkategorien einschließlich Referenz-IDs aus der tatsächlich vorhandenen Taxonomie aufgelöst. GeoJSON gespeichert als **[Longitude, Latitude]**, identisch am jeweiligen Provider und Offer. Kartenanker aus FIELD-001 übernommen, keine neue behauptete Vor-Ort-GPS-Vermessung.

**Gültigkeit bewusst für das unmittelbar folgende Wochenende gewählt:** **20.11.2026 00:00:00 bis 22.11.2026 23:59:59 Europe/Vienna**, alle Wochentage, täglich00:00–23:59. validDates/validFrom/validTo und Zeit-/Tagesaliase konsistent. Keine Beschränkung des Test-Mittagsmenüs auf Mittag oder des Test-Frühstücks auf morgens. Nach dem22.11. läuft der Satz aus; ein späterer Feldtest braucht eine bewusste neue Freigabe/Terminierung, keine automatische Verlängerung.

Alle Namen beginnen mit TEST. Beschreibungen und Offer-demoLabel erklären **FIKTIV, keine Einlösung, kein Verkauf, keine reale Leistung oder Partnerschaft**. Preise sind ausdrücklich Testinhalte. Anbieteradressen bezeichnen öffentliche Testpunkte, keine realen Café-/Restaurant-/Bäckereibetriebe. Keine fremden Bilder, Kontaktdaten oder Logos. Offers: official_test_provider/demo_offer_without_claim, active_public_demo, eligible_normal, Prioritätnormal, point_radius. Somit regulär öffentlich sichtbar und remote-pushfähig.

### Eindeutige Marker und Wiederholung

`backend/scripts/field002.mjs`: Standard `--check` nur lesend; `--verify` nur lesend; `--apply` auf exakt diesen Testsatz begrenzt. Keine Update-/Delete-/Cleanupfunktion. Der Betreiberbezug kommt ausschließlich aus der lokal gesetzten Prozessvariable FIELD002_OWNER_EMAIL; kein Kontowert im Git-Skript. Keine Credentials in Argumenten/Ausgaben/Manifesten. Vor jedem Apply vollständige Vorprüfung aller sechs Payloads; API-Schreibzugriffe ausschließlich auf providers/offers, kein sonstiger POST.

Seit SYNC-002 zusätzlich lokal erforderlich: FIELD002_EXPECTED_REPLICA_SET (geprüfter Atlas-Replica-Set-Name) und FIELD002_BACKEND_APP_ID (bisherige Backend-App, per Prüfsumme gebunden). Fehlende oder syntaktisch ungültige Werte stoppen vor Verbindungsaufbau. Der tatsächliche Set-Name muss beim Handshake exakt übereinstimmen. Keine Werte ins Repository übernehmen.

Nach Setzen der genannten lokalen Prozessvariablen: `node --use-system-ca backend/scripts/field002.mjs --check` bzw. `--verify`; Offline-Payloadprüfung: `node backend/scripts/field002-check.mjs`. Der Apply-Modus ist bereits ausgeführt und muss für die persönliche Geräteabnahme nicht nochmals gestartet werden.

- Offers: `demoSeedTag=stepsmatch_field_002_gratwein_v1`, demoKey p1:offer/p2:offer/p3:offer.
- Provider: bestehendes description-Feld enthält den eindeutigen Marker `[stepsmatch_field_002_gratwein_v1:p1:provider]` usw., zusätzlich exakte TEST-Namen/Eigentümer/Geometrie. **Die vorhandene Provider-POST-Route übernimmt demoSeedTag/contentType/publicVisibility nicht.** Deshalb keine wirkungslose Übergabe solcher Felder; Provider behalten die Modelldefaults legacy_provider/in_app_only_demo. Fiktivkennzeichnung wird über tatsächlich gespeicherte Namen/Beschreibungen gewährleistet; die Offer-Pushfreigabe ist eigenständig gesetzt.
- Standard-ObjectIds durch bestehende API erzeugt, keine künstlich vorgezogenen IDs. Vorhandene vollständige oder passende partielle Sätze werden exakt verglichen; unbekannte Marker, fremdes Eigentum, abweichende Felder oder Dubletten stoppen. Nach unsicherem POST-Ergebnis keine automatische Sendewiederholung; erst lesend abgleichen. API-Anlage ist sequenziell, keine vorgetäuschte Transaktion aller sechs Dokumente.
- Lokale exklusive Lockdatei verhindert parallele Apply-Läufe desselben Arbeitsbaums. Kein neuer verteilter Lock/Unique-Index; parallele administrative Anlage von anderer Stelle vermeiden. Vor jedem POST nochmals Existenz prüfen.
- **Tatsächlich wiederholt:** erster Apply erstellt3/3; anschließender Verify erfolgreich; zweiter Apply erstellt **0/0**, ohne erneute CRUD-/Pushaufrufe oder Timestamp-Touch. Alle drei Offers behalten createdAt=updatedAt.
- Die echten Zuordnungen bleiben in den nicht versionierten lokalen Laufmanifesten. Diese vor einem Cleanup sichern und unabhängig gegen die Marker prüfen.

Platzhalter für die sechs fiktiven Datensätze. Sie sind keine Datenbank-IDs.

| Punkt | Provider-ID | Offer-ID |
| --- | --- | --- |
| P1 | `PROVIDER_P1` | `OFFER_P1` |
| P2 | `PROVIDER_P2` | `OFFER_P2` |
| P3 | `PROVIDER_P3` | `OFFER_P3` |

## 3. Bestehende Verwaltung: UI, API und Berechtigungen

Vorhandene UI-Routen: `/add-provider`, `/dashboard/:providerId`, `/add-offer/:providerId`, `/edit-provider/:providerId`, `/edit-offer/:offerId`; Übersicht `/admin/offers`, Taxonomie `/admin/categories`. Die Admin-Kartenansicht wurde im vorhandenen Chrome-Fenster tatsächlich geöffnet und zeigte vor Anlage30 Angebote,0 aktuell aktiv. Das Anlageformular konnte in der verfügbaren Browsersitzung nicht freigeschaltet verifiziert werden; sichtbarer Endzustand nach dem Navigationsversuch war das Tester-Gate. Keine Authentifizierung/NDA-Zustimmung automatisiert. Daher bestehende authentifizierte API zur exakten wiederholbaren Anlage verwendet. Kein neues Dashboard oder Umgehen der Backend-Schreibprüfung.

Codebefund: AddProviderForm benötigt lokale userId, Name/Kategorie/Adresse, Kartenposition und Radius; numerische Koordinateneingabe und Seedmarkerfelder fehlen. Position kommt über Kartenklick/Places, Radius über Slider; Koordinaten werden angezeigt. AddOfferForm übernimmt die Providerposition, benötigt Name/Kategorie/Subkategorie und erlaubt Radius, Datum/Tage/Zeit und Policyfelder. Kontakt/Bilder sind nicht erforderlich. Offerbeschreibung höchstens250 Zeichen.

Es gibt **kein ausgebautes Admin-Rollenmodell** in diesen Modellen/Routen. Die Pre-Alpha-Schreibsperre verlangt einen vorhandenen akzeptierten Tester mit NDAv1.0; Provider-Eigentümer wird im Payload übergeben. Das ist kein Nachweis einer umfassenden Owner-/Rollenautorisierung. Keine allgemeine Security-Sanierung in diesem Auftrag.

Offer-POST/PUT kann unmittelbar notifyOfferNow→GeoPush aufrufen; außerdem verarbeitet der aktive Poller neue/aktualisierte Offers. Heartbeats und lokale Eintritte liefern weitere spätere Zustellwege. Bei allen drei tatsächlichen Create-Antworten: **notify.ok=true, tried=0, sent=0, reason=no-fresh-tokens**. Keine tatsächliche FCM-Zustellung daraus behaupten. Spätere reguläre Zustellungen an passende Nutzer sind ausdrücklich erwünscht und wurden nicht gesperrt.

## 4. Android1.0.2/Build3: vorhandener technischer Ablauf

Unveränderte Source aus ARCH-001 erneut an den aktiven Einstiegspunkten geprüft:

- User-JWT/userId in AsyncStorage; persistAuthSession speichert Profilinteressen. Login/Verifikation/Interessen synchronisieren PushToken-Userkontext. Backend bevorzugt gültigen JWT, verwendet weiterhin vorhandenen Body-userId-Fallback; Userprofil liefert Interessen. Anonyme native Heartbeats löschen eine vorhandene Userzuordnung nicht.
- SecureStore-deviceId, Expo-Tokenregistrierung/Refresh, Projektfilter und Dienstzustand bleiben bestehen. Voraussetzungen für Interessenabgleich, Token- und Gerätezuordnung geprüft. Kein Standort oder Token künstlich aktualisiert.
- Standort-/Notificationberechtigungen sind im Manifest vorgesehen, tatsächliche Android-Laufzeitfreigabe bleibt am Gerät zu prüfen. Background Location, NativeHeartbeatConfig, Foreground-Service, BackgroundFetch und Watchdogs bleiben unverändert.
- Aktiver Geofence-Fetch liest die öffentliche erste Offer-Seite; der echte verwendete Fetch mit seiner bestehenden Projektion/Seitengröße enthält bei der Nachprüfung **alle drei neuen Offers**. Regionsauswahl bis2km, höchstens20, Radius30–500m. Alle drei geplanten Radien sind kompatibel.
- Echter OS-ENTER, synthetischer Eintritt und Soforthinweis nach Regionsync bleiben getrennte Pfade. Lokale Zeit-/Interessenprüfung, Positions-Sanity,60s Offer-Dedupe und Locks bestehen. Aktive ENTER-Toleranz radius+min(accuracy×0.5,20)+2m;15s Anlaufsperre.
- Lokales Scheduling meldet über reportEnterToBackend→heartbeat. geofence-enter ist dagegen record-only und wird auch vom Feed genutzt. Remote-Push/Poller verwenden eigene Inside-/Genauigkeits-/Suppress-/Cooldownregeln; keine universell gleiche Radiusgrenze.
- Im Vordergrund sind Banner/Sound absichtlich unterdrückt. Ein API200, inside=true, Scheduling-Log oder Expo-Ticket ist kein Beweis einer sichtbaren Android-Notification. Ein Hintergrunddienst-Hinweis „StepsMatch ist aktiv“ ist ebenfalls kein Angebots-Push.

**APK zusätzlich lokal lesend verifiziert:** backend/private/StepsMatchV2.apk: Paket com.ecily.stepsmatch,1.0.2/Code3, targetSdk35; apksigner verifiziert v2-Signatur. SHA-256 **666f021fedb722857a90d54eafe6753bfde90fb8dc251a8d406479a48669db2d**. Bestehendes Pre-Alpha-Debug-Signing bleibt dokumentierter Releasevorbehalt. Keine neue Datei gebaut, installiert oder veröffentlicht; keine Codeänderung, die eine neue APK verlangen würde.

## 5. Native Heartbeats: Sollwert, tatsächliche Daten und Grenzen

`HeartbeatService.kt`: **120000ms ist der Prüftakt**, nicht eine garantierte HTTP-Sendefrequenz. Stale-Schwelle180000ms. Location-Request nominell30s, Mindestupdate15s/25m; normale Sendefreigabe ab55s oder25m Bewegung, zusätzlicher Booster45s/60m. Ohne weitere Locationcallbacks kann der reine stationäre Stale-Pfad beim120s-Prüftakt erst ungefähr nach240s senden. Das ist eine Codeableitung, keine jetzt gemessene Gerätefrequenz.

Native Konfiguration wird über SharedPreferences gehalten; START_STICKY und BootReceiver für BOOT_COMPLETED/LOCKED_BOOT_COMPLETED sind vorhanden. Wiederaufnahme nach Neustart ist vorgesehen, sofern Dienst enabled, Berechtigungen und gespeicherte Konfiguration vorliegen. Keine Zusage vor erster Entsperrung. Entfernung aus der Übersicht, Sperrbildschirm, Force-Stop und ein ausdrücklicher Dienst-Stopp sind unterschiedliche Fälle.

Android kann Hintergrundstarts/Location-Foreground-Services abhängig von Laufzeitberechtigung und OS-Zustand einschränken; ein ausdrückliches Stoppen über den Android-Taskmanager beendet die App. Quellen: [Android: Hintergrundstarts von Foreground-Services](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start), [Android: nutzerinitiierter Stopp](https://developer.android.com/develop/background-work/services/fgs/handle-user-stopping). Keine OS-/Akku-/Berechtigungseinstellungen automatisch geändert.

### Beobachtete Heartbeat-Muster

Erfolgreiche JS-Heartbeat-Antworten (HTTP 200, gemeldeter Zustand active) zeigten beispielhaft rund 15 s Abstand zwischen serverseitigen Eingängen. Der gespeicherte Heartbeat blieb im späteren Beobachtungsfenster unverändert. Daraus folgen weder ein gesicherter Bildschirmzustand noch ein gemessenes natives Sendeintervall oder eine Ausfallursache. Kein neuer nativer Screen-off-Nachweis.


`adb devices -l` leer. Vordergrund, Home/Hintergrund, Screen-off, Wegwischen und Reboot konnten deshalb nicht neu am Smartphone ausgeführt werden. Keine simulierte Position/Heartbeat-Mutation als Ersatz. Der reale Feldtest beginnt mit Appstart und nachgewiesenem frischem Heartbeat.

## 6. Durchgeführte Tests und Nachprüfung

| Prüfung | Tatsächliches Ergebnis |
| --- | --- |
| Backend `node --test backend/tests/*.test.mjs` | **36/36 bestanden**, isoliert; keine echte Zustellung. |
| Mobile `npm run lint` | Bestanden. |
| Mobile `npx tsc --noEmit` | Bestanden. |
| `node backend/scripts/field002-check.mjs` |6 Schema-,15 Backend-/Mobile-Zeit-,6 Interessen- und6 Radiusprüfungen bestanden; wiederholbare Payloads; keine DB/Notifications. |
| Syntax des Anlageskripts | node --check bestanden. |
| API Health/Location-Ping/Kategorien/Provider/aktive Offers | HTTP200; Kategorien12, Provider62, aktive Offers3. Gesamt-Offers33. |
| Heartbeat-Negativvertrag | POST mit **leerem Body**, ohne Token/Position, erwartetes400 token_invalid_or_missing. Im Code vor allen DB-Writes; kein echter Heartbeat simuliert. |
| Feed-Relevanz | Jedes Testoffer an seinem Zentrum mit passendem Interesse abrufbar; am Kontrollpunkt0,006° nördlich jeweils nicht im Radius-Feed. Keine echte Gerätestandortbewegung. |
| Geofence-Kandidaten | Alle3 über Nearby-Geofence-API und den tatsächlichen unveränderten Initializer-Fetch enthalten. **Registrierung am Gerät offen.** |
| Schema/Refs/gespeicherter Inhalt | Alle6 Dokumente nach Anlage und nochmals lesend zu Payload/Eigentümer/Referenzen verglichen. |
| Wiederholung | Zweiter Apply0/0, kein Timestamp-Touch. |
| Geschützter Restbestand | Vollständige Dokumenthashes von users, testers, categories, subcategories sowie allen fremden providers/offers vor/nach Anlage gleich. Bestehende NDA-Dokumente unverändert. |
| Aktueller Zählstand | users11; testers2; providers59→62; offers30→33; Visibility zu neuen Offers0 beim Snapshot. Normalen Poller-/Log-/Tokenbetrieb nicht eingefroren. |
| Android-Build | Nicht erforderlich: Produkt-/Appcode unverändert. |
| Smartphone ENTER/Notification/Screen-off/Reboot | **OFFEN**, kein angeschlossenes ADB-Gerät. |

Lokale Node-Aufrufe benötigen vorhandenen Windows-System-CA-Trust (`--use-system-ca`). Ein Smoke-Aufruf ohne Flag scheiterte vor HTTP an UNABLE_TO_VERIFY_LEAF_SIGNATURE, anschließend mit Systemtrust erfolgreich. Keine Zertifikatsprüfung abgeschaltet oder Netzfreigabe verändert.

## 7. Konkrete Anleitung für den Betreiber

**Termin:** spätestens Sonntag22.11.2026 innerhalb des obigen Fensters. Nach Ablauf nicht durch Uhrumstellung oder ungeprüftes Timestamp-Touch testen. Reihenfolge **P1 Café → P3 Bäckerei → P2 Restaurant**; P1/P3 sind nur etwa343m auseinander, P2 liegt gut2km entfernt. Nur sichere öffentliche Gehwege/Vorplätze, keine Gleise/Fahrbahn betreten. Kartenanker sind keine vorgeschriebenen Standplätze.

1. **App außerhalb starten:** mindestens350m vom nächsten Testanker und außerhalb der übrigen Testkreise; tatsächlichen GPS-Fix prüfen. App1.0.2/Build3 starten, bestehendes frisch registriertes Konto verwenden, keine erneute Registrierung/NDA-Zustimmung. Dienst aktiv, nicht pausiert oder bis Neustart gestoppt. Bei früherem Dienst-Stopp App bewusst neu öffnen.
2. **Interessen prüfen:** Cafe, Restaurant, Baeckerei speichern. Profil-/Tokenzuordnung muss stimmen; nach Wechsel mindestens60s für vorhandenen Interessen-Memorycache einplanen. Keine Token-/Visibility-Resets durchführen.
3. **Drei Angebote kontrollieren:** Vorab in `/admin/offers` die drei TEST-Titel, Laufzeit und Radien prüfen. **Im Nähe-Feed werden die drei Angebote nacheinander am jeweiligen Standort kontrolliert, nicht alle drei gleichzeitig außerhalb ihrer Radien.** Außerhalb kein Testoffer im Radius-Feed ist korrekt; Details/Karte/Kandidaten können anders gefiltert sein. Diese Produktregel nicht durch größere Radien umgehen.
4. **Berechtigungen/GPS:** Präzisen Standort, Hintergrundstandort und Benachrichtigungen am Smartphone prüfen; Standortdienst eingeschaltet. Kanal stepsmatch-nearby-attention-v1, Lautstärke/DND und Akkubeschränkungen bewusst prüfen. Keine automatischen OS-Änderungen. Bevorzugt GPS-Genauigkeit≤30m, mehrere plausible Fixes. API-Erfolg ist kein Berechtigungsbeweis.
5. **Frischen Heartbeat/Regionen bestätigen:** aktuelle Tokenzeit fortgeschrieben, Geofence-Sync erfolgt und gewünschte Offer-Region vorhanden; mindestens30s außerhalb nach Sync warten. Das Starten bereits innerhalb ist ein gesonderter „already-inside/synthetic“-Test und kein echter OS-ENTER-Beweis.
6. **Hintergrund und Bildschirm aus:** App über Home verlassen, dann Bildschirm sperren. Nicht Force-Stop und nicht den Android-Taskmanager-Stopp verwenden. Von außen auf sicherem Weg in einen klaren Innenbereich des ersten Standorts gelangen, ungefähr≤50m statt genau an der Radiusgrenze.
7. **Benachrichtigung protokollieren:** Uhrzeit/Appzustand notieren, bis5min beobachten. Dieses Fenster ist ein Diagnosekriterium, keine Android-Latenzgarantie. Sichtbaren TEST-Titel, Klang/Vibration und Tap-Ziel kontrollieren. Ein sichtbarer lokaler Hinweis beweist keine FCM-Zustellung; fehlendes Vordergrundbanner ist beabsichtigt. Nicht per notify-now einen Geofence-Erfolg erzwingen.
8. **Verlassen und nächste Punkte:** klar außerhalb gehen, serverseitiges/lokales Exit getrennt prüfen, dann P3 und P2. Anfangs keine spontane Zusatzrunde:60s lokales Dedupe, serverseitige Reentry-/Renotify-/Snooze-/Suppressregeln können Wiederholungen unterdrücken. Kein Neustart/Update-Touch/Reset zum Erzwingen von Pushes.
9. **Heartbeat-Lifecycle separat:** nach dem Standortlauf außerhalb bei gleicher Installation nacheinander Vordergrund, Home, mindestens10min Screen-off, Entfernung aus Übersicht und anschließend Android-Neustart mit Entsperren prüfen. Je Phase mindestens drei neue Heartbeatzeitstempel anstreben und echte Abstände berechnen. Nach Neustart zunächst prüfen, ob native Wiederaufnahme erfolgt, bevor ein manuelles Appöffnen den Beleg verfälscht; bei Ausbleiben Zustand erfassen und App danach manuell öffnen. Kein Wiederanlauf nach ausdrücklich erzwungenem Stopp versprechen.
10. **Auswertung:** GPS, native/JS-HB, Backend-inside, OS-ENTER, SYNTH_ENTER, lokale Schedulingquelle, Remote-Ticket/Receipt und sichtbare Notification getrennt zuordnen. Gesicherte/private Rohlogs nur lokal behandeln. DB-Diagnose ausschließlich lesend; bestehende Diagnosezugangssperre nicht freischalten.

| Phase/Punkt | Zeit CET/UTC | GPS aktuell/Genauigkeit | HB-Zeit & Abstand | OS-/synthetischer ENTER | lokal/remote | sichtbar/Tap korrekt | Exit/Duplikate | Ergebnis |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 Café | offen | offen | offen | offen | offen | offen | offen | OFFEN |
| P3 Bäckerei | offen | offen | offen | offen | offen | offen | offen | OFFEN |
| P2 Restaurant | offen | offen | offen | offen | offen | offen | offen | OFFEN |
| Home / Screen-off / Übersicht / Reboot | offen | offen | offen | getrennt | getrennt | offen | offen | OFFEN |

## 8. Rollback-/Cleanup-Möglichkeit und nächster Schritt

Kein Code-Rollback erforderlich, da keine Produktänderung bereitgestellt. Ablaufdatum begrenzt Relevanz; es löscht keine Dokumente/alten Regionen automatisch. Bereits ausgelieferte Hinweise lassen sich nicht zurückrufen. Während der Laufzeit sind öffentliche passende Zustellungen akzeptiert.

Für späteres kontrolliertes Cleanup nur die sechs verifizierten Original-IDs aus den lokalen Laufmanifesten verwenden. Fehlt die eindeutige Zuordnung, abbrechen. Vor Löschung Marker, Eigentümer, Geometrie und Provider→Offer-Beziehungen erneut bestätigen; neue fremde/weitere Abhängigkeiten stoppen. Zu den drei Offers entstandene offervisibility, notificationlogs und Poller-Pushlocks gezielt zählen; clientdiaglogs/Mixed-Historie nicht pauschal löschen. Nutzer, ursprüngliches Registrierungsprofil, pushtokens, Taxonomie, andere Provider/Offers und **testers vollständig erhalten**.

Die vorhandene Offer-DELETE-Route entfernt nur das Offer, ohne verlässliche Kaskade; Provider-DELETE fehlt in der aktiven Route. Deshalb für vollständiges Cleanup später eine separat freigegebene, exakt ID-/Marker-/Eigentümer-geprüfte MongoDB-Transaktion nach gezielter verschlüsselter Sicherung/Wiederherstellungsprüfung verwenden. Kein ausführbarer Löschmodus in diesem Auftrag. Verzögerte In-Memory-Retries und mobile bereits registrierte Regionen vor einem sofortigen Cleanup berücksichtigen; bloßes Löschen garantiert keinen Rückruf bereits gecachter Inhalte. Keine globale Dienst-/Tokenabschaltung anderer Nutzer.

**Nächster Schritt:** Betreiber startet die vorhandene APK außerhalb der Testkreise, bestätigt neuen Heartbeat und führt die obige persönliche Abnahme durch. Für die bereitgestellten Daten und die unveränderte APK ist **kein Code-Deployment erforderlich**. Lokaler Commit umfasst ausschließlich diesen Bericht, den Kontextnachtrag und die zwei isolierten Anlage-/Prüfskripte; keine Geheimnisse oder privaten Testdaten.
