// GG.2: gefährlichste Antworten (Pläne) und Fallen zum Göring-Gambit -> Abschnitte `plaene` und `fallen` in kurse/plan/goering.json
//   STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/goering-fallen.mjs
// Erst tools/goering-baum.mjs (Baum), dann dieses Werkzeug; der Baum-Neubau lässt beide Abschnitte stehen.
// Engine-Zwischenstand wie beim Baum in $HOME/.local/share/schachcoach/goering/arbeit/wert.jsonl (Schlüssel fen|tiefe|multipv).
//
// Format der Fallen wie kapitel/vorstoss.js (docs/kapitel.md): wer = Farbe, die sie stellt; orte: [Weg, Köderzug, Text zum
// richtigen Zug]; frei: [Weg, Zug, Text] = derselbe Zug ist dort gut. Wege beginnen nach KERN (1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3),
// SAN englisch; Texte deutsch und ohne SAN. Das Werkzeug rechnet alles nach und bricht ab, wenn eine Regel nicht hält.
import fs from 'node:fs';import {Chess} from '../chess.js';
import {KERN, TIEFE, GESUND, aussicht, epd, weiss, sanPv, cacheLaden, rechne, setzeEngine, gesundRechnen, dateiText, ZIEL} from './goering-baum.mjs';

export const KOEDER = 9.5, TRAEGT = 45; // Köder kosten mindestens 9,5 Punkte; ein Plan hält Weiß bei mindestens 45 % Gewinnaussicht

