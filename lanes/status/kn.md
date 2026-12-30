# Spur kn – KN.6 Rang 60 (Randbauer abschneiden) belegt

In dieser Runde war das Netz zur Lichess-Tablebase offen (Abfragen unter
`flock …/netz.lock`, je eine halbe Sekunde Abstand über das Werkzeug).
Damit ist Rang 60 `n-randbauer-abschneiden` abgeschlossen:

- Vorführfolge `a6 Ke7 a7 Kd6 a8=Q`, König bleibt auf b6, danach
  14 Halbzüge bis `Qe7#` (`ende: umwandlung`).
- Ein Fehler: nach `a6 Ke7 a7 Kd6 Ka6 Kc7` gewinnen nur `a8=Q`/`a8=R`;
  `Kb5` gibt b7 frei, `Kb7` → remis laut Tablebase. Widerlegung bewusst
  nur `Kb7` (`n:1`), sonst nennt die Sortierung `a8=B+` als Remiszug.
- Ablage `serie/n-randbauer-abschneiden.08d6122e.json`, 217 Belege,
  in der gemeinsamen Ablage `~/.local/share/schachcoach/kurse/tb/serie/`.
- 5 neue Tablebase-Abfragen (3 Prüfung, 2 Serienlauf); zwei Offline-Läufe
  bytegleich; Diff in `kurse/plan/endspiele.json` betrifft nur Rang 60.
- Regressionstest `KN.6 Randbauer abschneiden` in
  `tests/kurs-plan-n-tb.test.mjs`; Doku-Abschnitt in
  `docs/meisterkurse/endspiele.md`.

Spur-Gate im Worktree: `node --test tests/*.test.mjs` 2162 bestanden,
0 Fehler, 1 Skip; `node tools/check.mjs` „alles in Ordnung (3 Hinweise)
144 Lektionen“.

Turmtausch-Eintrag unverändert (Patch nur gemeinsam mit KE).
KN.1-Paket 5 bleibt zurückgestellt.

## Nächster Schritt

Rang 31 (Ra6+) oder Rang 49 (Rd6+) abschließen. Netz zuerst mit einer
einzelnen Abfrage unter `flock` testen; ist es offen, die fehlenden
Stellungen aus /tmp/kn-fehlt.txt selbst holen (über das Werkzeug, nicht
parallel). Ist es gesperrt, unter `waits_on` an KAI melden. Weitere
offene Kandidaten: 25/33/34/37/39. Rang 37 nicht mit Rb2 oder reinem
Turmmatt abschließen. Turmtausch-Patch nur gemeinsam mit KE übernehmen.
