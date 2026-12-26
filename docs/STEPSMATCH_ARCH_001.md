# STEPSMATCH-ARCH-001 – Rekonstruktion der Nutzer-, Angebots- und Zustellarchitektur

Stand: **2026-11-20, Europe/Berlin**. Repository `ecily/stepsmatch`, Branch `main`, Ausgangs-HEAD `310a2432f7782034386a2a7034cb306254651bfe`, sauberer Arbeitsbaum. Auftrag ausschließlich Analyse und Dokumentation. Keine Produkt-, Konfigurations-, Datenbank- oder Indexänderung, kein Push/Deployment, keine Testdaten, Mails oder Benachrichtigungen.

## 1. Ergebnis und Evidenzregeln

**AKTUELL IM CODE BESTÄTIGT:** StepsMatch besitzt eine entwickelte individuelle Relevanz- und Zustellarchitektur: Benutzeridentität, persistente Gerätekennung, mehrere PushToken-Dokumente je Nutzer, Profilinteressen, Geräteposition und individuelle Zustände je Token/Angebot. **Eine exklusive Angebotsfreigabe für einen festgelegten Empfänger ist in den untersuchten historischen und aktuellen Pfaden nicht implementiert.** `Provider.user` ist der Besitzer; `OfferVisibility` ist Zustell-/Interaktionszustand, keine Empfänger-Allowlist. Zwei verschiedene Nutzer mit gleichen Interessen am gleichen Ort können dasselbe Angebot erhalten, mit getrennten Zuständen.

**HISTORISCH DOKUMENTIERT:** Der technische Kern wurde früher am Android-Testgerät einschließlich Background/Screen-off geprüft. Diese Arbeit wird ausdrücklich anerkannt und nicht als fehlende Architektur umgedeutet.

**NICHT NACHGEWIESEN:** Eine heutige vollständige Geräteabnahme aller Pfade, Accountwechsel, mehrerer Geräte/OEMs und des Drei-Standorte-Feldtests. Gesamtbewertung deshalb **TEILWEISE**: Code-/Historienrekonstruktion abgeschlossen; aktuelle praktische End-to-End-Nachweise bleiben teilweise offen.

Kennzeichnungen gelten jeweils für den folgenden Absatz, die Tabelle oder die Aufzählung:

- **HISTORISCH DOKUMENTIERT:** frühere Berichte, Tag-/Commitbeschreibung oder damaliger implementierter Quellstand; kein heute wiederholter Live-Test.
- **AKTUELL IM CODE BESTÄTIGT:** überprüfbarer aktueller Quellcode und dessen Kontrollfluss; keine Zustellgarantie.
- **AUTOMATISIERT GETESTET:** tatsächlich ausgeführte isolierte Tests mit benanntem Umfang.
- **PRODUKTIV BESTÄTIGT:** heutige ausschließlich lesende DO-/Mongo-/HTTP-Beobachtung.
- **NICHT NACHGEWIESEN:** fehlender praktischer Nachweis; kein automatisch bestätigter Defekt.

## 2. Quellen und historische Entwicklung

**HISTORISCH DOKUMENTIERT / AKTUELL IM CODE BESTÄTIGT:** Grundlage sind die vollständigen Pflichtberichte `STEPSMATCH_CONTEXT.md`, `STEPSMATCH_AUDIT_002.md`, `STEPSMATCH_FIELD_001.md`; ergänzend `STEPSMATCH_CURRENT_STATE_AUDIT.md`, `STEPSMATCH_TECHNICAL_ARCHITECTURE_AUDIT.md`, `ARCHITECTURE.md`, `TESTLAUF_E2E_WEB_TO_APP.md`, Release-/Restore-Dokumentation und die unten genannten Modelle/Routen/Clients. Die operative Kontextchronik bleibt erhalten. Frühere Audit-Snapshots werden nicht als heutiger Produktionsstand ausgegeben.