export const FALLEN = [
{id: 'db3-f7', wer: 'w', thema: 'db3-f7', titel: 'Die Dame auf b3 gegen f7',
 muster: 'Steht der weiße Läufer auf c4, schau, ob die Dame nach b3 kann. Dann greifen zwei Figuren f7 an. Schwarz muss f7 decken, bevor er etwas anderes tut.',
 strafe: 'Dame und Läufer schlagen auf f7. Der schwarze König steht dann offen, oft geht eine Figur verloren oder es ist sofort matt.',
 orte: [['dxc3 Nxc3 d6 Bc4 Bg4 Qb3', 'Bxf3', 'Richtig ist Dd7. Nach Lxf7+ schlägt die Dame zurück. Schlägt Schwarz dagegen auf f3, kommt Lxf7+, Ke7 und De6 ist matt.'],
  ['dxc3 Nxc3 d6 Bc4', 'Be7', 'Richtig ist Sf6. Nach Le7 kommt Db3, und f7 ist zweimal angegriffen. Der Läufer auf e7 hilft dort nicht.'],
  ['dxc3 Nxc3 d6 Bc4 Be6 Bxe6 fxe6 Qb3 Qc8 Ng5 Nd4 Qa4+ Nc6 Nb5', 'a6', 'Richtig ist Ke7. Der König deckt e6 selbst. Nach a6 schlägt der Springer auf e6. Nimmt Schwarz dann den Springer b5, schlägt die Dame über die offene a-Linie den Turm a8, und der Springer gabelt auf c7 König und Dame. Am einfachsten war vorher Sd8, das e6 und f7 deckt.', 'dxc3 Nxc3 d6 Bc4 Be6 Bxe6 fxe6 Qb3 Qc8 Ng5']],
 frei: [['dxc3 Nxc3 d6 Bc4 Bg4 h3', 'Bxf3', 'Ohne Dame auf b3 darf der Läufer tauschen. f7 ist nur einmal angegriffen.'],
  ['dxc3 Nxc3 d6 Bc4 Nf6 O-O', 'Be7', 'Hier ist Le7 gut. Der Springer f6 steht schon, und nach der Rochade deckt der Turm f7.']]},
{id: 'e5-dd5', wer: 'w', thema: 'e5', titel: 'Der Stoß e5 und die Dame auf d5',
 muster: 'Steht ein schwarzer Springer auf f6 und der d-Bauer noch auf d7, prüft Weiß den Stoß e5. Der Springer muss weg. Auf e4 steht er lose, und die Dame kommt nach d5.',
 strafe: 'Die Dame auf d5 greift den Springer auf e4 an und zusammen mit dem Läufer c4 auch f7. Beides kann Schwarz nicht decken.',
 orte: [['dxc3 Nxc3 Bb4 Bc4 Nf6 e5', 'Ne4', 'Richtig ist d5! Der Bauer greift den Läufer c4 an. Weiß hat keine Zeit für Dd5, das Spiel bleibt gleich.'],
  ['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5', 'Ne4', 'Auch hier ist d5 richtig. Der Läufer c4 hängt, und Weiß muss sich zuerst um ihn kümmern.'],
  ['dxc3 Nxc3 Nf6 Bc4', 'Be7', 'Richtig ist d6. Dann hat der Stoß e5 keine Kraft. Nach Le7 kommt e5, der Springer muss weg, und die Dame zielt von d5 auf f7.']],
 frei: [['Nf6 e5', 'Ne4', 'Hier steht der Springer auf e4 gut. Weiß hat keinen Läufer auf c4 und damit keinen zweiten Angriff auf f7.']]},
{id: 'lxf7-sg5', wer: 'w', thema: 'lxf7', titel: 'Weiß schlägt auf f7, dann kommt der Springer nach g5',
 muster: 'Steht ein schwarzer Springer auf g4 und der König noch auf e8, prüft Weiß das Opfer auf f7. Nach Kxf7 kommt der Springer mit Schach nach g5, und die Dame schlägt auf g4. Oder die Dame gibt auf d5 Schach und nimmt einen losen Läufer.',
 strafe: 'Weiß gibt den Läufer auf f7 und holt mit Schach eine Figur zurück. Schwarz hat den Bauern f7 verloren und kann nicht mehr rochieren.',
 orte: [['dxc3 Nxc3 Bb4 Bc4 Nf6 e5', 'Ng4', 'Richtig ist d5! Der Bauer greift den Läufer c4 an, bevor er auf f7 schlagen kann.'],
  ['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5', 'Ng4', 'Auch hier ist d5 richtig. Auf g4 steht der Springer lose, und nach Lxf7+ fällt er.'],
  ['dxc3 Nxc3 Bc5 Bc4', 'Nf6', 'Richtig ist d6. Nach Sf6 kommt e5, der Springer muss weg, dann Lxf7+ und die Dame gibt auf d5 Schach und schlägt den Läufer c5.']],
 frei: [['dxc3 Nxc3 d6 Bc4', 'Nf6', 'Hier ist Sf6 gut. Der Bauer d6 steht schon, und auf e5 schlägt er einfach.']]},
{id: 'sg5-dh5', wer: 'w', thema: 'offene-linien', titel: 'Offene Linien: Springer g5 und Dame h5',
 muster: 'Nach dem Gambit sind die Wege zum schwarzen König offen. Steht ein weißer Springer auf g5 und der Läufer auf c4 oder b2, prüft Schwarz vor jedem Zug: Was schlägt Weiß auf f7 oder h7?',
 strafe: 'Springer, Läufer und Dame greifen f7 und h7 zugleich an. Schwarz verliert Material, und sein König steht ohne Schutz.',
 orte: [['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nge7 Ng5', 'O-O', 'Erst Se5 oder d5, dann rochieren. Beide Züge nehmen dem Läufer c4 den Blick auf f7. Nach der Rochade kommt Dh5.'],
  ['dxc3 Bc4 cxb2 Bxb2 d6 O-O', 'Nf6', 'Richtig ist Le6. Der Läufer stellt sich vor f7. Nach Sf6 kommt Sg5, und zwei Figuren greifen f7 an.']],
 frei: [['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nge7 O-O', 'O-O', 'Ohne Springer auf g5 hat die Dame keinen Partner. Hier ist die Rochade richtig.']]},
{id: 'lxf7-zu-frueh', wer: 'b', thema: 'lxf7', titel: 'Das Opfer auf f7 kommt zur falschen Zeit',
 muster: 'Das Opfer auf f7 lohnt nur, wenn danach etwas kommt: ein Schach mit Gewinn, ein loser Springer, ein loser Läufer. Prüf vor dem Opfer, was Weiß nach Kxf7 hat.',
 strafe: 'Nach Kxf7 hat Weiß nur einen Bauern für den Läufer. Der schwarze König findet ein sicheres Feld, und Weiß fehlt eine Figur.',
 orte: [['dxc3 Nxc3 Bb4 Bc4 Nf6', 'Bxf7+', 'Richtig ist e5. Erst muss der Springer f6 weg, dann wird das Opfer mit Sg5 eine echte Drohung.'],
  ['dxc3 Bc4 cxb2 Bxb2 d6', 'Bxf7+', 'Richtig ist ruhige Entwicklung, etwa Sa3, Sbd2 oder die Rochade. Ohne Springer auf g5 bringt das Opfer nichts: Nach Db3+ stellt sich der Läufer auf e6 dazwischen.']],
 frei: [['dxc3 Nxc3 Bb4 Bc4 Nf6 e5 Ng4', 'Bxf7+', 'Jetzt passt es: Nach Kxf7 kommt Sg5 mit Schach, und die Dame schlägt den Springer g4.'],
  ['dxc3 Bc4 Bc5', 'Bxf7+', 'Hier steht der Läufer c5 lose. Nach Kxf7 holt die Dame ihn mit zwei Schachs zurück.']]},
{id: 'gabel-c3', wer: 'b', thema: 'gabel', titel: 'Das Schach auf b4 und die Gabel auf c3',
 muster: 'Gibt Schwarz auf b4 Schach, prüf vor Sc3: Kann ein schwarzer Springer auf c3 schlagen? Dann schlägt der Läufer mit Schach weiter und trifft den Turm a1.',
 strafe: 'Der Springer tauscht auf c3, der Läufer schlägt mit Schach nach und greift den Turm a1 an. Weiß verliert den Turm für den Läufer und dazu einen Bauern.',
 orte: [['Nf6 e5 Nd5 cxd4 Bb4+', 'Nc3', 'Richtig ist Ld2 oder Sbd2. Die Figur stellt sich dazwischen, und auf c3 steht nichts, was der Springer schlagen kann.']],
 frei: [['d5 exd5 Qxd5 cxd4 Bb4+', 'Nc3', 'Hier steht kein Springer auf d5, sondern die Dame. Sc3 greift sie an und gewinnt Zeit.']]},
];

