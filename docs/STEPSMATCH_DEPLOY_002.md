# STEPSMATCH-DEPLOY-002 – sourcebasierte Wiederherstellung

## Fortschreibung durch DEPLOY-003 (2026-11-20)

Der folgende ursprüngliche DEPLOY-002-Bericht bleibt als historischer Read-only-Nachweis erhalten. Inzwischen wurde der ausdrücklich freigegebene Auftrag DEPLOY-003 ausgeführt; Details: `docs/STEPSMATCH_DEPLOY_003.md`.

- Recovery-Branch `recovery/stepsmatch-913fec7` tatsächlich angelegt, gepusht und remote exakt auf `913fec775cb59998a4a9cde5d21630a10e06feb9` bestätigt. Nicht mehr nur Dry-run. Beide Recovery-Spec-Proposals mit vorhandenem Branch akzeptiert.
- Vollständige Ausgangskonfigurationen lokal DPAPI-verschlüsselt gesichert, Entschlüsselungs-/Inhaltsvergleich erfolgreich; nur lokaler ausgeschlossener Pfad `temp_deploy_003_backup/baseline.dpapi`. Original-Deployment-Specs weiterhin abrufbar.
- Auto-Deploy beider Apps tatsächlich ausgeschaltet. Die dadurch ausgelösten Steuerungsdeployments liefen sequenziell erfolgreich ACTIVE auf exakt alter Source913fec7. Damit sind Git-Schreibrechte, App-Update-Rechte sowie Cloud-Build/Runtime der Baseline inzwischen praktisch belegt.
- Danach freigegebener Release einschließlich ausschließlich dokumentarischer Nachfolger auf **2fd96caa4418d70d0d2d1d03fd97887d86a3f36b** veröffentlicht. Das ist der ausdrücklich durch DEPLOY-003 erweiterte NEW-SHA; im historischen Runbook unten bezeichnet NEW noch die frühere Freigabe a94d6d9. Für diesen Release ist NEW=2fd96ca maßgeblich.
- Backend `82b88eb7-0c03-4e3e-a5aa-1701dc2f1c81` und danach Frontend `140d0a05-6987-4667-b94e-2817d613c292` ACTIVE auf2fd96ca, AutoDeployfalse. Sämtliche übrigen Specs unverändert. Geschützte aktuelle APK produktiv per GET mit bestehendem akzeptiertem Tester vollständig hashgleich geprüft; Tester unverändert. Persönliche neue NDA-/Mail-/Geräteabnahme offen.
- Kein Ausfall und kein tatsächlicher Recovery-/Rollbacklauf. **Die Umschaltung auf den Recovery-Branch bleibt ungeprüft**; die erfolgreiche Wiederherstellung im Ausfall wird nicht behauptet. Native Rollbackblockade bleibt historischer Befund. Source-Rückweg unverändert: Original-Spec + fester Recovery-Branch + AutoDeployfalse + --update-sources, kein DB-Reset.
- Auto-Deploy bleibt während der Abnahme deaktiviert. Spätere reine Dokumentationscommits auf main ändern nicht den oben genannten produktiven Source-SHA. Bei zukünftigen Aktionen Source/Ref/Auto-Deploy erneut prüfen; kein ungeprüftes Reaktivieren.

## Ursprünglicher Prüfbericht DEPLOY-002

Stand 2026-11-20, Europe/Berlin. Projekt ecily/stepsmatch. Ausgangs-HEAD `27c13dd`, Arbeitsbaum sauber. Kontext, AUDIT-002, RESTORE-001 und DEPLOY-001 gelesen/abgeglichen. Nur Dokumentation wird committet; kein tatsächlicher Push, kein Deployment und keine produktive Konfigurations-/Datenänderung.

## Ergebnis und Release-Gate

**Frontend-Recovery: PLAUSIBEL. Backend-Recovery: PLAUSIBEL. Git-Basis913fec7: OK. Alternatives Release-Gate: GO für einen kontrollierten internen Pre-Alpha-Release.**