| Historischer Beleg | Rekonstruierter Inhalt und Grenze |
| --- | --- |
| `push-notifications-ok` → `fd138ab9511b55d5cba223ce118684cbeb1ef609`, 2025-05-05 | Tagbeschreibung: stabile APK mit Token/BackgroundTask. Historischer Entwicklungsbeleg, keine heutige Geräteattestation. |
| `2b01a40`, 2025-08-22; `92303aa` | Vereinheitlichtes PushToken-Modell, Location-/Push-/Action-Pfade; DeviceTokens-Kompatibilitätsalias. |
| `stable-geo-2025-09-07` → `e8fd1531814586db206711343a5e014d90651a1a` | Historischer Geofence-Sicherungspunkt. |
| **`meilenstein-2025-09-14` → `65ddb930f776e295776f96e9b2deae889f8e1509`** | Tag verfügbar und Code geprüft. Beschreibung nennt stabilen Hintergrund-Push nach Expo-FCM-v1-Fix/frischen Tokens. Bereits User-Interessen/Radius, PushToken.userId/deviceId/Position/Interessen/Projekt und eindeutiges Visibility-Paar Token×Offer. Offer hat Provider-, Zeit-, Radius- und Interessenbezug, keine exklusive Empfängerfreigabe. Damals geofence-enter noch Remote-Sofort-Push. |
| `0025973`, 2025-09-16 | Local-first-Umstellung: geofence-enter erfasst statt remote zu senden; suppressUntil und weitere GeoPush-Dedupe. Heutige Semantik nicht rückwirkend dem Meilenstein zuschreiben. |
| `a71a8da`, 2025-10-13; `50322cd`, 2026-02-11 | Weiterentwicklung Tokenmodell/Logikhärtung. Heute zusätzliche valid-/Fehlerfelder sowie Inside-/Enter-/Exit-Zustände; nicht alle bereits im September-Tag vorhanden. |
| `76ca0d9`, 2026-06-20 | Native Heartbeat-Keepalive-Arbeit. Kontext dokumentiert später native-stale-Heartbeat, DB-Visibility und eindeutigen Android-FCM-Notification-Record bei Screen-off, anschließend gezieltes Cleanup. |
| Kontext 2026-06-21 und 2026-06-23 | Web→Offer→lokaler Sofort-Hinweis sowie Strong-Channel/Navigation getrennt geprüft. Lokaler Test ist kein neuer Remote-FCM-Beweis; Notification-Record ist nicht automatisch persönlich wahrgenommenes Signal. |
| **`316d4b12678b956654c8d42c56f5817ecd700516`, 2026-06-24** | PushToken/User-Kontext synchronisiert: Login/Verifikation/Interessen, JWT-Vorrang, Backend-Profilinteressen, anonyme Heartbeats überschreiben bestehende userId nicht mit null. Fünf isolierte Tests. |
| `c08122f`, 2026-06-24 | Tokenauflösung mit Singleflight, Cache und Backoff bei transienten FIS/Netzfehlern. |
| `core-proof-2026-06-24` → `fcf66d109c2ded99e34f049e30e84f3292002988` | Historische Core-Proof-Dokumentation; Commitdatum 2026-07-26 trotz Tagname. Juli-Audits bestätigen den damals getesteten lokalen Core und nennen offene Rollout-/Multi-OEM-Nachweise. |

**NICHT NACHGEWIESEN:** Keine historische exklusive Nutzer-Audience in den geprüften Modellständen und relevanten Änderungen gefunden. Eine zusätzliche Historienabfrage über alle lokalen Refs nach Audience-/Target-/Allowed-User-Begriffen in Modellen/Routen/Utils/Mobile liefert keinen solchen Mechanismus. Diese Suche allein wäre kein Beweis; entscheidend sind auch fehlender Audience-Vertrag und fehlende Prüfungen in den tatsächlichen Reads/Sendern.

## 3. Identität, Authentifizierung und zwei Nutzer am selben Ort

**AKTUELL IM CODE BESTÄTIGT:**

| Identität | Tatsächliche Bedeutung / Code |
| --- | --- |
| `users._id` ObjectId | App-Konto; `User.js`, `userAuth.js`. Registrierung normalisiert E-Mail trim/lowercase, prüft vorhandenes Konto; Passwort bcrypt. Verifikationsstatus und Code-Hash/-Ablauf getrennt. Registrierung legt auch ein Providerprofil an. |
| JWT `userId` | `userAuth.js` erzeugt Token für sieben Tage; `/users/me` prüft JWT und vorhandenen Benutzer. Kein eigenes persistentes Refresh-/Sessionmodell in den untersuchten Backend-Modellen. |
| Lokaler Authkontext | `mobile/utils/authSession.js::persistAuthSession`: JWT, userId, userProfile, JSON-/CSV-Interessen in AsyncStorage. Login/VerifyEmail/InterestsScreen synchronisieren Pushkontext. |
| `deviceId` String | `PushInitializer.tsx::getPersistentDeviceId`, SecureStore `deviceId.v1`, AsyncStorage-Spiegel; kryptografisch erzeugte UUID als Installations-/Gerätekennung. Keine garantierte Hardware-ID, keine Benutzer-ID. |
| `pushtokens._id` ObjectId | Identität einer Tokenregistrierung. Tokenstring unique; userId optional, deviceId nicht unique. Neues Token kann neues Dokument bedeuten. |
| Expo-Token String | Transportadresse einer App-/Projektregistrierung; nicht die dauerhafte Kontoidentität. `User.expoPushToken` bleibt als einzelner Legacy-Wert parallel bestehen. |
| Expo-Projekt | Projektfilter trennt App-Projektkontexte; keine exklusive Testnutzergruppe innerhalb desselben Projekts. |
| NDA-Tester | Separate Collection und Downloadfreigabe; keine Offer-Audience und keine App-User-Fremdschlüsselbeziehung im Tester-Modell. |

**AKTUELL IM CODE BESTÄTIGT:** `resolvePushTokenUserContext` bevorzugt einen gültigen Bearer-JWT vor body.userId und lädt die Interessen aus dem Benutzerprofil. Es erlaubt weiterhin einen syntaktisch gültigen Body-userId-Fallback mit Benutzerlookup. Daher ist nicht jede gespeicherte Zuordnung zwangsläufig ausschließlich kryptografisch authentifiziert. Anonyme Payload-Interessen sind ebenfalls vorgesehen. Keine zusätzliche Security-Änderung in diesem Auftrag.