// Pläne gegen die ruhigen Verteidigungen und gegen 4…d5: Weiß spielt nur gesunde Züge, Schwarz nur gesunde (also ohne Fehler)
export const PLAENE = [
{id: 'ruhig-lc5', gegen: 'dxc3 Nxc3 Bc5 Bc4 d6 O-O Nf6', folge: 'Bg5 h6 Bxf6 Qxf6 Nd5 Qd8 b4 Bb6 a4 a6 Nxb6 cxb6 b5 Ne7',
 idee: 'Schwarz entwickelt sich ruhig und stellt nichts ein. Weiß tauscht mit Lg5 und Lxf6 den Springer, der d5 deckt, und stellt den eigenen Springer auf d5. Dann drängen b4 und a4 den Läufer c5 zurück. Nach dem Tausch auf b6 hat Schwarz einen Doppelbauern, und b5 vertreibt den Springer c6. Für den Bauern hat Weiß Raum und aktive Figuren, mehr nicht: Die Rechnung steht bei etwa 0,00. Das ist Ausgleich, kein Vorteil.'},
{id: 'ruhig-d6', gegen: 'dxc3 Nxc3 d6 Bc4 Nf6 O-O', folge: 'Be7 h3 O-O Be3 h6 Rc1 a6 Re1 Be6 Nd5',
 idee: 'Mit h3 nimmt Weiß dem Läufer c8 das Feld g4. Danach kommen Le3, die Türme nach c1 und e1 und der Springer nach d5. Weiß spielt um Raum im Zentrum. Der Bauer bleibt weg. Stockfish sieht Schwarz hier minimal vorn, etwa 0,2 Bauern; praktisch ist das ausgeglichen. Weiß hat Raum und Spiel, aber keinen Vorteil.'},
{id: 'abgelehnt-d5', gegen: 'd5 exd5 Qxd5 cxd4', folge: 'Bb4+ Nc3 Bg4 Be2 Bxf3 Bxf3 Qc4 Qb3 Qxb3 axb3 Nxd4 Bxb7 Rb8 Rxa7',
 idee: 'Weiß hat den Bauern d4 im Zentrum. Der Springer c3 deckt das Schach und greift die Dame mit Zeitgewinn an. Le2 löst die Fesselung des Springers f3. Geht die schwarze Dame nach c4, bietet Weiß mit Db3 den Damentausch an. Im Endspiel öffnet axb3 die a-Linie, und Weiß hat das Läuferpaar. Schwarz holt den Bauern d4, Weiß dafür die Bauern b7 und a7. Das Spiel ist gleich: kein Vorteil, aber auch kein Bauer weniger.'},
];