Das Verfahren ist ein **neuer Build aus einem festen Recovery-Branch in denselben bestehenden Apps**, mit den weiterhin abrufbaren Original-Specs. Es benötigt weder die abgewiesenen alten Deployment-Artefakte noch neue Infrastruktur. Git-Verfügbarkeit, frische lokale Installationen/Builds, Originalkonfiguration und Annahme der Recovery-Specs durch DigitalOcean sind technisch nachgewiesen. Der tatsächliche Cloud-Rebuild, die Umschaltung und die wiederhergestellte Laufzeit wurden ausdrücklich **nicht** ausgeführt und sind nicht als erfolgreich getestet bestätigt.

Der neue Rückweg ersetzt das nicht bestätigte native Rollback aus DEPLOY-001. Seine erste verpflichtende operative Vorbereitung ist die Anlage/Verifikation des Recovery-Refs **vor jeder Veröffentlichung des neuen Produktcodes**. Das ist ein klarer Schritt des nächsten freigegebenen Deploymentauftrags, keine weitere allgemeine Auditschleife. Scheitert er, endet der Lauf vor Veröffentlichung mit NO-GO. Dieser Auftrag selbst autorisiert weder Ref-Anlage noch Deployment.

## 1. Verifizierte Source-Basis und lokale Reproduktion

- Vollständiger Commit **913fec775cb59998a4a9cde5d21630a10e06feb9** ist lokal vorhanden; GitHub-main zeigt nach `git ls-remote` weiterhin exakt darauf.
- Git-Tree **6c749b67b132661b80df120fdc5affc04416656e** stimmt im separaten Checkout überein.
- Getrennter detached Worktree `temp_recovery_913fec7` aus diesem Commit erstellt. Keine realen Env-Dateien/Secrets aus dem Hauptprojekt hineinkopiert. Frisch installierte Node-Module aus den historischen Lockfiles; keine Verlinkung der aktuellen node_modules.
- Backend: `npm ci --no-audit --no-fund` erfolgreich, 250 Pakete; `node --check backend/server.js` und alle **25/25 historischen Tests** erfolgreich. Backend ist eine direkt ausgeführte Node-ESM-Anwendung ohne separaten Compile-Build. Nativer bcrypt-Hash/Compare mit rein synthetischem Wert erfolgreich. Server/Jobs/MongoDB wurden nicht gestartet.
- Frontend: `npm ci --no-audit --no-fund` erfolgreich, 314 Pakete; `npm run lint` und `npm run build` erfolgreich, Vite6.2.6, 1719 Module, Build5,70s. Build erzeugt die historische SPA und APK. Ohne produktive Maps-Schlüssel ist dies ein Buildnachweis, kein Kartenfunktionstest.
- Build-APK `frontend/dist/StepsMatchV2.apk`: **89.209.753 Bytes**, SHA-256 **3555278cbc3eae63a9bbc0af9dd4bdd8e7da807449a0ffea6cf41ba25104ec0c**; identisch mit der im alten Git-Commit enthaltenen Datei und dem in APK-001 geprüften Live-Artefakt.
- Lockfiles, package.json, Vite-/Backendquellen und historische APK sind vollständig aus Git verfügbar. Ein neuer Android-Build ist für Recovery913fec7 nicht nötig. Die neue APK1.0.2 gehört zum separaten Release-Kandidaten, nicht zur alten Recoveryquelle.
- Lokale Umgebung Node22.22.0, Windows/Java-Umgebung unverändert. npm verwendete nur die sichere Prozessoption `NODE_OPTIONS=--use-system-ca`; keine TLS-Abschaltung. Deprecation-/Browserslistwarnungen sind bekannt. Keine Dependency-Upgrades und keine Änderungen an Lockfiles.
- Worktree ist sauber und bleibt für Reproduktion lokal erhalten; ausschließlich im lokalen `.git/info/exclude` ausgeblendet. Haupt-Produktdateien unverändert. Keine bitidentischen Linux-/Buildpack-Binaries oder vollständiger leerer Cloudcontainer behauptet.

Ein erster PowerShell-Aufruf mit unquotiertem `^{tree}` wurde als Scriptblock fehlinterpretiert; korrekt quotierte Folgeaufrufe bestätigen den oben angegebenen Tree. Das war kein Source-/Git-Objektfehler und keine Mutation.