**AKTUELL IM CODE BESTÄTIGT:** Zwei Nutzer bleiben durch unterschiedliche User-IDs, Tokenregistrierungen und ggf. deviceIds unterscheidbar, auch bei gleichen Kategorien und Standort. Matching selektiert aber nach Relevanz und Geräte-/Projektzustand, nicht nach exklusivem Offer-Empfänger. Beide können unabhängig notified/seen/snoozed/dismissed sein. Ein gesetzter Visibility-Datensatz für A verweigert B nicht den Angebotsabruf.

### Mehrere Geräte, Tokenwechsel und Accountwechsel

**AKTUELL IM CODE BESTÄTIGT:** Mehrere PushToken-Dokumente können denselben User referenzieren. GeoPush/Poller prüfen sie einzeln; Visibility wird nicht kontoweit zusammengeführt. Der ältere Matchpfad verwendet dagegen nur `User.expoPushToken` und ist kein vollständiger Multi-Geräte-Fanout. Tokenrefresh nutzt Expo-Auflösung, Singleflight, 24h-Auffrischung und begrenzten Backoff/Retry; `/push/register` upsertet per Tokenstring und markiert andere Tokens derselben deviceId `valid=false`, `lastError=replaced-by-new-token`.

**AKTUELL IM CODE BESTÄTIGT:** Einige Sender selektieren `disabled != true`, ohne überall `valid != false` zu verlangen. Deshalb darf man das valid-Flag allein nicht als universell durchgesetzte Sperre beschreiben. Ein aktueller Fehlversand dadurch wurde nicht getestet oder nachgewiesen.

**AKTUELL IM CODE BESTÄTIGT:** Regulärer Logout in `ProfileScreen.js::handleLogout` stoppt/synchronisiert Dienste, deaktiviert den Dienst, leert AsyncStorage und setzt eine Neustartsperre. `stopBackgroundServices` stoppt native/Expo-Location/Geofencing/BackgroundFetch, verwirft CURRENT_REGIONS und entfernt geplante/angezeigte Notifications. SecureStore-deviceId bleibt bestehen. Bei erneutem Login kann derselbe Token auf den neuen User/Interessen umgebunden werden. Bestehende serverseitige Visibility am selben PushToken-Dokument wird dabei nicht nutzerweise gelöscht oder migriert.

**AKTUELL IM CODE BESTÄTIGT:** Lokale `offerPushState.<offerId>`, `offerMeta.<offerId>` und Gruppenschlüssel sind ohne User-ID gespeichert. Regulärer Logout leert sie durch AsyncStorage.clear; ein Login allein ist kein genereller Cache-Reset. Der aktive Initializer hat zusätzlich einen 60s-Interessen-Memorycache, der im Logout-/Sync-Helfer nicht ausdrücklich gelöscht wird. Native Konfiguration enthält Token/deviceId/Projekt/Position, keinen JWT; bestehender Backend-userId-Bezug wird beim anonymen Heartbeat erhalten. Ein App-Neustart rekonstruiert Dienste/Regionen aus Konfiguration und API, vorbehaltlich des Dienst-/Stop-Gates.

**NICHT NACHGEWIESEN:** Nahtlose Accountwechsel ohne Neustart, sofortiger Interessenwechsel ohne Memorycache-Effekt, kontoweit synchronisierte Snoozes und identisches Zustellverhalten auf mehreren Geräten. Kein daraus abgeleiteter nachgewiesener Fremdnutzer-Vorfall.

## 4. Angebote, Besitz, Sichtbarkeit und Zugriff

**AKTUELL IM CODE BESTÄTIGT:** `Provider.user → User` ist Eigentum; mehrere Provider pro User sind möglich. `Offer.provider → Provider` ordnet den Inhalt dem Anbieter zu. Kategorien referenzieren Category/Subcategory neben Legacy-Strings; `interestsRequired`, GeoJSON `[lng,lat]`, gespeicherter `radius` in Metern, Datums-/Wochentags-/Uhrzeitfenster und Policyfelder steuern Relevanz und Veröffentlichung. radiusMeters/radiusM sind virtuelle Aliase. Es gibt keinen einzelnen allgemeingültigen published-Boolean-Vertrag für alle Pfade.

| Fähigkeit | Ergebnis – AKTUELL IM CODE BESTÄTIGT |
| --- | --- |
| Öffentlich abrufbare Angebote | Ja; Offer-Liste/Detail/Provider-/Nearby-Routen, teils mit Policy-/Zeit-/Geo-/Interessenfiltern. Öffentlich bedeutet kein individuell zugewiesener Empfänger. |
| Exklusiv einem User anbieten | Nein: kein entsprechendes Modellfeld plus durchgängiger autorisierter Lese-/Sendevertrag gefunden. |
| Exklusiv an ein Gerät binden | Kein Angebotssichtbarkeitsvertrag. Einzelnes Gerät kann bei Diagnose/Push adressiert werden und besitzt eigene Zustände; das sperrt das Angebot für andere nicht. |
| Interessen | Ja. Pushpfade normalisieren und vergleichen die geforderten Interessen; aktuelle Helper unterscheiden sich teilweise in Fallback/Normalisierung. Mobile prüft ebenfalls Kategorie/Subkategorie/Interessen. |
| Ort/Radius | Ja; Nearby/Geo-Abfragen, gerätespezifische letzte Position, Genauigkeit und unterschiedliche Toleranzen. Liste/Detail sind nicht pauschal nur innerhalb des Offer-Radius lesbar. |
| Individuelle Zustände | Ja: Token×Offer, keine exklusive Vergabe des Offers. |

