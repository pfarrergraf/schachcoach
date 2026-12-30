// KE.1: reproduzierbare Auswahl aus der vorhandenen Statistik, ohne Netz oder Engine.
import {readFileSync, writeFileSync, existsSync, mkdirSync, renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve, dirname, isAbsolute} from 'node:path';
import {Chess} from '../chess.js';
import {LESSONS as LONDON_LESSONS} from '../lessons/london.js';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const sha = text => createHash('sha256').update(text).digest('hex');
export const epd = c => c.fen().split(' ').slice(0, 4).join(' ');

// KE.3: Prozentpunkte wie in den Filmprüfungen, keine Gewinnwahrscheinlichkeit
// aus dem Partieergebnis. Mattwerte folgen tools/engine.mjs.
export const aussicht = cp => 100 / (1 + Math.exp(-.00368208 * cp));
export const verlust = (vor, nach, seite) => Math.max(0,
  (seite === 'w' ? 1 : -1) * (aussicht(vor) - aussicht(nach)));
export const zugzeichen = v => v >= 15 ? '??' : v >= 10 ? '?' : v >= 5 ? '?!' : '';
export const rechenQuelle = p => sha(JSON.stringify({z: p.z, start: p.start.fen, buch: p.buch}));

export function sanFolge(fen, uci) {
  const c = new Chess(fen);
  return uci.map(m => c.move({from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4]}).san);
}

const material = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};
const rest = c => c.board().flat().filter(p => p && p.type !== 'p' && p.type !== 'k')
  .reduce((n, p) => n + material[p.type], 0);

// Konservativer Opferfilter: angebotene Figur kann legal genommen werden oder
// der folgende Gegenzug nimmt mehr Material als der gespielte Zug gewinnt.
// Das ist ein Anlass zur Vertiefung, noch keine Behauptung über ein Opfer.
export function schluessel(p, werte = []) {
  const z = p.z.split(' '), fen = [p.start.fen, ...p.stellungen.map(s => s.fen)];
  const gr = Array.from({length: fen.length}, () => []);
  const mark = (i, grund) => { if (!gr[i].includes(grund)) gr[i].push(grund); };
  const ab = p.kandidaten.find(k => k.id === p.quelle).buchAbweichung.at;
  mark(ab - 1, 'buchabweichung'); mark(ab, 'nach-buchabweichung');
  zugGruende(z, fen, werte, mark);
  return gr;
}

// Opfer, Materialübergang, Verlust ab 5 und Mattabschluss; gemeinsam für London und Serie.
function zugGruende(z, fen, werte, mark) {
  z.forEach((san, i) => {
    const c = new Chess(fen[i]), m = c.move(san);
    const angebot = m.piece !== 'p' && c.moves({verbose: true}).some(a => a.to === m.to && a.captured);
    const antwort = z[i + 1] ? new Chess(fen[i + 1]).move(z[i + 1]) : null;
    if (angebot || material[antwort?.captured] > (material[m.captured] || 0)) {
      mark(i, 'opfer-kandidat'); mark(i + 1, 'nach-opfer-kandidat');
    }
    if (rest(new Chess(fen[i])) > 26 && rest(c) <= 26) {
      mark(i, 'materialuebergang'); mark(i + 1, 'nach-materialuebergang');
    }
    if (werte[i] && werte[i + 1] && verlust(werte[i].cp, werte[i + 1].cp, m.color) >= 5) {
      mark(i, 'verlust-ab-5'); mark(i + 1, 'nach-verlust-ab-5');
    }
  });
  if (Math.abs(werte.at(-1)?.cp) > 9000) mark(z.length, 'mattabschluss');
}

export function londonSchluss(p, r) {
  const s = r.stellungen.at(-1);
  if (Math.abs(s.cp) <= 9000) return undefined;
  // MultiPV hat hier mehrere gleich lange Mattverteidigungen. Bei gleichem
  // Wert zeigen wir das vom Integrator gewünschte Damenschach; der originale
  // Engine-Rang und alle gleichwertigen Anfänge bleiben sichtbar.
  const rang = s.varianten.findIndex(v => v.cp === s.cp && v.z[0] === 'Qf4+');
  const w = s.varianten[Math.max(0, rang)];
  const verteidigung = new Chess(s.fen), z = w.z;
  z.forEach(m => verteidigung.move(m));
  if (!verteidigung.isCheckmate()) throw Error('Mattabschluss der Engine fehlt');
  // Nur eine Drohung: Schwarz ist tatsächlich am Zug. Der Seitenwechsel
  // darf weder als Partiehalbzug noch als erzwungene Antwort erscheinen.
  const fen = s.fen.replace(' b ', ' w '), c = new Chess(fen);
  const drohung = ['Qxg8+', 'Kxg8', 'Ra8+', 'Kf7', 'Rf8#'];
  drohung.forEach(m => { if (c.move(m).san !== m) throw Error('Mattdrohung passt nicht'); });
  if (!c.isCheckmate()) throw Error('Drohung endet nicht matt');
  const neben = new Chess(fen);
  drohung.slice(0, 3).forEach(m => neben.move(m));
  if (neben.moves().sort().join(' ') !== 'Kf7 Kh7') throw Error('Antworten auf Ra8+ geändert');
  ['Kh7', 'Rh8#'].forEach(m => neben.move(m));
  if (!neben.isCheckmate()) throw Error('Zweite Mattdrohung passt nicht');
  return {ab: s.at, fen: s.fen, h: 'E', t: s.t, cp: s.cp,
    art: 'engine-nach-aufgabe', partieEndetBei: p.ende.art,
    drohung: {fen, annahme: 'Weiß am Zug ohne schwarzen Verteidigungszug; keine Partieabfolge.',
      z: drohung, h: 'E'.repeat(drohung.length), abzweige: [{at: 3, z: ['Kh7', 'Rh8#'], h: 'EE'}]},
    besteVerteidigung: {z, h: 'E'.repeat(z.length), rang: Math.max(0, rang) + 1,
      gleichwertigeAnfaenge: s.varianten.filter(v => v.cp === s.cp).map(v => v.z[0]),
      mattIn: (10000 - Math.abs(s.cp)) / 10}};
}

function bewerteZeilen(fen, lines, depth, multi) {
  const c = new Chess(fen), anzahl = Math.min(multi, c.moves().length);
  if (lines.length !== anzahl || lines.some(l => l.depth < depth || !Number.isFinite(l.cp) || !l.pv.length)) {
    throw Error(`Unvollständige Engine-Antwort bei Tiefe ${depth}: ${fen}`);
  }
  return {cp: (c.turn() === 'w' ? 1 : -1) * lines[0].cp || 0, t: depth,
    varianten: lines.map(l => ({cp: (c.turn() === 'w' ? 1 : -1) * l.cp || 0,
      t: l.depth, z: sanFolge(fen, l.pv)}))};
}

export function pruefeRechnung(p, r) {
  if (r.v !== 1 || r.quelle !== rechenQuelle(p) || r.tiefe !== 22 || r.schluesseltiefe !== 26 ||
      r.multi !== 3 || !Number.isInteger(r.threads) || r.threads < 1 || r.threads > 8 ||
      !r.engine?.name || !/^[a-f0-9]{64}$/.test(r.engine.sha256)) throw Error('Unpassende Rechenherkunft');
  const fen = [p.start.fen, ...p.stellungen.map(s => s.fen)], z = p.z.split(' ');
  if (r.stellungen.length !== fen.length) throw Error('Rechnung unvollständig');
  const gr = schluessel(p, r.stellungen);
  for (const [i, s] of r.stellungen.entries()) {
    const c = new Chess(fen[i]), deep = s.gruende.length > 0;
    if (s.at !== i || s.fen !== fen[i] || !Number.isFinite(s.cp) || s.t < (deep ? 26 : 22) ||
        gr[i].some(g => !s.gruende.includes(g)) || s.varianten.length !== Math.min(deep ? 3 : 1, c.moves().length)) {
      throw Error(`Ungültige Rechenstellung ${i}`);
    }
    const zugmenge = new Set();
    for (const v of s.varianten) {
      const b = new Chess(s.fen);
      if (v.t < s.t || !Number.isFinite(v.cp) || !v.z.length || zugmenge.has(v.z[0])) throw Error(`Ungültige PV ${i}`);
      zugmenge.add(v.z[0]);
      v.z.forEach(m => { if (b.move(m).san !== m) throw Error(`Ungültige SAN-PV ${i}`); });
    }
    const richtung = c.turn() === 'w' ? 1 : -1;
    if (s.varianten.some((v, j) => j && richtung * v.cp > richtung * s.varianten[j - 1].cp)) throw Error(`MultiPV-Rang ${i}`);
    if (s.bester !== s.varianten[0].z[0] || s.cp !== s.varianten[0].cp) throw Error(`Bester Zug ${i}`);
    if (i < z.length) {
      const v = verlust(s.cp, r.stellungen[i + 1].cp, c.turn());
      if (s.gespielt !== z[i] || Math.abs(s.verlust - v) > 1e-9 || s.zeichen !== zugzeichen(v)) throw Error(`Verlust ${i}`);
      if (s.nach !== r.stellungen[i + 1].cp || s.seite !== c.turn()) throw Error(`Wendepunkt ${i}`);
      if (v >= 5 && (JSON.stringify(s.besteVerteidigung) !== JSON.stringify(s.varianten[0].z) ||
          JSON.stringify(s.widerlegung) !== JSON.stringify(r.stellungen[i + 1].varianten[0].z))) throw Error(`Verteidigung ${i}`);
    }
  }
  for (const b of r.buchvergleich) {
    const s = r.stellungen[b.at], c = new Chess(s.fen);
    c.move(b.buch);
    if (b.fen !== c.fen() || b.bester !== s.bester || b.t < s.t || !b.folge.length || !Number.isFinite(b.cp) ||
        Math.abs(b.abstand - verlust(s.cp, b.cp, new Chess(s.fen).turn())) > 1e-9) throw Error('Buchvergleich ungültig');
    const pv = new Chess(b.fen); b.folge.forEach(m => pv.move(m));
  }
  const b = new Chess(), buch = new Map();
  for (const m of p.buch.z.split(' ')) { buch.set(epd(b), m); b.move(m); }
  const erwartet = r.stellungen.filter(s => buch.has(epd(new Chess(s.fen))) && buch.get(epd(new Chess(s.fen))) !== s.bester);
  if (erwartet.length !== r.buchvergleich.length || erwartet.some((s, i) =>
    r.buchvergleich[i].at !== s.at || r.buchvergleich[i].buch !== buch.get(epd(new Chess(s.fen))))) throw Error('Buchvergleich unvollständig');
  if (JSON.stringify(r.schluss) !== JSON.stringify(londonSchluss(p, r))) throw Error('Mattabschluss ungültig');
  return r;
}

// Ein Cacheeintrag je vollständiger Suche. Abbruch verliert höchstens die aktive
// Stellung. Der Pfad muss extern sein; kein Rückfall auf geschützte Enginepfade.
export async function rechnePilot(p, cacheDatei, {analyse, engine, threads = 8, fortschritt = console.log}) {
  const rootPath = resolve(fileURLToPath(root));
  if (!isAbsolute(cacheDatei) || resolve(cacheDatei).startsWith(rootPath + '/') ||
      !Number.isInteger(threads) || threads < 1 || threads > 8) {
    throw Error('Externe Cachedatei und höchstens acht Threads erforderlich');
  }
  const kopf = {v: 1, quelle: rechenQuelle(p), engine, threads, tiefe: 22, schluesseltiefe: 26, multi: 3};
  const cache = existsSync(cacheDatei) ? JSON.parse(readFileSync(cacheDatei, 'utf8')) : {...kopf, k: {}};
  for (const k of Object.keys(kopf)) if (JSON.stringify(cache[k]) !== JSON.stringify(kopf[k])) throw Error(`Cache passt nicht: ${k}`);
  mkdirSync(dirname(cacheDatei), {recursive: true});
  async function suche(fen, depth = 22, multi = 1) {
    const k = `${depth}|${multi}|${fen}`;
    if (!cache.k[k]) {
      cache.k[k] = bewerteZeilen(fen, await analyse(fen, {depth, multi}), depth, multi);
      writeFileSync(cacheDatei + '.tmp', JSON.stringify(cache) + '\n');
      renameSync(cacheDatei + '.tmp', cacheDatei);
      fortschritt(`KE.3: ${Object.keys(cache.k).length} Suchen gespeichert; Tiefe ${depth}, MultiPV ${multi}`);
    }
    return cache.k[k];
  }
  const fen = [p.start.fen, ...p.stellungen.map(s => s.fen)], werte = [];
  for (const f of fen) werte.push(await suche(f));
  const gruende = fen.map(() => []);
  // Vertiefung kann einen weiteren Fehler sichtbar machen. Bis zum Fixpunkt
  // nachziehen; bereits vertiefte Stellungen niemals wieder herabstufen.
  for (;;) {
    const neu = schluessel(p, werte); let geaendert = false;
    for (let i = 0; i < fen.length; i++) {
      for (const g of neu[i]) if (!gruende[i].includes(g)) gruende[i].push(g);
      if (gruende[i].length && werte[i].t < 26) {
        werte[i] = await suche(fen[i], 26, 3); geaendert = true;
      }
    }
    if (!geaendert) break;
  }
  const z = p.z.split(' '), stellungen = werte.map((w, i) => {
    const s = {at: i, fen: fen[i], ...w, bester: w.varianten[0].z[0], gruende: gruende[i]};
    if (i < z.length) {
      s.gespielt = z[i]; s.nach = werte[i + 1].cp; s.seite = new Chess(fen[i]).turn();
      s.verlust = verlust(w.cp, s.nach, s.seite);
      s.zeichen = zugzeichen(s.verlust);
      if (s.verlust >= 5) { s.besteVerteidigung = w.varianten[0].z; s.widerlegung = werte[i + 1].varianten[0].z; }
    }
    return s;
  });
  const b = new Chess(), buch = new Map();
  for (const m of p.buch.z.split(' ')) { buch.set(epd(b), m); b.move(m); }
  const buchvergleich = [];
  for (const s of stellungen) {
    const c = new Chess(s.fen), m = buch.get(epd(c));
    if (!m || m === s.bester) continue;
    const seite = c.turn(); c.move(m);
    const w = await suche(c.fen(), s.t, s.gruende.length ? 3 : 1);
    buchvergleich.push({at: s.at, buch: m, bester: s.bester, fen: c.fen(), cp: w.cp, t: w.t,
      abstand: verlust(s.cp, w.cp, seite), folge: w.varianten[0].z});
  }
  const r = {...kopf, stellungen, buchvergleich};
  const schluss = londonSchluss(p, r);
  if (schluss) r.schluss = schluss;
  return pruefeRechnung(p, r);
}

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
  // Gleiche Stellung nach 7…e6; die Originalpartie bleibt beim Kandidaten.
  const z = [...buch.z.split(' ').slice(0, 14), ...k.z.split(' ').slice(14)];
  const c = new Chess();
  const stellungen = z.map((san, i) => {
    c.move(san);
    return {at: i + 1, fen: c.fen(), epd: epd(c), h: i < 14 ? 'B' : 'M',
      quelle: i < 14 ? buch.id : k.id};
  });
  if (stellungen[13].epd !== k.stellungen[13].epd) throw Error('Buchzugumstellung passt nicht');
  return {stand: 'meisterfolge-ungeprueft', abgerufen: LONDON.abgerufen,
    explorer: LONDON.explorer, kandidaten: kandidaten.map(({stellungen, ...rest}) => rest),
    quelle: k.id, buch: {datei: 'linien.json', sha256: sha(linien), id: buch.id, z: buch.z},
    z: z.join(' '), h: 'B'.repeat(14) + 'M'.repeat(k.halbzuege - 14),
    zugumstellung: {bis: 14, buch: buch.id, partie: k.id, original: k.z.split(' ').slice(0, 14).join(' '),
      gemeinsam: stellungen[13].epd},
    start: {fen: new Chess().fen(), epd: epd(new Chess())}, stellungen,
    ende: {art: 'partieende', ergebnis: k.ergebnis, matt: new Chess(k.stellungen.at(-1).fen).isCheckmate()},
    offen: ['KE.3: Tiefe 22/26, Verluste, Zeichen und beste Verteidigungen.',
      'KE.4: Häufige Abweichungen und gerechnete Fragestellungen.']};
}

function pilotDokument(p, gerechnet = false) {
  return `## London-Pilot KE.2

Nur das Zuggerüst des Piloten liegt vor. KE.2 bleibt für die übrigen 19 Kurse offen.
${gerechnet ? 'Die London-Rechnung KE.3, Fallen und Muster KE.5 sowie Abweichungen und Fragen KE.4 liegen separat vor (siehe unten).' : 'KE.3 und KE.4 sind noch offen; keine Stellung trägt bereits eine Engine-Abnahme.'}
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

Gewählt: \`${p.quelle}\`. Die Originalzugfolge bleibt beim Kandidaten erhalten:
Ding spielt 2.Sf3 und 3.Lf4; die Buchlinie spielt 2.Lf4 und 4.Sf3.
Im Hauptfilm stammen die ersten 14 Halbzüge aus london-h (B); danach folgt die Partie (M).
Die gemeinsame Stellung nach 7…e6 ist legal geprüft; zugumstellung nennt die originale Reihenfolge.
8.Lb5 weicht von 8.Lg3 im Buch ab; ab hier wird kein Buchanschluss behauptet.
Die restlichen ${p.stellungen.length - 14} Halbzüge stammen aus derselben belegten Meisterpartie.
Der Buchvergleich der unveränderten Kandidaten bleibt separat erhalten.
Je Halbzug stehen SAN (in \`z\`), FEN, EPD, Halbzugnummer und Quellenkennung im Plan.
Der Start ist gesondert erfasst, damit KE.3 auch den ersten Zug bewerten kann.
Die Folge geht bis 44.Df7 und Ergebnis 1–0, kein Matt auf dem Brett.
Das Ergebnis belegt den Partiegewinn, keine erzwungene Gewinnführung jedes einzelnen Zugs.

\`hauptfilm.stand = meisterfolge-ungeprueft\`: im Meistergerüst keine Werte, Zeichen oder Lehrtexte.
${gerechnet ? 'Die separate Rechnung übernimmt alle 88 Stellungen einschließlich Start.' : 'KE.3 kann alle 88 Stellungen einschließlich Start aus `hauptfilm` übernehmen.'}
\`node tools/kurs-linien.mjs [--check]\` erzeugt beziehungsweise prüft auch den Piloten offline.
\`node --test tests/kurs-plan-e*.mjs\` prüft Kandidaten, Zugumstellungen und Herkunft.
`;
}

