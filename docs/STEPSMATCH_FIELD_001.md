# STEPSMATCH-FIELD-001 – drei Standorte für den Android-Feldtest

Stand: 2026-11-20, Europe/Berlin. Repository `ecily/stepsmatch`, Ausgang `main` auf `a574299`, Arbeitsbaum sauber. **Planung vorbereitet; produktive Anlage und Push-Feldtest BLOCKIERT durch fehlende Empfängerisolierung.** Keine produktiven Anbieter/Angebote angelegt, keine Benachrichtigungen oder Mails versendet, keine Daten/ENV/Indizes geändert, kein Push/Deployment.

## 1. Ergebnis und verbindliches Gate

Die drei Standorte sind anhand öffentlicher Kartendaten technisch zugeordnet; sechs fiktive Datensatzentwürfe lassen sich reproduzierbar offline erzeugen und gegen die bestehenden Mongoose-Schemas validieren. Noch kein vor Ort gemessener Smartphone-GPS-Nachweis.

**Der heutige Produktionsstand kann Testangebote nicht sicher auf einen App-Nutzer begrenzen.** `Provider.user` bezeichnet den Eigentümer, nicht die Push-Zielgruppe. Interessen, NDA-Zugang, Projekt-ID und ein Seed-Tag sind keine Benutzerisolierung. Ein momentaner Bestand von nur einem zugeordneten Testgerät wäre ebenfalls keine Garantie gegen andere spätere Empfänger.

Deshalb gilt: **Auch nach einer separaten reinen Datenfreigabe noch nicht importieren oder aktivieren, solange die unten vorgeschlagene kleine Isolierung nicht umgesetzt, geprüft und separat bereitgestellt wurde.** Eine sichere bestehende Konfigurationsoption als Ersatz ist nicht gefunden. Dieser Auftrag implementiert oder deployt diese Änderung ausdrücklich nicht.

## 2. Standorte, Quellen und Geometrie

Alle Angaben WGS84. Anzeige hier `Breitengrad, Längengrad`; MongoDB verlangt ausdrücklich **`[Längengrad, Breitengrad]`**. Quellenabruf am 2026-11-20. Namen bezeichnen ausschließlich fiktive Testdatensätze; kein realer Betrieb oder Bahnhof ist Anbieter, Partner oder Sponsor.

| Kennung | Fiktiver Anbieter / Testangebot | Kartenanker lat, lon | MongoDB coordinates | Radius |
| --- | --- | --- | --- | ---: |
| P1 | TEST Café Ortszentrum Gratwein / TEST Kaffee-Kuchen – keine Einlösung | **47.1292998, 15.3182350** | `[15.318235,47.1292998]` | **100m** |
| P2 | TEST Restaurant Bahnhof Judendorf / TEST Mittagsmenü – keine Einlösung | **47.1184200, 15.3440500** | `[15.34405,47.11842]` | **150m** |
| P3 | TEST Bäckerei Bahnhof Gratwein-Gratkorn / TEST Frühstücksaktion – keine Einlösung | **47.1294000, 15.3227700** | `[15.32277,47.1294]` | **100m** |