**AKTUELL IM CODE BESTÄTIGT:** `offerPolicy.js` trennt sichtbare Inhalte und remote-pushfähige Inhalte. Remote Push verlangt `active_public_demo`, zulässige pushEligibility/Priorität, Geo- und Zeitgültigkeit. In-App-only und Legacy-Inhalte können sichtbar sein, ohne remote-pushfähig zu sein. `silent_admin_only`/Review/Do-not-import sind öffentliche Policy-Ausschlüsse in den verwendenden Pfaden, keine Benutzer-Allowlist. Routen wenden diese Policy nicht identisch an; Provider-/Spezialrouten dürfen nicht als einheitliche Zugriffsschranke angenommen werden.

**AKTUELL IM CODE BESTÄTIGT:** `routes/offers.js` enthält Liste, Detail, `/provider/:providerId`, `/nearby`, `/nearby-noauth`, `/nearby-geofence`, CRUD und notify-now. Mobile-Feed `app/(tabs)/index.js` sendet Interessen, activeNow und Position mit maxDistanceM=8000, prüft anschließend Interessen/Zeit/Offer-Radius lokal. Ohne Position zeigt der Feed passende Inhalte mit leerer Entfernung statt sie generell zu verwerfen. Sichtbarkeit und Push-Zustellung sind folglich getrennte Entscheidungen.

## 5. Pushpfade vom Angebot zum Gerät

**AKTUELL IM CODE BESTÄTIGT:** Die folgende Matrix beschreibt implementierte Wege, keine heute ausgelösten Pushes.

| Auslöser / Einstieg | Identität, Relevanz und Ziel | Dedupe / Besonderheit |
| --- | --- | --- |
| Offer POST/PUT bzw. `/:id/notify-now` → `notifyOfferNow` → `geoPush.js::sendPushToNearbyTokensForOffer` | Öffentlich pushfähiges Angebot; frische Projekt-Tokens mit Position, Interessen und Distanzprüfung. userId nicht exklusive Audience; Expo-Token ist Zieladresse. | Visibility/Snooze/Suppress/Update-Cutoff, Tickets/Receipts, Tokenfehler und Fresh-Token-Retries. |
| `offerPoller.js::startOfferPoller/doCycle` | Neue/aktualisierte pushfähige Offers, frische passende nahe Projekt-Tokens. | Leader-Lease plus Token×Offer-Pushlocks, Visibility und Cooldown; periodischer paralleler Zustellweg. |
| `/location/heartbeat` | Token/Device wird aktualisiert, Userprofilkontext aufgelöst, aktive nahe interessenpassende Offers geprüft; Inside/Exit pro Token×Offer. | Reentry/Inside-/Snooze-/Suppress-/Renotify-Regeln; Remote-Push und begrenzte Heartbeat-Retries möglich. |
| **`/location/geofence-enter`** | Token oder deviceId, Offer-Zeit-/Interessenprüfung; Zieltoken wird ermittelt. Keine eigenständige serverseitige Distanzentscheidung in dieser Route. | **Kein Remote-Push.** Markiert Visibility notified/inside mit suppressUntil; Antwort pushed=0/local_first_recorded. Im Feed wird sie für neu sichtbare nahe Angebote benutzt. |
| `/match/check` → `matchController.js::checkForMatchingOffers` | User-ID aus Request, Userinteressen/Subkategorie, preferredRadius und Position; Ziel ist einzelner Legacy-User.expoPushToken. | NotificationLog je User/Offer/Tag; nicht dasselbe Dedupe-Modell wie moderne Tokenpfade. |
| User-Testpush / Push-roundtrip, test, canary | Direkter User-/Token-/Geräte- oder Diagnosekontext; je Endpoint unterschiedliche Auswahl, kein vollständiges Angebots-Relevanzmatching. | Diagnosewege sind keine exklusive Offer-Audience. **Nicht aufgerufen.** Ein Endpointname ping/canary bedeutet nicht automatisch lesend. |
| Lokaler OS-ENTER / synthetischer Eintritt / neue bereits nahe Region | Aktive App-Installation; öffentliche Kandidaten, Position, Zeit, Interessen; keine exklusive Offer-userId-Prüfung. | Lokaler Offer-Zustand und Locks; Gerät plant Expo-Local-Notification, kein Expo/FCM-Transport notwendig. |
| Lokaler Strong-Test / Roundtrip-UI | Spezieller Testpayload, nicht normales Matching. | Eigene Art/noNavigation; kein Beleg für echte Offer-Zustellung. **Nicht ausgelöst.** |