// KE.5: identische Unterrichtsstellungen für Film und das Muster von Spur mu.
// Die Musterkennung wird erst nach Eingang der fremden Liste verbunden.
export function londonZusatzStellungen() {
  const rezepte = [
    {id: 'london-greek', at: 20, stellt: 'w', stellen: 'h4', fehler: 'Bb7'},
    {id: 'london-queen-trap', at: 13, stellt: 'b', stellen: 'Bf5', fehler: 'Qxf5'},
  ];
  return rezepte.map(r => {
    const l = LONDON_LESSONS.find(l => l.id === r.id);
    const z = l.line.map(m => typeof m === 'string' ? m : Array.isArray(m) ? m[0] : m.m).slice(0, r.at);
    const c = new Chess(); z.forEach(m => c.move(m));
    const vor = c.fen(); c.move(r.stellen); const gestellt = c.fen(); c.move(r.fehler);
    return {...r, z, vor, gestellt, fehlerFen: c.fen()};
  });
}

export function fehlzugStatistik(fen, zug, human) {
  const key = epd(new Chess(fen)), daten = human[key], n = daten?.[0] || 0;
  const m = daten?.[1].find(m => m[0] === zug);
  return {datei: 'human.json', epd: key, zug, n,
    status: !daten ? 'stellung-nicht-erfasst' : n < 100 ? 'unter-100' : !m ? 'zug-nicht-erfasst' : 'belegt',
    ...(n >= 100 && m ? {anteil: m[1]} : {})};
}

export function londonZusatz(r, human, p = londonPilot()) {
  if (r.v !== 1 || r.threads !== 8 || r.tiefe !== 26 || !r.engine?.name || !/^[a-f0-9]{64}$/.test(r.engine?.sha256) ||
      r.lektionenSha256 !== sha(read('lessons/london.js'))) throw Error('Zusatzrechnung: Herkunft passt nicht');
  const benutzt = new Set();
  function wert(fen, multi) {
    const s = r.stellungen.find(s => s.fen === fen && s.varianten.length === multi);
    if (!s || s.t !== 26 || !Number.isFinite(s.cp) || s.cp !== s.varianten[0].cp) throw Error('Zusatzrechnung fehlt');
    benutzt.add(s);
    const sign = new Chess(fen).turn() === 'w' ? 1 : -1;
    const starts = new Set();
    for (const [i, v] of s.varianten.entries()) {
      if (v.t < 26 || !Number.isFinite(v.cp) || !v.z.length || starts.has(v.z[0]) ||
          i && sign * v.cp > sign * s.varianten[i - 1].cp) throw Error('Zusatz-PV ungültig');
      starts.add(v.z[0]);
      const c = new Chess(fen);
      v.z.forEach(m => { if (c.move(m).san !== m) throw Error('Zusatz-SAN ungültig'); });
    }
    return s;
  }
  const folge = s => ({fen: s.fen, cp: s.cp, t: s.t, z: s.varianten[0].z, h: 'E'.repeat(s.varianten[0].z.length)});
  const fallen = londonZusatzStellungen().map(f => {
    const vor = wert(f.vor, 3), gestellt = wert(f.gestellt, 3), fehler = wert(f.fehlerFen, 3);
    const anderer = vor.varianten.find(v => v.z[0] !== f.stellen);
    const abstand = verlust(anderer.cp, gestellt.cp, f.stellt), schwelle = 5;
    return {id: f.id, art: f.stellt === 'w' ? 'stellen' : 'meiden', seite: f.stellt,
      quelle: {datei: 'lessons/london.js', id: f.id, at: f.at, h: 'B'.repeat(f.z.length)},
      z: f.z, fen: f.vor, epd: epd(new Chess(f.vor)), stellen: f.stellen,
      gestellt: {fen: f.gestellt, epd: epd(new Chess(f.gestellt)), at: f.at + 1},
      fehler: f.fehler, haeufigkeit: fehlzugStatistik(f.gestellt, f.fehler, human),
      verlust: verlust(gestellt.cp, fehler.cp, new Chess(f.gestellt).turn()),
      strafe: folge(fehler), verteidigung: folge(gestellt),
      gesund: {cp: gestellt.cp, t: gestellt.t, besterAnderer: anderer.z[0],
        andererCp: anderer.cp, andererT: anderer.t, andererFolge: anderer.z,
        abstand, schwelle, einheit: 'Prozentpunkte Gewinnaussicht', erfuellt: abstand <= schwelle}};
  });
  const g = londonZusatzStellungen()[0], nein = new Chess(g.vor), ja = new Chess(g.fehlerFen);
  nein.move('Bxh7+'); ja.move('Bxh7+');
  const negative = wert(nein.fen(), 1), positive = wert(ja.fen(), 1);
  const muster = [
    {geht: false, fen: g.vor, at: g.at, vor: wert(g.vor, 3), nach: negative},
    {geht: true, fen: g.fehlerFen, at: g.at + 2, vor: wert(g.fehlerFen, 3), nach: positive},
  ].map(m => ({id: null, kennungVorschlag: 'm-griechisches-geschenk', zuordnung: 'mu-ausstehend',
    ort: {art: 'falle', id: g.id, at: m.at}, fen: m.fen, epd: epd(new Chess(m.fen)),
    zug: 'Bxh7+', geht: m.geht, cp: m.vor.cp, nach: m.nach.cp, t: 26,
    verlust: verlust(m.vor.cp, m.nach.cp, 'w'), antwort: folge(m.nach)}));
  if (muster[0].verlust < 5 || muster[0].nach >= 0 || muster[1].verlust >= 5 || muster[1].nach <= 0) {
    throw Error('Lxh7+-Vergleich bestätigt sich nicht');
  }
  if (benutzt.size !== r.stellungen.length) throw Error('Unbenutzte Zusatzrechnung');
  const k = p.kandidaten.find(k => k.id === p.quelle);
  const partie = {id: k.id, weiss: k.weiss, schwarz: k.schwarz, ort: k.ort, turnier: k.turnier,
    jahr: Number(k.datum.slice(0, 4)), datum: k.datum, ergebnis: k.ergebnis, adresse: k.url,
    pgnSha256: k.pgnSha256, z: k.z, halbzuege: k.halbzuege, legalGeprueft: true};
  const stat = [
    {art: 'kern', epd: p.stellungen[2].epd, ort: {art: 'hauptfilm', at: 3}},
    {art: 'weggabelung', epd: p.stellungen[2].epd, ort: {art: 'hauptfilm', at: 3}},
    ...fallen.map(f => ({art: 'falle', epd: f.gestellt.epd, ort: {art: 'falle', id: f.id, at: f.gestellt.at}})),
  ];
  const abschnitte = [
    {id: 'buchaufbau', von: 0, bis: 14, stufe: 1400},
    {id: 'entwicklung', von: 14, bis: 30, stufe: 1400},
    {id: 'manoever', von: 30, bis: 40, stufe: 1800},
    {id: 'mittelspiel', von: 40, bis: 64, stufe: 1800},
    {id: 'verwertung', von: 64, bis: 87, stufe: 2200},
  ].map(a => ({...a, vertiefung: a.stufe > 1400}));
  return {rechnungZusatz: r, fallen, muster, partie, stat, abschnitte};
}

export async function rechneLondonZusatz(cacheDatei, {analyse, engine, fortschritt = console.log}) {
  const rootPath = resolve(fileURLToPath(root));
  if (!isAbsolute(cacheDatei) || resolve(cacheDatei).startsWith(rootPath + '/')) throw Error('Externer Cache erforderlich');
  const kopf = {v: 1, engine, threads: 8, tiefe: 26, lektionenSha256: sha(read('lessons/london.js'))};
  const cache = existsSync(cacheDatei) ? JSON.parse(readFileSync(cacheDatei, 'utf8')) : {...kopf, k: {}};
  for (const k of Object.keys(kopf)) if (JSON.stringify(cache[k]) !== JSON.stringify(kopf[k])) throw Error(`Zusatzcache passt nicht: ${k}`);
  mkdirSync(dirname(cacheDatei), {recursive: true});
  const stellungen = [];
  async function suche(fen, multi) {
    const key = `26|${multi}|${fen}`;
    if (!cache.k[key]) {
      cache.k[key] = {fen, ...bewerteZeilen(fen, await analyse(fen, {depth: 26, multi}), 26, multi)};
      writeFileSync(cacheDatei + '.tmp', JSON.stringify(cache) + '\n');
      renameSync(cacheDatei + '.tmp', cacheDatei);
      fortschritt(`KE.5: ${Object.keys(cache.k).length} Suchen gespeichert`);
    }
    stellungen.push(cache.k[key]);
  }
  for (const f of londonZusatzStellungen()) {
    await suche(f.vor, 3);
    if (f.id === 'london-greek') { const c = new Chess(f.vor); c.move('Bxh7+'); await suche(c.fen(), 1); }
    await suche(f.gestellt, 3);
    await suche(f.fehlerFen, 3);
    if (f.id === 'london-greek') { const c = new Chess(f.fehlerFen); c.move('Bxh7+'); await suche(c.fen(), 1); }
  }
  return {...kopf, stellungen};
}

// KE.4: häufigste schwarze Abweichungen ab 2.Lf4 auf Hauptfolge und Kernfolge,
// gezählt als Stellungsbesuche × Zuganteil; was per EPD zurückführt, ist keine Abweichung.
const LONDON_KERN = ['d4', 'd5', 'Bf4'];
const ABW_ANZAHL = 3, ABW_LAENGE = 14;
// Die beiden London-Stellen von mu (Lxh7+ geht / geht nicht), hier fest, damit eine
// Neuerzeugung von muster.json die Prüfung dieser Datei nicht rot färbt.
export const MU_LONDON = {
  geht: 'r2q1rk1/pb1nbppp/1pn1p3/2ppP3/3P3P/2PB1NB1/PP1N1PP1/R2QK2R w KQ - 1 12',
  gehtNicht: 'r2q1rk1/pb1nbppp/1pn1p3/2ppP3/3P4/2PB1NBP/PP1N1PP1/R2QK2R w KQ - 1 12',
};
const londonSystem = () => JSON.parse(read('linien.json')).systeme.find(s => s.id === 'london');

export function londonAbweichungStellungen(human, p = londonPilot()) {
  const z = p.z.split(' '), haupt = new Set(), c = new Chess();
  haupt.add(epd(c)); z.forEach(m => { c.move(m); haupt.add(epd(c)); });
  const k = new Chess(); LONDON_KERN.forEach(m => k.move(m));
  const knoten = [{weg: 'kern', z: LONDON_KERN, fen: k.fen()}];
  const h = new Chess();
  z.forEach((m, i) => { if (i >= 3 && h.turn() === 'b') knoten.push({weg: 'hauptfolge', z: z.slice(0, i), fen: h.fen()}); h.move(m); });
  const kandidaten = [];
  for (const kn of knoten) {
    const d = human[epd(new Chess(kn.fen))];
    if (!d || d[0] < 100) continue;
    for (const [zug, anteil] of d[1]) {
      const b = new Chess(kn.fen); b.move(zug);
      if (haupt.has(epd(b))) continue;
      kandidaten.push({...kn, n: d[0], zug, anteil, besuche: Math.round(d[0] * anteil), fenNach: b.fen()});
    }
  }
  kandidaten.sort((a, b) => b.besuche - a.besuche || a.zug.localeCompare(b.zug));
  const linien = londonSystem().linien.map(l => {
    const lc = new Chess(), pos = [epd(lc)], zl = l.z.split(' ');
    zl.forEach(m => { lc.move(m); pos.push(epd(lc)); });
    return {id: l.id, z: zl, pos};
  });
  const gesehen = new Set();
  return kandidaten.filter(a => !gesehen.has(epd(new Chess(a.fenNach))) && gesehen.add(epd(new Chess(a.fenNach))))
    .slice(0, ABW_ANZAHL).map((a, i) => {
      const key = epd(new Chess(a.fenNach));
      const treffer = linien.map(l => ({l, j: l.pos.indexOf(key)})).filter(t => t.j >= 0 && t.j < t.l.z.length - 1);
      if (!treffer.length || new Set(treffer.map(t => t.l.z[t.j])).size !== 1) throw Error(`Keine eindeutige Repertoireantwort: ${a.zug}`);
      // Mehrere Repertoirelinien: weiter mit der, deren nächster schwarzer Zug in human.json häufiger ist.
      const haeufig = t => {
        const b = new Chess(a.fenNach); b.move(t.l.z[t.j]);
        const d = human[epd(b)], m = d?.[1].find(m => m[0] === t.l.z[t.j + 1]);
        return d && m ? d[0] * m[1] : 0;
      };
      const wahl = treffer.reduce((x, t) => haeufig(t) > haeufig(x) ? t : x);
      const folge = wahl.l.z.slice(wahl.j, wahl.j + ABW_LAENGE);
      const fc = new Chess(a.fenNach), fens = [];
      folge.forEach(m => { fc.move(m); fens.push(fc.fen()); });
      return {rang: i + 1, ...a, linie: wahl.l.id, linieAt: wahl.j,
        weitereLinien: treffer.filter(t => t !== wahl).map(t => t.l.id), folge, fens};
    });
}

export function muGegenstueck() {
  const l = LONDON_LESSONS.find(l => l.id === 'london-greek');
  const z = [...l.line.map(m => typeof m === 'string' ? m : Array.isArray(m) ? m[0] : m.m).slice(0, 20), 'h3', 'Bb7'];
  const c = new Chess(); z.forEach(m => c.move(m));
  if (c.fen() !== MU_LONDON.gehtNicht) throw Error('mu-Gegenstück nicht erreichbar');
  return {z, fen: c.fen()};
}

const abwKopf = (engine, human) => ({v: 1, engine, threads: 8, tiefe: 22, schluesseltiefe: 26,
  humanSha256: sha(human), linienSha256: sha(JSON.stringify(londonSystem().linien.map(l => [l.id, l.z]))), mu: MU_LONDON});

export async function rechneLondonAbweichungen(cacheDatei, {analyse, engine, fortschritt = console.log}) {
  const rootPath = resolve(fileURLToPath(root));
  if (!isAbsolute(cacheDatei) || resolve(cacheDatei).startsWith(rootPath + '/')) throw Error('Externer Cache erforderlich');
  const humanText = read('human.json'), kopf = abwKopf(engine, humanText);
  const cache = existsSync(cacheDatei) ? JSON.parse(readFileSync(cacheDatei, 'utf8')) : {...kopf, k: {}};
  for (const k of Object.keys(kopf)) if (JSON.stringify(cache[k]) !== JSON.stringify(kopf[k])) throw Error(`Abweichungscache passt nicht: ${k}`);
  mkdirSync(dirname(cacheDatei), {recursive: true});
  const stellungen = [], erledigt = new Set();
  async function suche(fen, depth, multi) {
    const key = `${depth}|${multi}|${fen}`;
    if (erledigt.has(key)) return;
    erledigt.add(key);
    if (!cache.k[key]) {
      cache.k[key] = {fen, ...bewerteZeilen(fen, await analyse(fen, {depth, multi}), depth, multi)};
      writeFileSync(cacheDatei + '.tmp', JSON.stringify(cache) + '\n');
      renameSync(cacheDatei + '.tmp', cacheDatei);
      fortschritt(`KE.4: ${Object.keys(cache.k).length} Suchen gespeichert`);
    }
    stellungen.push(cache.k[key]);
  }
  for (const a of londonAbweichungStellungen(JSON.parse(humanText))) {
    await suche(a.fen, 26, 3);
    await suche(a.fenNach, 26, 3);
    for (const [i, fen] of a.fens.entries()) await suche(fen, i ? 22 : 26, 1);
  }
  const g = muGegenstueck(), c = new Chess(g.fen);
  await suche(g.fen, 26, 3);
  c.move('Bxh7+'); await suche(c.fen(), 26, 1);
  return {...kopf, stellungen};
}