## 2. Tatsächliche produktive Konfiguration

| Merkmal | Backend | Frontend |
| --- | --- | --- |
| Appname | lobster-app | lobster-app-2 |
| App-ID | 5eed5e23-2fdc-4966-bb0f-9eaebb54d3d5 | dce9855c-7609-4488-b7b9-54453477d884 |
| Komponente | stepsmatch-backend | stepsmatch-frontend |
| Aktives Deployment | 11366412-a4f2-4969-8d7b-1c762f98ad6d | 7404bb57-d0be-4a84-be36-558bf253a9fa |
| Status / Source | ACTIVE / 913fec775cb59998a4a9cde5d21630a10e06feb9 | ACTIVE / derselbe Commit |
| GitHub | ecily/stepsmatch, branch main, deploy_on_push true | ecily/stepsmatch, branch main, deploy_on_push true |
| Source-Verzeichnis | backend | frontend |
| Build | kein build_command gesetzt; Node-Buildpack/Lockfileinstallation | npm ci && npm run build |
| Run / Output | npm start → node server.js im alten Commit | dist, catchall_document index.html |
| Region / Stack | fra / buildpack-stack=ubuntu-22 | fra / buildpack-stack=ubuntu-22 |
| Ressourcen | apps-s-1vcpu-0.5gb, instance_count1, http_port8080 | Static Site, keine Service-Instanzgröße/Anzahl gesetzt |
| Domains | api.stepsmatch.com PRIMARY | www.stepsmatch.com PRIMARY; stepsmatch.com ALIAS |
| Ingress | / → stepsmatch-backend | / → stepsmatch-frontend; /* → dieselbe Komponente mit rewrite /index.html |
| HTTP-Healthcheck | kein expliziter health_check in gelesener Spec; Plattformdefaults unbekannt | keine Service-HTTP-Healthcheck-Konfiguration |
| Alerts | DEPLOYMENT_FAILED, DOMAIN_FAILED | DEPLOYMENT_FAILED, DOMAIN_FAILED |

**Original-Specs sind weiter über die beiden oben genannten Deployment-IDs lesbar.** `doctl apps get-deployment` liefert jeweils spec; diese entspricht heute JSON-genau der aktuellen App-Spec. Damit sind nicht nur Quellen, sondern auch das unveränderte Baseline-Routing und die ursprünglichen Env-Einträge verfügbar. Die Snapshot-Metadaten sind unabhängig davon lesbar, ob alte Build-Artefakte nativ rollbackfähig sind.

### ENV und Vorrangregeln – nur Namen/ungeheime Werte

- Backend global vorhanden/nicht leer: MONGO_URI, JWT_SECRET, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, EXPO_PROJECT_ID, EXPO_ACCESS_TOKEN, GRAPH_TENANT_ID, GRAPH_CLIENT_ID, GRAPH_CLIENT_SECRET. Diese Werte nicht dokumentieren, auch dann nicht, wenn eine Spec sie fälschlich als GENERAL führt.
- Weitere Backend-Globals: VITE_API_BASE_URL=`https://lobster-app-ie9a5.ondigitalocean.app/api`; APK_TARGET_URL=`https://stepsmatch.fra1.digitaloceanspaces.com/StepsMatchV2.apk`; DEBUG_OFFER_POLLER=1, PUSH_POLLER_INTERVAL_MS=15000, PUSH_LAST_LOCATION_MAX_AGE_MS=600000, PUSH_ENFORCE_PROJECT_SCOPE=1, PUSH_GRACE_MINUTES=0, EXPO_PUSH_CHANNEL_ID=offers-v2; PAIR_COOLDOWN_MS, MIN_PUSH_INTERVAL_MS, GRAPH_SENDER_USER und GRAPH_RECIPIENT_EMAIL vorhanden. Doppelte DEBUG_OFFER_POLLER-Einträge unverändert erhalten.
- Backend-Komponenten-Env überschreibt teilweise globale Einträge: MONGO_URI, JWT_SECRE, DEBUG_OFFER_POLLER, EXPO_ACCESS_TOKEN, EXPO_PROJECT_ID. Der korrekt benannte globale JWT_SECRET bleibt vorhanden. Die Komponentenwerte haben RUN_AND_BUILD_TIME; einige sensible Werte sind dort GENERAL. Recovery muss Vorrang/Scopes/Typen erhalten, nicht im selben Zug „bereinigen“.
- Frontend global: VITE_API_BASE_URL auf historischen DO-API-Host, VITE_GOOGLE_MAPS_API_KEY und VITE_GOOGLE_MAPS_MAP_ID vorhanden. Komponenten-Env mit denselben Namen hat BUILD_TIME; globale Einträge RUN_AND_BUILD_TIME. Schlüsselwerte nicht übernommen. Die kanonische Webdomain verwendet im Code zusätzlich den API-Subdomain-Fallback.
- DIAG_READ_TOKEN/Resend-Konfiguration und APK_FILE_PATH/APK_SHA256 sind nicht Bestandteil der heutigen Baseline-Spec. Für die alte Source werden keine neuen privaten APK-Variablen benötigt; sie verwendet den alten APK_TARGET_URL-Redirect.

Für Recovery zwingend: Original-Spec pro App mit Regions-/Ressourcen-/Routing-/Domain-/Build-/Run-/Source-/Env-Scopes erhalten, Secrets im selben DO-App-Kontext beibehalten, Source-Ref gezielt ändern und Auto-Deploy ausschalten. Keine Specs mit reduzierten Env-Listen neu erfinden, keine Secrets als Klartext in Runbooks/Git exportieren.

## 3. Tatsächlich unterstützte Verfahren

| Verfahren | Bewertung |
| --- | --- |
| Native Wiederherstellung alter Deployments | DEPLOY-001 belegt die phase-final-Ablehnung. Hier nicht erneut ausgeführt; nicht erforderlich für den neuen Rückweg. |
| create-deployment aus aktueller App | CLI vorhanden; baut die aktuell konfigurierte Source neu. Kein in dieser CLI nachgewiesener --commit-Schalter. Allein ungeeignet, um nach main-Update gezielt913fec7 zu wählen. --force-rebuild ersetzt keine Revision-Pinnung. |
| Spec-Update ohne --update-sources | Laut CLI/Dokumentation standardmäßig kein Abruf neuer Source-Versionen. Für reine Steuerung wie Auto-Deploy-Halt nutzbar; nicht als Nachweis des Recovery-Commits verwenden. |
| Spec-Update mit fester Git-Branch und --update-sources | Unterstützt; github.branch und deploy_on_push in offizieller Spec dokumentiert und bestehend in beiden Apps verwendet. Gewählter Rückweg. Keine Annahme eines beliebigen Commit-Pickers im UI. |
| Spezifikation eines SHA als vermeintlicher Branch | Nicht verwendet; `branch` ist dokumentiert als Branchname. Statt unbestätigter SHA-Semantik wird ein normaler Branch explizit auf den alten SHA gesetzt. |
| Neue Apps/Containerregistry | Nicht nötig; bestehende App-IDs/Ressourcen werden wiederverwendet. |

Offizielle Referenzen: [App-Spec](https://docs.digitalocean.com/products/app-platform/reference/app-spec/), [Source Repository](https://docs.digitalocean.com/products/app-platform/how-to/manage-source-repo/), [doctl apps update](https://docs.digitalocean.com/reference/doctl/reference/apps/update/), [doctl apps propose](https://docs.digitalocean.com/reference/doctl/reference/apps/propose/). Lokale CLI1.168.0 unterstützt update --spec - --update-sources; kein Upgrade vorgenommen.

### Live validierte Recovery-Proposals, keine Änderung

Aus jeder aktuellen Original-Spec im Speicher eine Kopie gebildet; ausschließlich github.branch=`recovery/stepsmatch-913fec7` und deploy_on_push=false verändert. `doctl apps propose --app APP_ID --spec - -o json` akzeptiert beide Vorschläge. Kein update/create-deployment ausgeführt. Ausgabe auf Annahme/Branch/Metadaten reduziert; keine Spec-/Secret-Werte gedruckt oder gespeichert.

Das belegt Schema/Proposal-Annahme im vorhandenen App-Kontext, **nicht** das spätere Klonen eines heute noch nicht existierenden Recovery-Branches, nicht die effektive app:update-Schreibberechtigung und nicht den Cloud-Runtime-Erfolg. Tatsächliches Update bleibt wegen Read-only-Grenze ungeprüft.

## 4. Nachweismatrix

| Einstufung | Was konkret belegt ist |
| --- | --- |
| VERIFIZIERT | alter Commit/Git-Tree lokal und als GitHub-main vorhanden; frische isolierte npm-ci-Installationen; Frontend-Lint/Build; Backend25Tests/Syntax/nativebcrypt; alte APK aus Git und Build identisch; Original-Specs abrufbar und gleich aktueller Konfiguration; Recovery-Proposals für beide Apps akzeptiert; unabhängige IDs/Domains/Source-Verzeichnisse; Produktion nach Prüfung unverändert |
| PLAUSIBEL | Recovery-Branch nach separater Freigabe veröffentlichen, alte Specs mit diesem Ref in denselben Apps neu deployen; Ressourcen/Secrets/Buildpfade erhalten; Backend und Frontend getrennt zurückführen; Voraussetzungen für internes alternatives Release-Gate ausreichend |
| UNGEPRÜFT | echte Git-Ref-Anlage einschließlich serverseitiger Branchregeln, tatsächliches app:update, Cloud-Linux-Rebuild und alte Runtime nach Umschaltung, spätere Secret-Gültigkeit/Quoten/Netzwerke; kein Rollback-/Failoverlauf ausgeführt |

`git push --dry-run origin 913fec775cb59998a4a9cde5d21630a10e06feb9:refs/heads/recovery/stepsmatch-913fec7` meldete den vorgeschlagenen neuen Branch erfolgreich. **Dry-run, keine Ref-Anlage/kein Datenpush.** Nachfolgendes ls-remote bestätigt: Recovery-Branch nicht vorhanden, main unverändert913fec7. Das ist ein Auth-/Transport-Dry-run, keine Behauptung, Schreibrechte/Branchregeln seien durch einen echten Push getestet.

## 5. Vorbereitungs- und Release-Runbook – erst in freigegebenem Folgeauftrag ausführen

Alle folgenden Schreibkommandos sind **nicht ausgeführt**. Keine automatische Fortsetzung dieses Read-only-Auftrags. Quellen: OLD=`913fec775cb59998a4a9cde5d21630a10e06feb9`, NEW=`a94d6d9a69421b49b09fc4094a0e2001290ac4e7`. Spätere lokale Dokumentationscommits nicht versehentlich als Produktrelease pushen.

1. Freigegebenen Release-SHA und beide Ausgangsdeployment-IDs erneut prüfen. Original-Specs via get-deployment abrufen und in einem geschützten Prozess bzw. geeigneter Secretablage vorhalten; nicht nach Git, in Terminalausgaben oder ungeschützte JSON-Reports kopieren. Nur die beiden Sourcefelder verändern. Bleibt nicht geklärt, ob die verwendete App-Spec vollständig ist, vor Produktveröffentlichung abbrechen.
2. **Recovery-Ref zuerst** erstellen, ohne main zu verändern. Dabei gilt: existiert er bereits mit anderem SHA, abbrechen; niemals erzwingen/überschreiben.

```bash
OLD=913fec775cb59998a4a9cde5d21630a10e06feb9
REF=refs/heads/recovery/stepsmatch-913fec7
git ls-remote origin "$REF"
# Nur wenn der Ref fehlt; bei vorhandenem Ref zuerst SHA auf OLD prüfen:
git push origin "$OLD:$REF"
git ls-remote origin "$REF"
# Ausgabe muss exakt OLD und REF enthalten. Sonst kein Produktrelease.
```

3. Branch für Recovery unverändert lassen: nicht weiterentwickeln, nicht verschieben/löschen, kein Force-Push. Beide Proposals mit nun existierendem Ref erneut prüfen. Kann die Ref-Anlage/Verifikation oder App-Spec-Annahme nicht erfolgreich abgeschlossen werden, **NO-GO vor Veröffentlichung**, kein weiterer allgemeiner Audit nötig.
4. Zum kontrollierten Release Auto-Deploy **beider Apps** vor dem main-Update über vollständige Specs auf false setzen, ohne --update-sources. Auch ein solches Spec-Update kann ein Konfigurationsdeployment auslösen: auf Abschluss warten und Source913fec7 bestätigen. Kein Hauptbranch-Update, solange eine App versehentlich eine andere Revision verwendet oder Steuerungsupdate fehlgeschlagen ist.
5. Erst danach exakt NEW auf main pushen: `git push origin a94d6d9a69421b49b09fc4094a0e2001290ac4e7:refs/heads/main`. ls-remote muss exakt NEW bestätigen. Kein Force-Push, keine neuen Produktcommits.
6. Backend-Spec (main, deploy_on_push=false) mit `doctl apps update BACKEND_ID --spec - --update-sources --format ID` aktualisieren. ACTIVE und Source-Commit exakt NEW abwarten. Health/Offers/Session401/APK401, Konfiguration und optional lesende autorisierte APK-Strecke prüfen; keine Testeranlage/-Zustimmung simulieren.
7. Erst nach bestandenem Backend-Gate Frontend analog aktualisieren. ACTIVE/SourceNEW und Website/Assets/NDA-Verknüpfung/Downloadroute prüfen; alter Public-APK-Link darf keine APK mehr ausgeben. Bei Fehlschlag keine weiteren Rollforwardversuche, Recovery des betroffenen Teils unten.
8. Auto-Deploy während der Abnahme aus lassen. Nach bewusster Freigabe kann es bei beiden Apps wieder auf main/true gesetzt werden; vorher prüfen, dass main weiterhin exakt den freigegebenen Stand enthält. Jede erneute Speccodeänderung/Deploymentaktivität beobachten. Kein neues main-Update als vermeintlich reiner Dokumentationspush während der Abnahme.

So ist Backend-zuerst technisch steuerbar, ohne dass zwei parallele main-Webhooks die Reihenfolge bestimmen. Keine neue App oder kostenpflichtige Ressource nötig; normale Build-/Bandwidth-/Betriebsabhängigkeiten bleiben.

## 6. Source-Recovery-Runbook bei fehlgeschlagenem Release

### Auslöser und Reihenfolge

- Bei fehlgeschlagenem Backend-Deploy bleibt üblicherweise das alte aktive Deployment erreichbar; tatsächlichen Status prüfen, nicht unterstellen. Frontend-Rollforward nicht starten.
- Ist BackendNEW aktiv, aber Health/API/privater Dateizugriff kritisch defekt: Backend aus OLD neu deployen; danach Frontend zurückführen, falls es bereits aktualisiert wurde. Appübergreifende Umschaltung ist nicht atomar, eine kurze inkompatible Phase ist möglich.
- Bei reinem Frontendfehler mit nachweislich gesundem Backend nur Frontend recovern, sofern der gewählte Mischstand geprüft ist; andernfalls konsistent beide auf OLD. Keine unnötige Rückführung des gesunden Backendteils. Keine zusätzlichen Produktfunktionen implementieren.
- Laufende Release-Deployments zuerst statusabhängig stoppen/auslaufen lassen und keine parallelen neuen Deployments erzeugen. Ein fehlgeschlagener Recovery-Build ist Abbruchgrund für weitere automatische Versuche: letzten gesunden aktiven Teil erhalten, Logs ohne Secrets auswerten, Betreiber informieren.

### Konkreter Spec-/Sourcewechsel

Vor jedem Recovery Ref-SHA und Repo prüfen. Nicht main zurücksetzen/force-pushen; main darf NEW enthalten, weil die wiederhergestellten Apps auf den festen Recovery-Branch mit deploy_on_push=false zeigen.

Die folgende Bash-Pipeline ist ein konkretes **zukünftiges** Ausführungsverfahren; Python und doctl sind lokal vorhanden. Spec/Secrets gehen nur zwischen Prozessen durch stdin/stdout-Pipes, nicht als Argumentwerte oder Reportdateien. Kein Shell-Tracing/tee verwenden. Die Ausgabe des Updates auf ID begrenzen. Nach jedem Update tatsächliche Source/Sicherheit/Status prüfen, bevor die andere App geändert wird.

```bash
set -euo pipefail
set +x
BACKEND_APP=5eed5e23-2fdc-4966-bb0f-9eaebb54d3d5
BACKEND_BASE=11366412-a4f2-4969-8d7b-1c762f98ad6d

doctl apps get-deployment "$BACKEND_APP" "$BACKEND_BASE" -o json \
  | python -c 'import json,sys; d=json.load(sys.stdin); d=d[0] if isinstance(d,list) else d; s=d["spec"]; c=s["services"][0]; assert c["name"]=="stepsmatch-backend" and c["github"]["repo"]=="ecily/stepsmatch"; c["github"]["branch"]="recovery/stepsmatch-913fec7"; c["github"]["deploy_on_push"]=False; print(json.dumps(s))' \
  | doctl apps update "$BACKEND_APP" --spec - --update-sources --format ID

# Danach ACTIVE/SourceOLD und Backend-Smokes prüfen; erst dann weiter:
FRONTEND_APP=dce9855c-7609-4488-b7b9-54453477d884
FRONTEND_BASE=7404bb57-d0be-4a84-be36-558bf253a9fa

doctl apps get-deployment "$FRONTEND_APP" "$FRONTEND_BASE" -o json \
  | python -c 'import json,sys; d=json.load(sys.stdin); d=d[0] if isinstance(d,list) else d; s=d["spec"]; c=s["static_sites"][0]; assert c["name"]=="stepsmatch-frontend" and c["github"]["repo"]=="ecily/stepsmatch"; c["github"]["branch"]="recovery/stepsmatch-913fec7"; c["github"]["deploy_on_push"]=False; print(json.dumps(s))' \
  | doctl apps update "$FRONTEND_APP" --spec - --update-sources --format ID
```

**Vor der Pipeline Pflicht:** `git ls-remote origin refs/heads/recovery/stepsmatch-913fec7` muss OLD ergeben; ist die Ausgabe leer/abweichend, Pipeline nicht starten. Das Runbook setzt keine nicht bestätigte „Commit auswählen“-Schaltfläche voraus. --update-sources fordert tatsächlich neue Sourceauflösung an; eine Specänderung ohne dieses Flag reicht nicht als Recoverybeweis.

### Erfolgskriterien nach Recovery

- Beide benötigten Apps ACTIVE, keine hängen gebliebenen Releasejobs; Deployment.services/static_sites.source_commit_hash muss **exakt OLD** sein, nicht lediglich ein grüner Status.
- Repo ecily/stepsmatch, Recovery-Branch, deploy_on_push=false, unveränderte Domains/Ressourcen/Routing/Env-Scopes. Keine Reaktivierung von main-Auto-Deploy während eines wiederhergestellten Zustands.
- Backend `/api/health`, `/_readyz`, `/ping`, `/offers`, Kategorien/Subkategorien lesend wie Baseline, MongoDB-Anbindung ohne manuelle Writes bestätigen. Keine /validate-/accept-Aufrufe und keine Mail/Pushsimulation.
- Frontend Shell/Assets/Legal-/Tester-Routen und tatsächliche Frontend-Komponenten per Deployment-/Bundleabgleich prüfen. Keine Bitidentität zu historisch kompilierten JS-Namen verlangen: OS/ENV können Buildhashes beeinflussen.
- Alte APK aus Git vorhanden; falls der bewusst wiederhergestellte historische Public-Link ausgeliefert wird, Hash3555278…04ec0c prüfen. **Wichtig:** OLD hat alte NDA-Sicherheitsmängel, öffentlichen APK-Link und den bereits defekten Spaces-Redirect. Recovery stellt exakt den bisherigen Baselinezustand wieder her, nicht den neuen korrekten NDA→APK-Ablauf. Dies ist ein befristeter Verfügbarkeitsfallback, kein Security-Rollbackversprechen.
- Kein Schema-/Datenreset. Zwischenzeitlich legitime neue Tester-/NDA-Daten erhalten; keine Keys rotieren/löschen. Dienste starten wieder ihren normalen vorhandenen Pollerbetrieb; das ist nicht gleichbedeutend mit einem auditseitigen DB-Schreibtest.

## 7. Erneuter Rollforward

Ursache gezielt klären, korrigierten Stand separat freigeben oder den unveränderten ursprünglichen Kandidaten erneut freigeben. Beide Apps zunächst weiter auf Recovery-Ref/AutoDeployfalse halten. Dann je App kontrolliert Source-Branch wieder main (oder einen ausdrücklich freigegebenen Release-Branch) plus --update-sources; Backend zuerst, SourceSHA/Smokes bestätigen, danach Frontend. Nicht bloß deploy_on_push=true setzen und hoffen, dass die richtige Revision aktiv wird. Main darf währenddessen nur den freigegebenen SHA führen. Recovery-Branch für erneute Notfälle erhalten.

## 8. Restrisiken und reale Grenzen

- Echter Recovery-/app:update-/Cloud-Linux-Lauf bleibt UNGEPRÜFT. Erfolgreiche lokale Windows-Builds und Proposal ersetzen ihn nicht. Unterschiedliche native Linux-Binaries/Buildpack-Ressourcen oder spätere Dependency-/Registryausfälle können einen Cloud-Rebuild verhindern.
- Aktuelle Secrets/Runtimekonfiguration vorhanden; zukünftige Gültigkeit externer Graph/FCM/Cloudinary/Atlas-Zugänge lässt sich aus Git allein nicht wiederherstellen. Eine Region-/Registry-/GitHub-/Atlas-Störung kann Recovery gleicher Infrastruktur blockieren. Keine neue HA-Infrastruktur angelegt.
- Spaces-Objektexistenz/ACL weiterhin unbekannt; der alte defekte Redirect bleibt Teil von OLD. Die historische Frontend-APK ist dagegen vollständig in Git, somit kein extern verlorenes Binärartefakt für den Baseline-Rebuild.
- GitHub-Dry-run und DO-Proposals sind keine tatsächlichen Schreibtests. Ref-/Policy-/App-update-Probleme werden beim freigegebenen Vorbereitungs-/Steuerungsschritt vor Release erkannt; bei Fehler nicht trotz fehlendem Rückweg veröffentlichen.
- Original-Spec-Snapshots bleiben heute verfügbar; bei späterer Entfernung rechtzeitig eine geeignete geschützte Konfigurationssicherung brauchen. Keine Zugangsdaten-/Specsicherung in diesem Bericht oder Git.
- Auto-Deploy-Risiko **geklärt im Verfahren**, nicht bereits produktiv umgestellt. Prüfen der Spec/Source nach jeder Aktion und mechanisches Ref-Gate sind verbindlich. Über beide Apps gibt es keine atomare Umschaltung.
- Die üblichen Pre-Alpha-/Debug-Signing-/Key-/Authrisiken aus AUDIT-002 bleiben unverändert und sind kein neues Securityprojekt dieses Auftrags.

## 9. Abschluss und Produktionsschutz

Nach allen Prüfungen aktive IDs unverändert11366412…/7404bb57…, Source913fec7, keine laufenden Deployments, Auto-Deploy weiterhin true. Snapshot-Specs gleich aktueller Konfiguration. Recovery-Branch existiert weiterhin nicht; kein echter Push. Keine Migration, APK-Veröffentlichung, Konfigurationsänderung oder Appreparatur.

**Keine weitere allgemeine Auditschleife erforderlich.** Der nächste Auftrag kann ein kontrolliertes Deployment mit vorgeschaltetem Recovery-Ref-/Spec-Gate sein. Das Gate ist für Pre-Alpha operational ausreichend belegt, aber die tatsächliche Recovery wird erst bei einem freigegebenen Lauf als VERIFIZIERT markiert. Dieser Bericht und der Kontext werden ausschließlich lokal committet.
