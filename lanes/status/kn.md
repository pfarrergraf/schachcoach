# Runde 2026-12-30 · c3 (claude): KN.6 Rang 54

Eine Scheibe: `n-turm-umwandlung-schach` vollständig bis Matt belegt.
Rang 49 (`n-turm-frontal`) fehlt weiterhin der Beleg nach `Rd6+ Kc3`
(`4k3/R7/3r4/8/8/2K1P3/8/8 b - - 0 1`), daher Rang 54 vorgezogen.

Der schwarze König greift g7 an, also sofort `g8=Q+`: Die Dame entsteht
mit Schach, Schwarz kann weder sie noch den Bauern schlagen. Gewinnend
sind sonst nur `g8=R+` und `Rb6+` (langsamer, als `auch` geführt). Zäheste
Gegenwehr `Kf6 Kc2 Rc6+ …`: Schwarz gibt Schach, bis der Turm fällt;
1 + 16 Halbzüge bis `Re3#`. Verlockender Fehler `Rb8` (Umwandlungsfeld
decken) hält nach `Kxg7` nur remis, Turm gegen Turm. Ein zweiter
Kandidat `Kd2` steht auf derselben Stellung und fiele der Regel „ein
Fehler je Stellung“ zum Opfer; nicht aufgenommen.

182 Belege unter
`~/.local/share/schachcoach/kurse/tb/serie/n-turm-umwandlung-schach.<sha8>.json`.
4 neue Tablebase-Abfragen (unter `flock netz.lock`, Freigabe kn-tb9),
danach ein Offline-Lauf bytegleich mit 0 Abfragen. Der Lauf schrieb
die Ablage aller Serieneinträge in die echte Ablage; die bisher nur
unter `/tmp/schachcoach-kurse` liegenden Ränge 47 bis 53 sind damit
ebenfalls dort (Ablage-Test: 0 übersprungen). Plan-Datei 220292 Bytes;
Größenentscheidung bleibt beim Integrator.

## Prüfung

- `node --test tests/*.test.mjs`: 2071/2071 grün, 0 übersprungen.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- Logs: `/tmp/kn-54-gate.log`, `/tmp/kn-54-check.log`, `/tmp/kn-54-own.log`.

Keine Shared Files geändert. KN.6 bleibt offen, die Serie läuft bis 60.

## Nächster Schritt

KN.6 Rang 55 `n-turm-verbundene-bauern` (dann 56): Netzabfragen für
Rang 27 bis 60 sind erlaubt (flock, Tool pausiert selbst). Rang 49
`n-turm-frontal` (Remis, Schwarz verteidigt) kann jetzt ebenfalls online
geholt werden: SERIENGEGNER für die Frontalverteidigung anlegen.
Turmtausch-Patch weiterhin erst gemeinsam mit dem KE-Umbau übernehmen.
Zurückgestellte Ränge und Details stehen im Beiblatt.