export function londonAbweichungen(r, human, k, humanText = read('human.json')) {
  const kopf = abwKopf(r.engine, humanText);
  for (const key of Object.keys(kopf)) if (JSON.stringify(r[key]) !== JSON.stringify(kopf[key])) throw Error(`Abweichungsrechnung: ${key} passt nicht; neu rechnen mit node tools/kurs-linien.mjs --abweichungen <externer Cache>`);
  if (!r.engine?.name || !/^[a-f0-9]{64}$/.test(r.engine.sha256)) throw Error('Abweichungsrechnung: Engine fehlt');
  const benutzt = new Set();
  function wert(fen, depth, multi) {
    const s = r.stellungen.find(s => s.fen === fen && s.t === depth && s.varianten.length === Math.min(multi, new Chess(fen).moves().length));
    if (!s || !Number.isFinite(s.cp) || s.cp !== s.varianten[0].cp) throw Error(`Abweichungsrechnung fehlt: ${fen}`);
    benutzt.add(s);
    const sign = new Chess(fen).turn() === 'w' ? 1 : -1;
    for (const [i, v] of s.varianten.entries()) {
      const c = new Chess(fen);
      if (v.t < depth || !v.z.length || i && sign * v.cp > sign * s.varianten[i - 1].cp) throw Error('Abweichungs-PV ungültig');
      v.z.forEach(m => { if (c.move(m).san !== m) throw Error('Abweichungs-SAN ungültig'); });
    }
    return s;
  }
  const pv = s => ({fen: s.fen, cp: s.cp, t: s.t, z: s.varianten[0].z, h: 'E'.repeat(s.varianten[0].z.length)});
  const abweichungen = londonAbweichungStellungen(human, k.hauptfilm).map(a => {
    const vor = wert(a.fen, 26, 3), nach = wert(a.fenNach, 26, 3);
    const v = verlust(vor.cp, nach.cp, 'b'), fehler = v >= 5;
    const werte = a.fens.map((fen, i) => wert(fen, i ? 22 : 26, 1));
    const stellungen = a.folge.map((zug, i) => {
      const s = i ? werte[i - 1] : nach, seite = new Chess(s.fen).turn(), l = verlust(s.cp, werte[i].cp, seite);
      return {at: i, fen: s.fen, cp: s.cp, t: s.t, bester: s.varianten[0].z[0], gespielt: zug, seite,
        nach: werte[i].cp, verlust: l, zeichen: zugzeichen(l)};
    });
    stellungen.push({at: a.folge.length, fen: werte.at(-1).fen, cp: werte.at(-1).cp, t: werte.at(-1).t,
      bester: werte.at(-1).varianten[0].z[0], ende: true, weiter: werte.at(-1).varianten[0].z});
    const antwort = stellungen[0];
    return {rang: a.rang, weg: a.weg, knoten: {z: a.z, fen: a.fen, epd: epd(new Chess(a.fen)), n: a.n,
      cp: vor.cp, t: vor.t, bester: vor.varianten[0].z[0], varianten: vor.varianten},
      zug: a.zug, besuche: a.besuche, haeufigkeit: fehlzugStatistik(a.fen, a.zug, human),
      z: [...a.z, a.zug], fen: a.fenNach, epd: epd(new Chess(a.fenNach)), cp: nach.cp, t: nach.t,
      verlust: v, zeichen: zugzeichen(v), art: fehler ? 'strafe' : 'antwort',
      ...(fehler ? {strafe: pv(nach)} : {}),
      antwort: {zug: antwort.gespielt, h: 'B', quelle: {datei: 'linien.json', id: a.linie, at: a.linieAt},
        weitereLinien: a.weitereLinien, engineBester: antwort.bester, varianten: nach.varianten,
        abstand: antwort.verlust, buchGleichEngine: antwort.gespielt === antwort.bester},
      folge: {z: a.folge, h: 'B'.repeat(a.folge.length), stellungen}};
  });
  // Mustergegenstück von mu: nur h3 statt h4, sonst wie die Stelle, an der Lxh7+ geht.
  const g = muGegenstueck(), c = new Chess(g.fen); c.move('Bxh7+');
  const gv = wert(g.fen, 26, 3), gn = wert(c.fen(), 26, 1);
  const muster = [...k.muster.map(m => ({...m, id: 'm-griechisches-geschenk', zuordnung: 'mu',
    muStelle: m.fen === MU_LONDON.geht ? 'geht' : m.fen === MU_LONDON.gehtNicht ? 'gehtNicht' : null})),
  {id: 'm-griechisches-geschenk', zuordnung: 'mu', muStelle: 'gehtNicht', ort: {art: 'mu-gegenstueck', z: g.z, at: g.z.length},
    fen: g.fen, epd: epd(new Chess(g.fen)), zug: 'Bxh7+', geht: false, cp: gv.cp, nach: gn.cp, t: 26,
    verlust: verlust(gv.cp, gn.cp, 'w'), bester: gv.varianten[0].z[0], antwort: pv(gn)}];
  for (const m of muster) delete m.kennungVorschlag;
  if (muster[2].verlust < 5 || muster[2].nach >= 0) throw Error('mu-Gegenstück: Lxh7+ geht doch');
  if (benutzt.size !== r.stellungen.length) throw Error('Unbenutzte Abweichungsrechnung');
  const kern = new Chess(); LONDON_KERN.forEach(m => kern.move(m));
  const stat = [...k.stat, {art: 'abweichung', epd: epd(kern), ort: {art: 'kern', z: LONDON_KERN}}];
  return {rechnungAbweichungen: r, abweichungen, muster, stat, fragen: londonFragen(k)};
}

// Fragestellen für den Lernenden (Weiß am Zug): ein klar bester Zug und ein verlockender
// falscher, beide schon mit drei Varianten Tiefe 26 gerechnet. Keine Lehrtexte.
const FRAGEN = [
  {ort: 'hauptfilm', at: 62, w: 'Rc5', verlockend: 'partiezug'},
  {ort: 'hauptfilm', at: 56, w: 'Rxe8+', verlockend: 'schlagen-mit-schach'},
  {ort: 'falle', id: 'london-greek', w: 'Bxh7+', verlockend: 'opfer-zu-frueh'},
  {ort: 'falle', id: 'london-queen-trap', w: 'Qxf5', verlockend: 'figur-schlagen'},
];
export function londonFragen(k) {
  const zusatz = fen => k.rechnungZusatz.stellungen.find(s => s.fen === fen && s.varianten.length === 3);
  return FRAGEN.map((q, nr) => {
    let s, falsch, ort;
    if (q.ort === 'hauptfilm') {
      s = k.rechnung.stellungen[q.at]; ort = {art: 'hauptfilm', at: q.at};
      const v = s.varianten.find(v => v.z[0] === q.w);
      falsch = {cp: v.cp, t: v.t, z: v.z.slice(1)};
    } else {
      const f = k.fallen.find(f => f.id === q.id);
      if (q.id === 'london-greek') {
        const m = k.muster.find(m => m.fen === f.fen && !m.geht);
        s = zusatz(f.fen); ort = {art: 'falle', id: f.id, at: f.quelle.at};
        falsch = {cp: m.nach, t: m.antwort.t, z: m.antwort.z};
      } else {
        s = zusatz(f.gestellt.fen); ort = {art: 'falle', id: f.id, at: f.gestellt.at};
        falsch = {cp: f.strafe.cp, t: f.strafe.t, z: f.strafe.z};
      }
    }
    const best = s.varianten[0], vl = verlust(best.cp, falsch.cp, 'w');
    if (new Chess(s.fen).turn() !== 'w' || best.z[0] === q.w || vl < 5 || s.t < 26) throw Error(`Frage ${nr + 1} trägt nicht`);
    const c = new Chess(s.fen); c.move(q.w);
    falsch.z.forEach(m => { if (c.move(m).san !== m) throw Error('Widerlegung ungültig'); });
    return {nr: nr + 1, ort, fen: s.fen, epd: epd(new Chess(s.fen)), seite: 'w',
      m: best.z[0], mCp: best.cp, mFolge: best.z, t: s.t,
      w: q.w, wCp: falsch.cp, verlust: vl, zeichen: zugzeichen(vl), verlockend: q.verlockend,
      widerlegung: {z: falsch.z, h: 'E'.repeat(falsch.z.length), t: falsch.t},
      ok: s.varianten.slice(1).filter(v => v.z[0] !== q.w && verlust(best.cp, v.cp, 'w') < 5)
        .map(v => ({zug: v.z[0], cp: v.cp, verlust: verlust(best.cp, v.cp, 'w')}))};
  });
}

function vorhandeneAbweichung() {
  const datei = new URL('kurse/plan/eroeffnungen.json', root);
  return existsSync(datei) ? JSON.parse(readFileSync(datei, 'utf8')).kurse[0].rechnungAbweichungen : undefined;
}

function vorhandenerZusatz() {
  const datei = new URL('kurse/plan/eroeffnungen.json', root);
  return existsSync(datei) ? JSON.parse(readFileSync(datei, 'utf8')).kurse[0].rechnungZusatz : undefined;
}

function vorhandeneRechnung() {
  const datei = new URL('kurse/plan/eroeffnungen.json', root);
  return existsSync(datei) ? JSON.parse(readFileSync(datei, 'utf8')).kurse[0].rechnung : undefined;
}

export function erstelle(humanText = read('human.json'), namenText = read('openings.json'), rechnung = vorhandeneRechnung(), zusatz = vorhandenerZusatz(), abw = vorhandeneAbweichung(), serie = vorhandeneSerie()) {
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
  if (rechnung) kurse[0].rechnung = pruefeRechnung(kurse[0].hauptfilm, rechnung);
  if (zusatz) Object.assign(kurse[0], londonZusatz(zusatz, human, kurse[0].hauptfilm));
  if (zusatz && rechnung && abw) Object.assign(kurse[0], londonAbweichungen(abw, human, kurse[0], humanText));
  for (const k of kurse) {
    const f = serie[k.id];
    if (!f) continue;
    if (f.hauptfolge && !f.hauptfolge.z.startsWith(k.z + ' ')) throw Error(`Serie ${k.id}: Hauptfolge beginnt nicht mit dem Kern`);
    if (Boolean(k.hauptfilm) !== Boolean(f.fallenSerie)) throw Error(`Serie ${k.id}: Felder passen nicht zur Kursart`);
    Object.assign(k, f);
  }
  for (const k of kurse) {
    if (k.hauptfilm || !PARTIEN.kurse[k.id]) continue;
    Object.assign(k, {partie: meisterPartie(k), partieGrund: PARTIE_BELEGT});
  }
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
${pilotDokument(plan.kurse[0].hauptfilm, Boolean(plan.kurse[0].rechnung)).trimEnd()}
${rechenDokument(plan.kurse[0].rechnung)}
${zusatzDokument(plan.kurse[0])}
${serieDokument(plan)}
`.trimEnd() + '\n';
}

function serieDokument(plan) {
  const ks = plan.kurse.filter(k => k.serieQuelle), london = ks.find(k => k.hauptfilm);
  const herkunft = h => ['B', 'S', 'E'].map(x => `${x} ${[...h].filter(c => c === x).length}`).join(', ');
  const fehlend = [...ks.flatMap(k => (k.stat || k.statSerie).map(s => ({id: k.id, ...s})))].filter(s => s.status === 'stellung-nicht-erfasst');
  const zeilen = ks.filter(k => !k.hauptfilm).map(k => `| ${k.id} | ${k.hauptfolge.z.split(' ').length} (${k.hauptfolge.ende.art}) | ${herkunft(k.hauptfolge.h)} | ${k.abweichungen.length} | ${k.fallenSuche.map(s => `${s.art} ${s.gefunden ? 'ja' : 'nein'}`).join(', ')} | ${k.fragen.length} | ${k.stat.filter(s => s.status === 'gezaehlt').length}/${k.stat.length} | ${[...new Set(k.muster.map(m => m.id))].join(', ') || '–'} |`);
  return `
## Serie: die übrigen Eröffnungen (KE.2–KE.5)

\`STOCKFISH=… nice -n 15 node tools/kurs-linien.mjs --serie <externer Ordner>\` rechnet alle Kurse nacheinander
(fortsetzbar, je Kurs \`<id>.json\` und \`<id>.cache.json\` außerhalb des Repos, höchstens 8 Fäden).
\`node tools/kurs-linien.mjs --einsammeln <externer Ordner>\` übernimmt fertige Ergebnisse einmalig in den Plan,
ohne Engine. Danach liest \`erstelle()\` diese Felder nur noch aus der Datei; \`--check\` leitet sie nie neu ab.
Beim Einsammeln wird jedes Ergebnis gegen \`SERIE\`, Kern, Seite und die SHA-256 von \`human.json\` und \`linien.json\` geprüft.

- Hauptfolge: Kern, dann Buchzüge (\`linien.json\`, B), sonst der häufigste Zug ab n ≥ ${SERIE.nMin}, wenn er weniger als
  ${SERIE.sVerlust} Punkte verliert (S), sonst Stockfish (E); bis Halbzug ${SERIE.laenge}, bei Mattwert weiter bis Matt (höchstens ${SERIE.mattLaenge}). Herkunft je Halbzug.
- Rechnung: jede Stellung Tiefe ${SERIE.tiefe}, Schlüsselstellungen Tiefe ${SERIE.schluesseltiefe} mit ${SERIE.multi} Varianten.
- Abweichungen: höchstens ${SERIE.abwAnzahl} belegte Gegnerzüge (n ≥ ${SERIE.nMin}, Anteil ≥ ${SERIE.anteilMin * 100} %) mit Antwort oder Strafe.
- Fallen: je Seite der häufigste Zug ab dem Kern auf Hauptfolge und Abweichungen mit Verlust ab ${SERIE.fallenVerlust} Punkten;
  fehlt er, der human.json-Teilbaum ab dem Kern (Knoten n ≥ ${SERIE.nMin}, Züge ≥ ${SERIE.anteilMin * 100} %) nach Besuchen,
  gedeckelt bei ${SERIE.fallenScanMax} Paaren je Seite. \`gesund\`: Abstand zum besten anderen Zug höchstens ${SERIE.gesund} Punkte.
- \`muster\`: nur SAN-Treffer der Regeln aus \`kurse/plan/muster.json\` (\`zaehlung\` mit \`san\`), mit Halbzug; kein Urteil, ob das Motiv trägt.
- \`abschnitte\`: Vorschlag – Kern und Buch 1400, bis Halbzug 30 1400, 30–60 1800, danach 2200.
- \`stat\`: Status gegen \`kurse/stufen.json\` (gezaehlt, erfasst-ohne-besuche, stellung-nicht-erfasst, jenseits-ply); keine Zahl geschätzt.
- \`partie\`: Meisterpartie als Bezug (ke-q1, Tabelle unten); die Hauptfolge bleibt B/S/E.

${zeilen.length ? `| Kurs | Halbzüge (Ende) | Herkunft | Abw. | Fallen | Fragen | stat gezählt | Muster |
| --- | --- | --- | ---: | --- | ---: | ---: | --- |
${zeilen.join('\n')}` : 'Noch kein Serienkurs eingesammelt.'}
${london ? `\nLondon: ${london.fallenSerie.length} häufigkeitsbelegte Fallen ergänzt (\`fallenSerie\`, \`fallenSuche\`, \`statSerie\`); Hauptfilm unverändert.` : ''}
${fehlend.length ? `\nFür sf noch nicht gezählt: ${fehlend.map(s => `${s.id} ${s.art} (Halbzug ${s.at})`).join('; ')}.` : ''}
${partienDokument(plan)}`;
}

function partienDokument(plan) {
  const ks = plan.kurse.filter(k => !k.hauptfilm && k.partie);
  if (!ks.length) return '';
  return `
### Meisterpartien je Eröffnung (ke-q1)

Quelle: Masters-Explorer, Abfrage der Kernstellung mit \`since=2023&topGames=15\`, nur Siege der Lernseite; Abruf ${PARTIEN.abgerufen},
${PARTIEN.anfragen.explorer} Stellungs- und ${PARTIEN.anfragen.pgn} PGN-Abfragen (eine je Sekunde, ohne Anmeldung), keine Wikipedia-Abfrage nötig.
Zweite Quelle: lokaler Broadcast-Auszug (${PARTIEN.auszug}); eine Partie gilt nur als belegt, wenn ihre vollständige Zugfolge dort
mit denselben Spielern exakt gleich steht. Wahl unter den belegten: am Brett vor online und Armageddon, dann klassisch vor schnell
(Tempo aus der ersten Uhrzeit im Auszug: ab 60 min klassisch, ab 10 min schnell), dann Explorer-Rang. Kommentare des Auszugs werden nicht übernommen.
Die Partie ist der Bezug zur Eröffnung, nicht die Hauptfolge; \`hauptfolgeGemeinsamBis\` nennt, wie lange beide gleich laufen.

| Kurs | Partie | Turnier, Ort, Datum | Erg. | Tempo | Halbzüge | Kern bei | gleich mit Hauptfolge |
| --- | --- | --- | --- | --- | ---: | ---: | ---: |
${ks.map(k => { const p = k.partie; return `| ${k.id} | [${p.weiss} – ${p.schwarz}](${p.adresse}) | ${p.turnier}, ${p.ort}, ${p.datum} | ${p.ergebnis} | ${p.tempo}${p.online ? ', online' : ''}${p.armageddon ? ', Armageddon' : ''} | ${p.halbzuege} | ${p.kernBei} | ${p.hauptfolgeGemeinsamBis ?? '–'} |`; }).join('\n')}
`;
}

function zusatzDokument(k) {
  if (!k.rechnungZusatz) return '';
  return `
## London-Pilot KE.5 – Fallen und Musterstellen

Zwei Fallen aus lessons/london.js: london-greek (Weiß stellt), london-queen-trap (Weiß meidet).
Alle acht Ausgangs- und Folgestellungen: Tiefe 26, drei Varianten an den Vergleichsstellen.
Gesund-Schwelle: höchstens fünf Prozentpunkte Verlust gegen den besten anderen Zug,
bei bester gegnerischer Antwort; Werte aus Weißsicht. Beide Fallen sind gesund: ${k.fallen.map(f => f.id + '=' + f.gesund.erfuellt).join(', ')}.
Strafe und beste Verteidigung sind getrennte Engine-PV, keine erzwungene Zugfolge.
Die beiden Fallenstellungen fehlen in human.json. n=0 bedeutet nicht erfasst, niemals null Prozent.
Unter n=100 oder ohne erfassten Fehlzug wird kein Anteil ausgegeben. n zählt Stellungsbesuche.
Mustervergleich Lxh7+: vor h4 (${k.muster[0].nach} cp) geht es nicht, nach h4 Bb7 (${k.muster[1].nach} cp) geht es.
Die beste Verteidigung nach dem Opfer ist jeweils gerechnet; keine schwächere Lehrbuchantwort wird als beste ausgegeben.
Alle Musterstellen tragen die mu-Kennung m-griechisches-geschenk. muStelle markiert die mit mu
byte-identische FEN: ${k.muster.map(m => (m.muStelle || 'eigene') + '=' + (m.geht ? 'geht' : 'geht nicht')).join(', ')}.
Dritte Stelle ist das mu-Gegenstück (h3 statt h4, sonst wie die Stelle, an der es geht): Lxh7+ ${k.muster[2]?.nach} cp.
Die mu-FEN stehen fest im Generator; kurse/plan/muster.json wird nur im Test gegengeprüft.
partie enthält die belegte Originalpartie, unabhängig vom Buchintro des Hauptfilms.
stat nennt Kern, erste Weggabelung nach 2.Lf4 und beide Fallenstellungen (EPD, ohne erfundene Häufigkeit).
abschnitte deckt Halbzüge 0 bis 87 lückenlos ab; 1800/2200 sind redaktionelle Vertiefungsstufen.
Fortsetzen: STOCKFISH=/home/benjamin_graf/.local/bin/stockfish nice -n 15 node tools/kurs-linien.mjs --zusatz /tmp/ke-london-zusatz-cache.json
Keine historische Zuschreibung ohne eigenen Beleg. Die weiteren 19 Eröffnungen bleiben offen.
${abweichungDokument(k)}`;
}

