# Entwürfe für GitHub

Diese Dateien sind der Vorschlag zu OS.5. Unter diesem Dokumentationspfad aktiviert GitHub weder Vorlagen noch
Prüfläufe. Es wurde nichts unter `.github/` eingerichtet und kein Dienst aufgerufen.

| Entwurf hier | Ziel bei einer späteren Einrichtung durch den Integrator |
| --- | --- |
| `ISSUE_TEMPLATE/fehler.md` | `.github/ISSUE_TEMPLATE/fehler.md` |
| `ISSUE_TEMPLATE/lehrinhalt.md` | `.github/ISSUE_TEMPLATE/lehrinhalt.md` |
| `ISSUE_TEMPLATE/vorschlag.md` | `.github/ISSUE_TEMPLATE/vorschlag.md` |
| `PULL_REQUEST_TEMPLATE.md` | `.github/PULL_REQUEST_TEMPLATE.md` |
| `workflows/pruefen.yml` | `.github/workflows/pruefen.yml` |

Die relativen Verweise in den Vorlagen gelten für diese Zielorte. Die Vorlagen verwenden Markdown und benötigen
keine vorher angelegten Labels. Vertrauliche Meldungen gehören zum Meldeweg in [SECURITY.md](../../../SECURITY.md).

## CI-Entwurf

Der Ablauf prüft Pull Requests sowie Pushes auf `main`. Pfadfilter erfassen JavaScript, JSON, HTML, CSS, SVG,
Web-App-Manifeste, Engine-Dateien und aktive Workflows. Änderungen nur an Markdown, Spurberichten oder diesen
Entwürfen starten ihn nicht. Ein neuer Lauf derselben PR beziehungsweise desselben Zweigs bricht den älteren ab.
Der Job hat höchstens 15 Minuten Zeit und nur Leserechte auf Repository-Inhalte.

Vorgesehen sind ein gehosteter Ubuntu-Runner und Node.js 22. Der npm-Cache richtet sich nach `package.json`;
der aktuelle Repository-Stand enthält keine versionierte `package-lock.json`. Deshalb steht im Entwurf
`npm install --ignore-scripts --no-package-lock --no-audit --no-fund`, nicht `npm ci`. Es werden nur die
festgelegten Entwicklungsabhängigkeiten installiert. Der Download braucht Netz; die beiden anschließenden
Prüfungen brauchen weder Konto noch GPU. Installationsskripte werden nicht ausgeführt. Stockfish wird ausdrücklich
aus dem npm-Paket gewählt, damit die Prüfungen keine lokalen Engine-Caches durchsuchen.

`npm test` und `npm run check` laufen in eigenen Schritten. Auch nach fehlgeschlagenen Tests läuft die
Lektionsprüfung. Bash mit `pipefail` erhält die Fehlercodes trotz Protokollierung mit `tee`. Nur bei einem Fehler
werden die beiden Prüfprotokolle hochgeladen, mit drei Tagen Aufbewahrung. Es gibt keinen Upload des Checkouts,
persönlicher Speicher oder Medien und keinen Veröffentlichungs-Schritt. Auch Protokolle müssen frei von
persönlichen Daten sein; Tests verwenden ausschließlich vorbereitete Beispieldaten.

## Vor der Aktivierung prüfen

1. Der Integrator prüft die vorgeschlagenen Action-Versionen und ersetzt die Versions-Tags durch verifizierte
   Commit-SHAs. Wegen des Netzverbots in OS wurden weder aktuelle Action-Versionen noch GitHub-Ausführung geprüft.
   YAML und Shell-Blöcke werden lokal geprüft; dies ersetzt keinen Lauf auf GitHub.
2. Der Entwurf berücksichtigt die derzeit fehlende Lockdatei. Wird eine Lockdatei eingeführt, Installation auf
   `npm ci --ignore-scripts --no-audit --no-fund` und den Cache-Schlüssel auf `package-lock.json` umstellen.
3. Beide Gates aus [CONTRIBUTING.md](../../../CONTRIBUTING.md) ausführen. Bestehende `check`-Hinweise ohne
   `gambit:true` muss der Integrator klären: Ein erfolgreicher Exitcode allein erfüllt diese Regel nicht.
4. Bei Branch-Schutz beachten: Wegen der Pfadfilter kann ein übersprungener Workflow als erforderliche Prüfung
   ausstehen. Den gefilterten Workflow nicht pauschal für jeden PR voraussetzen; die Integrationsregel dafür
   gesondert festlegen. Nach künftigen Dateiarten oder neuen Gate-Eingaben auch die Pfadfilter ergänzen.

Ein grüner Prüflauf ist keine Freigabe zum Veröffentlichen. Die Einrichtung ist ein eigener Integrationsschritt.
