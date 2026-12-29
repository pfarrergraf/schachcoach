// KE.1: reproduzierbare Auswahl aus der vorhandenen Statistik, ohne Netz oder Engine.
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {Chess} from '../chess.js';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const sha = text => createHash('sha256').update(text).digest('hex');
export const epd = c => c.fen().split(' ').slice(0, 4).join(' ');

// Die ersten fünf sind vorgegeben. Weitere Kandidaten sind erkennbare Familien
// im Umfeld von London, 1.e4 e5 sowie den schwarzen c6/c5-Systemen der App.
// Untervarianten dürfen sich mit ihren Eltern überschneiden; nie Anteile addieren.
export const AUSWAHL = [
  ['london', 'Londoner System', 'w', 'd4 d5 Bf4', 'Das Hauptsystem mit Weiß steht zuerst und wird der Pilotkurs.'],
  ['italienisch', 'Italienische Partie', 'w', 'e4 e5 Nf3 Nc6 Bc4', 'Die offene Weiß-Alternative der App übt Entwicklung und Königsangriff.'],
  ['caro-kann', 'Caro-Kann', 'b', 'e4 c6', 'Die erste schwarze Antwort auf 1.e4 ist das Hauptsystem der App.'],
  ['beschleunigter-drache', 'Beschleunigter Drache', 'b', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6', 'Die sizilianische Erweiterung des schwarzen Repertoires folgt als viertes System.'],
  ['slawisch', 'Slawische Verteidigung', 'b', 'd4 d5 c4 c6', 'Gegen das Damengambit ergänzt Slawisch den schwarzen Aufbau mit c6 und d5.'],
];

export const KANDIDATEN = [
  ['laeuferspiel', 'Läuferspiel', 'b', 'e4 e5 Bc4', 'Der frühe Läuferzug ist die häufigste zusätzliche Familie nach 1.e4 e5 in der Kandidatenliste.'],
  ['philidor', 'Philidor-Verteidigung', 'w', 'e4 e5 Nf3 d6', 'Wer Italienisch mit Weiß vorbereitet, begegnet auch der häufigen Antwort 2…d6.'],
  ['indisch-gegen-london', 'Indische Aufbauten gegen London', 'w', 'd4 Nf6', 'Die häufige Antwort 1…Sf6 verlangt einen London-Aufbau gegen die verschiedenen indischen Systeme.'],
  ['damenbauer-e6', 'Damenbauernspiel mit …e6', 'w', 'd4 e6', 'Gegen 1…e6 bleibt der London-Aufbau möglich und Übergänge müssen erkennbar werden.'],
  ['englund', 'Englund-Gambit', 'w', 'd4 e5', 'Das häufige frühe Gambit unterbricht den üblichen London-Aufbau sofort.'],
  ['modern-gegen-london', 'Moderne Verteidigung gegen London', 'w', 'd4 g6', 'Gegen 1…g6 braucht der London-Spieler einen Plan gegen den fianchettierten Läufer.'],
  ['damenbauer-c6', 'Damenbauernspiel mit …c6', 'w', 'd4 c6', 'Die Antwort 1…c6 kann zu slawischen Stellungen oder London überleiten.'],
  ['altindisch-gegen-london', 'Altindischer Aufbau gegen London', 'w', 'd4 d6', 'Die Antwort 1…d6 verlangt einen London-Plan gegen den verzögerten schwarzen Zentrumsaufbau.'],
  ['benoni', 'Benoni-Verteidigung', 'w', 'd4 c5', 'Gegen das sofortige 1…c5 muss Weiß zuerst die Zentrumsfrage lösen.'],
  ['hollaendisch', 'Holländische Verteidigung', 'w', 'd4 f5', 'Gegen 1…f5 verändert sich der Königsflügelplan des London-Spielers.'],
  ['schottisch', 'Schottische Partie', 'b', 'e4 e5 Nf3 Nc6 d4', 'Bei der schwarzen Alternative 1…e5 ist der frühe Vorstoß d4 besonders häufig.'],
  ['spanisch', 'Spanische Partie', 'b', 'e4 e5 Nf3 Nc6 Bb5', 'Bei der schwarzen Alternative 1…e5 gehört der Läuferdruck auf c6 zu den häufigsten Aufgaben.'],
  ['wien', 'Wiener Partie', 'b', 'e4 e5 Nc3', 'Die häufige weiße Alternative 2.Sc3 braucht bei 1…e5 eine eigene Antwort.'],
  ['mittelgambit', 'Mittelgambit', 'b', 'e4 e5 d4', 'Bei 1…e5 muss Schwarz die sofortige Öffnung des Zentrums behandeln können.'],
  ['russisch', 'Russische Verteidigung', 'w', 'e4 e5 Nf3 Nf6', 'Wer Italienisch mit Weiß vorbereitet, muss auf den Gegenangriff gegen e4 antworten können.'],
  ['koenigsgambit', 'Königsgambit', 'b', 'e4 e5 f4', 'Bei 1…e5 ist das häufige Bauernopfer am Königsflügel eine eigene taktische Aufgabe.'],
  ['vierspringer', 'Vierspringerspiel', 'b', 'e4 e5 Nf3 Nc6 Nc3 Nf6', 'Die symmetrische Entwicklung ist eine häufige Fortsetzung der schwarzen Alternative 1…e5.'],
  ['veresov', 'Damenbauernspiel mit Sc3', 'b', 'd4 d5 Nc3', 'Gegen 1.d4 d5 kann Weiß mit Sc3 statt c4 den Vorstoß e4 vorbereiten.'],
  ['blackmar-diemer', 'Blackmar-Diemer-Gambit', 'b', 'd4 d5 e4', 'Das frühe e4 gegen 1…d5 verlangt eine Antwort außerhalb des Slawisch-Aufbaus.'],
  ['colle', 'Colle-System', 'b', 'd4 d5 Nf3 Nf6 e3', 'Ohne frühes c4 muss Schwarz den Aufbau mit e3 statt des Damengambits behandeln.'],
  ['caro-sf3', 'Caro-Kann mit 2.Sf3', 'b', 'e4 c6 Nf3', 'Der häufige flexible Springerzug gegen Caro-Kann muss vor der Variantenwahl behandelt werden.'],
  ['caro-vorstoss', 'Caro-Kann: Vorstoßvariante', 'b', 'e4 c6 d4 d5 e5', 'Die Raumkette nach e5 bestimmt einen eigenständigen Plan für Schwarz.'],
  ['caro-abtausch', 'Caro-Kann: Abtauschvariante', 'b', 'e4 c6 d4 d5 exd5', 'Der zentrale Abtausch führt zu einer anderen Bauernstruktur als der Vorstoß.'],
  ['caro-klassisch', 'Caro-Kann mit 3.Sc3', 'b', 'e4 c6 d4 d5 Nc3', 'Der Springerzug deckt e4 und führt zu den klassischen Caro-Kann-Strukturen.'],
  ['caro-zweispringer', 'Caro-Kann: Zweispringerangriff', 'b', 'e4 c6 Nc3 d5 Nf3', 'Die Entwicklung beider Springer stellt andere Fragen als das sofortige d4.'],
  ['caro-fantasy', 'Caro-Kann: Fantasy-Variante', 'b', 'e4 c6 d4 d5 f3', 'Der Zug f3 stützt e4 und erfordert eine konkrete schwarze Zentrumsantwort.'],
  ['slawisch-abtausch', 'Slawisch: Abtauschvariante', 'b', 'd4 d5 c4 c6 cxd5', 'Der frühe Abtausch nimmt Slawisch seine übliche zentrale Spannung.'],
  ['sizilianisch-geschlossen', 'Geschlossener Sizilianer', 'b', 'e4 c5 Nc3', 'Die Antwort 2.Sc3 verhindert zunächst den offenen Drachen-Aufbau.'],
  ['alapin', 'Alapin-Variante', 'b', 'e4 c5 c3', 'Der Zug c3 plant d4 und braucht eine Antwort vor dem Drachen-Aufbau.'],
  ['rossolimo', 'Rossolimo-Variante', 'b', 'e4 c5 Nf3 Nc6 Bb5', 'Der Läuferzug gegen c6 weicht direkt vom offenen Drachen ab.'],
  ['morra', 'Morra-Gambit', 'b', 'e4 c5 d4 cxd4 c3', 'Das Bauernopfer führt vor dem Drachen-Aufbau in eine eigene taktische Struktur.'],
  ['grand-prix', 'Grand-Prix-Angriff', 'b', 'e4 c5 Nc3 Nc6 f4', 'Der frühe Königsflügelvorstoß ist eine weitere Alternative zum offenen Sizilianer.'],
];

// KE.2 London-Pilot: ausschließlich Tatsachen aus drei Explorer-PGN, keine fremden Kommentare.
const LONDON = {
  "abgerufen": "2026-12-29",
  "gewaehlt": "yh8eWsbQ",
  "explorer": [
    {
      "url": "https://explorer.lichess.ovh/masters?play=d2d4,g8f6,c1f4,d7d5,e2e3,c7c5,g1f3,b8c6,b1d2,c5d4,e3d4,c8f5,c2c3,e7e6,f4g3,f8d6&topGames=15",
      "sha256": "db40ef57af45aee940e81e537c955a5bb66b03997d48f6d7ddb9ecd3eab06e0a",
      "weiss": 0,
      "remis": 4,
      "schwarz": 3,
      "topGames": [
        "UEAXK1oN",
        "btDBzfYm",
        "PlFY8HJo",
        "AyIPuRiW",
        "KMwLLoay",
        "bXXQNBeO",
        "FbWV32sC"
      ]
    },
    {
      "url": "https://explorer.lichess.ovh/masters?play=d2d4,g8f6,c1f4,d7d5,e2e3,c7c5,g1f3,b8c6,b1d2,c5d4,e3d4,c8f5&topGames=15",
      "sha256": "5ab6c4ba1632782559c460dd9883da9fde4e6ee6dcdb5bb6bcfad86a102ad552",
      "weiss": 137,
      "remis": 175,
      "schwarz": 94,
      "topGames": [
        "yh8eWsbQ",
        "HbiFIIf3",
        "ak70CJFF",
        "tcZZ2aP4",
        "Z3VMQkkX",
        "ZMuBkS0f",
        "gvRCRLMM",
        "olNvpH3J",
        "RbcvFyoM",
        "oOFeB6RC",
        "dj5ruY98",
        "INwfpzXv",
        "0Lvl5uwZ",
        "qixBbJ8F",
        "rpDoKOra"
      ]
    }
  ],
  "kandidaten": [
    {
      "id": "yh8eWsbQ",
      "weiss": "Ding Liren",
      "schwarz": "Nepomniachtchi, I.",
      "turnier": "WCh 2023",
      "ort": "Astana KAZ",
      "datum": "2023.04.16",
      "runde": "6.1",
      "ergebnis": "1-0",
      "url": "https://explorer.lichess.ovh/masters/pgn/yh8eWsbQ",
      "pgnSha256": "f40a185da75c29f52693c40d06da059b583808b8d10c927b8891d3f3a72cc1c2",
      "z": "d4 Nf6 Nf3 d5 Bf4 c5 e3 Nc6 Nbd2 cxd4 exd4 Bf5 c3 e6 Bb5 Bd6 Bxd6 Qxd6 O-O O-O Re1 h6 Ne5 Ne7 a4 a6 Bf1 Nd7 Nxd7 Qxd7 a5 Qc7 Qf3 Rfc8 Ra3 Bg6 Nb3 Nc6 Qg3 Qe7 h4 Re8 Nc5 e5 Rb3 Nxa5 Rxe5 Qf6 Ra3 Nc4 Bxc4 dxc4 h5 Bc2 Nxb7 Qb6 Nd6 Rxe5 Qxe5 Qxb2 Ra5 Kh7 Rc5 Qc1+ Kh2 f6 Qg3 a5 Nxc4 a4 Ne3 Bb1 Rc7 Rg8 Nd5 Kh8 Ra7 a3 Ne7 Rf8 d5 a2 Qc7 Kh7 Ng6 Rg8 Qf7",
      "wahl": "Gewählt: gemeinsame Buchstellung bis 7…e6 per Zugumstellung; 8.Lb5 statt 8.Lg3. Vollständiger Weißsieg über 44 Züge mit Se5, Turmschwenk über a3 und Königsangriff."
    },
    {
      "id": "Z3VMQkkX",
      "weiss": "Kramnik, V.",
      "schwarz": "Sjugirov, S.",
      "turnier": "Qatar Masters Open 2015",
      "ort": "Doha QAT",
      "datum": "2015.12.28",
      "runde": "8.2",
      "ergebnis": "1-0",
      "url": "https://explorer.lichess.ovh/masters/pgn/Z3VMQkkX",
      "pgnSha256": "dbe1411abadd9f746e8520d9d766d1526800ab8e5f9fe20953352eebee3eb674",
      "z": "Nf3 d5 d4 Nf6 Bf4 c5 e3 Nc6 Nbd2 cxd4 exd4 Bf5 c3 e6 Qb3 Qc8 Nh4 Bg6 Nxg6 hxg6 Bd3 Nh5 Be3 Bd6 O-O-O a6 Kb1 b5 Qc2 Na5 Nf3 Nc4 Bc1 Qc7 Ng5 Nf4 Bf1 O-O-O a4 Qb7 axb5 axb5 b3 Na5 Qa2 Nc6 g3 Nh5 Bd3 Kb8 Qe2 Na7 Bd2 Rc8 Kb2 Rc6 Ra1 Rf8 Ra2 Ra6 Rxa6 Qxa6 Ra1 Qb7 b4 Nf6 Ra5 Bc7 Bf4 Bxf4 gxf4 Qc7 Bxb5 Qxf4 Nf3 Ne4 Ne5 Rh8 Nc6+ Nxc6 Bxc6 Nxc3 Kxc3 Rh3+ Kc2 Qxd4 Qb5+ Kc7 Qb7+ Kd6 Qb8+ Ke7 Qa7+ Qxa7 Rxa7+ Kd6 Ba4 Rh4 Kb3 Rh3+ Kb2 Rh4 Rd7+ Ke5 Ka3 Kd4 Rxf7 Rxh2 b5 Kc5 Rc7+",
      "wahl": "Reserve: gleiche Buchstellung bis 7…e6 per Zugumstellung, dann 8.Db3 statt 8.Lg3. Weiß gewinnt erst im 56. Zug; lange Rochade und Endspiel weichen vom gewählten Angriffsaufbau ab."
    },
    {
      "id": "ZMuBkS0f",
      "weiss": "Erigaisi, Arjun",
      "schwarz": "Le, Quang Liem",
      "turnier": "56th Biel GM Rapid 2023",
      "ort": "Biel SUI",
      "datum": "2023.07.16",
      "runde": "4.1",
      "ergebnis": "1-0",
      "url": "https://explorer.lichess.ovh/masters/pgn/ZMuBkS0f",
      "pgnSha256": "8a5edf94dca39f7effe5fc4d55a4a07b3bea6a108ae91aada9ba77dc66b4421c",
      "z": "d4 Nf6 Bf4 d5 e3 c5 Nf3 Nc6 Nbd2 cxd4 exd4 Bf5 Bb5 Qb6 c4 dxc4 a4 e6 Nxc4 Bb4+ Bd2 Bxd2+ Qxd2 Qc7 Qb4 O-O-O Bxc6 Qxc6 O-O Nd5 Qb3 Kb8 Rac1 f6 Nce5 Qb6 Qxb6 Nxb6 Nf7 Nxa4 b3 Nb6 Rfe1 g5 h4 g4 Nh2 Nd5 Nf1 Nb4 Nxh8 Rxh8 Rc4 a5 Ne3 Bd3 Rc5 b6 Rh5 Rc8 Nxg4 Rc3 Rxe6 Ka7 Nxf6 Rxb3 Nd7 Nc2 Re7 Rb1+ Kh2 Bg6 Nc5+ Kb8 Rd5",
      "wahl": "Reserve: erste zwölf Halbzüge exakt wie london-h, dann 7.Lb5 statt 7.c3. Weiß gewinnt im 38. Zug; frühes c4 und Damentausch verlassen den c3-Aufbau früher."
    }
  ]
};

export function londonPilot() {
  const linien = read('linien.json');
  const buch = JSON.parse(linien).systeme.find(s => s.id === 'london').linien.find(l => l.id === 'london-h');
  const b = new Chess(), buchStellungen = buch.z.split(' ').map(m => { b.move(m); return epd(b); });
  const kandidaten = LONDON.kandidaten.map(k => {
    const c = new Chess();
    let gemeinsamBis = 0;
    const stellungen = k.z.split(' ').map((san, i) => {
      if (c.move(san).san !== san) throw Error(`Nicht kanonischer Meisterzug: ${k.id}: ${san}`);
      if (epd(c) === buchStellungen[i]) gemeinsamBis = i + 1;
      return {at: i + 1, fen: c.fen(), epd: epd(c), h: 'M', quelle: k.id};
    });
    return {...k, halbzuege: stellungen.length, buchGemeinsamBis: gemeinsamBis,
      buchAbweichung: {at: gemeinsamBis + 1, buch: buch.z.split(' ')[gemeinsamBis],
        partie: k.z.split(' ')[gemeinsamBis]}, stellungen};
  });
  const k = kandidaten.find(k => k.id === LONDON.gewaehlt);
  return {stand: 'meisterfolge-ungeprueft', abgerufen: LONDON.abgerufen,
    explorer: LONDON.explorer, kandidaten: kandidaten.map(({stellungen, ...rest}) => rest),
    quelle: k.id, buch: {datei: 'linien.json', sha256: sha(linien), id: buch.id, z: buch.z},
    z: k.z, h: 'M'.repeat(k.halbzuege),
    start: {fen: new Chess().fen(), epd: epd(new Chess())}, stellungen: k.stellungen,
    ende: {art: 'partieende', ergebnis: k.ergebnis, matt: new Chess(k.stellungen.at(-1).fen).isCheckmate()},
    offen: ['KE.3: Tiefe 22/26, Verluste, Zeichen und beste Verteidigungen.',
      'KE.4: Häufige Abweichungen und gerechnete Fragestellungen.']};
}

function pilotDokument(p) {
  return `## London-Pilot KE.2

Nur das Zuggerüst des Piloten liegt vor. KE.2 bleibt für die übrigen 19 Kurse offen.
KE.3 und KE.4 sind noch offen; keine Stellung trägt bereits eine Engine-Abnahme.
Abrufdatum: ${p.abgerufen}. Zwischenstände und rohe Antworten liegen nur unter \`/tmp/ke-*\`.
Sechs lesende Explorer-Abfragen, nacheinander mit mindestens einer Sekunde Abstand;
keine Anmeldung, kein Schlüssel, kein 429. Die erste orientierende Aufbauabfrage wird
nicht als Buchvergleich verwendet; danach zwei gezielte Stellungsabfragen und drei PGN.
Der Generator benötigt kein Netz; die ausgewerteten Tatsachen sind im Skript festgehalten.

Die genaue Buchstellung nach 8…Ld6 enthält im Explorer sieben Partien:
0 Weißsiege, 4 Remis, 3 Schwarzsiege. Deshalb wird der frühere gemeinsame Aufbau verglichen.
Die Stellung nach 6…Lf5 enthält 137 Weißsiege, 175 Remis und 94 Schwarzsiege.
Das sind Meisterdaten zur Kandidatensuche, keine Häufigkeiten für 1200–1499.
URLs, Antwort-Hashes, Ergebniszahlen und Kennungen der angezeigten Top-Partien stehen im JSON.
Die drei Kandidaten sind eine gezielte Auswahl aus diesen Top-Partien, keine Vollsuche.

| Kennung / PGN | Weiß – Schwarz | Turnier, Ort, Datum | Halbzüge | Vergleich / Wahl |
| --- | --- | --- | ---: | --- |
${p.kandidaten.map(k => `| [${k.id}](${k.url}) | ${k.weiss} – ${k.schwarz} | ${k.turnier}, ${k.ort}, ${k.datum} | ${k.halbzuege} | ${k.wahl} |`).join('\n')}

Gewählt: \`${p.quelle}\`. Die Originalzugfolge bleibt erhalten, auch ihre Zugumstellung:
Ding spielt 2.Sf3 und 3.Lf4; die Buchlinie spielt 2.Lf4 und 4.Sf3.
Nach vier vollen Zügen und erneut bis 7…e6 sind die Stellungen identisch.
8.Lb5 weicht von 8.Lg3 im Buch ab; ab hier wird kein Buchanschluss behauptet.
Alle ${p.stellungen.length} Halbzüge stammen aus derselben belegten Meisterpartie und tragen \`M\`.
\`B\` wird nicht zusätzlich behauptet; der Buchvergleich steht separat je Kandidat.
Je Halbzug stehen SAN (in \`z\`), FEN, EPD, Halbzugnummer und Quellenkennung im Plan.
Der Start ist gesondert erfasst, damit KE.3 auch den ersten Zug bewerten kann.
Die Folge geht bis 44.Df7 und Ergebnis 1–0, kein Matt auf dem Brett.
Das Ergebnis belegt den Partiegewinn, keine erzwungene Gewinnführung jedes einzelnen Zugs.

\`hauptfilm.stand = meisterfolge-ungeprueft\`: noch keine Werte, Zeichen oder Lehrtexte.
KE.3 kann alle 88 Stellungen einschließlich Start aus \`hauptfilm\` übernehmen.
\`node tools/kurs-linien.mjs [--check]\` erzeugt beziehungsweise prüft auch den Piloten offline.
\`node --test tests/kurs-plan-e*.mjs\` prüft Kandidaten, Zugumstellungen und Herkunft.
`;
}

export function erstelle(humanText = read('human.json'), namenText = read('openings.json')) {
  const human = JSON.parse(humanText), namen = JSON.parse(namenText);
  const start = epd(new Chess()), gesamt = human[start][0];
  function eintrag([id, name, seite, z, grund]) {
    const c = new Chess();
    let ecoQuelle, ecoKern;
    for (const san of z.split(' ')) {
      if (c.move(san).san !== san) throw Error(`Nicht kanonischer Zug: ${id}: ${san}`);
      const key = epd(c).split(' ').slice(0, 3).join(' ');
      if (namen[key]) { ecoQuelle = namen[key]; ecoKern = epd(c); }
    }
    const kern = epd(c), n = human[kern]?.[0];
    if (!Number.isInteger(n) || n <= 0) throw Error(`Keine Häufigkeit: ${id}`);
    if (!/^[A-E]\d\d /.test(ecoQuelle)) throw Error(`Keine ECO-Quelle: ${id}`);
    return {id: `e-${id}`, name, eco: ecoQuelle.slice(0, 3), seite,
      kern, z, n, anteil: n / gesamt, grund, ecoQuelle, ecoKern};
  }
  const kandidaten = KANDIDATEN.map(eintrag).sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
  const kurse = [...AUSWAHL.map(eintrag), ...kandidaten.slice(0, 15)]
    .map((k, i) => ({rang: i + 1, ...k}));
  kurse[0].hauptfilm = londonPilot();
  return {v: 1, stand: 'auswahl', quelle: {datei: 'human.json', sha256: sha(humanText),
    ecoDatei: 'openings.json', ecoSha256: sha(namenText), start, gesamt,
    wertung: [1200, 1499], bezug: 'Stellungsbesuche in den ersten 16 Halbzügen geteilt durch Ausgangspartien',
    genauigkeit: 'Näherung an Partienanteile; wiederholte Stellungsbesuche sind nicht deduplizierbar.'},
    auswahl: {vorrang: AUSWAHL.map(k => `e-${k[0]}`),
      regel: 'Danach die 15 größten n im dokumentierten Kandidatenkreis; keine weltweite Top-20-Liste.',
      kandidaten}, kurse};
}

const prozent = n => (100 * n).toLocaleString('de-DE', {minimumFractionDigits: 3, maximumFractionDigits: 3}) + ' %';
const zahl = n => n.toLocaleString('de-DE');
export function dokument(plan) {
  return `# Die 20 Eröffnungen – Auswahl KE.1

Die ersten fünf Kurse folgen der vorgegebenen Reihenfolge des App-Repertoires.
Danach folgen die 15 häufigsten Kernstellungen aus dem unten abgegrenzten Kandidatenkreis.
Die Kennungen bleiben für die späteren Hauptfolgen und Kursdateien stabil.
Dies ist die Auswahl, noch kein Drehbuch und noch keine Engine-Abnahme.

## Messung und Grenzen

Quelle ist ausschließlich \`human.json\`: ${zahl(plan.quelle.gesamt)} Ausgangspartien,
beide Spieler 1200–1499, Blitz/Rapid/Classical, ohne Bullet.
Die Erzeugung in \`tools/human.py\` zählt Stellungsbesuche in den ersten 16 Halbzügen.
Das Dateiformat ist \`EPD: [Anzahl, [[SAN, bedingter Zuganteil, Wert], …]]\`.
Für jeden Kurs gilt \`anteil = human[kern][0] / human[start][0]\`.
Die JSON-Datei enthält Zähler, Nenner, ungerundeten Anteil und SHA-256 der Quellen.
Es werden keine gerundeten Zuganteile entlang einer Folge multipliziert.

Die Zahl ist ein näherungsweiser Anteil der Partien, die genau die Kernstellung erreichen.
Zugumstellungen sind in derselben EPD enthalten, andere Stellungen derselben Eröffnungsfamilie nicht.
Die aggregierten Daten erlauben keine Deduplizierung wiederholter Besuche innerhalb einer Partie.
Daher ist die Zahl streng genommen Stellungsbesuche pro Ausgangspartie, kein exakt deduplizierter Partienanteil.
Kursanteile überschneiden sich, etwa Caro-Kann und Caro-Kann mit 2.Sf3, und dürfen nicht addiert werden.
Die vorgegebene Kernstellung des beschleunigten Drachen liegt später als die von Caro-Kann;
der direkte Vergleich misst die Reichweite dieser konkreten Kerne, nicht die Gesamtgröße der Familien.
Die Stichprobe ist ein Ausschnitt der Lichess-Datenbank November 2026 und keine allgemeine Häufigkeitsgarantie.

Die Seite bezeichnet die Farbe des Lernenden.
Mit Weiß werden London und die vorhandene Alternative Italienisch berücksichtigt.
Mit Schwarz gehören Caro-Kann, Slawisch und der spätere Drache zum Repertoire.
Zusätzlich wird der im Auftrag genannte Kontext 1.e4 e5 als schwarze Alternative berücksichtigt.
Eine schwarze Antwort auf Spanisch oder Schottisch verlangt also die bewusste Wahl 1…e5.
Frühe Abweichungen wie 1…Sf6 und 1…e6 gegen London bilden eigene Familien;
sie werden nicht als vollständige indische oder französische Theoriekurse ausgegeben.
Die London-Kernstellung ist die Variante nach 1.d4 d5 2.Lf4, nicht die Summe aller London-Aufbauten.

ECO wird aus \`openings.json\` übernommen: die letzte benannte Stellung auf der Kernfolge.
Fehlt der genaue Kern dort, wird die belegte übergeordnete Familie verwendet
(etwa B10 nach 1.e4 c6 für Caro-Kann mit 2.Sf3).
Die vollständige dortige Bezeichnung steht als \`ecoQuelle\` im JSON.
\`ecoKern\` benennt die zugehörige Stellung.
Bewusst verständlichere Kursnamen ändern den ECO-Code nicht.

## Reihenfolge

| Rang | Kennung | Eröffnung | ECO | Du | Besuche | Anteil | Begründung |
| ---: | --- | --- | --- | --- | ---: | ---: | --- |
${plan.kurse.map(k => `| ${k.rang} | ${k.id} | ${k.name} | ${k.eco} | ${k.seite === 'w' ? 'Weiß' : 'Schwarz'} | ${zahl(k.n)} | ${prozent(k.anteil)} | ${k.grund} |`).join('\n')}

Die legalen SAN-Folgen zur Kernstellung stehen je Eintrag unter \`z\`, die EPD unter \`kern\`.
Die ersten fünf sind gesetzt; Rang 6–20 ist absteigend nach beobachteter Anzahl geordnet.

## Abgegrenzter Kandidatenkreis für Rang 6–20

Berücksichtigt werden frühe schwarze Antworten auf 1.d4 im London-Umfeld,
die benannten Familien nach 1.e4 e5, weiße Alternativen zum Damengambit nach 1.d4 d5
und die häufigen eigenständigen Familien gegen Caro-Kann, Slawisch und den Drachen.
Es ist keine globale Rangliste aller ECO-Stellungen: Eine solche Liste würde
Elternstellungen und beliebig viele Zugumstellungen derselben Eröffnung nebeneinander zählen.
Die Kandidaten sind deshalb explizit in \`tools/kurs-linien.mjs\` festgelegt.
Noch kleinere Antworten innerhalb eines Kurses werden später als Abweichungen in KE.4 behandelt.
Das gilt insbesondere für Caro-Kann-Abtausch und den Slawisch-Abtausch;
ihre niedrigere absolute Reichweite macht sie nicht unwichtig innerhalb ihres jeweiligen Systems.

| Kandidat | Kernfolge (SAN) | Besuche | Anteil | Auswahl |
| --- | --- | ---: | ---: | --- |
${plan.auswahl.kandidaten.map(k => `| ${k.name} | ${k.z} | ${zahl(k.n)} | ${prozent(k.anteil)} | ${plan.kurse.some(x => x.id === k.id) ? 'ja' : 'spätere Abweichung / Reserve'} |`).join('\n')}

## Reproduzieren

\`node tools/kurs-linien.mjs\` erzeugt Plan und diese Tabelle ohne Netz und ohne Engine.
\`node tools/kurs-linien.mjs --check\` prüft beide Dateien ohne Schreibzugriff.
\`node --test tests/kurs-plan-e.test.mjs\` prüft Legalität, Herkunft der Häufigkeiten,
ECO, Rangfolge und die vollständige Reproduzierbarkeit.
${pilotDokument(plan.kurse[0].hauptfilm).trimEnd()}
`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.slice(2).some(a => a !== '--check')) throw Error('Aufruf: node tools/kurs-linien.mjs [--check]');
  const plan = erstelle();
  const dateien = {'kurse/plan/eroeffnungen.json': JSON.stringify(plan, null, 2) + '\n',
    'docs/meisterkurse/eroeffnungen.md': dokument(plan)};
  for (const [name, text] of Object.entries(dateien)) {
    if (process.argv.includes('--check')) {
      if (read(name) !== text) throw Error(`Nicht aktuell: ${name}`);
    } else writeFileSync(new URL(name, root), text);
  }
  console.log(`KE.1: ${plan.kurse.length} Kurse, ${plan.auswahl.kandidaten.length} weitere Kandidaten, ${plan.quelle.gesamt} Ausgangspartien.`);
}