function abweichungDokument(k) {
  if (!k.abweichungen) return '';
  const cp = n => (n > 0 ? '+' : '') + n;
  return `
## London-Pilot KE.4 – Abweichungen und Fragen

Regel: Knoten sind die Stellungen mit Schwarz am Zug ab 2.Lf4, auf der Hauptfolge und auf der Kernfolge 1.d4 d5 2.Lf4.
Gezählt wird human.json: Stellungsbesuche des Knotens × Zuganteil (Knoten mit n unter 100 entfallen).
Was per EPD in die Hauptfolge zurückführt (etwa 1…d5 2.Lf4 Sf6), ist Zugumstellung, keine Abweichung.
Die drei größten Zahlen werden genommen; Knoten: ${k.abweichungen.map(a => a.weg).join(', ')}.
Antwort aus linien.json (B), Stellung per EPD gesucht; bei mehreren Linien die mit dem häufigeren nächsten schwarzen Zug.
Je Abweichung ${k.abweichungen[0].folge.z.length} Buchhalbzüge, jede Stellung Tiefe 22, Knoten, Abweichung und Antwort Tiefe 26 (drei Varianten).
Ab fünf Prozentpunkten Verlust für Schwarz steht eine Strafe als Engine-PV, sonst nur die Antwort des Repertoires (hier: ${k.abweichungen.map(a => a.art).join(', ')}). Werte aus Weißsicht.

| Rang | Zug | Besuche | Anteil | Verlust Schwarz | Antwort (Linie) | Engine | Abstand | Wert nach Folge |
| ---: | --- | ---: | ---: | ---: | --- | --- | ---: | ---: |
${k.abweichungen.map(a => `| ${a.rang} | 2…${a.zug} | ${zahl(a.besuche)} | ${prozent(a.haeufigkeit.anteil)} | ${a.verlust.toFixed(2)} | ${a.antwort.zug} (${a.antwort.quelle.id}) | ${a.antwort.engineBester} | ${a.antwort.abstand.toFixed(2)} | ${cp(a.folge.stellungen.at(-1).cp)} cp |`).join('\n')}

Anteil ist der bedingte Zuganteil an der Kernstellung, nicht der Anteil aller Partien.
stat erhält dazu die Kernstellung 1.d4 d5 2.Lf4 (art abweichung), an der alle drei abzweigen.
Weicht der Buchzug vom Engine-Zug ab, stehen beide mit Abstand in Prozentpunkten (PLAN.md, Abschnitt 23).

Fragen (Weiß am Zug, schon mit drei Varianten Tiefe 26 gerechnet): bester Zug gegen einen verlockenden falschen,
Widerlegung als Engine-PV (E). Der verlockende Zug verliert mindestens fünf Prozentpunkte.

| Nr. | Ort | Bester | Wert | Verlockend | Wert | Verlust | Grund |
| ---: | --- | --- | ---: | --- | ---: | ---: | --- |
${k.fragen.map(q => `| ${q.nr} | ${q.ort.art} ${q.ort.id || ''} ${q.ort.at} | ${q.m} | ${cp(q.mCp)} | ${q.w} | ${cp(q.wCp)} | ${q.verlust.toFixed(1)} | ${q.verlockend} |`).join('\n')}

${k.fragen.filter(q => q.verlockend === 'partiezug').map(q => `Frage ${q.nr} ist ein Partiezug von Weiß (Halbzug ${q.ort.at + 1}): gespielt ${q.w} (${q.zeichen}), stärker ${q.m}.`).join('\n')}
Fortsetzen: STOCKFISH=/home/benjamin_graf/.local/bin/stockfish nice -n 15 node tools/kurs-linien.mjs --abweichungen ~/.local/share/schachcoach/kurse/ke-london-abw.json
`;
}

function rechenDokument(r) {
  if (!r) return '';
  return `\n## London-Pilot KE.3 – Rechnung\n\n` +
    `Start und alle 87 Folgestellungen: Tiefe 22; ${r.stellungen.filter(s => s.gruende.length).length} Schlüsselstellungen: Tiefe 26, MultiPV 3.\n` +
    `Engine: ${r.engine.name}; SHA-256: \`${r.engine.sha256}\`. Acht Fäden, Hash 512 MiB, nice 15.\n` +
    `Alle Werte sind Centipawns aus Weißsicht; Matt = ±(10000 − 10 × Mattdistanz), wie tools/engine.mjs.\n` +
    `Gewinnaussicht = 100 / (1 + exp(−0,00368208 × cp)); Verlust in Prozentpunkten aus Sicht des Ziehenden, unten bei null begrenzt.\n` +
    `Zeichen ab 5 / 10 / 15 Punkten: ?! / ? / ??. Kein positives Zeichen allein aus einer Engine-Bewertung.\n` +
    `Schlüssel: vor/nach der Buchabweichung, Verlust ab fünf Punkten, Opferkandidaten, Materialübergang und Mattabschluss.\n` +
    `Opferkandidat heißt: angebotene Figur kann legal genommen werden oder der folgende Gegenzug nimmt mehr Material als der Zug gewinnt.\n` +
    `Materialübergang: Figurenwert ohne Bauern und Könige sinkt erstmals von über 26 auf höchstens 26 (S/L=3, T=5, D=9).\n` +
    `Das ist ein konservativer Rechenfilter, keine Lehrbehauptung über ein Opfer oder ein Endspiel. In dieser Partie bleiben die Damen auf dem Brett.\n` +
    `Nach Vertiefung werden neu sichtbare Fehler bis zum Fixpunkt ebenfalls vertieft; frühere Schlüssel bleiben erhalten.\n` +
    `Je Stellung: FEN, Wert, Tiefe, bester Zug und vollständige SAN-PV; je gespieltem Zug: Seite, Wert davor (cp) und danach (nach), Verlust und Zeichen.\n` +
    `Bei Fehlern: besteVerteidigung ist die stärkste Alternative vor dem Fehler; widerlegung ist die beste Antwortfolge nach dem Fehler.\n` +
    `Die Varianten sind Engine-Hauptvarianten, keine Behauptung, dass jede Antwort erzwungen ist.\n` +
    `Buchvergleich: alle erreichten Buchstellungen mit vom Engine-Zug abweichendem Buchzug, Folgestellung separat in derselben Tiefe gerechnet.\n` +
    `Rechnungen liegen separat in kurse[0].rechnung; hauptfilm selbst trägt keine Werte und bleibt unverändert.\n` +
    (r.schluss ? `Nach der Aufgabe bei 44.Df7 folgt ausschließlich Engine-Material (E), keine Fortsetzung der Meisterpartie.\n` +
      `Drohung zuerst: ${r.schluss.drohung.z.join(' ')}. Nur zur Darstellung ist Weiß am Zug, Schwarz hat keinen Verteidigungszug ausgeführt.\n` +
      `Nach Ra8+ ist auch Kh7 legal; darauf folgt Rh8 matt. Beide Königszüge sind erfasst.\n` +
      `Beste Verteidigung ab der echten Schlussstellung: ${r.schluss.besteVerteidigung.z.join(' ')}. Matt in ${r.schluss.besteVerteidigung.mattIn} bei bester Gegenwehr, geprüft bis zum Brettmatt.\n` +
      `Gleichwertige Anfänge der drei Engine-Varianten: ${r.schluss.besteVerteidigung.gleichwertigeAnfaenge.join(', ')}; gezeigt wird Rang ${r.schluss.besteVerteidigung.rang} bei identischem Mattwert.\n` +
      `Diese Aussage gilt erst nach 44.Df7, nicht für einen früheren Partiestand.\n` : '') + '\n' +
    `| Halbzug ab Start | Gespielt | Verlust (Prozentpunkte) | Zeichen | Beste Alternative |\n| ---: | --- | ---: | --- | --- |\n` +
    r.stellungen.filter(s => s.zeichen).map(s => `| ${s.at + 1} | ${s.gespielt} | ${s.verlust.toFixed(3)} | ${s.zeichen} | ${s.bester} |`).join('\n') +
    `\n\nFortsetzen: STOCKFISH=/home/benjamin_graf/.local/bin/stockfish nice -n 15 node tools/kurs-linien.mjs --rechnen /tmp/schachcoach-kurse/ke-london.json\n` +
    `Der Generator übernimmt nur zur Partie und zum Buch passende, vollständig geprüfte Rechnungen. Kein Netz, keine GPU.\n`;
}

// ===== KE-Serie (ke-serie1): Ränge 2–20 und häufigkeitsbelegte Fallen, auch für London =====
// Meisterpartien bleiben draußen, solange keine zweite unabhängige Quelle erlaubt ist.
// Hauptfolge: Buch (B, linien.json, Seite des Lernenden), dann human.json (S, n ≥ 100,
// nur ohne Verlust ab 5 Punkten bei Tiefe 22), dann Stockfish Zug für Zug (E) bis
// Halbzug 60, bei Mattwert weiter bis Matt (höchstens 120). Keine Netzabfrage.
export const SERIE = {v: 1, tiefe: 22, schluesseltiefe: 26, multi: 3, laenge: 60, mattLaenge: 120,
  nMin: 100, anteilMin: .05, sVerlust: 5, fallenVerlust: 10, frageVerlust: 5, abwAnzahl: 3, abwLaenge: 12,
  gesund: 5, fragenMax: 4, fragenMin: 2, ersatzFragenScan: 20, fallenScanMax: 400};

export function serieBuch(linienText, seite) {
  return JSON.parse(linienText).systeme.filter(s => s.seite === seite).flatMap(s => s.linien.map(l => {
    const c = new Chess(), z = l.z.split(' '), pos = [epd(c)];
    z.forEach(m => { c.move(m); pos.push(epd(c)); });
    return {id: l.id, z, pos};
  }));
}

// Zug -> erste Fundstelle in Dateireihenfolge (System, dann -h vor -v1 …).
function buchZuege(buch, key) {
  const m = new Map();
  for (const l of buch) l.pos.forEach((p, j) => { if (p === key && j < l.z.length && !m.has(l.z[j])) m.set(l.z[j], {id: l.id, at: j}); });
  return m;
}

const nachHaeufigkeit = (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]);

// Endstellungen werden nie gesucht: Matt ±10000, sonst 0.
async function wertVon(ctx, fen, depth = SERIE.tiefe, multi = 1) {
  const c = new Chess(fen);
  if (c.isCheckmate()) return {cp: c.turn() === 'w' ? -10000 : 10000, t: depth, varianten: [], ende: 'matt'};
  if (c.isGameOver()) return {cp: 0, t: depth, varianten: [], ende: 'remis'};
  return ctx.suche(fen, depth, multi);
}

async function waehleZug(c, kurs, ctx) {
  const key = epd(c), turn = c.turn(), lerner = turn === kurs.seite, d = ctx.human[key];
  const buch = buchZuege(ctx.buch, key);
  if (buch.size) {
    let zug = [...buch.keys()][0];
    if (!lerner && d) zug = d[1].filter(m => buch.has(m[0])).sort(nachHaeufigkeit)[0]?.[0] || zug;
    return {zug, h: 'B', quelle: {datei: 'linien.json', ...buch.get(zug)}};
  }
  const w = await wertVon(ctx, c.fen());
  if (d && d[0] >= SERIE.nMin) {
    const [zug, anteil] = [...d[1]].sort(nachHaeufigkeit)[0];
    const b = new Chess(c.fen()); b.move(zug);
    const nach = await wertVon(ctx, b.fen());
    if (verlust(w.cp, nach.cp, turn) < SERIE.sVerlust) return {zug, h: 'S', quelle: {datei: 'human.json', n: d[0], anteil}};
  }
  const wdh = zug => { c.move(zug); const r = c.isThreefoldRepetition(); c.undo(); return r; };
  if (wdh(w.varianten[0].z[0])) {
    const alle = await wertVon(ctx, c.fen(), SERIE.tiefe, SERIE.multi), v = alle.varianten.find(v => !wdh(v.z[0]));
    if (v) return {zug: v.z[0], h: 'E', quelle: {t: alle.t, ohneWiederholung: true}};
  }
  return {zug: w.varianten[0].z[0], h: 'E', quelle: {t: w.t}};
}

// Zug für Zug ab fen; bis = Zahl der Halbzüge; matt: bei Mattwert weiter bis Matt.
export async function baueFolge(fen, bis, kurs, ctx, matt = true) {
  const c = new Chess(fen), z = [], h = [], quellen = [];
  while (!c.isGameOver()) {
    if (z.length >= bis) {
      if (!matt || z.length >= SERIE.mattLaenge - (kurs.z.split(' ').length)) break;
      if (Math.abs((await wertVon(ctx, c.fen())).cp) <= 9000) break;
    }
    const m = await waehleZug(c, kurs, ctx);
    c.move(m.zug); z.push(m.zug); h.push(m.h); quellen.push(m.quelle);
  }
  return {z, h, quellen};
}

const fenFolge = (fen, z) => { const c = new Chess(fen); return [fen, ...z.map(m => { c.move(m); return c.fen(); })]; };

export async function serieHauptfolge(kurs, ctx) {
  const kern = kurs.z.split(' '), c = new Chess(), h = [], quellen = [];
  for (const m of kern) {
    const b = buchZuege(ctx.buch, epd(c)).get(m), d = ctx.human[epd(c)], a = d?.[1].find(x => x[0] === m);
    h.push(b ? 'B' : 'S'); quellen.push(b ? {datei: 'linien.json', ...b} : {datei: 'human.json', n: d?.[0] || 0, anteil: a?.[1] ?? null, kern: true});
    c.move(m);
  }
  const rest = await baueFolge(c.fen(), SERIE.laenge - kern.length, kurs, ctx);
  const z = [...kern, ...rest.z], fens = fenFolge(new Chess().fen(), z), ende = new Chess(fens.at(-1));
  return {stand: 'serie-ohne-meisterpartie', z: z.join(' '), h: [...h, ...rest.h].join(''),
    quellen: [...quellen, ...rest.quellen], kern: kern.length,
    stellungen: z.map((m, i) => ({at: i + 1, fen: fens[i + 1], epd: epd(new Chess(fens[i + 1]))})),
    ende: {art: ende.isCheckmate() ? 'matt' : ende.isGameOver() ? 'remis' : 'laenge', halbzuege: z.length}};
}

export async function serieRechnung(p, ctx) {
  const z = p.z.split(' '), fen = fenFolge(new Chess().fen(), z), werte = [];
  for (const f of fen) werte.push(await wertVon(ctx, f));
  const gruende = fen.map(() => []);
  for (;;) {
    const gr = fen.map(() => []), mark = (i, g) => { if (!gr[i].includes(g)) gr[i].push(g); };
    // Erster Nicht-Buchzug nach dem ersten Buchzug; Stellung davor und danach vertiefen.
    const fb = p.h.indexOf('B'), rest = fb < 0 ? -1 : p.h.slice(fb).search(/[^B]/);
    if (rest > 0) { mark(fb + rest, 'buchabweichung'); mark(fb + rest + 1, 'nach-buchabweichung'); }
    zugGruende(z, fen, werte, mark);
    let geaendert = false;
    for (let i = 0; i < fen.length; i++) {
      for (const g of gr[i]) if (!gruende[i].includes(g)) gruende[i].push(g);
      if (gruende[i].length && werte[i].t < SERIE.schluesseltiefe && !werte[i].ende) {
        werte[i] = await wertVon(ctx, fen[i], SERIE.schluesseltiefe, SERIE.multi); geaendert = true;
      }
    }
    if (!geaendert) break;
  }
  return {tiefe: SERIE.tiefe, schluesseltiefe: SERIE.schluesseltiefe, multi: SERIE.multi, stellungen: werte.map((w, i) => {
    const s = {at: i, fen: fen[i], cp: w.cp, t: w.t, varianten: w.varianten, bester: w.varianten[0]?.z[0] ?? null, gruende: gruende[i]};
    if (w.ende) s.ende = w.ende;
    if (i < z.length) {
      s.gespielt = z[i]; s.h = p.h[i]; s.nach = werte[i + 1].cp; s.seite = new Chess(fen[i]).turn();
      s.verlust = verlust(w.cp, s.nach, s.seite); s.zeichen = zugzeichen(s.verlust);
      if (s.h === 'B') s.buchGleichEngine = s.gespielt === s.bester;
      if (s.verlust >= 5) { s.besteVerteidigung = w.varianten[0].z; s.widerlegung = werte[i + 1].varianten[0]?.z || []; }
    }
    return s;
  })};
}

const pvFolge = s => ({fen: s.fen, cp: s.cp, t: s.t, z: s.varianten[0]?.z || [], h: 'E'.repeat(s.varianten[0]?.z.length || 0)});