**AKTUELL IM CODE BESTÄTIGT:** Remote-Kette: Offer/Heartbeat/Poller → relevanter PushToken → `utils/push.js::sendPushAndCheckReceipts` beziehungsweise Legacy-`sendPushNotification.js` → Expo Push Service → Android FCM → Betriebssystem/Expo-Notifications → Notification-Response-Navigation. Tickets/Receipts unterscheiden Sendung, Annahme und Transportfehler; DeviceNotRegistered kann Token deaktivieren und Fresh-Token-Nachversuche auslösen. Temporäre Retry-Closures halten teilweise das ursprüngliche Offer im Speicher; keine universelle erneute DB-Ladung des aktuellen Offers behaupten.

**AKTUELL IM CODE BESTÄTIGT:** Die Diagnose-Roundtrip-Route verwendet zusätzlich `backend/services/pushService.js::sendToDevice`: Auswahl per deviceId und valid=true, Expo-FCM-v1-SDK, Ticketauswertung und Fehler-/Gültigkeitsupdates; kein Angebotsinteressen-/Radiusfilter und keine Offer-Audience. `routes/services/pushService.js` ist eine parallele Datei ohne gefundenen Import aus dem aktiven Serverpfad. `routes/pushTest_old.js` und `utils/expoPush_alt.js` sind historische Alternativen ohne gefundenen aktiven Serverimport; das `_old`-Modul verweist sogar auf den heute nicht vorhandenen Pfad utils/expoPush.js. Diese Dateien nicht als weitere heute aktiv verdrahtete Pipeline ausgeben. Standalone-Test-/Seedskripte wurden nicht ausgeführt.

**AKTUELL IM CODE BESTÄTIGT:** `routes/notifications.js::POST /action` löst den Token über tokenId, Tokenstring oder jüngste aktive deviceId-Zuordnung auf. later snoozed standardmäßig120min; go setzt suppress standardmäßig24h, no standardmäßig sieben Tage. Das sind Zustände des aufgelösten Token×Offer-Paars, keine Zugangsrechte anderer Nutzer und keine universelle automatische Kontosynchronisierung.

**AKTUELL IM CODE BESTÄTIGT:** Vordergrund: `PushInitializer` unterdrückt Banner/Liste/Sound absichtlich. `_layout.js` registriert Empfang und Interaktion; Tap navigiert anhand echter Offer-ID, later/no melden Actions. Background/Screen-off verwenden dieselben Remote-Adressen, aber andere OS-Laufbedingungen. Ein Foreground-Service hält Location am Leben; er ist nicht selbst ein Beweis für einen sichtbaren Angebots-Push. Für lokale und remote Pfade bestehen mehrere Dedupe-Schichten, jedoch keine hier nachgewiesene atomare globale Exactly-once-Garantie; der aktive Empfangslistener setzt nicht automatisch denselben lokalen Offer-Dedupe-Zeitstempel.

**NICHT NACHGEWIESEN:** Heutige FCM-Credential-Gültigkeit durch neue Sendung, konkretes sichtbares/hörbares Hintergrundbanner, Retry-Erfolg auf frischen Tokens und Doppelzustellungsfreiheit aller Rennen. Keine Testbenachrichtigung wurde zur Beweisgewinnung versendet.

## 6. Geofences und Heartbeat – tatsächlicher aktiver Pfad

**AKTUELL IM CODE BESTÄTIGT:** `mobile/app/_layout.js` und `bootHeadless.ts` laden **`mobile/components/PushInitializer.tsx`**. Die parallelen Dateien `components/push/push-geofence.ts`, `push-tasks.ts`, `push-location.ts`, `push-state.ts` sind nicht mit dessen aktivem Einstieg gleichzusetzen. Ihre gegenseitigen Importe belegen nicht, dass sie in diesem Root ausgeführt werden. `background/geofencingTask.ts` ist ausdrücklich deaktiviert. Gemeinsame service-control-/Konstantenmodule werden hingegen importiert.

**AKTUELL IM CODE BESTÄTIGT:** Aktiver Ablauf:

1. `fetchCandidateOffers` liest `/offers?withProvider=1&fields=...` **ohne Bearerheader**. `refreshGeofencesAroundUser` prüft Hintergrundberechtigung, Position, Zeitgültigkeit, sortiert Kandidaten bis 2000m und registriert höchstens **20** Regionen. Interessen werden nicht bereits hier durchgängig zur Regionenwahl geprüft, sondern vor lokalen Hinweisen nachgeladen.
2. Offer-Radius wird für native Regionen auf **30–500m** begrenzt, Fallback **120m**. Sync frühestens nach 60s, außer force; unveränderte Geometrie wird nicht neu gestartet. Leere Ergebnisse können alte Regionen bis zehn Minuten behalten. Entfernte Offer-Zustände werden bereinigt; Meta-/Memoryzustände sind davon zu unterscheiden.
3. OS-ENTER hat 15s Anlaufsperre, Positions-/Genauigkeits-Sanity, mögliche Randnachmessung und Detail-/Interessen-/Zeitprüfung. Tatsächliche aktive Toleranz: **radius + min(accuracy×0.5,20m) + 2m**. Ein schwächerer Netzwerk-Fallback ist im Code vorhanden; daraus folgt kein beobachteter Fehlversand.
4. `markAlreadyInsideQuietly` kann trotz seines Namens nach Regionsync sofort lokal benachrichtigen. `evaluateProximityForFallback` erzeugt synthetischen Eintritt aus Location. Beides ist von Android-OS-ENTER getrennt zu protokollieren.
5. `pushOfferOnce` speichert inside/lastPushedAt pro Offer, **60s Dedupe**, Memorylock mit Freigabe nach3s; `presentLocalOfferNotification` plant den Hinweis. Gruppensummary ist aktuell **deaktiviert**. Die in FIELD genannten modularen120s-/20s-Werte sind kein verbindlicher Vertrag dieses aktiven Sendepfads.
6. Nach erfolgreichem lokalem Scheduling ruft `reportEnterToBackend` **`/location/heartbeat`** mit Token/deviceId/Authkontext/Position auf, nicht geofence-enter. Ein Log LOCAL_PUSH_SHOWN bezeichnet Scheduling, nicht zwingend eine persönlich sichtbare Notification.
7. OS-EXIT setzt den lokalen inside-Zustand zurück; nicht unmittelbar ein dedizierter Server-EXIT-Request. Der Backend-Heartbeat berechnet eigene Inside-/Exit-Zustände mit Hysterese. Beides muss getrennt geprüft werden.
8. JS-BackgroundLocation, Foreground-Refresh, BackgroundFetch, Watchdogs und native `heartbeat/HeartbeatService.kt` liefern/reaktivieren Position und Heartbeat. Native Prüfung alle120s, Staleness-Schwelle3min und Bewegungsbooster; keine exakte Android-Zeitgarantie. App-/Headless-Start respektiert Dienst-/Pause-/Neustartsperre.

**AKTUELL IM CODE BESTÄTIGT:** Backend-Heartbeat hat eigene Default-Toleranzen: Mindest-Genauigkeitsboost60m, zusätzliche5m, Exitpuffer30m; Reentry5min, Renotify2h. GeoPush und Poller haben nochmals eigene Genauigkeits-/Vorselektionsgrenzen. Kein gemeinsamer exakter Grenzkreis für Feed, OS-ENTER, Heartbeat und Remote-Push. Produktive Nullwerte einzelner Intervalle schalten nicht alle anderen Dedupe-Regeln ab.

**AKTUELL IM CODE BESTÄTIGT:** Zur Frage „lokale Notification für ein einem anderen Nutzer zugeordnetes Angebot?“: Ein Provider kann einem anderen User gehören; dessen öffentliches Angebot darf fachlich trotzdem passen und lokal angezeigt werden. Eine exklusive Empfängerzuordnung existiert nicht. Ein nur gedanklich/manuell als „für A“ markiertes öffentliches Angebot kann daher auch B lokal auslösen, wenn B es lädt und Relevanzprüfungen bestehen. Providerbesitz und bestehende Visibility von A verhindern das nicht. **Kein realer Fehlversand in diesem Auftrag nachgewiesen.**

## 7. MongoDB-Beziehungsmodell und heutiger Bestand

**AKTUELL IM CODE BESTÄTIGT:** Alle Hauptmodelle haben ObjectId-Primärschlüssel `_id`. MongoDB-Refs sind Anwendungsbeziehungen, keine automatisch durchgesetzten SQL-Fremdschlüssel.

```mermaid
flowchart LR
  U[users] -->|providers.user: Besitzer| P[providers]
  P -->|offers.provider| O[offers]
  U -->|pushtokens.userId: optional, mehrere| T[pushtokens]
  T -->|offervisibility.deviceToken| V[offervisibility]
  O -->|offervisibility.offerId| V
  U -->|notificationlogs.userId| N[notificationlogs]
  O -->|notificationlogs.offerId| N
  C[categories / subcategories] -->|categoryId / subcategoryId| O
  NDA[testers: separates NDA-/Download-Gate]
```

**PRODUKTIV BESTÄTIGT**, Read-Snapshot vom 20.11.2026: DB `stepsmatch`, Replica Set `[geprüftes Replica Set]`, lokale URI stimmt mit effektivem DO-Backend überein. Native MongoClient-Reads ohne Import/Start des Servers, Pollers oder Mongoose-Indexsynchronisierung. Erster Standard-Node-Verbindungsversuch scheiterte mit MongoServerSelectionError; Wiederholung mit vorhandenem System-CA-Trust (`--use-system-ca`) erfolgreich. Keine TLS-Prüfung ausgeschaltet, keine Netzwerk-/Berechtigungsänderung.