const spiel = weg => { const c = new Chess(); for (const m of (KERN + ' ' + weg).trim().split(' ')) c.move(m); return c; };
const kurz = w => w.matt != null ? `#${w.matt}` : (w.cp / 100).toFixed(2);
// Wert der Seite am Zug (cp), Matt/Remis ohne Engine
async function wertAmZug(c) {
  if (c.isCheckmate()) return -10000; if (c.isDraw()) return 0;
  return (await rechne(c.fen(), TIEFE, 2))[0].cp;
}
// Verlust eines Zugs an Gewinnaussicht für den Ziehenden (Punkte), dazu der Wert danach aus Sicht Weiß
async function verlust(fen, san) {
  const c = new Chess(fen), am = c.turn(), best = await wertAmZug(c); c.move(san); const nach = -(await wertAmZug(c));
  return {verlust: Math.round(10 * (aussicht(Math.max(best, nach)) - aussicht(nach))) / 10, nach: weiss(nach, am)};
}
// Anteil eines Zugs aus dem Baum (nur bei n >= 100)
function anteil(P, fen, san) {
  const d = P.knoten[fen.split(' ').slice(0, 4).join(' ')]?.daten; if (!d) return null;
  for (const q of ['human', 'roh', 'elite']) { const e = d[q]; if (!e || e.n < 100) continue;
    const z = e.z.find(x => x[0] === san); if (z) return {quelle: q, n: e.n, anteil: q === 'roh' ? z[2] : z[1]}; return {quelle: q, n: e.n, anteil: 0}; }
  return null;
}

async function ort(P, f, [weg, zug, text, frueher], fehler) {
  const c = spiel(weg), fen = c.fen(), opfer = f.wer === 'w' ? 'b' : 'w', w = `${f.id}: ${weg} | ${zug}`;
  if (c.turn() !== opfer) fehler.push(`${w}: am Zug ist nicht das Opfer`);
  // jeder Zug des Fallenstellers ab KERN ist gesund
  const setzer = [], s = new Chess(); KERN.split(' ').forEach(m => s.move(m));
  for (const m of weg.split(' ').filter(Boolean)) {
    if (s.turn() === f.wer) { const v = await verlust(s.fen(), m); setzer.push({san: m, verlust: v.verlust}); if (v.verlust >= GESUND) fehler.push(`${w}: Zug ${m} des Stellers kostet ${v.verlust}`); }
    s.move(m);
  }
  const r = await rechne(fen, TIEFE, 2), g = await gesundRechnen(fen), v = await verlust(fen, zug);
  if (v.verlust < KOEDER) fehler.push(`${w}: Köder kostet nur ${v.verlust}`);
  if (g.some(x => x.san === zug)) fehler.push(`${w}: Köder ist gesund`);
  if (!g.some(x => x.san === sanPv(fen, r[0].pv, 1)[0])) fehler.push(`${w}: beste Folge beginnt nicht mit einem gesunden Zug`);
  const c2 = new Chess(fen); c2.move(zug); const r2 = c2.isGameOver() ? null : await rechne(c2.fen(), TIEFE, 2);
  const o = {weg, zug, text, verlust: v.verlust, vor: weiss(r[0].cp, c.turn()), nach: v.nach, t: r[0].d,
    abwehr: {san: sanPv(fen, r[0].pv, 1)[0], folge: sanPv(fen, r[0].pv, 10).join(' ')}, gesund: g.map(x => ({san: x.san, verlust: x.verlust})),
    strafe: r2 ? {folge: sanPv(c2.fen(), r2[0].pv, 10).join(' '), ...weiss(r2[0].cp, c2.turn())} : {folge: '', matt: 0},
    setzer, anteil: anteil(P, fen, zug)};
  if (frueher) {
    const c3 = spiel(frueher), g3 = await gesundRechnen(c3.fen()), r3 = await rechne(c3.fen(), TIEFE, 2);
    if (!(KERN + ' ' + weg).startsWith(KERN + ' ' + frueher)) fehler.push(`${w}: frueher liegt nicht auf dem Weg`);
    o.frueher = {weg: frueher, abwehr: {san: sanPv(c3.fen(), r3[0].pv, 1)[0], folge: sanPv(c3.fen(), r3[0].pv, 10).join(' '), ...weiss(r3[0].cp, c3.turn())}, gesund: g3.map(x => ({san: x.san, verlust: x.verlust}))};
  }
  return o;
}
async function frei(f, [weg, zug, text], fehler) {
  const c = spiel(weg), v = await verlust(c.fen(), zug);
  if (v.verlust >= GESUND) fehler.push(`${f.id} frei: ${weg} | ${zug} kostet ${v.verlust}`);
  if (c.turn() !== (f.wer === 'w' ? 'b' : 'w')) fehler.push(`${f.id} frei: ${weg} | ${zug}: falsche Farbe am Zug`);
  return {weg, zug, text, verlust: v.verlust, nach: v.nach};
}
async function plan(P, p, fehler) {
  const c = spiel(p.gegen), zuege = [];
  const start = await rechne(c.fen(), TIEFE, 2);
  let min = 100;
  for (const m of p.folge.split(' ')) {
    const am = c.turn(), v = await verlust(c.fen(), m);
    if (v.verlust >= GESUND) fehler.push(`Plan ${p.id}: ${m} kostet ${v.verlust}`);
    c.move(m); const a = v.nach.matt != null ? (v.nach.matt > 0 ? 100 : 0) : aussicht(v.nach.cp); min = Math.min(min, a);
    zuege.push({san: m, am, verlust: v.verlust, ...v.nach});
  }
  if (min < TRAEGT) fehler.push(`Plan ${p.id}: Weiß fällt auf ${min.toFixed(1)} % Gewinnaussicht`);
  const baum = P.knoten[epd(spiel(p.gegen))];
  return {id: p.id, gegen: p.gegen, idee: p.idee, wert: baum ? {cp: baum.cp, matt: baum.matt, t: baum.t} : weiss(start[0].cp, spiel(p.gegen).turn()),
    folge: p.folge, zuege, minAussicht: Math.round(10 * min) / 10};
}