export async function serieAbweichungen(kurs, p, ctx) {
  const z = p.z.split(' '), fens = fenFolge(new Chess().fen(), z), haupt = new Set(fens.map(f => epd(new Chess(f))));
  const kandidaten = [];
  for (let i = p.kern; i < fens.length; i++) {
    const c = new Chess(fens[i]), d = ctx.human[epd(c)];
    if (c.turn() === kurs.seite || !d || d[0] < SERIE.nMin) continue;
    for (const [zug, anteil] of d[1]) {
      const b = new Chess(fens[i]); b.move(zug);
      if (!haupt.has(epd(b))) kandidaten.push({at: i, fen: fens[i], n: d[0], zug, anteil, besuche: Math.round(d[0] * anteil), fenNach: b.fen()});
    }
  }
  kandidaten.sort((a, b) => b.besuche - a.besuche || a.at - b.at || a.zug.localeCompare(b.zug));
  const gesehen = new Set(), gewaehlt = kandidaten.filter(a => {
    const k = epd(new Chess(a.fenNach)); return !gesehen.has(k) && gesehen.add(k);
  }).slice(0, SERIE.abwAnzahl);
  const out = [];
  for (const [r, a] of gewaehlt.entries()) {
    const vor = await wertVon(ctx, a.fen, SERIE.schluesseltiefe, SERIE.multi);
    const nach = await wertVon(ctx, a.fenNach, SERIE.schluesseltiefe, SERIE.multi);
    const v = verlust(vor.cp, nach.cp, new Chess(a.fen).turn()), fehler = v >= 5;
    const f = await baueFolge(a.fenNach, SERIE.abwLaenge, kurs, ctx, false);
    const ff = fenFolge(a.fenNach, f.z), werte = [nach];
    for (const fen of ff.slice(1)) werte.push(await wertVon(ctx, fen));
    const stellungen = f.z.map((zug, i) => {
      const s = werte[i], seite = new Chess(ff[i]).turn(), l = verlust(s.cp, werte[i + 1].cp, seite);
      return {at: i, fen: ff[i], cp: s.cp, t: s.t, bester: s.varianten[0]?.z[0] ?? null, gespielt: zug, h: f.h[i],
        seite, nach: werte[i + 1].cp, verlust: l, zeichen: zugzeichen(l)};
    });
    const last = werte.at(-1);
    stellungen.push({at: f.z.length, fen: ff.at(-1), cp: last.cp, t: last.t, bester: last.varianten[0]?.z[0] ?? null,
      ende: true, weiter: last.varianten[0]?.z || []});
    const antwort = stellungen[0];
    out.push({rang: r + 1, weg: 'hauptfolge', knoten: {at: a.at, z: z.slice(0, a.at), fen: a.fen, epd: epd(new Chess(a.fen)), n: a.n,
      cp: vor.cp, t: vor.t, bester: vor.varianten[0].z[0], varianten: vor.varianten},
    zug: a.zug, besuche: a.besuche, haeufigkeit: fehlzugStatistik(a.fen, a.zug, ctx.human),
    z: [...z.slice(0, a.at), a.zug], fen: a.fenNach, epd: epd(new Chess(a.fenNach)), cp: nach.cp, t: nach.t,
    verlust: v, zeichen: zugzeichen(v), art: fehler ? 'strafe' : 'antwort', ...(fehler ? {strafe: pvFolge({...nach, fen: a.fenNach})} : {}),
    antwort: antwort ? {zug: antwort.gespielt, h: antwort.h, quelle: f.quellen[0], engineBester: antwort.bester,
      varianten: nach.varianten, abstand: antwort.verlust, buchGleichEngine: antwort.gespielt === antwort.bester} : null,
    folge: {z: f.z, h: f.h.join(''), quellen: f.quellen, stellungen}});
  }
  return out;
}

// Fallen und Fragen aus human.json: Knoten mit n ≥ 100 auf den Linien, Züge mit Anteil
// ≥ 5 %, Verlust bei Tiefe 22 ab 10 (Falle) bzw. ab 5 Punkten (Frage, nur Lernender).
// linien: [{ort, z, fens, ab}] mit fens[0] als Ausgangsstellung von z; Knoten erst ab Index ab
// (Kern bzw. nach der Abweichung), damit der gemeinsame Stamm mehrerer Kurse nicht zählt.
export async function serieKandidaten(kurs, linien, ctx) {
  const knoten = new Set(), kand = [];
  for (const l of linien) for (let i = Math.max(1, l.ab); i < l.fens.length; i++) {
    const c = new Chess(l.fens[i]), key = epd(c), d = ctx.human[key];
    if (!d || d[0] < SERIE.nMin || knoten.has(key) || c.isGameOver()) continue;
    knoten.add(key);
    const w = await wertVon(ctx, l.fens[i]);
    for (const [zug, anteil] of d[1]) {
      if (anteil < SERIE.anteilMin) continue;
      const b = new Chess(l.fens[i]); b.move(zug);
      if (b.isGameOver()) continue;
      const nach = await wertVon(ctx, b.fen()), v = verlust(w.cp, nach.cp, c.turn());
      if (v >= SERIE.frageVerlust) kand.push({ort: {...l.ort, at: i}, fen: l.fens[i], epd: key, vorFen: l.fens[i - 1],
        stellen: l.z[i - 1], vorZ: l.z.slice(0, i), zug, anteil, n: d[0], besuche: Math.round(d[0] * anteil),
        fehlerFen: b.fen(), seite: c.turn(), verlust22: v});
    }
  }
  return kand.sort((a, b) => b.besuche - a.besuche || a.zug.localeCompare(b.zug));
}

// Ersatz, wenn die Linien für eine Seite keine Falle liefern: der ganze human.json-Teilbaum
// ab dem Kern (Knoten n ≥ 100, erreichbar über Züge mit Anteil ≥ 5 %). Paare (Knoten, Zug)
// nach Besuchen absteigend; je Seite endet die Suche beim ersten Paar mit Verlust ab 10 –
// dasselbe Ergebnis wie alles rechnen und sortieren, nur billiger. Höchstens fallenScanMax Paare.
export function serieBaum(kurs, ctx) {
  const c = new Chess(), kern = kurs.z.split(' ');
  kern.forEach(m => c.move(m));
  const besucht = new Set(), paare = [], q = [{fen: c.fen(), z: kern}];
  while (q.length) {
    const {fen, z} = q.shift(), b = new Chess(fen), key = epd(b), d = ctx.human[key];
    if (besucht.has(key) || !d || d[0] < SERIE.nMin || b.isGameOver()) continue;
    besucht.add(key);
    for (const [zug, anteil] of [...d[1]].sort(nachHaeufigkeit)) {
      if (anteil < SERIE.anteilMin) continue;
      const x = new Chess(fen); x.move(zug);
      paare.push({fen, epd: key, z, zug, anteil, n: d[0], besuche: Math.round(d[0] * anteil), seite: b.turn()});
      q.push({fen: x.fen(), z: [...z, zug]});
    }
  }
  return paare.sort((a, b) => b.besuche - a.besuche || a.zug.localeCompare(b.zug) || a.epd.localeCompare(b.epd));
}

async function baumKandidat(kurs, fehlerSeite, ctx) {
  const paare = serieBaum(kurs, ctx), alle = paare.filter(p => p.seite === fehlerSeite);
  let gescannt = 0;
  for (const p of alle) {
    if (gescannt >= SERIE.fallenScanMax) break;
    gescannt++;
    const x = new Chess(p.fen); x.move(p.zug);
    if (x.isGameOver()) continue;
    const v = verlust((await wertVon(ctx, p.fen)).cp, (await wertVon(ctx, x.fen())).cp, fehlerSeite);
    if (v < SERIE.fallenVerlust) continue;
    const vor = new Chess(); p.z.slice(0, -1).forEach(m => vor.move(m));
    // Weg ab dem Kern: B = Buchzug der Seite des Lernenden an dieser Stellung, S = nur Häufigkeit.
    const w = new Chess(), kern = kurs.z.split(' ').length;
    const weg = p.z.map(m => { const h = buchZuege(ctx.buch, epd(w)).has(m) ? 'B' : 'S'; w.move(m); return h; }).slice(kern).join('');
    return {kand: {ort: {art: 'baum', at: p.z.length}, fen: p.fen, epd: p.epd, vorFen: vor.fen(), stellen: p.z.at(-1),
      vorZ: p.z, zug: p.zug, anteil: p.anteil, n: p.n, besuche: p.besuche, fehlerFen: x.fen(), seite: fehlerSeite,
      verlust22: v, weg}, gescannt, gesamt: alle.length};
  }
  return {kand: null, gescannt, gesamt: alle.length};
}

export async function serieFallen(kurs, kand, ctx) {
  const fallen = [], suche = [];
  for (const art of ['stellen', 'meiden']) {
    const fehlerSeite = art === 'stellen' ? (kurs.seite === 'w' ? 'b' : 'w') : kurs.seite;
    let f = kand.find(k => k.seite === fehlerSeite && k.verlust22 >= SERIE.fallenVerlust);
    const eintrag = {art, fehlerSeite, gefunden: Boolean(f), kandidaten: kand.filter(k => k.seite === fehlerSeite && k.verlust22 >= SERIE.fallenVerlust).length};
    if (!f) {
      const b = await baumKandidat(kurs, fehlerSeite, ctx);
      f = b.kand;
      Object.assign(eintrag, {gefunden: Boolean(f), baum: {gescannt: b.gescannt, gesamt: b.gesamt, max: SERIE.fallenScanMax}});
    }
    suche.push(eintrag);
    if (!f) continue;
    const setzer = fehlerSeite === 'w' ? 'b' : 'w';
    const vor = await wertVon(ctx, f.vorFen, SERIE.schluesseltiefe, SERIE.multi);
    const gestellt = await wertVon(ctx, f.fen, SERIE.schluesseltiefe, SERIE.multi);
    const fehler = await wertVon(ctx, f.fehlerFen, SERIE.schluesseltiefe, SERIE.multi);
    const anderer = vor.varianten.find(v => v.z[0] !== f.stellen);
    const abstand = anderer ? verlust(anderer.cp, gestellt.cp, setzer) : 0;
    fallen.push({id: `${kurs.id}-falle-${art}`, art, seite: setzer, fehlerSeite,
      quelle: {datei: 'human.json', art: 'suche', ort: f.ort, ...(f.weg !== undefined ? {weg: f.weg} : {}),
        regel: `${f.ort.art === 'baum' ? `Teilbaum ab dem Kern nach Besuchen (höchstens ${SERIE.fallenScanMax} Paare), ` : ''}n ≥ ${SERIE.nMin}, Anteil ≥ ${SERIE.anteilMin * 100} %, Verlust ab ${SERIE.fallenVerlust} Punkten bei Tiefe ${SERIE.tiefe}`},
      z: f.vorZ.slice(0, -1), fen: f.vorFen, epd: epd(new Chess(f.vorFen)), stellen: f.stellen,
      gestellt: {fen: f.fen, epd: f.epd, at: f.vorZ.length},
      fehler: f.zug, haeufigkeit: fehlzugStatistik(f.fen, f.zug, ctx.human), besuche: f.besuche, verlust22: f.verlust22,
      verlust: verlust(gestellt.cp, fehler.cp, fehlerSeite),
      strafe: pvFolge({...fehler, fen: f.fehlerFen}), verteidigung: pvFolge({...gestellt, fen: f.fen}),
      gesund: {cp: gestellt.cp, t: gestellt.t, besterAnderer: anderer?.z[0] ?? null, andererCp: anderer?.cp ?? null,
        andererT: anderer?.t ?? null, andererFolge: anderer?.z ?? [], abstand, schwelle: SERIE.gesund,
        einheit: 'Prozentpunkte Gewinnaussicht', erfuellt: abstand <= SERIE.gesund}});
  }
  return {fallen, fallenSuche: suche};
}

function frageAus(nr, s, w, falsch, seite, extra) {
  const best = s.varianten[0], vl = verlust(best.cp, falsch.cp, seite);
  return {nr, fen: s.fen, epd: epd(new Chess(s.fen)), seite, m: best.z[0], mCp: best.cp, mFolge: best.z, t: s.t,
    w, wCp: falsch.cp, verlust: vl, zeichen: zugzeichen(vl), ...extra,
    widerlegung: {z: falsch.z, h: 'E'.repeat(falsch.z.length), t: falsch.t},
    ok: s.varianten.slice(1).filter(v => v.z[0] !== w && verlust(best.cp, v.cp, seite) < 5)
      .map(v => ({zug: v.z[0], cp: v.cp, verlust: verlust(best.cp, v.cp, seite)}))};
}

export async function serieFragen(kurs, kand, p, ctx) {
  const fragen = [], benutzt = new Set();
  for (const k of kand.filter(k => k.seite === kurs.seite)) {
    if (fragen.length >= SERIE.fragenMax || benutzt.has(k.epd)) continue;
    const s = {...await wertVon(ctx, k.fen, SERIE.schluesseltiefe, SERIE.multi), fen: k.fen};
    const nach = await wertVon(ctx, k.fehlerFen, SERIE.schluesseltiefe, SERIE.multi);
    if (s.varianten[0].z[0] === k.zug || verlust(s.cp, nach.cp, kurs.seite) < SERIE.frageVerlust) continue;
    benutzt.add(k.epd);
    fragen.push(frageAus(fragen.length + 1, s, k.zug, {cp: nach.cp, t: nach.t, z: nach.varianten[0]?.z || []}, kurs.seite,
      {ort: k.ort, verlockend: 'haeufiger-fehler', haeufigkeit: fehlzugStatistik(k.fen, k.zug, ctx.human)}));
  }
  // Ersatz: Stellungen der Hauptfolge mit dem Lernenden am Zug, deren zweitbester Zug ab 10 Punkten verliert.
  const fens = fenFolge(new Chess().fen(), p.z.split(' '));
  for (let i = p.kern, n = 0; i < fens.length && fragen.length < SERIE.fragenMin && n < SERIE.ersatzFragenScan; i++) {
    const c = new Chess(fens[i]);
    if (c.turn() !== kurs.seite || c.isGameOver() || benutzt.has(epd(c))) continue;
    n++;
    const s = {...await wertVon(ctx, fens[i], SERIE.schluesseltiefe, SERIE.multi), fen: fens[i]}, v2 = s.varianten[1];
    if (!v2 || verlust(s.cp, v2.cp, kurs.seite) < SERIE.fallenVerlust) continue;
    benutzt.add(epd(c));
    fragen.push(frageAus(fragen.length + 1, s, v2.z[0], {cp: v2.cp, t: v2.t, z: v2.z.slice(1)}, kurs.seite,
      {ort: {art: 'hauptfilm', at: i}, verlockend: 'zweitbester-zug'}));
  }
  return fragen;
}

export function serieKopf(kurs, texte, engine, threads) {
  return {v: SERIE.v, id: kurs.id, kern: kurs.z, seite: kurs.seite, engine, threads, serie: SERIE,
    humanSha256: sha(texte.human), linienSha256: sha(texte.linien)};
}

// Ein Kurs vollständig. London (hauptfilm vorhanden): nur die häufigkeitsbelegten Fallen.
export async function rechneSerienKurs(kurs, ctx) {
  if (kurs.hauptfilm) {
    const fens = fenFolge(new Chess().fen(), kurs.hauptfilm.z.split(' '));
    const linien = [{ort: {art: 'hauptfilm'}, z: kurs.hauptfilm.z.split(' '), fens, ab: kurs.z.split(' ').length},
      ...(kurs.abweichungen || []).map(a => ({ort: {art: 'abweichung', rang: a.rang}, z: [...a.z, ...a.folge.z],
        fens: fenFolge(new Chess().fen(), [...a.z, ...a.folge.z]), ab: a.z.length}))];
    const kand = await serieKandidaten(kurs, linien, ctx);
    return {nurFallen: true, ...await serieFallen(kurs, kand, ctx)};
  }
  const hauptfolge = await serieHauptfolge(kurs, ctx);
  const rechnung = await serieRechnung(hauptfolge, ctx);
  const abweichungen = await serieAbweichungen(kurs, hauptfolge, ctx);
  const linien = [{ort: {art: 'hauptfilm'}, z: hauptfolge.z.split(' '), fens: fenFolge(new Chess().fen(), hauptfolge.z.split(' ')), ab: hauptfolge.kern},
    ...abweichungen.map(a => ({ort: {art: 'abweichung', rang: a.rang}, z: [...a.z, ...a.folge.z],
      fens: fenFolge(new Chess().fen(), [...a.z, ...a.folge.z]), ab: a.z.length}))];
  const kand = await serieKandidaten(kurs, linien, ctx);
  const {fallen, fallenSuche} = await serieFallen(kurs, kand, ctx);
  const fragen = await serieFragen(kurs, kand, hauptfolge, ctx);
  const stat = [{art: 'kern', epd: kurs.kern, ort: {art: 'hauptfilm', at: hauptfolge.kern}},
    ...(abweichungen[0] ? [{art: 'weggabelung', epd: abweichungen[0].knoten.epd, ort: {art: 'hauptfilm', at: abweichungen[0].knoten.at}}] : []),
    ...fallen.map(f => ({art: 'falle', epd: f.gestellt.epd, ort: {art: 'falle', id: f.id}}))];
  return {hauptfolge, rechnung, abweichungen, fallen, fallenSuche, fragen, stat,
    partie: null, partieGrund: 'Keine zweite unabhängige Quelle für Meisterpartien erlaubt (ke-serie1); Hauptfolge aus B/S/E.'};
}

