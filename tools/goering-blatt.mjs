// GG.5: Erzeugt das Blatt „wenn er a, dann du b“ in docs/meisterkurse/goering.md aus kurse/plan/goering.json.
// Nur der Block zwischen den Markern wird ersetzt; der Text drumherum ist von Hand geschrieben.
//   node tools/goering-blatt.mjs           schreibt den Block
//   node tools/goering-blatt.mjs --pruef   Exit 1, wenn der Block nicht zum Plan passt
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {Chess} from '../chess.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DOC = path.join(ROOT, 'docs/meisterkurse/goering.md');
export const ANFANG = '<!-- blatt:anfang (erzeugt von tools/goering-blatt.mjs, nicht von Hand ändern) -->', ENDE = '<!-- blatt:ende -->';
const MAX_WEITER = 8, MIN_N = 100;
const QUELLE = {human: '1200–1499', roh: 'roh', elite: 'Elite'};
const MUSTER = {lc4: 'Läufer c4', db3: 'Dame b3', sg5: 'Springer g5', da4: 'Damenschach a4', e5: 'Stoß e5', lxf7: 'Opfer f7', te1: 'Turm e-Linie'};
const muster = san => { const s = san.replace(/[+#]/g, ''); return s == 'Bc4' ? 'lc4' : s == 'Qb3' ? 'db3' : s == 'Ng5' ? 'sg5' : s == 'Qa4' ? 'da4' : s == 'e5' ? 'e5' : s == 'Bxf7' ? 'lxf7' : /^R[a-h]?e1$/.test(s) ? 'te1' : null; };

const epd = c => c.fen().split(' ').slice(0, 4).join(' ');
export const de = san => san.replace(/^[NBRQK]/, x => ({N: 'S', B: 'L', R: 'T', Q: 'D', K: 'K'})[x]).replace(/=([NBRQ])/, (_, x) => '=' + ({N: 'S', B: 'L', R: 'T', Q: 'D'})[x]);
// Zugfolge ab Halbzug ply (0 = 1.Zug Weiß) mit Nummern, deutsch
export const nummer = (zuege, ply) => zuege.map((m, i) => { const p = ply + i, n = Math.floor(p / 2) + 1; return (p % 2 == 0 ? n + '.' : i == 0 ? n + '…' : '') + de(m); }).join(' ');
export const wert = cp => (cp > 0 ? '+' : cp < 0 ? '−' : '') + (Math.abs(cp) / 100).toFixed(2).replace('.', ',');
const prozent = a => (a * 100 < 10 ? (a * 100).toFixed(1).replace('.', ',') : Math.round(a * 100)) + ' %';

export function anteil(k, san) {
  for (const q of ['human', 'roh', 'elite']) {
    const d = k.daten?.[q]; if (!d || d.n < MIN_N) continue;
    const z = d.z.find(x => x[0] == san); if (!z) continue;
    return {q, n: d.n, a: q == 'roh' ? z[2] : z[1]};
  }
  const n = Math.max(0, ...Object.values(k.daten || {}).map(d => d.n));
  return {q: null, n};
}

export function blatt(P) {
  const K = P.knoten, kernPly = P.kern ? P.z.split(' ').length : 0;
  const knoten = c => K[epd(c)];
  const koeder = new Map();
  for (const f of P.fallen) for (const o of f.orte) koeder.set(o.weg + ' ' + o.zug, {f, o});
  const abschnitte = [], gesehen = new Set();
  // Folgt dem Baum ab Stellung c (Schwarz am Zug), sammelt die Weggabelungen von Schwarz in Baumreihenfolge
  // Weg des Baums ab Stellung c bis zur nächsten Weggabelung von Schwarz (höchstens MAX_WEITER Halbzüge)
  const bisGabel = (c, erster) => {
    const x = new Chess(c.fen()), du = [], mu = []; let n = knoten(x), ende = null, nach = null;
    while (n?.z && du.length < MAX_WEITER) {
      if (n.am == 'b' && n.z.length > 1) { ende = 'gabel'; break; }
      const mm = x.move(du.length ? n.z[0].san : erster); du.push(mm.san); if (mm.color == 'w' && muster(mm.san)) mu.push(muster(mm.san));
      n = knoten(x); if (du.length == 1) nach = n;
    }
    return {du, muster: mu, ende: ende || (n?.z ? 'weiter' : 'blatt'), nach, e: epd(x)};
  };
  // Folgt dem Baum ab Stellung c, sammelt die Weggabelungen von Schwarz in Baumreihenfolge
  const besuche = (c, weg) => {
    const k = knoten(c), e = epd(c); if (!k || !k.z || gesehen.has(e)) return; gesehen.add(e);
    if (k.am == 'w' || k.z.length < 2) { for (const {san} of k.z) { const x = new Chess(c.fen()); const m = x.move(san); besuche(x, [...weg, m.san]); } return; }
    const zeilen = [];
    abschnitte.push({weg, e, ply: kernPly + weg.length, zeilen});
    for (const {san} of k.z) {
      const a = new Chess(c.fen()); const m = a.move(san); const w = knoten(a);
      const z = {er: m.san, anteil: anteil(k, m.san), du: [], ende: 'blatt', wert: w?.cp ?? null, t: w?.t ?? null, falle: koeder.get([...weg, m.san].join(' ')), auch: [], baum: [], muster: []};
      if (w?.z) {
        const b = bisGabel(a, w.z[0].san);
        Object.assign(z, {du: b.du, ende: b.ende, muster: b.muster, wert: b.nach?.cp ?? null, t: b.nach?.t ?? null, gabel: b.ende == 'gabel' ? b.e : null});
        z.auch = w.gesund?.filter(x => !w.z.some(y => y.san == x.san) && x.verlust <= 2).slice(0, 2) || [];
        for (const y of w.z.slice(1)) { const g = bisGabel(a, y.san); z.baum.push({san: y.san, cp: g.nach?.cp, t: g.nach?.t, gabel: g.ende == 'gabel' ? g.e : null}); }
      }
      zeilen.push(z);
      besuche(a, [...weg, m.san]);
    }
  };
  const c = new Chess(); for (const m of P.z.split(' ')) c.move(m);
  besuche(c, []);
  return {abschnitte, kernPly};
}

const titel = (weg, kernPly) => weg.length ? 'Nach ' + nummer(['c3', ...weg], kernPly - 1) : 'Nach 4.c3';

export function text(P) {
  const {abschnitte, kernPly} = blatt(P);
  const T = new Map(abschnitte.map(a => [a.e, titel(a.weg, kernPly)])), ziel = e => { if (!T.has(e)) throw new Error('Gabel ohne Abschnitt: ' + e); return T.get(e); };
  const o = [ANFANG, ''];
  o.push(`${abschnitte.length} Weggabelungen von Schwarz, in der Reihenfolge des Baums. „Anteil“ ist der Anteil der Antwort in der ersten Quelle mit n ≥ 100, die den Zug führt`,
    `(1200–1499 = \`human.json\`, roh = Rohpartien, Elite = \`elite.json\`), sonst kein Anteil. „Du spielst“ ist der Weg des Baums bis zur nächsten`,
    `Weggabelung (höchstens ${MAX_WEITER} Halbzüge), „Wert“ die Rechnung nach deinem ersten Zug (Sicht Weiß, Tiefe in Klammern). „Auch gut“ nennt bis zu zwei`,
    'weitere gesunde Züge für Weiß mit höchstens 2 Punkten Verlust; jeder gesunde Zug (unter 5 Punkten) zählt beim Üben als richtig.',
    'Die Züge von Schwarz im Weg sind die häufigsten Antworten (sonst die von Stockfish), nicht immer die besten; „Muster“ nennt die Angriffsmuster von Weiß im Weg.', '');
  for (const ab of abschnitte) {
    o.push(`#### ${titel(ab.weg, kernPly)}`, '', '| Er spielt | Anteil | Du spielst | Wert | Hinweis |', '|---|---|---|---|---|');
    for (const z of ab.zeilen) {
      const an = z.anteil.q ? `${prozent(z.anteil.a)} (${QUELLE[z.anteil.q]}, n=${z.anteil.n})` : z.anteil.n ? `kein Anteil (n=${z.anteil.n})` : 'keine Daten';
      const du = z.du.length ? nummer(z.du, ab.ply + 1) + (z.ende == 'weiter' ? ' …' : '') : '–';
      const h = [];
      if (z.falle) h.push(`**Fehler von Schwarz**, Falle \`${z.falle.f.id}\`: Strafe ${z.falle.o.strafe.matt ? 'Matt in ' + z.falle.o.strafe.matt : wert(z.falle.o.strafe.cp)}`);
      if (z.ende == 'gabel') h.push(`weiter unter „${ziel(z.gabel)}“`);
      if (z.ende == 'blatt') h.push('Ende des Baums');
      for (const y of z.baum) h.push(`der Baum rechnet auch ${nummer([y.san], ab.ply + 1)} (${wert(y.cp)}, ${y.t})` + (y.gabel ? `, weiter unter „${ziel(y.gabel)}“` : ''));
      if (z.auch.length) h.push('auch gut: ' + z.auch.map(x => `${de(x.san)} (${x.verlust.toFixed(1).replace('.', ',')})`).join(', '));
      const mu = [...new Set(z.muster)].map(m => MUSTER[m]);
      if (mu.length) h.push('Muster: ' + mu.join(', '));
      o.push(`| ${nummer([z.er], ab.ply)} | ${an} | ${du} | ${z.wert == null ? '–' : wert(z.wert) + ` (${z.t})`} | ${h.join('; ')} |`);
    }
    o.push('');
  }
  const z = (s, w) => { const m = s.split(' ').filter(Boolean); return m.length ? nummer(m, kernPly + w) : ''; };
  const ww = o2 => o2.matt ? (o2.matt > 0 ? 'Matt in ' + o2.matt : 'Matt gegen Weiß in ' + -o2.matt) : wert(o2.cp);
  o.push('### Fallen', '', `${P.fallen.length} Fallen, ${P.fallen.filter(f => f.wer == 'w').length} davon stellt Weiß, ${P.fallen.filter(f => f.wer == 'b').length} sind Fallen, in die Weiß tappt.`,
    '„Kostet“ ist der Verlust an Gewinnaussicht durch den Köder in Punkten (Tiefe 24); „Richtig“ sind alle gesunden Züge am Köderort mit ihrem Verlust.', '');
  for (const f of P.fallen) {
    o.push(`#### ${f.titel} (\`${f.id}\`, ${f.wer == 'w' ? 'Weiß stellt sie' : 'Weiß tappt hinein'})`, '', `Muster: ${f.muster}`, '', `Strafe: ${f.strafe}`, '',
      '| Weg | Köder | Anteil des Köders | Richtig | Kostet | Strafe |', '|---|---|---|---|---|---|');
    for (const r of f.orte) {
      const n = r.weg.split(' ').length;
      const an = r.anteil ? `${prozent(r.anteil.anteil)} (${QUELLE[r.anteil.quelle]}, n=${r.anteil.n})` : 'kein Anteil';
      o.push(`| ${z(r.weg, 0)} | ${z(r.zug, n)} | ${an} | ${r.gesund.map(g => `${de(g.san)} (${g.verlust.toFixed(1).replace('.', ',')})`).join(', ')} | ${r.verlust.toFixed(1).replace('.', ',')} | ${z(r.strafe.folge, n + 1)} (${ww(r.strafe)}) |`);
    }
    o.push('');
    for (const r of f.orte) o.push(`- Nach ${z(r.weg, 0)}: ${r.text}` + (r.frueher ? ` Schon früher, nach ${z(r.frueher.weg, 0)}, hält ${de(r.frueher.abwehr.san)} alles (${wert(r.frueher.abwehr.cp)}).` : ''));
    for (const r of f.frei) o.push(`- Nicht verwechseln: ${z(r.zug, r.weg.split(' ').length)} nach ${z(r.weg, 0)}: ${r.text} (Verlust ${r.verlust.toFixed(1).replace('.', ',')}, ${wert(r.nach.cp)})`);
    o.push('');
  }
  o.push('### Pläne ohne Fehler des Gegners', '', 'Jeder Zug beider Seiten ist gesund (unter 5 Punkten Verlust, Tiefe 24), Weiß fällt nie unter 45 % Gewinnaussicht. Wert am Ende Tiefe 30, Sicht Weiß.', '');
  for (const p of P.plaene) {
    const n = p.gegen.split(' ').length;
    o.push(`#### Gegen ${z(p.gegen, 0)} (\`${p.id}\`)`, '', p.idee, '', `Folge: ${z(p.folge, n)}. Wert ${wert(p.wert.cp)} (Tiefe ${p.wert.t}), Weiß nie unter ${String(p.minAussicht).replace('.', ',')} % Gewinnaussicht.`, '');
  }
  const ab = P.abwaegung;
  o.push('### 5.Sxc3 oder 5.Lc4', '', '| Stellung | Wert (Sicht Weiß) | Tiefe |', '|---|---|---|');
  for (const k of ['vor', 'nxc3', 'bc4', 'bxb2']) o.push(`| nach ${z(ab[k].s.split(' ').slice(kernPly - 1).join(' '), -1)} | ${wert(ab[k].cp)} | ${ab[k].t} |`);
  o.push('', ab.grund, '', ENDE);
  return o.join('\n');
}

export function ersetze(doc, block) {
  const a = doc.indexOf(ANFANG), e = doc.indexOf(ENDE);
  if (a < 0 || e < a) throw new Error('Marker für das Blatt fehlen in ' + DOC);
  return doc.slice(0, a) + block + doc.slice(e + ENDE.length);
}

if (process.argv[1] && fileURLToPath(import.meta.url) == path.resolve(process.argv[1])) {
  const P = JSON.parse(fs.readFileSync(path.join(ROOT, 'kurse/plan/goering.json'), 'utf8'));
  const doc = fs.readFileSync(DOC, 'utf8'), neu = ersetze(doc, text(P));
  if (process.argv.includes('--pruef')) { if (neu != doc) { console.error('Blatt veraltet: node tools/goering-blatt.mjs'); process.exit(1); } console.log('Blatt aktuell'); }
  else { fs.writeFileSync(DOC, neu); console.log('Blatt geschrieben'); }
}