export async function rechneAlles() {
  const P = JSON.parse(fs.readFileSync(ZIEL, 'utf8'));
  cacheLaden();
  const {pool} = await import('./engine.mjs');
  const E = await pool(12, {threads: 1, hash: 256}); setzeEngine(E);
  const fehler = [];
  const fallen = await Promise.all(FALLEN.map(async f => ({id: f.id, wer: f.wer, thema: f.thema, titel: f.titel, muster: f.muster, strafe: f.strafe,
    orte: await Promise.all(f.orte.map(o => ort(P, f, o, fehler))), frei: await Promise.all(f.frei.map(o => frei(f, o, fehler)))})));
  const plaene = await Promise.all(PLAENE.map(p => plan(P, p, fehler)));
  E.close();
  for (const f of fallen) for (const o of f.orte) process.stderr.write(`${f.id}: ${o.zug} ${o.verlust} (vor ${kurz(o.vor)}, nach ${kurz(o.nach)}), richtig ${o.gesund.map(x => x.san).join('/')}; Strafe ${o.strafe.folge}\n`);
  for (const p of plaene) process.stderr.write(`Plan ${p.id}: min ${p.minAussicht} %, ${p.zuege.map(z => `${z.san}(${z.verlust})`).join(' ')}\n`);
  if (fehler.length) { process.stderr.write('FEHLER:\n' + fehler.join('\n') + '\n'); process.exit(1); }
  P.regeln.plaene = `je Verteidigung eine Folge ab der Stellung unter gegen: jeder Zug beider Seiten gesund (unter ${GESUND} Punkten Verlust, Tiefe ${TIEFE}), Weiß nie unter ${TRAEGT} % Gewinnaussicht; zuege: Verlust des Ziehenden und Wert danach (Sicht Weiß)`;
  P.regeln.fallen = `wer stellt die Falle; Wege ab z; Köder kostet das Opfer mindestens ${KOEDER} Punkte, Zwillinge (frei) unter ${GESUND}, jeder Zug des Stellers auf dem Weg unter ${GESUND} (setzer); gesund = richtige Antworten am Köderort (MultiPV wie beim Baum), abwehr = beste Folge, strafe = beste Folge nach dem Köder; Tiefe ${TIEFE}; anteil des Köders aus den Daten des Baums (n >= 100)`;
  const {knoten, ...kopf} = P;
  fs.writeFileSync(ZIEL, dateiText({...kopf, plaene, fallen, knoten}));
  process.stderr.write(`geschrieben: ${ZIEL} (${plaene.length} Pläne, ${fallen.length} Fallen, ${fallen.reduce((s, f) => s + f.orte.length, 0)} Köder)\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) { await rechneAlles(); process.exit(0); }