// Alle Kurse nacheinander; je Kurs ein externer Cache und eine Ergebnisdatei. Ein Fehler
// stoppt nur diesen Kurs. Liest alle Eingaben vorher (texte), damit ein Rebase nicht stört.
export async function rechneSerie(dir, {analyse, engine, threads = 8, texte, nur, log = console.log}) {
  const rootPath = resolve(fileURLToPath(root));
  if (!isAbsolute(dir) || resolve(dir).startsWith(rootPath + '/') || !Number.isInteger(threads) || threads < 1 || threads > 8) {
    throw Error('Externer Ordner und höchstens acht Threads erforderlich');
  }
  mkdirSync(dir, {recursive: true});
  const plan = JSON.parse(texte.plan), human = JSON.parse(texte.human), fertig = [];
  for (const kurs of plan.kurse.filter(k => !nur || nur.includes(k.id))) {
    const ziel = `${dir}/${kurs.id}.json`;
    if (existsSync(ziel)) { fertig.push(kurs.id); continue; }
    try {
      const kopf = serieKopf(kurs, texte, engine, threads), cacheDatei = `${dir}/${kurs.id}.cache.json`;
      const cache = existsSync(cacheDatei) ? JSON.parse(readFileSync(cacheDatei, 'utf8')) : {...kopf, k: {}};
      // Suchen hängen nur an fen, Tiefe, MultiPV und Engine; Eingaben dürfen sich ändern.
      for (const k of ['v', 'engine', 'threads']) if (JSON.stringify(cache[k]) !== JSON.stringify(kopf[k])) throw Error(`Cache passt nicht: ${k}`);
      let neu = 0;
      const suche = async (fen, depth, multi) => {
        const key = `${depth}|${multi}|${fen}`;
        if (!cache.k[key]) {
          cache.k[key] = bewerteZeilen(fen, await analyse(fen, {depth, multi}), depth, multi);
          writeFileSync(cacheDatei + '.tmp', JSON.stringify(cache));
          renameSync(cacheDatei + '.tmp', cacheDatei);
          if (++neu % 25 === 0) log(`${kurs.id}: ${Object.keys(cache.k).length} Suchen`);
        }
        return cache.k[key];
      };
      const ctx = {human, buch: serieBuch(texte.linien, kurs.seite), suche};
      log(`${kurs.id}: Start`);
      const ergebnis = {...kopf, ...await rechneSerienKurs(kurs, ctx), suchen: Object.keys(cache.k).length};
      writeFileSync(ziel + '.tmp', JSON.stringify(ergebnis, null, 1) + '\n');
      renameSync(ziel + '.tmp', ziel);
      fertig.push(kurs.id);
      log(`${kurs.id}: fertig (${ergebnis.suchen} Suchen)`);
    } catch (e) { log(`${kurs.id}: FEHLER ${e.stack}`); }
  }
  return fertig;
}

// Einsammeln: fertige <id>.json einmalig in den Plan übernehmen. erstelle() liest die Felder
// danach aus der Datei (vorhandeneSerie), nie neu abgeleitet; muster.json und stufen.json
// werden nur beim Einsammeln gelesen, damit Änderungen anderer Spuren --check nicht röten.
const SERIE_FELDER = ['hauptfolge', 'rechnung', 'abweichungen', 'fallen', 'fallenSuche', 'fragen', 'stat',
  'muster', 'abschnitte', 'partie', 'partieGrund', 'serieQuelle'];
const LONDON_SERIE_FELDER = ['fallenSerie', 'fallenSuche', 'statSerie', 'musterSerie', 'serieQuelle'];
const PARTIE_OFFEN = 'Meisterpartie noch nicht geprüft: Abgleich mit dem lokalen Elite-Auszug, sonst eine Wikipedia-Abfrage (ke-q1), folgt als eigene Scheibe; bis dahin Hauptfolge aus B/S/E.';