- **P1:** [OpenStreetMap-Knoten 1147616136](https://www.openstreetmap.org/node/1147616136), benannt `Gratwein Hauptplatz`, Bushaltestellen-/Plattformpunkt. Direkter Abruf der [OSM-API](https://api.openstreetmap.org/api/0.6/node/1147616136.json) bzw. des [lokalen Kartenausschnitts](https://api.openstreetmap.org/api/0.6/map.json?bbox=15.316,47.127,15.323,47.132) bestätigt Koordinaten, Hauptplatz-Straßenzüge und Hauptplatz5 im Ortskern. OSM © OpenStreetMap-Mitwirkende, ODbL. Der Web-Reader konnte die OSM-API nicht öffnen; der direkte HTTPS-JSON-Abruf war erfolgreich. Der gewählte Punkt ist ein eindeutiger öffentlicher Kartenanker, keine erfundene Café-Adresse.
- **P2:** [ÖBB Judendorf-Straßengel](https://bahnhof.oebb.at/de/steiermark/judendorf-strassengel). Originalseiten-HTML enthält `data-map-lat="47.11842"`, `data-map-lng="15.34405"`. Ein zusätzlicher OSM-Schienenhaltepunkt liegt ungefähr19m entfernt; für den Plan wird einheitlich der ÖBB-Kartenanker verwendet.
- **P3:** [ÖBB Gratwein-Gratkorn](https://bahnhof.oebb.at/de/steiermark/gratwein-gratkorn). Originalseiten-HTML enthält `data-map-lat="47.1294"`, `data-map-lng="15.32277"`. Das [OSM-Bahnhofsgebäude](https://www.openstreetmap.org/way/489830249) liegt etwas südwestlich; Kartenpin und Gebäudezentrum sind unterschiedliche Referenzpunkte, kein erfundener metergenauer GPS-Beweis.
- Achtung: Ein Suchtreffer „Hauptplatz“ bei ungefähr47.11393/15.33685 liegt in Judendorf und wurde **nicht** als Ortszentrum Gratwein übernommen.

Luftlinien mit Haversine berechnet: P1–P2 **2297m**, P1–P3 **343m**, P2–P3 **2021m**. Die Basisradien überschneiden sich nicht. Größere pauschale Radien an P1/P3 würden die Zuordnung erschweren. Standorttoleranzen können den tatsächlichen Push-/Inside-Bereich vergrößern; auf Randpunkte allein keinen Nachweis aufbauen.

Die Exit-Hysterese kann bei P1/P3 kurzzeitig überlappen: ungefähr195m Exit plus165m Inside sind mehr als343m Abstand. Daher nicht verlangen, dass beide Flags beim Durchqueren der schmalen Zwischenzone sofort exklusiv wechseln; einen klaren Außenpunkt und aktuellen Heartbeat für den Exit-Nachweis verwenden.

Vor Ort nur öffentlich zugängliche Gehwege/Vorplätze nutzen, niemals Gleise oder Fahrbahn betreten. Der Kartenpin ist kein vorgeschriebener Standplatz. Sichere Annäherung in den Innenbereich genügt. P1/P3 sind nah beieinander: empfohlene Testreihenfolge **P1 → P3 → P2**, damit P3 nicht versehentlich bereits auf dem Weg zu P2 ausgelöst und beim späteren Besuch durch Dedupe unterdrückt wird. Keine unbelegte Gehroute oder Zugangsfreigabe aus der Luftlinie ableiten.

## 3. Tatsächlicher Daten- und Codebestand

Lesend bestätigt: produktives Backend ACTIVE auf `2fd96caa4418d70d0d2d1d03fd97887d86a3f36b`; produktive MongoDB-Konfiguration stimmt mit lokaler geprüfter URI überein. Seit diesem Source-SHA liegen lokal ausschließlich dokumentarische Vorgänger vor; die neuen Planungsskripte bleiben lokal. Datenbank `stepsmatch`, erwartetes Replica Set. Voraussetzungen für Kontoverifikation, Interessen, Token-, Standort- und Heartbeat-Zuordnung erfolgreich geprüft.

Produktive Taxonomie: Kategorie **Gastronomie / gastronomie**, Unterkategorien **Cafe / cafe**, **Restaurant / restaurant**, **Baeckerei / baeckerei**. Diese ASCII-Schreibweisen tatsächlich vorhanden; keine neu erfundenen Kategorie-IDs oder Slugs. Nutzerinteressen verwenden diese bestehenden Begriffe. Backend normalisiert Interessen in Pushpfaden auf Kleinbuchstaben; Mobile berücksichtigt auch Kategorie/Subkategorie/Titel. `interestsRequired` je Angebot genau `cafe`, `restaurant` oder `baeckerei`, nicht ein vermeintlich geheimer Test-Tag als Zugangsschranke.

| Baustein | Relevanter tatsächlicher Vertrag |
| --- | --- |
| `backend/models/Provider.js` | name, location und user erforderlich; user→User; radiusMeters; demoSeedTag/demoKey. Mehrere Provider je User möglich. Bestehendes automatisch angelegtes Registrierungsprofil muss erhalten bleiben. |
| `backend/models/Offer.js` | provider→Provider, name/category/location erforderlich; **radius** ist gespeicherter Meterwert, radiusMeters/radiusM sind virtuelle Aliase; validDays/validTimes/validDates, zusätzliche Policyfelder. |
| `backend/models/OfferVisibility.js` | deviceToken→PushToken und offerId→Offer; unique Paarindex; inside, enter/exit, seen/notified/snoozed/dismissed und Cooldowns. |
| `backend/models/PushToken.js` | Collection pushtokens, userId optional, Gerät/Projekt, letzte Position/Genauigkeit, Heartbeat. Bestehende anonyme oder fremde Tokens nicht verändern. |
| `backend/utils/offerPolicy.js` | Push nur bei active_public_demo plus eligible_normal/push_allowed und zulässiger Priorität/Geometrie/Zeit. Kein Empfänger-Uservergleich. |
| `backend/routes/offers.js` | Liste, Detail, Providerliste, nearby, nearby-noauth und nearby-geofence; Erstellen/Ändern kann sofort notifyOfferNow auslösen. Nicht als gefahrlosen Seed-Transport benutzen. |
| `backend/routes/location.js` | Heartbeat aktualisiert Token/Inside/Exit, kann bei Eintritt remote senden; geofence-enter schreibt Visibility und kann senden. Keine Testnutzer-Offer-Zuordnung. |
| `backend/utils/geoPush.js`, `backend/jobs/offerPoller.js` | Sofort-Push/Retry und periodischer Push wählen Empfänger nach Projekt, Standort, Aktualität, Interessen und Dedupe; keine Benutzer-Allowlist. |
| `backend/controllers/matchController.js` | zusätzlicher Match-/Pushpfad mit NotificationLog pro Benutzer/Angebot; ebenfalls in die Isolierung aufnehmen. |
| `mobile/components/PushInitializer.tsx`, `mobile/components/push/push-geofence.ts` | Offer-Fetch und lokale OS-/synthetische ENTER-Notifications; relevante Fetches laufen aktuell ohne Bearerheader. Zeit/Interessen/Dedupe reichen für lokale Pushes; kein Zielnutzervergleich. Teilweise fällt Detailprüfung bei Netzwerkfehler weiter offen aus. |
| `mobile/utils/isOfferActiveNow.ts`, `mobile/utils/interests.ts` | lokale Zeit-/Interessenprüfung; englische Wochentagsnamen vermeiden numerische Mehrdeutigkeiten. |

**Wichtig:** `in_app_only` sperrt bestimmte serverseitige Pushpfade, verhindert aber keine lokale Notification aus einem ausgelieferten sichtbaren Angebot. Auch `silent_admin_only` ist keine vollständige Empfängerisolierung aller Provider-/Spezialrouten oder bereits gespeicherter mobiler Geofences. Entwürfe werden deshalb gar nicht importiert. Provider-Eigentum, NDA-Key oder ein aktuell leerer Konkurrenzradius ersetzen keine Empfängersperre.

### Radien, Aktualität und Dedupe

- Heartbeat-Inside: `radius + max(min(accuracy,60),60) + 5`, Exit weitere30m bei heutigen Defaultwerten. Damit P1/P3 Inside ungefähr165m, Exit195m; P2 Inside215m, Exit245m. Der Mindestbooster60m gilt auch bei sehr gutem GPS.
- geoPush-Sofortpfad: Radius plus Genauigkeitsanteil bis60m plus5m; Poller Radius plus Anteil bis60m. Vorselektion kann enger sein als nachgelagerter Toleranztest. Unterschiede nicht als exakt einheitliche Grenzlinie ausgeben.
- Mobile ENTER-Sanity im Initializer: Radius plus `min(accuracy*0.5,60)` plus5m; zusätzliche Randnachmessung möglich. Andere lokale Fallbacks verwenden wiederum andere Toleranzen. GPS-Anforderung für den Feldtest: bevorzugt gemeldete Genauigkeit≤30m und mehrere stabile Fixes; bei schlechterem Fix zunächst nachmessen.
- Produktiv gesetzt: Poller15000ms, Standort-Frischefenster600000ms, Projektfilter1, PAIR_COOLDOWN_MS=0, MIN_PUSH_INTERVAL_MS=0 und PUSH_GRACE_MINUTES=0. Die Nullwerte schalten **nicht** alle anderen Dedupe-Regeln ab. Nicht gesetzte Runtime-Overrides ergeben die genannten Code-Defaults.
- Weitere Defaults: Server-Reentry5min, Renotify2h; lokal mindestens120s pro Angebot,20s global sowie Remote-/Local-Dedupe. Im Initializer anfängliche ENTER-Sperre15s nach Geofence-Start; mobile Registrierungssynchronisierung ungefähr60s, höchstens20 Geofences. Auf Persistenz-/Tages-/Gruppenregeln ebenfalls achten; kein Erfolg durch sofortiges Wiederholen erzwingen.
- Native Android-Herzschlagprüfung tickt alle120s und prüft stationäre Staleness ab3min; Bewegungs-/Boosterpfade zusätzlich. Das ist keine Zusage eines Heartbeats oder Android-ENTER exakt alle120s. Die vorhandene native Übertragung hat Token/Gerätebezug; Benutzerzuordnung wird zuvor über den authentifizierten App-Kontext hergestellt und muss im DB-Token erhalten bleiben.
- Vordergrund unterdrückt absichtlich Notification-Banner. Ein fehlendes Vordergrundbanner ist kein fehlgeschlagener Push-Nachweis.

## 4. Kleinste geeignete Ergänzung – nur Vorschlag

Kein neues Rollenmodell, keine allgemeine Auth-/Security- oder Dependency-Sanierung. Gezielt für markierte Feldtest-Datensätze:

1. Optionales `fieldTestUserId` am Testangebot und, für die abgeschirmte Provideransicht, am Testprovider. Der vorhandene Seed-Tag erkennt den Testfall; **markierte Datensätze ohne gültige Zielzuordnung bleiben gesperrt**. Normale Datensätze ohne Feldtestmarkierung behalten ihr Verhalten. Optional zusätzlich genau ein geprüftes Android-Gerät für den Versuch festlegen.
2. Gemeinsame Abfrage/Prüfung in sämtlichen genannten Offer-/Provider-Reads: Feldtestdaten nur für den authentifizierten Zielnutzer. Keine Übernahme einer beliebigen userId aus Query/Body als Zugangsbeweis. `fieldTestUserId` darf in keiner Projektion vor der Prüfung verloren gehen. Auch direkter Detailabruf, Provider-Listen und Geofence-Metadaten dürfen die Sperre nicht umgehen.
3. Sämtliche Sende-/Visibilitypfade prüfen dieselbe Zielzuordnung gegen den tatsächlich zugeordneten Token/Benutzer, bevorzugt zusätzlich das eine freigegebene Gerät. Heartbeat/ENTER, Sofort-Push, Poller, Match und **verzögerte Retries** berücksichtigen. Für bereits registrierte native Heartbeats die gespeicherte, zuvor authentifiziert hergestellte Tokenzuordnung prüfen; ein fremdes oder anonymes Token erhält das Testangebot nicht.
4. Die bestehenden Retry-Closures in geoPush/location halten ein Offer im Speicher. Vor dem Senden markierter Testangebote muss jeder Retry das aktuelle Angebot samt Ziel/Gültigkeit erneut lesen; nach Deaktivierung/Löschung darf nichts nachgesendet oder neu referenziert werden. Nur Löschen/Flagsetzen beendet heutige Closures nicht zuverlässig.
5. Kleine Mobile-Anpassung: vorhandenen Bearerkontext bei Feed-/Detail-/Geofence-Reads mitgeben; Ziel-/Loginwechsel berücksichtigt lokale Cache-/Geofence-Daten. Bei fehlender/negativer/fehlgeschlagener Berechtigungsprüfung keine lokale Notification für ein Feldtestangebot, sondern dessen Region entfernen. Keine offenen Cache-Fallbacks für gesperrte Testangebote. Diese Änderung benötigt anschließend eine gesondert freigegebene kompatible APK; APK1.0.2 unverändert wird dadurch nicht automatisch geeignet.

Abnahmetests vor Seed: Zielnutzer erhält drei markierte Angebote; fremder authentifizierter sowie anonymer Nutzer erhalten keines, auch nicht per bekannter Detail-ID/Provider-/Nearby-/Geofence-Route. Kein fremder oder anonymer Token erhält Visibility/Push, auch bei passenden Interessen, identischem Standort, manuellem notify-now, Retry und lokalem Cache. Abgelaufene/fehlende Auth und Accountwechsel sperren. Normale Angebote bleiben unverändert. Alle Sendeprüfungen zuerst mit isoliertem Sender/Repository, ohne reale Fremdgeräte zu benachrichtigen. Danach tatsächliche Bereitstellung/kompatible APK und Gates gesondert freigeben. **Hier nichts davon implementiert oder als bestanden behauptet.**

## 5. Reproduzierbarer Seed-Plan für exakt sechs Dokumente

Planwerkzeug: `backend/scripts/field001-plan.mjs`, Prüfwerkzeug: `backend/scripts/field001-plan-check.mjs`. Der Planer importiert keinen DB-Client, liest keine ENV-Datei und kann weder speichern noch senden. Schreib-/Cleanup-/Aktivierungsmodi werden abgewiesen. Ausgabe trägt `productionSeedBlocked=true`; `proposedAudienceRequirement` beschreibt eine noch nicht vorhandene Fähigkeit außerhalb der sechs aktuellen Modell-Payloads. Ein unbekanntes Audience-Feld heute einfach mitzuschicken wäre wirkungslos und wird nicht empfohlen.

Lokale Offline-Nutzung nach Einsetzen einer echten, lokal vertraulich behandelten vorhandenen Besitzer-ID und eines geplanten Fensters:

```powershell
node backend/scripts/field001-plan.mjs $OwnerId '2026-11-21T00:00:00+01:00' '2026-11-23T23:59:59+01:00'
node backend/scripts/field001-plan-check.mjs
```

Diese Daten sind **ein Beispieltermin**, keine festgelegte Testbuchung. Für den echten Termin drei vollständige lokale Tage D−1 bis D+1 in Europe/Vienna mit korrektem Offset wählen, höchstens74h einschließlich möglicher Zeitumstellung. Planer verlangt explizite ISO-Daten/Offset, Mitternacht am Anfang und23:59:59 am Ende. Vor Einsatz reale Gültigkeit nochmals prüfen. Kein endlos aktives Angebot.

Alle sieben Wochentage als englische Namen, `validTimes 00:00–23:59`; `validDates` und `validFrom/validTo` identisch gespiegelt, ebenso `activeDays`/Zeitfenster. So können „Frühstück“ und „Mittagsmenü“ als **Testtitel** zu jeder Feldtest-Uhrzeit ausgelöst werden, ohne echte Geschäftszeiten/Verfügbarkeit vorzutäuschen. Nach drei Tagen ablaufen lassen und Cleanup durchführen. Verpassten Termin bewusst neu planen; kein automatisches Verlängern/updatedAt-Touch.

### Marker, Identität und Inhalt

- Seed-Tag ausschließlich **`stepsmatch_field_001_gratwein_v1`**. Pro Punkt ein Provider-Key `<standort>:provider` und ein Offer-Key `<standort>:offer`; Standortschlüssel `gratwein-cafe`, `judendorf-restaurant`, `gratwein-baeckerei`.
- Sechs stabile IDs aus den ersten24 Hexzeichen von SHA-256 über `seedTag + ':' + demoKey`. Kollisionen mit fremden IDs vor Insert prüfen und stoppen, niemals überschreiben. Die vorhandenen Markerindizes sind **nicht unique**; deshalb Schlüssel/IDs/Anzahl explizit prüfen, keine Uniqueness erfinden.
- Genau drei fiktive Provider und ein Offer je Provider. In diesem Offline-Plan ist `$OwnerId` zugleich genau der aktuell verifizierte Testnutzer und die vorgeschlagene Audience-ID; unterschiedliche Besitzer-/Zielkonten sind nicht vorgesehen. Kein neues Benutzerkonto im Seed. Den neu registrierten Nutzer frisch bestimmen, niemals die gelöschte alte Benutzer-ID wiederverwenden. Bestehendes Registrierungs-Providerprofil nicht umbenennen oder wiederverwenden.
- Gleiche GeoJSON-Koordinaten für Provider und Offer: Mobile verwendet teilweise Provider-Location bevorzugt. Kategorie-ID/Unterkategorie-ID vor dem zukünftigen Import anhand der oben verifizierten Slugs auflösen und beide Legacy-Namen konsistent setzen. Keine Taxonomie ändern.
- `contentType=official_test_provider`, Offer `contentKind=demo_offer_without_claim`, deutliche TEST-/FIKTIV-Kennzeichnung in Name, Beschreibung und demoLabel; keine echten Firmennamen, Preise, Rabatte, Leistungs-/Öffnungsversprechen, Kontaktpersonen oder fremden Bilder/Logos. Bilder leer.
- Offline-Entwurf startet mit `publicVisibility=silent_admin_only` und Offer `pushEligibility=in_app_only`. Dies ist eine vorsichtige Entwurfskennzeichnung, **keine Freigabe zum Import und keine behauptete heutige Ende-zu-Ende-Pushsperre**. Erst nach Isolierungs-Gate im zukünftigen Aktivierungsschritt gezielt `active_public_demo`/`eligible_normal`, Prioritätnormal und die implementierte Zielzuordnung setzen; normale Daten niemals verändern.

### Zukünftige Ausführung nach separater Freigabe

1. Cluster/DB, aktuellen produktiven Code mit tatsächlicher Audience-Fähigkeit, Zielnutzer, genaues Gerät, aktuelle Taxonomie und Termin prüfen. Negativtests bestanden? Sonst STOPP. Aktuelle Snapshot-/Wiederherstellungsstrategie für diese exakten Datensätze prüfen; Laufmanifest lokal außerhalb Git sichern.
2. Markerbestand heute lesend **0 Provider/0 Offers**. Beim nächsten Lauf erneut prüfen. Zulässig: 0/0 oder vollständig konsistente3/3 mit denselben IDs/Owner/Referenzen. Dubletten, partielle Fremdbestände, abweichender Owner oder fremde ID-Kollision: STOPP, keine pauschale Reparatur.
3. Vorhandenen passenden3/3-Bestand inhaltlich vergleichen. Bei identischem Manifest **keine Writes und kein Timestamp-Touch**, damit Wiederholung keinen Update-Push auslöst. Ein Termin-/Inhaltswechsel braucht bewusste getrennte Aktivierung.
4. Neue sechs Datensätze zunächst in einer Transaktion als zurückgehaltenen vollständigen Satz validieren/anlegen; mit nativen, exakt ID-/Tag-/Key-/Owner-geprüften Operationen, ohne CRUD-Sender anzustoßen und ohne Indexanlage. Tatsächlichen zukünftigen Audience-Vertrag anwenden; nicht das heutige unbekannte Feld stillschweigend droppen lassen. Anwesenheit und Beziehungen3/3 prüfen.
5. Testgerät zunächst außerhalb aller Radien, gültige frisch zugeordnete Position und Geofences nachweisen. Erst anschließend alle drei Angebote für die vereinbarte Zielgruppe aktivieren. Das Aktivieren kann einen Poller-/Update-Push auslösen: anfangs außerhalb sein und nicht notify-now zum ENTER-Beweis verwenden. Neues Manifest mit Status/Zeiten aktualisieren, keine automatische Aktivierung aus dem Planer.

## 6. Cleanup-Plan – exakt derselbe Testsatz

Cleanup benötigt eine separate konkrete Freigabe einschließlich zugehöriger Laufzeitdaten. Keine Cleanup-Operation wurde jetzt ausgeführt oder als ausführbarer Schreibmodus eingebaut.

1. Testangebote per Audience-/Aktivitätsprüfung für neue Zustellungen sperren, in der Test-App den entsprechenden Testlauf/Geofences stoppen. **Gesperrte Caches und verzögerte Retries müssen durch die vorher implementierte Prüfung sicher auslaufen.** Sonst STOPP statt eines vermeintlich sofort wirksamen Deletes. Keine globalen Push-Schalter und keine Änderungen fremder Token/Interessen.
2. Drei Offer-IDs und drei Provider-IDs ausschließlich aus lokalem Laufmanifest auflösen. Für jede ID Seed-Tag, demoKey, Owner, Fiktivkennzeichnung und Providerbeziehung prüfen. Zusätzliche Angebote unter den Testprovidern oder neue fremde Abhängigkeiten: STOPP. Keine Löschung nach Kontoadresse, Owner allein, Namensregex oder ganzem Demo-Präfix.
3. Abhängigkeiten der **drei Offers** exakt zählen: `offervisibility.offerId`, `notificationlogs.offerId`, `offer_poller_pushlocks.offerId`; deren Anzahl hängt vom Feldlauf ab. Eventuell andere direkte Referenzen prüfen. Diese Datensätze nur entfernen, wenn die Cleanup-Freigabe sie umfasst; historische Shared-/Mixed-Logs nicht pauschal löschen. Kategorien, Nutzer, vorhandenes Registrierungsprofil, pushtokens und **testers vollständig erhalten**.
4. Gezielte verschlüsselte Sicherung aller konkret zu löschenden Dokumente außerhalb Git erstellen, Entschlüsselung/BSON/IDs und Vollständigkeit offline prüfen. In einer Transaktion erneut Bezug/Owner prüfen, freigegebene referenzierende Dokumente zuerst, dann genau drei Offers, dann genau drei Provider löschen. Kein Drop, kein Schema-/Indexeingriff.
5. Nachweis: Marker3/3→0/0; keine Referenzen auf gelöschte IDs, normale Geschäfts-/Benutzer-/NDA-Daten unverändert, API gesund. Ein wiederholtes Cleanup mit bereits leerem manifestiertem Satz ist ein bestätigter No-op; kein automatisches Wiederanlegen. Nur lokale Testoffer-Caches/Geofence-Regionen entfernen, **nicht** pauschal App-/NDA-Speicher löschen. Danach keine verspätete Testnotification und kein erneuter Visibility-Aufbau beobachten.

## 7. Verständliche Feldtestanleitung – erst nach bestandenem Gate

**Vorbereitung durch Betreiber:** Termin wählen, kompatible App und reale Installation bestätigen; korrektes neu registriertes Konto verwenden. Interessen Cafe, Restaurant, Baeckerei speichern. Notifications sowie präzisen Vordergrund-/Hintergrundstandort bewusst erlauben, App-internen Dienst aktivieren. Betriebssystemkanal `stepsmatch-nearby-attention-v1`, Lautstärke/DND und Akku-Einstellungen selbst prüfen. Keine automatischen Systemänderungen durch diesen Auftrag. Keine Fake-GPS-/Heartbeat-/notify-now-Auslösung als Feldnachweis.

**Außerhalb starten:** mindestens350m vom jeweils nächsten Testanker und außerhalb der anderen Testkreise. Frischen plausiblen GPS-Fix erhalten, gemeldete Genauigkeit bevorzugt≤30m. App öffnen/Feed aktualisieren und Geofences synchronisieren, danach mindestens30s für die anfängliche ENTER-Sperre verstreichen lassen. Operator/Prüfer bestätigt richtige Offer-IDs, Radius und Standortachse, genau das eine vorgesehene Zielgerät, richtige Projekt-/Benutzerzuordnung, frischen Heartbeat und keine bereits notified/snoozed/dismissed Testzustände. Alte Geräte oder anonyme Tokens nicht „passend machen“.

**Sichtbarkeit prüfen:** zunächst positiv im Zielkonto und negativ über ein isoliert geprüftes Fremd-/anonymes Zugriffsmodell. Testangebote sind zielgruppenbezogen abrufbar; beim Feed innerhalb des jeweiligen Radius sichtbar, außerhalb dürfen gültige Details/Geofence-Kandidaten je nach Route noch abrufbar sein. Die Karte/„Alle Angebote“-Ansicht kann breiter als der aktive Nearby-Feed sein; nicht jede Kartenmarkierung als Radiusfehler werten. Sollwert pro Standort genau ein markiertes zugehöriges Testangebot. Vor Beginn keine Sichtbarkeit oder Zustellung an Fremdnutzer.

**Pro Standort:** P1, danach P3, danach P2. Auf sicherem Gehweg von außen annähern, App mit Home-Taste in den Hintergrund, anschließend Bildschirm ausschalten; **nicht Force-Stop**. Jeweils Zeitstempel notieren und innerhalb des Testkreises bis in einen klaren Innenbereich gelangen (ungefähr≤50m, nicht nur am toleranzabhängigen Rand). Bis zu5min beobachten, bei fehlendem Nachweis Befund aufnehmen und diagnostizieren; das Fenster ist ein Testkriterium, keine Android-Latenzgarantie. Beim erneuten Öffnen kann ein Vordergrundbanner absichtlich fehlen.

| Prüfschritt | Erwartung / notwendiger Beleg |
| --- | --- |
| Angebot | Richtiges TEST-Angebot, Kategorie, Zeitraum und Geometrie; drei verschiedene Offer-IDs. |
| GPS | Öffentliche Karte und tatsächliche Position plausibel; Achsen korrekt, Fix/Genauigkeit aktuell. Private Koordinaten nur lokal behandeln. |
| Heartbeat | In DB aktuelles lastHeartbeatAt/lastLocationAt am Zieltoken; Zeit fortgeschrieben während Background/Screen-off, nicht nur historischer Wert. HTTP-Erfolg allein beweist noch keinen Match. |
| Backend-ENTER | Neues `inside=true`, lastEnterAt/lastReason zum betreffenden Offer/Zieltoken; außerhalb vorher inside=false oder kein Eintrag. |
| Android-ENTER | Tatsächliches `[GEOFENCE]`-Ereignis und ggf. `[LOCAL_PUSH_SHOWN:ENTER]`; synthetischer Fallback wird separat als solcher dokumentiert. Backend-Heartbeat-ENTER ist kein Beweis eines Android-OS-ENTER. |
| Remote-Push | Sende-/Ticket-/Receipt-Ergebnis und Quelle heartbeat, poller oder geoPush nachvollziehbar; Ticket allein beweist kein sichtbares Banner. Keine fremden Empfänger. |
| Lokaler Push | Quelle ENTER/SYNTH_ENTER und sichtbare Notification auf dem Smartphone; kein Beweis einer erfolgreichen FCM-Zustellung. |
| Hintergrund | Tatsächlich sichtbarer/hörbarer/spürbarer Hinweis bei Home/Screen-off, anschließend Tap öffnet das richtige TEST-Angebot. Keine bloße Logzeile als Geräteabnahme zählen. |
| Dedupe | Im selben Eintritt möglichst ein sichtbarer Hinweis; Doppelzustellung/Race ausdrücklich als Befund statt pauschal bestanden. Sofortiger Reentry muss wegen Cooldowns nicht erneut senden. |
| Verlassen | Weiter als350m vom verlassenen Anker; nach aktuellem Heartbeat `inside=false`/lastExitAt, sofern dieser Zustand vorhanden war. Andere Testkreise auf dem Weg beachten. |

Backend-Diagnose-GETs sind ohne Lesetoken gesperrt; nicht zum Test freischalten. Berechtigter Prüfer verwendet vorhandene DO-Logs und direkt lesende DB-Abfragen, ohne Token/Keys/Personendaten in Ausgaben zu übernehmen. Rohlogs können private Standort-/Gerätewerte enthalten und bleiben außerhalb Git.

Wiederholung: ohne automatischen Dedupe-Reset, Update-Touch oder neue IDs. Entweder vereinbarte Cooldowns einschließlich möglicher Tages-/Gruppenregeln abwarten oder einen getrennt freigegebenen, exakt auf die drei Offers/das Testgerät begrenzten Reset planen. „Kein zweiter Push“ ist ohne Prüfung der Unterdrückungsgründe kein Fehlerbeweis.

Messprotokoll je Punkt: lokale Uhrzeit, P1/P2/P3, Appzustand, grobe Distanz/Genauigkeit, letzter Heartbeat, Backend-/OS-ENTER getrennt, lokale/Remote-Quelle getrennt, sichtbare Notification ja/nein, richtiger Tap-Zielscreen, Duplikate, Exit, Ergebnis OFFEN/BESTANDEN/FEHLER. **Alle tatsächlichen Feld-/Gerätetests sind in diesem Auftrag OFFEN.**

## 8. Tatsächlich geprüfte Artefakte und Abschluss

- `node backend/scripts/field001-plan-check.mjs`: sechs Mongoose-Validierungen ohne DB, deterministischer Satz mit sechs unterschiedlichen IDs, drei Quarantäne-Policychecks,15 kombinierte Backend-/Mobile-Zeitfälle (Beginn, nachts, Ende und außerhalb), drei Interessen-, drei in_app_only-Abgrenzungs- und drei ungültige Fensterprüfungen erfolgreich; Radienpaarabstände berechnet. Die Abgrenzung bestätigt: serverseitig kein Push, aber Mobile-Zeit/Interessen weiterhin positiv. TypeScript-Funktionen werden nur im Speicher transpiliert. Keine Mobile-/Produktdateien verändert.
- Die synthetische Aktivierung im isolierten Check beweist Zeit-/Schema-/Interessenkompatibilität, **keine** bestehende Zielgruppenisolierung. Daher bleibt productionSeedBlocked=true.
- Produktiv nur Reads von Taxonomie/Zielkonto-/Tokenstatus/Seedmarkern und DO-Konfiguration. Seedmarker0/0 bestätigt, keine sechs Testdatensätze angelegt. Reale `.env`, Anwendungscode, Produktivdaten, Schemas und Infrastruktur unverändert.
- Ergebnis: drei kartografisch verifizierte Standorte, Offline-Entwürfe, idempotenter Ausführungs-/Cleanup-Plan und manuelle Anleitung fertig. **GO für die Planung; NO-GO für produktive Testanlage/Push**, bis die eng begrenzte Audience-Ergänzung separat freigegeben und abgenommen ist. Nur Dokumentation und isolierte Planungsskripte lokal committen, kein Push/Deployment.