| Collection | Dokumente | Relevanz / lesendes Join-Ergebnis |
| --- | ---: | --- |
| users | 11 | Eindeutige App-Identitäten. |
| providers | 59 | 59 user-Refs, alle auflösbar. |
| offers | 30 | 30 provider-Refs, alle auflösbar. Aggregation aller tatsächlichen Top-Level-Felder zeigt kein Empfänger-/Audiencefeld. |
| pushtokens | 9 | Alle drei vorhandenen User-Referenzen auflösbar. Mehrfachzuordnung möglich, kein Zustellnachweis für alle Geräte. |
| offervisibility | 27 | Alle27 Token-Refs auflösbar; **zwei Offer-Refs nicht auflösbar**. Bereits bekannte historische Inkonsistenz, jetzt erneut gesehen; keine Bereinigung. Unique-Index deviceToken+offerId live vorhanden. |
| notificationlogs | 0 | Legacy User×Offer×Date-Protokoll; leer bedeutet nicht keine modernen Pushes. |
| categories / subcategories | 12 / 48 | Taxonomie; Ref- und Legacy-Darstellung parallel. |
| offer_poller_leader / offer_poller_pushlocks | 1 / 0 | Koordination/TTL-Locks, keine Audience. |
| clientdiaglogs / diagnostics | 287 / 0 | Technische Diagnostik, kein lückenloser Zustellnachweis. Mixed-Daten nicht ausgegeben. |
| testers | 2 | Separates NDA-Gate; ausschließlich gezählt, keine Inhalte/Keys ausgelesen oder geändert. |

**PRODUKTIV BESTÄTIGT:** Zuordnung von Konto, Token und Gerät sowie Speicherung aktueller Heartbeats nachweisbar. Einzelne gespeicherte Werte belegen weder ein kontinuierliches Sendeintervall noch sichtbare Benachrichtigungen. FIELD-Marker weiterhin **0 Provider/0 Offers**.

## 8. Produktionsstand, Tests und Grenzen

**PRODUKTIV BESTÄTIGT:** DO-Backend und -Frontend ACTIVE, jeweils Source **`2fd96caa4418d70d0d2d1d03fd97887d86a3f36b`**, Auto-Deploy false. Remote main separat lesend auf `7ab4660687aca2ea5c404fac792a625e09a50be7` bestätigt. Lokale spätere Unterschiede zu produktivem SHA betreffen Dokumentation und zwei isolierte Offline-FIELD-Planungsskripte; die hier besprochenen produktiven Anwendungsquellen stimmen überein. Das beweist enthaltenen Source, nicht die heutige Ausführung jedes Branches.

**PRODUKTIV BESTÄTIGT:** GET `https://www.stepsmatch.com`, API `/api/health`, `/api/location/ping`, `/api/offers?limit=1` jeweils HTTP200. Kein POST, keine Registrierung, kein Diagnose-Sendepfad aufgerufen. Öffentliche DO-Runtimewerte: Poller15000ms, Token-Frischefenster600000ms, Projektfilter1, PAIR_COOLDOWN_MS=0, MIN_PUSH_INTERVAL_MS=0, PUSH_GRACE_MINUTES=0. Keine Secrets/gesamten Spezifikationen veröffentlicht.

**HISTORISCH DOKUMENTIERT:** DEPLOY-003 dokumentiert APK1.0.2/Build3, Paket `com.ecily.stepsmatch`, geschützte Bereitstellung und damalige Byte-/Signaturprüfung. Betreiber hat Installation/Start/Berechtigungen und Neuregistrierung berichtet. Heute kein neuer APK-/Geräte-/FCM-Test; Android-Source nicht mit Beobachtung der laufenden installierten App verwechseln.

**AUTOMATISIERT GETESTET:** `node --test backend/tests/*.test.mjs` jetzt **36/36 bestanden**, einschließlich fünf PushTokenUserContext-Fällen (Normalisierung, anonym, Body-Fallback/Profilinteressen, JWT-Vorrang, fehlender User), Zeit-/Policyregeln und isoliertem NDA-/APK-Lifecycle. Keine produktive DB und keine echte Pushzustellung in diesen Tests. FIELD-Offline-Prüfungen sind im FIELD-Bericht dokumentiert, kein Audience-/Geräteabnahmetest.

| Vergleich | Einordnung |
| --- | --- |
| A – ursprüngliche Architektur | HISTORISCH DOKUMENTIERT: individuelle Identitäten/Transportadressen/Token×Offer-Zustände und Relevanz; kein rekonstruierter exklusiver Offer-ACL. |
| B – damalige Funktion | HISTORISCH DOKUMENTIERT: reale Android-Core-/Heartbeat-/Background-/Screen-off-Prüfungen, insbesondere Juni-Kontext und Juli-Korrekturaudits. |
| C – heutiger Code | AKTUELL IM CODE BESTÄTIGT: diese Architektur besteht fort, erweitert um User-Kontext/Native-HB/Policy/Refresh. Unterschiedliche aktive/Legacy-/modulare Pfade bleiben getrennt. |
| D – heutige Produktion | PRODUKTIV BESTÄTIGT: Release-SHA/ACTIVE, API/Mongo, Referenzen und frischer gespeicherter Zieltoken-Heartbeat. |
| E – offene Nachweise | NICHT NACHGEWIESEN: heutiger vollständiger Smartphone-E2E, Multi-User/Multi-Geräte-/Accountwechsel, sämtliche Retries/Dedupe-Rennen, drei reale Standorte. |

## 9. Erneute FIELD-001-Prüfung – sieben Antworten

**AKTUELL IM CODE BESTÄTIGT**, soweit nicht ausdrücklich als offener Live-Nachweis bezeichnet:

1. **Exklusivitätsurteil korrekt:** Die geplanten drei produktiven Offers können heute nicht sicher nur dem festgelegten Testnutzer angezeigt/zugestellt werden.
2. **Vorhandene Mechanismen sind umfangreich:** User-Kontext, persistente deviceId, mehrere Geräte, Interessen-/Geo-/Zeitfilter und Token×Offer-Visibility existieren bereits historisch. Wer FIELD als „keine individuelle Architektur“ liest, zieht einen falschen Schluss. Diese Mechanismen ersetzen jedoch keine exklusive Audience.
3. **Individuelle Zuordnung nur differenziert vollständig:** Konto↔Token/Gerät und gerätespezifische Zustände implementiert; universelle exklusive Offer-Zugriffszuordnung nicht vorhanden. Kontoweite Zustandsmigration über Geräte/Accountwechsel nicht nachgewiesen.
4. **Backend und lokal unterscheiden sich:** Server-Pushpolicy und DB-Visibility sind nicht identisch mit öffentlichem lokalem Offer-Fetch/OS-ENTER. `in_app_only` verhindert serverseitige passende Remote-Pfade, nicht sämtliche lokalen Benachrichtigungen. Aktiver Initializer meldet lokalen Eintritt per Heartbeat; geofence-enter ist record-only und wird im Feed benutzt.
5. **Unter der verbindlichen Bedingung „keine ungewollten Benachrichtigungen an andere Nutzer“ kein sicherer produktiver Drei-Angebote-Test ohne Änderung nachgewiesen.** Technische öffentliche Relevanz-/Gerätetests sind als Fähigkeit vorhanden; sie erfüllen diese Isolationsanforderung nicht automatisch.
6. **Keine bestehende sichere Konfiguration gefunden.** Interessen, Standort, Provider-Eigentümer, NDA-Key, Projektfilter, Seedmarker, direkt adressierter Diagnosepush und der momentane Tokenbestand sind keine vollständige Leseberechtigung/Empfängersperre aller Wege. Keine exklusiven Testinteressen oder fremden Tokenänderungen als Ersatz verwenden.
7. **Konkreter Blocker:** kein Offer-/Provider-Audiencevertrag mit Prüfung in allen Reads, Remote-Sendern und lokalen Kandidaten-/Cache-/ENTER-Pfaden. Kein Seed und keine Benachrichtigung in diesem Auftrag. Keine neue Architektur/Implementierung hier vorgeschlagen oder freigegeben.

**AKTUELL IM CODE BESTÄTIGT – fachliche Korrektur an FIELD, ohne historische Datei zu überschreiben:** Die pauschale Aussage „geofence-enter kann senden“ ist für heute falsch: record-only seit September2025. Die dort genannten lokalen120s/20s und Radiusanteile60m/+5 dürfen nicht als Werte des aktiven Initializers gelten; dort60s und20m/+2, Gruppensummary aus. Im aktiven Kandidatenpfad wird Offer-Location verwendet; Provider-Location-Vorrang ist kein allgemeiner Vertrag für alle mobilen Pfade. Dedupe zwischen lokalem Scheduling und Heartbeat-Remote bleibt eine zu prüfende Wechselwirkung, kein hier belegter Doppelpush. Diese Präzisierungen ändern die bestätigte Exklusivitätsblockade nicht. Der frühere Änderungsvorschlag in FIELD bleibt ein historischer, nicht implementierter Vorschlag; keine Entscheidung dieses Auftrags.

## 10. Übergabe und offene technische Fragen

**NICHT NACHGEWIESEN / nächste manuelle Nachweise:** Wie verhalten sich die installierte APK1.0.2 und der produktive Sender heute bei echten OS-ENTER/EXIT, synthetischem Eintritt und Screen-off? Welche Quelle erzeugt den tatsächlich sichtbaren Hinweis? Welche Effekte haben Accountwechsel, der60s-Interessencache, erhaltene serverseitige Token-Visibility und Tokenrefresh auf demselben Gerät? Sind mehrere Geräte desselben Users aktuell erreichbar und werden Hinweise/Snoozes fachlich erwartungsgemäß getrennt behandelt? Welche Verzögerung/Mehrfachzustellung entsteht im Zusammenspiel lokal→Heartbeat→Poller/GeoPush? Die zwei historischen Offer-Referenzlücken bleiben unverändert und sind kein Auftrag zur Reparatur.

**AKTUELL IM CODE BESTÄTIGT:** Für die Feldplanung sind die bestehenden Standorte/Geometrien, Zeit-/Interessenentwürfe und das Offline-Manifest weiter nutzbare Planungsergebnisse. Der produktive exklusive Seed bleibt gesperrt. GPS, Backend-Inside, echtes Android-ENTER, lokales Scheduling, Remote-Ticket/Receipt und sichtbare Smartphone-Notification müssen als verschiedene Nachweise protokolliert werden. Historische Core-Erfolge anerkennen; aktuelle Lücken nicht als Widerlegung dieser Erfolge darstellen. Keine Produktneuerfindung aus diesem Audit ableiten.

Nur dieser Bericht und ein kurzer Verweis in der operativen Kontextdatei werden lokal committet. Kein Push und kein Deployment.