// ke-q1: je Kurs eine Meisterpartie aus dem Masters-Explorer (ab 2023, unter den 15 Spitzenpartien der
// Kernstellung, Sieg der Lernseite), deren Züge im lokalen Broadcast-Auszug (roh/elite, Partien am Brett
// 2023–2026) exakt gleich stehen. Wahl: am Brett vor online/Armageddon, dann Tempo aus der ersten
// Uhrzeit des Auszugs (klassisch ≥ 60 min, schnell ≥ 10 min), dann Explorer-Rang. Der Generator braucht kein Netz.
const PARTIEN = {
  abgerufen: '2026-12-30', anfragen: {explorer: 19, pgn: 53, wikipedia: 0},
  auszug: '~/.local/share/schachcoach/roh/elite/lichess_db_broadcast_*.pgn.zst (36 Monatsdateien gelesen)',
  geprueft: 'gegen lokalen Auszug geprüft',
  kurse: {
    "e-italienisch": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,g1f3,b8c6,f1c4&since=2023&topGames=15&moves=0", "belegt": 3, "id": "O9l9DaGM", "weiss": "Caruana, F.", "schwarz": "Carlsen, M.", "turnier": "CCT Final KO 2023", "ort": "Toronto CAN", "datum": "2023.12.14", "runde": "1.24", "ergebnis": "1-0", "adresse": "https://explorer.lichess.ovh/masters/pgn/O9l9DaGM", "pgnSha256": "7916cd5f39213bcbf0b3fe83f8f77c3e392d905f924563b441c31b2666bc0578", "tempo": "schnell", "startzeitSekunden": 905, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2023-12.pgn.zst", "adresse": "https://lichess.org/broadcast/champions-chess-tour-finals-2023/sf2-game-4/wMM8Oo0Y/gqBjAGTo", "broadcast": "Champions Chess Tour Finals 2023"}, "z": "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 Bg5 h6 Bh4 Be7 Bg3 d6 a4 O-O a5 Be6 Bxe6 fxe6 c3 b5 Qb3 Qd7 O-O a6 Nbd2 Nh5 Rfd1 g5 h3 Nf4 Bxf4 Rxf4 d4 Raf8 d5 Nd8 Nf1 h5 Ne3 g4 hxg4 hxg4 Nh2 Rxf2 Nexg4 R2f4 c4 bxc4 Qg3 Kh7 Qh3+ Kg8 Ra3 Bg5 Rg3 Qg7 Nf3 Rxf3 gxf3 Kf7 Nf2 Ke7 Rc1 Rh8 Qg4 Nf7 Rxc4 Kd8 dxe6"},
    "e-caro-kann": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,c7c6&since=2023&topGames=15&moves=0", "belegt": 1, "id": "xaWW1Qbq", "weiss": "Carlsen, M.", "schwarz": "Rapport, R.", "turnier": "FIDE World Rapid Team", "ort": "Almaty KAZ", "datum": "2024.08.02", "runde": "4.1", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/xaWW1Qbq", "pgnSha256": "6bc89a258feed2edb38aad70d52c71a5360767886e70ff113b64fc506cfd5c25", "tempo": "schnell", "startzeitSekunden": 917, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2024-08.pgn.zst", "adresse": "https://lichess.org/broadcast/fide-world-rapidblitz-team-championships-2024--rapid-matches-1-10/round-4/an3fhzGS/GIlIrObS", "broadcast": "FIDE World Rapid&Blitz Team Championships 2024 | Rapid Matches 1-10"}, "z": "e4 c6 d4 d5 exd5 cxd5 Bd3 Nf6 h3 Nc6 c3 e5 dxe5 Nxe5 Qe2 Ne4 Bb5+ Bd7 Nf3 Ng6 Be3 Bd6 Nbd2 O-O Bxd7 Qxd7 Rd1 Rfe8 Nxe4 Rxe4 Ng5 Nf4 Qf3 Qb5 g3 f6 gxf4 fxg5 fxg5 Rf8 Qg2 Rfe8 Qf1 Qxb2 Rd2"},
    "e-beschleunigter-drache": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,c7c5,g1f3,b8c6,d2d4,c5d4,f3d4,g7g6&since=2023&topGames=15&moves=0", "belegt": 1, "id": "99jlOhc5", "weiss": "Firouzja, Alireza", "schwarz": "Abdusattorov, Nodirbek", "turnier": "FIDE World Rapid Team", "ort": "London ENG", "datum": "2025.06.13", "runde": "12.1", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/99jlOhc5", "pgnSha256": "81cac9935780886817a774aae50c16c720616c67bf04d62b7a641154a92c1346", "tempo": "schnell", "startzeitSekunden": 919, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2025-06.pgn.zst", "adresse": "https://lichess.org/broadcast/fide-world-rapid--blitz-team-championships-2025--rapid-matches-1-10/round-12/uueyDmFf/49fU2BPX", "broadcast": "FIDE World Rapid & Blitz Team Championships 2025 | Rapid (Matches 1-10)"}, "z": "e4 c5 Nf3 g6 d4 cxd4 Nxd4 Nc6 c4 Bg7 Be3 Qb6 Nb5 Qa5+ N5c3 d6 Be2 Qb4 Qc1 Bd4 Bf4 Nf6 Nd2 Bxc3 bxc3 Qa5 Rb1 O-O O-O Be6 c5 d5 e5 Ne4 Nxe4 dxe4 Qe3 Qxa2 Ra1 Qb3 h4 h5 Rfb1 Qc2 Rxb7 Rab8 Rc1 Qxc1+ Qxc1 Rxb7 Qa1 Rb3 Qa4 Rc8 Bb5 Nxe5 Bxe5 Rxc5 Qxa7 Rbxb5 Bd4 Rc8 Qxe7 Rf5 Qb7 Rd5 Qb1 Bf5 Qa2 Be6 Qe2 Bf5 Qe3 Rcd8 Kh2 Kh7 Qd2 Be6 Qb2 Rf5 Qb7 Rfd5 Bf6 Rc8 Qb4 Rf5 Bd4 Rf4 Qe7 Rf5 Qb7 Rf4 Qe7 Rf5 Kg3 Rg8 Be3 Rc8 Qb4 Rc4 Qb2 Rd5 Bd4 Rf5 Qb7 Rd5 Qa7 Rc8 Kf4 Rf5+ Ke3 Re8 Qb7 Rc8 Qa7 Re8 Qb7 Bd5 Qd7 Ra8 Qe7 Bc4 Qc7 Bd3 Be5 Bf1 Qc6 Rd8 Qc7 Rd1 Qb8 f6 Qc7+ Kg8 Bd6 Bxg2 Qd8+ Kh7 Qe7+ Kg8 Qf8+ Kh7 Qf7+ Kh8 Qf8+ Kh7 f4 Rd3+ Kf2 Rd2+ Ke1 Rxd6 Qxd6 e3 Qe7+ Kg8 c4 Bf3 Qxe3 Bg4 Qe7 g5 fxg5 Re5+ Qxe5 fxe5 Kf2 Kf7"},
    "e-slawisch": {"abfrage": "https://explorer.lichess.ovh/masters?play=d2d4,d7d5,c2c4,c7c6&since=2023&topGames=15&moves=0", "belegt": 1, "id": "760Lo8sq", "weiss": "Carlsen, M.", "schwarz": "Firouzja, Alireza", "turnier": "CCT Final Playoff 2023", "ort": "Toronto CAN", "datum": "2023.12.12", "runde": "7.1", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/760Lo8sq", "pgnSha256": "4ef8f5773ead0bf395c731c572d309a15362380df3724b25e021de177abeaea5", "tempo": "schnell", "startzeitSekunden": 904, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2023-12.pgn.zst", "adresse": "https://lichess.org/broadcast/champions-chess-tour-finals-2023/rr7-game-1/TG08xuA0/g5h3tcAN", "broadcast": "Champions Chess Tour Finals 2023"}, "z": "d4 d5 c4 c6 e3 Nf6 Nc3 e6 Nf3 Nbd7 Qc2 Bd6 Bd2 O-O O-O-O a6 e4 e5 dxe5 Nxe5 cxd5 cxd5 Bg5 Be6 exd5 Bd7 Kb1 Rc8 Bd3 h6 Bh4 Nxf3 gxf3 Be5 Rhe1 Bxc3 bxc3 g5 Bg3 Qa5 c4 Nxd5 Bh7+ Kh8 Be5+ f6 Be4 Ba4 Qd2 Qb6+ Bb2 Nf4 Qd6 Qxd6 Rxd6 Kg7 Bxb7 Rxc4 Re7+ Kg8 Bxa6 Rc2 Bd3 Nxd3 Rxd3 Rb8 Rb3 Bxb3 axb3 Rxf2 Bxf6 Rxb3+"},
    "e-laeuferspiel": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,f1c4&since=2023&topGames=15&moves=0", "belegt": 2, "id": "dK25MFyF", "weiss": "Aravindh, Chithambaram VR.", "schwarz": "Artemiev, V.", "turnier": "10th Gashimov Mem Rapid", "ort": "Shusha AZE", "datum": "2024.09.27", "runde": "7.3", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/dK25MFyF", "pgnSha256": "11c86d44b6cc15bcc9ddcacf1ee9a82d5a1287f27487ae1006cae80ee44118e4", "tempo": "schnell", "startzeitSekunden": 918, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2024-09.pgn.zst", "adresse": "https://lichess.org/broadcast/vugar-gashimov-memorial-2024--rapid/round-7/dHYuC2xi/vZ3WxNhh", "broadcast": "Vugar Gashimov Memorial 2024 | Rapid"}, "z": "e4 e5 Bc4 Nf6 Nc3 Nxe4 Qh5 Nd6 Bb3 Be7 Qxe5 O-O Nf3 Nc6 Qf4 Na5 O-O Nxb3 axb3 b6 Nd5 Bb7 Nxe7+ Qxe7 Re1 Qd8 d3 Re8 Bd2 Re6 Bc3 f6 Re3 Qf8 b4 Nb5 Bd2 Qd6 Qg4 Bxf3 Qxf3 Rae8 Qh5 Nd4 Qd1 Nc6 b5 Nd4 Rxa7 Nxb5 Ra4 Nd4 h3 c5 Ra6 Qb8 c3 Qb7 Qa4 b5 Qa2 Qxa6 Qxa6 Rxa6 Rxe8+ Kf7 Rb8 Ra1+ Kh2 Rd1 Be3 Ne6 Rxb5 Rxd3 c4 d6 g4 g5 Kg2 Nd4 Rb7+ Kg6 Bxd4 Rxd4 b3 h5 f3 Rd2+ Kg1 f5 b4 hxg4 hxg4 fxg4 fxg4 Rd4 Kf2 Kf6 bxc5 dxc5 Kf3 Rf4+ Kg3 Rxc4 Rc7 Rc1 Kf2 Rc4 Ke3 Ke5 Rc8 Rc3+ Kd2 Rc4 Ke3 Kd6 Rd8+ Kc6 Rc8+ Kd7 Rg8 Rxg4 Rg6 Ke7 Kf3 Kf7 Rc6 Rf4+ Ke3 c4 Ke2 Kg7 Ke3 Rh4 Kf3 Rd4 Ke3 Rf4 Ke2 Kf7 Ke3 Rh4 Kf3 Ke7 Ke3 c3 Ke2 Rh2+ Kf3 Kd7 Rc4 Rh4 Rc5 Kd6"},
    "e-philidor": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,g1f3,d7d6&since=2023&topGames=15&moves=0", "belegt": 2, "id": "jkjtZQxS", "weiss": "Karthikeyan, M2.", "schwarz": "Panchanathan, M.", "turnier": "58th Biel Master Open", "ort": "Biel SUI", "datum": "2025.07.18", "runde": "5.2", "ergebnis": "1-0", "adresse": "https://explorer.lichess.ovh/masters/pgn/jkjtZQxS", "pgnSha256": "426b6b21e5b44e0870582c606fd9554fe748ef74579b0afd9e6e97a77eca46e0", "tempo": "klassisch", "startzeitSekunden": 6055, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2025-07.pgn.zst", "adresse": "https://lichess.org/broadcast/58th-international-chess-festival-biel-open--master-tournament/round-5/1cWvE8Ih/wvLNU2kU", "broadcast": "58th International Chess Festival Biel (Open) | Master tournament"}, "z": "e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bf4 O-O Qd2 Nc6 O-O-O Nxd4 Qxd4 a6 f3 b5 g4 c5 Qd2 b4 Nd5 Nxd5 exd5 a5 h4 a4 Bd3 Bf6 g5 Bd4 c3 bxc3 bxc3 Be5 Bxe5 dxe5 Qe3 c4 Bc2 Qd6 h5 Rb8 Rde1 Re8 Qe4 g6 hxg6 fxg6 Qxc4 Rd8 Qxa4 Bf5 Bxf5 gxf5 Qa7 Rd7 Rh6 Rxa7 Rxd6 e4 Kd2 Rxa2+ Ke3 Ra4 Rf6 Re8 f4 Rc4 Rxf5 Rxc3+ Kd4 Rd3+ Kc5 Rf3 Kd6 e3 Re5 Rf8 R1xe3 R3xf4 Re8 Rxe8 Rxe8+ Kf7 Re5 Ra4 Kc7"},
    "e-schottisch": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,g1f3,b8c6,d2d4&since=2023&topGames=15&moves=0", "belegt": 2, "id": "o2Y0j68p", "weiss": "Christiansen, Johan-Sebastian", "schwarz": "Tabatabaei, M.", "turnier": "Bundesliga 2024-25", "ort": "Deggendorf GER", "datum": "2025.04.26", "runde": "14.4", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/o2Y0j68p", "pgnSha256": "54368f5ae8c15c7e586f43822d8d6e9e8a45a89328ccbc90dc459149b99781c3", "tempo": "klassisch", "startzeitSekunden": 5457, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2025-04.pgn.zst", "adresse": "https://lichess.org/broadcast/german-bundesliga-202425--bundesliga/round-14/rLg5uXXT/UBsmfk5A", "broadcast": "German Bundesliga 2024/25 | Bundesliga"}, "z": "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O Be7 c4 d4 Qf3 Rb8 Nd2 O-O Nb3 c5 Bf4 Rb6 Rfe1 h6 Be5 Ng4 Bg3 Nf6 Be5 Re8 Qg3 Qd7 Re2 Bf8 Rae1 Nh5 Qf3 g6 Qd5 Rd8 Qxd7 Rxd7 h3 Ra6 Bh2 Nf6 Be5 Nh5 Bh2 Ng7 Re5 Ne6 Bxg6 Rxa2 Bf5 Rb7 Nxc5 Bxc5 Rxc5 Nxc5 Bxc8 Re7 Rd1 Rxb2 Bd6 Re8 Bf5 Ne4 c5 Nxd6 cxd6 Rb4 d7 Rd8 Ra1 d3 Kf1 Rd4 Ke1 d2+ Kd1 Rd5 g4 a5 Ra4 Kf8 Rc4 Ke7 Re4+ Kd6 Rc4 h5 f3 Ke7 Re4+ Kf8 Rc4 Ke7 Re4+ Kd6 Rc4 h4 f4 Rc5 Rd4+ Rd5 Rc4 Ke7 Re4+ Kf8 Rc4 f6 Rc6 Ke7 Rc4 Rxf5 gxf5 Rxd7 Re4+ Kf7 Rc4 Rd3 Rc7+ Kg8 Ra7 Rxh3 Kxd2 Ra3 Ke2 h3 Kf2 Ra2+ Kg1 a4 Kh1 a3 Kg1 Kf8 Kh1 Ke8 Kg1 Kd8 Kh1 Kc8 Kg1 Kb8 Ra4 Kc7 Kh1 Kc6 Kg1 Kb5 Ra8 Kb4 Rb8+ Kc4 Ra8 Kd4 Kh1 Ke4 Kg1 Kxf5 Kh1 Kxf4 Kg1 f5 Kh1 Kg3 Rg8+ Kf3"},
    "e-indisch-gegen-london": {"abfrage": "https://explorer.lichess.ovh/masters?play=d2d4,g8f6&since=2023&topGames=15&moves=0", "belegt": 1, "id": "RX7gmxPB", "weiss": "Nakamura, Hi", "schwarz": "Caruana, F.", "turnier": "Clutch Chess: Champions", "ort": "Saint Louis USA", "datum": "2025.10.27", "runde": "2.1", "ergebnis": "1-0", "adresse": "https://explorer.lichess.ovh/masters/pgn/RX7gmxPB", "pgnSha256": "d721f090550af22932a377f1ae4d27dd44418d306de5678d7f94a7c1ccd82373", "tempo": "schnell", "startzeitSekunden": 609, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2025-10.pgn.zst", "adresse": "https://lichess.org/broadcast/2025-clutch-chess-champions-showdown/round-1--game-2/hNwsyVxv/kdlGOHO8", "broadcast": "2025 Clutch Chess: Champions Showdown"}, "z": "d4 Nf6 c4 g6 f3 Bg7 e4 O-O Nc3 d6 Bg5 c5 d5 e6 Qd2 exd5 cxd5 a6 a4 Re8 Nge2 Nbd7 Ng3 Ne5 Be2 c4 O-O Bd7 a5 b5 Na2 h6 Be3 h5 Nb4 h4 Nh1 Nh7 f4 Ng4 Bxg4 Bxg4 Nf2 Nf6 Bb6 Qd7 Rae1 h3 g3 Bf3 Bd4 Bg2 Qc3 Nh5 Bxg7 Nxg7 Qf6 Nh5 Qg5 Kg7 f5 Qe7 Qd2 Bxf1 Nc6 Qc7 Rxf1 Nf6 Qf4 Re5 fxg6 fxg6 Nxh3 Rf8 Nxe5 dxe5 Qh4 Qc5+ Kg2 Nh7 Rxf8 Qxf8 Nf2 Nf6 Qg5 Qd6 Qe3 Qc7 Qa3 Ne8 Ng4 Nd6 Qe3 b4 Qh6+ Kg8 Nf6+"},
    "e-spanisch": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,g1f3,b8c6,f1b5&since=2023&topGames=15&moves=0", "belegt": 2, "id": "Xt4rw0tc", "weiss": "Caruana, F.", "schwarz": "Carlsen, M.", "turnier": "85th Tata Steel Masters", "ort": "Wijk aan Zee NED", "datum": "2023.01.22", "runde": "8.2", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/Xt4rw0tc", "pgnSha256": "0219313e5bfcdb52879e644c07f56d09dc65672c3eabd155ca3c19e985da8876", "tempo": "klassisch", "startzeitSekunden": 6057, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2023-01.pgn.zst", "adresse": "https://lichess.org/broadcast/tata-steel-masters-2023/round-8/LejdhBJ0/f2Bj05Jz", "broadcast": "Tata Steel Masters 2023"}, "z": "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4 b4 a5 d6 c3 Rb8 h3 h6 d4 bxc3 bxc3 exd4 Nxd4 Bd7 Bf4 Ne5 Na3 Re8 Bg3 Bf8 f4 Nc6 e5 dxe5 fxe5 Nxd4 cxd4 Bc6 Bc2 Qd5 Re2 Rb4 Kh2 Rxd4 Qb1 Ne4 Bxe4 Rxe4 Rxe4 Qxe4 Qxe4 Bxe4 Nc4 Rb8 Rc1 Rb5 e6 fxe6 Bxc7 Rc5 Bf4 Bd5"},
    "e-damenbauer-e6": {"abfrage": "https://explorer.lichess.ovh/masters?play=d2d4,e7e6&since=2023&topGames=15&moves=0", "belegt": 3, "id": "CLt0AoUA", "weiss": "Wojtaszek, R.", "schwarz": "Fedoseev, Vl3", "turnier": "FIDE World Cup 2025", "ort": "Goa IND", "datum": "2025.11.08", "runde": "3.2", "ergebnis": "1-0", "adresse": "https://explorer.lichess.ovh/masters/pgn/CLt0AoUA", "pgnSha256": "a68653d9230726fd7d80e8567b428c5ffae4a0f9377bd1d00ba8cc5797a9934a", "tempo": "klassisch", "startzeitSekunden": 5459, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2025-11.pgn.zst", "adresse": "https://lichess.org/broadcast/fide-world-cup-2025--round-3/game-2/ARRfhqqa/RH7I0cNP", "broadcast": "FIDE World Cup 2025 | Round 3"}, "z": "d4 e6 c4 b6 e4 Bb7 Bd3 f5 exf5 Bxg2 Qh5+ g6 fxg6 Bg7 gxh7+ Kf8 Bg5 Nf6 Qh4 Bxh1 Ne2 Nc6 Nbc3 e5 O-O-O exd4 Rxh1 dxc3 Nf4 Ne5 Bc2 Kf7 Nh5 Nf3 Qf4 Nxg5 Qxg5 Qf8 Bg6+"},
    "e-wien": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,b1c3&since=2023&topGames=15&moves=0", "belegt": 1, "id": "Ng8yM8in", "weiss": "Dubov, Daniil", "schwarz": "Keymer, Vincent", "turnier": "Tata Steel India Rapid", "ort": "Kolkata IND", "datum": "2024.11.15", "runde": "9.4", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/Ng8yM8in", "pgnSha256": "d611e94a7edaf5dd05c6787eb8e24a0ccf1b20c0e44f790ffea0db1811af73f2", "tempo": "schnell", "startzeitSekunden": 1519, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2024-11.pgn.zst", "adresse": "https://lichess.org/broadcast/tata-steel-india-2024--rapid-open/round-9/j4k0fzVG/sgldLEnV", "broadcast": "Tata Steel India 2024 | Rapid Open"}, "z": "e4 e5 Nc3 Nf6 Bc4 Bb4 Nf3 d6 Nd5 Nxd5 Bxd5 c6 Bb3 Nd7 O-O O-O d4 h6 Be3 Qe7 c3 Ba5 Re1 Nf6 Qd3 Re8 h3 Bc7 Rad1 Be6 c4 c5 d5 Bd7 Bc2 Ba5 Rf1 Rab8 a4 a6 Ra1 Nh5 Nd2 Qh4 Nf3 Qf6 Kh2 Nf4 Qd1 Kh8 Ng1 g5 g3 Rg8 f3 Qg6 Rf2 Rg7 Bd2 Bxd2 Qxd2 Rbg8 a5 Qh5 g4 Qh4 Qe1 h5 Rd2 Qxe1 Rxe1 Rh7 Bd1 Kg7 Re3 b5 axb6 Rb8 b3 Rxb6 Ra2 Kf6 Kg3 Ke7 Kf2 Kd8 Be2 Kc7 Bf1 hxg4 fxg4 Bxg4 Rg3 Bc8 Rxg5 Rxb3 Rg8 Rh6 Rg3 Rb1 Raa3 Rf6 Raf3 a5 Ne2 Rb2 Ke1 a4 Nc3 Bd7 Rg8 Rb3 Ra8 Ng2+ Bxg2 Rxf3 Bxf3 Rxc3 Ra7+ Kc8 Kf2 a3 h4 Kb8 Ra5 f6 h5 Be8 Bg4 Kb7 h6 Bg6 Rb5+ Kc7 Ra5 Bxe4 h7 Bxh7 Ra7+ Kb6 Rxh7 a2 Bc8 Ra3 Rb7+ Ka5 Rb5+ Ka4 Bd7 a1=Q"},
    "e-mittelgambit": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,d2d4&since=2023&topGames=15&moves=0", "belegt": 2, "id": "CyREtBm4", "weiss": "Pechac, Jergus", "schwarz": "Fedoseev, Vl3", "turnier": "FIDE World Cup 2023", "ort": "Baku AZE", "datum": "2023.08.04", "runde": "2.3", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/CyREtBm4", "pgnSha256": "97294f29fc9ed71d731f6b06deec768a48568531807c30746ab03ef6ad3cdee1", "tempo": "schnell", "startzeitSekunden": 1519, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2023-08.pgn.zst", "adresse": "https://lichess.org/broadcast/fide-world-cup-2023-open-section/round-2-tiebreaks/8ZtBUl36/BJqVVf19", "broadcast": "FIDE World Cup 2023 Open Section"}, "z": "e4 e5 d4 exd4 Nf3 Bb4+ Nbd2 d5 Nxd4 dxe4 c3 Bc5 Nxe4 Bxd4 Qxd4 Qxd4 cxd4 Nc6 Bf4 Bf5 Bd3 Bxe4 Bxe4 O-O-O d5 Re8 f3 Nf6 dxc6 Nxe4 O-O-O Nf2 Rd7 bxc6 Rxc7+ Kd8 Rg1 Nd3+ Kb1 Nxf4 Rxf7 Nd5 Rxa7 Nc7 Rb7 Kc8 Rb6 Re6 Rc1 Kd7 a3 Rhe8 Rc4 Rg6 Rd4+ Kc8 Rc4 Ree6 g3 Rgf6 f4 Nd5 Ra6 Kb7 Rca4 Nc7 R6a5 Re2 Rg5 g6 Rb4+ Kc8 h4 Rf5 g4 Rxg5 hxg5 Ne6 a4 Rf2 Re4 Kd7 f5 Nxg5 Rb4 gxf5 a5 fxg4 a6 Rf8 a7 Ra8 Rxg4 h6 Ra4 Nf7 Kc2 Kc8 Rc4 Rxa7 Rxc6+ Rc7"},
    "e-englund": {"abfrage": "https://explorer.lichess.ovh/masters?play=d2d4,e7e5&since=2023&topGames=15&moves=0", "belegt": 1, "id": "0ve7NWm3", "weiss": "Grinev, V.", "schwarz": "Vinogradnik, V.", "turnier": "Ukrainian Chess Warriors", "ort": "Lviv UKR", "datum": "2024.03.15", "runde": "3.3", "ergebnis": "1-0", "adresse": "https://explorer.lichess.ovh/masters/pgn/0ve7NWm3", "pgnSha256": "631d598a249c782b7ca7ac324bc85e730346a8723f4fe7564366b773aa39fd89", "tempo": "unbekannt", "startzeitSekunden": null, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2024-03.pgn.zst", "adresse": "https://lichess.org/broadcast/1st-charity-memorial-for-ukrainian-chess-players/round-3/lFzJf3CS/rF5QVRu5", "broadcast": "1st Charity Memorial for Ukrainian Chess Players"}, "z": "d4 e5 dxe5 d6 exd6 Bxd6 e4 Qe7 Nc3 Nf6 Bg5 h6 Bh4 Nc6 Bb5 Bd7 Nge2 g5 Bg3 Bxg3 Nxg3 O-O-O O-O Bg4 Qe1 Nd4 Bd3 h5 Qe3 h4 Nge2 h3 Nxd4 hxg2 Rfe1 Qe5 Qg3 Qxd4 e5 Rh3 Qxg2 Rdh8 exf6 Rxh2 Re8+ Rxe8 Qxh2 Qxf6 Qxc7+ Kxc7 Nd5+"},
    "e-russisch": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,g1f3,g8f6&since=2023&topGames=15&moves=0", "belegt": 4, "id": "FSzHFHOH", "weiss": "Carlsen, M.", "schwarz": "Rapport, R.", "turnier": "85th Tata Steel Masters", "ort": "Wijk aan Zee NED", "datum": "2023.01.21", "runde": "7.6", "ergebnis": "1-0", "adresse": "https://explorer.lichess.ovh/masters/pgn/FSzHFHOH", "pgnSha256": "70644d49ea15736a2fb36249e819113a6894823d995e4e4f4bf857fb582deb4d", "tempo": "klassisch", "startzeitSekunden": 5912, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2023-01.pgn.zst", "adresse": "https://lichess.org/broadcast/tata-steel-masters-2023/round-7/lBCCIdKm/uMqhFISs", "broadcast": "Tata Steel Masters 2023"}, "z": "e4 e5 Nf3 Nf6 Nxe5 d6 Nd3 Nxe4 Qe2 Qe7 Nf4 c6 f3 Nf6 d4 Bf5 c4 h5 Nc3 Na6 Kf2 Nb4 Qd1 O-O-O Nd3 d5 c5 Nxd3+ Bxd3 Ne4+ fxe4 dxe4 Be2 Qf6 Be3 Bxc5 Rf1 Qh4+ Kg1 Bd6 Rxf5 Qxh2+ Kf1 Qh1+ Bg1 g6 Rxf7 Rhf8 Bc4 Bh2 Kf2 Rxf7+ Bxf7 Rf8 Qb3 Bxg1+ Rxg1 Qh4+ Ke2 Qg4+ Kd2 Qf4+ Kd1 Rxf7 Ne2 Qf5 Qh3 Qxh3 gxh3 Rf3 Rg3"},
    "e-caro-sf3": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,c7c6,g1f3&since=2023&topGames=15&moves=0", "belegt": 2, "id": "LgpE3FNm", "weiss": "Piorun, K.", "schwarz": "Donchenko, Alexa", "turnier": "25th Sants Open 2024", "ort": "Barcelona ESP", "datum": "2024.08.28", "runde": "6.1", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/LgpE3FNm", "pgnSha256": "29fc0c28fd42eb8ad332f11322e1b8d32d57b34768ba61849317ab81497bab41", "tempo": "klassisch", "startzeitSekunden": 5457, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2024-08.pgn.zst", "adresse": "https://lichess.org/broadcast/25th-sants-open--group-a/round-6/OGNT61GU/YkemiTca", "broadcast": "25th Sants Open | Group A"}, "z": "e4 c6 Nf3 d5 Nc3 dxe4 Nxe4 Nf6 Qe2 Nxe4 Qxe4 Nd7 c3 Nf6 Qc2 Qd5 Qb3 g6 Bc4 Qe4+ Kf1 Nd5 d4 Bg7 Bd2 Qf5 Re1 Nb6 Qb4 O-O Bb3 Nd5 Qc4 a5 Qe2 a4 Bc4 Qc2 Bg5 Qxe2+ Kxe2 a3 bxa3 Rxa3 Kd2 Re8 Bb3 Bf5 Kc1 Be6 Kb2 Rea8 Bc1 Nc7 Kc2 R3a5 Ng5 Bf5+ Kd1 Nd5 Bd2 b5 f3 Bb1 Bxd5 cxd5 Rxe7 Rxa2 Nxf7 Bc2+ Ke2 Kf8 Rb7 Re8+ Ne5 Bxe5 dxe5 Rxe5+ Kf2 Bd3"},
    "e-koenigsgambit": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,f2f4&since=2023&topGames=15&moves=0", "belegt": 5, "id": "UyvfCll9", "weiss": "Pechac, Jergus", "schwarz": "Tabatabaei, M.", "turnier": "Tata Steel Challengers", "ort": "Wijk aan Zee NED", "datum": "2023.01.15", "runde": "2.7", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/UyvfCll9", "pgnSha256": "638fc332757d4dcabf9440f9723bfa2e678f221fe37f361d183c04bc4985194c", "tempo": "klassisch", "startzeitSekunden": 6056, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2023-01.pgn.zst", "adresse": "https://lichess.org/broadcast/tata-steel-challengers-2023/round-2/qEejgOkC/csd4YDVA", "broadcast": "Tata Steel Challengers 2023"}, "z": "e4 e5 f4 exf4 Nf3 Nf6 e5 Nh5 d4 d6 Qe2 Be7 exd6 Qxd6 Qb5+ Nc6 Qxh5 Nxd4 Bd3 g6 Qa5 Nxf3+ gxf3 O-O Nc3 Qe6+ Ne2 Bh4+ Kd1 Qh3 Bxf4 Qxf3 Kd2 Bh3 Bg3 b6 Qb5 a6 Qc4 Bg5+ Bf4 Bf6 Rhg1 Rfe8 Rae1 b5 Qxc7 Rac8 Qd6 Re6 Rg3 Qf2 Be3 Qxe1+ Kxe1 Rxd6 Rxh3 Bxb2 Rh4 f5 a4 Bf6 Rb4 Be7 Rb1 bxa4 Ra1 a3 Bc1 Rd5 Bxa3 Ra5 Bb2 Rxa1+ Bxa1 a5 Nf4 Kf7 Nd5 Bd6 h3 Re8+ Kd2 Be5 Bxe5 Rxe5 c4 Ke6 Kc3 Rxd5"},
    "e-vierspringer": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,e7e5,g1f3,b8c6,b1c3,g8f6&since=2023&topGames=15&moves=0", "belegt": 1, "id": "3FpbQwaw", "weiss": "Caruana, F.", "schwarz": "Firouzja, Alireza", "turnier": "Chessable Masters Winners", "ort": "chess.com INT", "datum": "2025.02.18", "runde": "2.3", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/3FpbQwaw", "pgnSha256": "ec746cd250fd121ade9036235468070e2408ce8d461ece33e2c97c52ee27a829", "tempo": "schnell", "startzeitSekunden": 600, "online": true, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2025-02.pgn.zst", "adresse": "https://lichess.org/broadcast/cct-chessable-masters-2025--playoffs-winners/qfs--game-3/rTlFNj7E/FhZNODjF", "broadcast": "CCT Chessable Masters 2025 | Playoffs - Winners"}, "z": "e4 e5 Nf3 Nc6 Nc3 Nf6 h3 Bb4 Bd3 O-O O-O d6 Ne2 Re8 c4 Bc5 Bc2 h6 a3 a5 d3 Nh7 Ba4 Bd7 Ng3 Nf8 Be3 Ne6 Nf5 Kh7 Bxc6 Bxc6 b3 Bd7 Qc2 Qf6 Qc3 Nf8 Bxc5 dxc5 Rae1 Ng6 Ne3 c6 Nh2 Nf4 Kh1 b6 Rd1 h5 Rd2 Be6 Rfd1 Red8 h4 Ng6 g3 Qe7 Rb1 f6 Nf3 Nf8 b4 axb4 axb4 Qd7 b5 Bg4 Nxg4 Qxg4 Nh2 Qd7 bxc6 Qxc6 Rdb2 Ra6 Nf1 Rd6 Kg2 Qd7 Rd1 Ne6 Ne3 Nd4 Rdb1 Qf7 Qe1 Qg6 Qd1 f5 exf5 Nxf5 Nxf5 Qxf5 Rb3 Ra2 Qe1 Rxd3 Rxd3 Qxd3 Rxb6 e4 Re6 Re2 Qf1 Qf3+ Kg1 Rd2 Qg2 Rd1+ Kh2 Rd2 Qxf3 exf3 g4 Rxf2+ Kg3 Rg2+ Kxf3 Rxg4 Re5 Rxh4 Rxc5 Kh6 Rc7 g6 c5 Rc4 Ke3 h4 Kd3 Rc1 Rc8 Kg5 c6 Kg4 Kd4 g5 Kd5 h3 Rh8 Kg3 Kd6 h2 c7 g4 Kd7 Kg2 Rh4 g3 Rh5 h1=Q"},
    "e-veresov": {"abfrage": "https://explorer.lichess.ovh/masters?play=d2d4,d7d5,b1c3&since=2023&topGames=15&moves=0", "belegt": 4, "id": "ZBsBFTwy", "weiss": "Bortnyk, Olexandr", "schwarz": "Hovhannisyan, R.", "turnier": "World Rapid 2025", "ort": "Doha QAT", "datum": "2025.12.26", "runde": "2.21", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/ZBsBFTwy", "pgnSha256": "0bb83e9559e45743e256e4e9c6bc0a8c8865308e493e31eb43b03f16a26a74e2", "tempo": "schnell", "startzeitSekunden": 918, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2025-12.pgn.zst", "adresse": "https://lichess.org/broadcast/fide-world-rapid--blitz-championships-2025--rapid-open-1-30/round-2/7AzsfGYk/YxbHeLvs", "broadcast": "FIDE World Rapid & Blitz Championships 2025 | Rapid Open 1-30"}, "z": "d4 d5 Nc3 Nf6 Bf4 c5 e3 cxd4 exd4 a6 Nf3 Nc6 Be2 Bg4 a3 e6 Be3 Bd6 h3 Bh5 O-O O-O Nd2 Bg6 Nf3 h6 Bd3 Bxd3 Qxd3 Rc8 Ne2 Na5 b3 b5 Rfc1 Qb6 Nd2 Rc7 c3 Rfc8 b4 Nc4 Nb3 a5 Nc5 Ra7 Bf4 Rca8 Bxd6 Qxd6 bxa5 Nd7 Rcb1 Nxc5 dxc5 Qxc5 Nd4 Nd6 a4 bxa4 Rxa4 Ne4 c4 Rxa5 Rxa5 Qxa5 cxd5 Qxd5 Qe3 Rd8 Nf3 Nf6 Ne5 Qe4 Qxe4 Nxe4 f3 Nd6 Rd1 Nb7 Rb1 Nc5 Rb5 Nd3 Nxd3 Rxd3 Kh2 Rd4 g4 g6 Kg3 Kg7 h4 Rd3 h5 Rd5 Rb7"},
    "e-caro-vorstoss": {"abfrage": "https://explorer.lichess.ovh/masters?play=e2e4,c7c6,d2d4,d7d5,e4e5&since=2023&topGames=15&moves=0", "belegt": 2, "id": "sm9dMfv9", "weiss": "Caruana, F.", "schwarz": "Carlsen, M.", "turnier": "SuperUnited CRO Rapid 2025", "ort": "Zagreb CRO", "datum": "2025.07.04", "runde": "7.5", "ergebnis": "0-1", "adresse": "https://explorer.lichess.ovh/masters/pgn/sm9dMfv9", "pgnSha256": "0398efd25dfbbd1d7b4c580df161400b40311f629c864987a4d310e4ee57b6a2", "tempo": "schnell", "startzeitSekunden": 1516, "online": false, "armageddon": false, "lokal": {"datei": "lichess_db_broadcast_2025-07.pgn.zst", "adresse": "https://lichess.org/broadcast/gct-2025-superunited-rapid--blitz-croatia/rapid-7/t8VMnuEh/3ad3dEMm", "broadcast": "GCT: 2025 SuperUnited Rapid & Blitz Croatia"}, "z": "e4 c6 d4 d5 e5 Bf5 Nd2 e6 Nb3 Nd7 Nf3 a6 Be2 c5 c3 h6 O-O c4 Nbd2 b5 Ne1 Ne7 Nc2 Bh7 f4 h5 g3 Bxc2 Qxc2 g6 Nf3 Nf5 Bd2 Be7 Kg2 Nb6 h3 h4 g4 Ng3 Rfe1 a5 Bd1 b4 Qc1 Qd7 Re3 Rb8 Be1 Ne4 Bc2 Na4 Rb1 bxc3 bxc3 O-O Qd1 Rb2 Rxb2 Nxb2 Qe2 Rb8 Nxh4 Nd3 Bxd3 cxd3 Qxd3 Rb2+ Re2 Qb7 Nf3 a4 h4 a3 h5 gxh5 gxh5 Rxe2+ Qxe2 Qb2 Kf1 Qc1 Qg2+ Kh7 h6 Kxh6 Qh3+ Kg7 Qg2+ Kf8 Qh2 Ke8 Qg2 Qxf4 Ke2 Qc1 Kf1 Qd1 Qg8+ Bf8 Qg2 Nxc3 Qf2 Ne4 Qe3 Bb4 Kg2 Qc2+ Kh3 Bxe1 Qxe1 Qxa2 Qc1 Qf2"}
  }
};
const PARTIE_BELEGT = 'Masters-Explorer, Züge gegen lokalen Auszug geprüft (ke-q1); Bezug zur Eröffnung, nicht die Hauptfolge.';

export function meisterPartie(k, q = PARTIEN.kurse[k.id]) {
  if (!q) return null;
  const c = new Chess(), z = q.z.split(' ');
  let kernBei = null;
  z.forEach((san, i) => {
    if (c.move(san).san !== san) throw Error(`Meisterpartie ${k.id}: nicht kanonisch ${san}`);
    if (kernBei === null && epd(c) === k.kern) kernBei = i + 1;
  });
  if (kernBei === null) throw Error(`Meisterpartie ${k.id}: Kernstellung nicht erreicht`);
  if (q.ergebnis !== (k.seite === 'w' ? '1-0' : '0-1')) throw Error(`Meisterpartie ${k.id}: Lernseite gewinnt nicht`);
  const hf = k.hauptfolge?.z.split(' ');
  const gemeinsamBis = hf ? z.findIndex((m, i) => m !== hf[i]) : null;
  const {abfrage, belegt, ...rest} = q;
  return {...rest, jahr: Number(q.datum.slice(0, 4)), halbzuege: z.length, legalGeprueft: true, kernBei,
    hauptfolgeGemeinsamBis: hf ? (gemeinsamBis < 0 ? Math.min(z.length, hf.length) : gemeinsamBis) : null,
    geprueft: PARTIEN.geprueft, explorerAbfrage: abfrage, belegteKandidaten: belegt};
}

export function vorhandeneSerie(planText = existsSync(new URL('kurse/plan/eroeffnungen.json', root)) ? read('kurse/plan/eroeffnungen.json') : null) {
  const serie = {};
  for (const k of planText ? JSON.parse(planText).kurse : []) {
    if (!k.serieQuelle) continue;
    serie[k.id] = Object.fromEntries((k.hauptfilm ? LONDON_SERIE_FELDER : SERIE_FELDER).map(f => [f, k[f]]));
  }
  return serie;
}

// SAN-Regeln aus muster.json (zaehlung, nur Einträge mit san): Treffer ohne Urteil, ob das Motiv trägt.
export function serieMuster(linien, musterText) {
  const regeln = JSON.parse(musterText).zaehlung.filter(r => r.san).map(r => ({id: r.id, san: r.san, re: new RegExp(r.san)}));
  const treffer = [], gesehen = new Set();
  for (const l of linien) {
    const c = new Chess(l.fen);
    l.z.forEach((m, i) => {
      for (const r of regeln) {
        const key = `${r.id}|${epd(c)}|${m}`;
        if (r.re.test(m) && !gesehen.has(key)) {
          gesehen.add(key);
          treffer.push({id: r.id, art: 'san-treffer', regel: r.san, ort: {...l.ort, at: l.ab + i + 1}, zug: m, fen: c.fen(), epd: epd(c)});
        }
      }
      c.move(m);
    });
  }
  return treffer;
}

function fallenLinien(fallen) {
  return fallen.flatMap(f => [
    {ort: {art: 'falle', id: f.id, folge: 'strafe'}, fen: new Chess().fen(), ab: 0, z: [...f.z, f.stellen, f.fehler, ...f.strafe.z]},
    {ort: {art: 'falle', id: f.id, folge: 'verteidigung'}, fen: new Chess().fen(), ab: 0, z: [...f.z, f.stellen, ...f.verteidigung.z]}]);
}

// Stufen je Abschnitt (Vorschlag): Kern und anschließende Buchzüge 1400, bis Halbzug 30 1400,
// 30–60 1800, danach 2200.
export function serieAbschnitte(p) {
  const n = p.z.split(' ').length, aus = [];
  let buch = p.kern, von = 0;
  while (buch < n && p.h[buch] === 'B') buch++;
  for (const [id, bis, stufe] of [['buch', buch, 1400], ['entwicklung', 30, 1400], ['mittelspiel', 60, 1800], ['verwertung', n, 2200]]) {
    const b = Math.min(Math.max(bis, von), n);
    if (b > von) aus.push({id, von, bis: b, stufe, vertiefung: stufe > 1400, vorschlag: true});
    von = b;
  }
  return aus;
}

function statMitStatus(stat, fallen, stufen) {
  return stat.map(s => {
    const at = s.ort.art === 'falle' ? fallen.find(f => f.id === s.ort.id).gestellt.at : s.ort.at, d = stufen.k[s.epd];
    return {...s, at, status: d && Object.keys(d).length ? 'gezaehlt' : d ? 'erfasst-ohne-besuche' :
      at > stufen.ply ? 'jenseits-ply' : 'stellung-nicht-erfasst'};
  });
}

// Ergebnis <id>.json des Serienlaufs, nicht <id>.cache.json; Kurs-IDs dürfen Ziffern tragen (e-damenbauer-e6).
export const istSerieDatei = f => /^e-[a-z0-9-]+\.json$/.test(f);

export function einsammeln(planText, ergebnisse, texte) {
  const plan = JSON.parse(planText), serie = vorhandeneSerie(planText), stufen = JSON.parse(texte.stufen);
  const uebernommen = [], uebersprungen = [];
  for (const r of ergebnisse) {
    const k = plan.kurse.find(k => k.id === r.id);
    if (!k) throw Error(`Einsammeln: unbekannter Kurs ${r.id}`);
    const soll = {v: SERIE.v, serie: SERIE, kern: k.z, seite: k.seite, humanSha256: sha(texte.human), linienSha256: sha(texte.linien)};
    for (const [f, w] of Object.entries(soll)) if (JSON.stringify(r[f]) !== JSON.stringify(w)) throw Error(`Einsammeln ${r.id}: ${f} passt nicht zum aktuellen Stand; neu rechnen`);
    if (serie[r.id]) { uebersprungen.push({id: r.id, grund: 'schon eingesammelt'}); continue; }
    const quelle = {datei: `${r.id}.json`, engine: r.engine, threads: r.threads, suchen: r.suchen,
      humanSha256: r.humanSha256, linienSha256: r.linienSha256, musterSha256: sha(texte.muster), stufenSha256: sha(texte.stufen)};
    if (k.hauptfilm) {
      if (!r.nurFallen) throw Error(`Einsammeln ${r.id}: London erwartet nurFallen`);
      const alt = new Set(k.fallen.map(f => `${f.gestellt.epd}|${f.fehler}`));
      const fallenSerie = r.fallen.filter(f => !alt.has(`${f.gestellt.epd}|${f.fehler}`));
      const doppelt = r.fallen.filter(f => alt.has(`${f.gestellt.epd}|${f.fehler}`)).map(f => f.id);
      const stat = fallenSerie.map(f => ({art: 'falle', epd: f.gestellt.epd, ort: {art: 'falle', id: f.id}}));
      serie[r.id] = {fallenSerie, fallenSuche: r.fallenSuche, statSerie: statMitStatus(stat, fallenSerie, stufen),
        musterSerie: serieMuster(fallenLinien(fallenSerie), texte.muster), serieQuelle: {...quelle, doppelt}};
    } else {
      const p = r.hauptfolge, start = new Chess().fen();
      const linien = [{ort: {art: 'hauptfolge'}, fen: start, ab: 0, z: p.z.split(' ')},
        ...r.abweichungen.map(a => ({ort: {art: 'abweichung', rang: a.rang}, fen: start, ab: 0, z: [...a.z, ...a.folge.z]})),
        ...fallenLinien(r.fallen)];
      serie[r.id] = {hauptfolge: p, rechnung: r.rechnung, abweichungen: r.abweichungen, fallen: r.fallen,
        fallenSuche: r.fallenSuche, fragen: r.fragen, stat: statMitStatus(r.stat, r.fallen, stufen),
        muster: serieMuster(linien, texte.muster), abschnitte: serieAbschnitte(p), partie: null, partieGrund: PARTIE_OFFEN,
        serieQuelle: quelle};
    }
    uebernommen.push(r.id);
  }
  return {serie, uebernommen, uebersprungen};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (!(args.length === 0 || args.length === 1 && args[0] === '--check' || args.length === 2 && ['--rechnen', '--zusatz', '--abweichungen', '--serie', '--einsammeln'].includes(args[0]))) {
    throw Error('Aufruf: node tools/kurs-linien.mjs [--check | --rechnen|--zusatz|--abweichungen /externer/cache.json | --serie|--einsammeln /externer/ordner]');
  }
  let rechnung, zusatz, abw, serie;
  if (args[0] === '--einsammeln') {
    const {readdirSync} = await import('node:fs');
    const dateien = readdirSync(args[1]).filter(istSerieDatei).sort();
    const r = einsammeln(read('kurse/plan/eroeffnungen.json'), dateien.map(f => JSON.parse(readFileSync(`${args[1]}/${f}`, 'utf8'))),
      {human: read('human.json'), linien: read('linien.json'), muster: read('kurse/plan/muster.json'), stufen: read('kurse/stufen.json')});
    serie = r.serie;
    console.log(`Eingesammelt: ${r.uebernommen.join(' ') || '–'}; übersprungen: ${r.uebersprungen.map(u => `${u.id} (${u.grund})`).join(' ') || '–'}`);
  }
  // Serie zuerst alles lesen, dann erst die Engine: der Runner darf währenddessen rebasen.
  const texte = args[0] === '--serie' ? {plan: read('kurse/plan/eroeffnungen.json'), human: read('human.json'), linien: read('linien.json')} : null;
  if (texte) {
    const {unlinkSync} = await import('node:fs');
    mkdirSync(args[1], {recursive: true});
    const pidDatei = `${args[1]}/serie.pid`;
    if (existsSync(pidDatei)) {
      const alt = Number(readFileSync(pidDatei, 'utf8'));
      try { process.kill(alt, 0); throw Error(`Serie läuft schon (pid ${alt})`); } catch (e) { if (e.code !== 'ESRCH') throw e; }
    }
    writeFileSync(pidDatei, String(process.pid));
    process.on('exit', () => { try { unlinkSync(pidDatei); } catch {} });
  }
  if (['--rechnen', '--zusatz', '--abweichungen', '--serie'].includes(args[0])) {
    const exe = process.env.STOCKFISH;
    if (!exe || !isAbsolute(exe)) throw Error('STOCKFISH muss ausdrücklich auf ein natives Programm zeigen');
    const {open} = await import('./engine.mjs');
    const {execFile} = await import('node:child_process');
    const compiler = await new Promise((ok, no) => execFile(exe, ['compiler'], {encoding: 'utf8'}, (err, stdout) => err ? no(err) : ok(stdout)));
    const engine = {name: compiler.split('\n')[0], sha256: sha(readFileSync(exe))};
    const e = await open({exe, threads: 8, hash: 512});
    try {
      if (args[0] === '--rechnen') rechnung = await rechnePilot(londonPilot(), args[1], {analyse: e.analyse, engine});
      else if (args[0] === '--zusatz') zusatz = await rechneLondonZusatz(args[1], {analyse: e.analyse, engine});
      else if (args[0] === '--abweichungen') abw = await rechneLondonAbweichungen(args[1], {analyse: e.analyse, engine});
      else {
        const log = m => console.log(`${new Date().toISOString()} ${m}`);
        const fertig = await rechneSerie(args[1], {analyse: e.analyse, engine, threads: 8, texte, log,
          nur: process.env.KE_SERIE_NUR?.split(',')});
        log(`Serie beendet: ${fertig.length} Kurse fertig: ${fertig.join(' ')}`);
      }
    }
    finally { e.close(); }
    if (texte) process.exit(0);
  }
  const plan = erstelle(undefined, undefined, rechnung, zusatz, abw, serie);
  const dateien = {'kurse/plan/eroeffnungen.json': JSON.stringify(plan, null, 2) + '\n',
    'docs/meisterkurse/eroeffnungen.md': dokument(plan)};
  for (const [name, text] of Object.entries(dateien)) {
    if (process.argv.includes('--check')) {
      if (read(name) !== text) throw Error(`Nicht aktuell: ${name}`);
    } else writeFileSync(new URL(name, root), text);
  }
  console.log(`KE.1: ${plan.kurse.length} Kurse, ${plan.auswahl.kandidaten.length} weitere Kandidaten, ${plan.quelle.gesamt} Ausgangspartien.`);
}
