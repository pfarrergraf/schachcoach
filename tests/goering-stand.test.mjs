// GG.6: Üben im Kurs und Meistern mit Nachweis (kapitel/goering-stand.js), ohne Engine: Züge außerhalb des Baums bekommen einen festen Verlust.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {Chess} from '../chess.js';import {epd} from '../kurse.js';
import * as S from '../kapitel/goering-stand.js';import {beherrscht} from '../kapitel.js';

const lies=n=>JSON.parse(fs.readFileSync(new URL('../'+n,import.meta.url),'utf8'));
const P=lies('kurse/plan/goering.json'),K=lies('kurse/e-goering.json'),G=S.baue(P,K);
const zufall=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;
const knoten=s=>{const c=new Chess;for(const m of(P.z+' '+s).split(' ').filter(Boolean))c.move(m);return{fen:c.fen(),e:epd(c.fen())}};
const ast=(s,san)=>G.aeste.find(a=>a.id==knoten(s).e+'|'+san);
const nachAst=a=>{const c=new Chess;for(const m of a.s.split(' ').filter(Boolean))c.move(m);c.move(a.san);return epd(c.fen())};
const richtig=U=>{const e=epd(U.fen);return U.leit.get(e)||G.N[e].z[0].san};
// Ein falscher, regelgerechter Zug: nicht gesund, nicht im Leitweg
const falsch=U=>{const e=epd(U.fen),k=G.N[e],gut=new Set([...(k?.gesund||[]).map(g=>g.san),k?.z?.[0]?.san,U.leit.get(e)]);return new Chess(U.fen).moves().find(m=>!gut.has(m)&&m!='O-O')};
const ziehe=(U,san)=>{let r=S.zug(G,U,san,{sek:3});if(r?.art=='engine')r=S.zug(G,U,san,{sek:3,verlust:20});return r};
// Eine Übung durchspielen; spieler(U) liefert den eigenen Zug
function spiele(st,punkt,spieler,{tag=0,rng=zufall(),ziel=null}={}){const U=S.uebung(G,st,punkt,{tag,rng,ziel});
 for(let i=0;i<60&&!U.ende;i++){if(new Chess(U.fen).turn()=='b'){S.schwarz(G,U,st);continue}ziehe(U,spieler(U))}return U}
// Lernender über viele Tage: jeden Tag die nächsten Ziele, bis nichts mehr fällig ist
function lerne(spieler,{tage=40,proTag=80,seed=11}={}){const st={},rng=zufall(seed);
 for(let tag=0;tag<tage;tag++){for(let i=0;i<proTag;i++){const n=S.naechstes(G,st,tag,rng);if(!n)break;const U=spiele(st,n.punkt,spieler,{tag,rng,ziel:n.z.id});S.bewerte(G,st,U,tag)}
  if(S.gemeistert(G,st))return{st,tag}}return{st,tag:null}}

test('Äste: jede Antwort ab 5 % auf dem empfohlenen Weg, dazu 4…d5, ruhige Verteidigung und die Ergänzungen; alle im Baum', () => {
  assert.deepEqual(G.pflichtFehlt, []);
  assert.ok(G.aeste.length >= 40, 'Äste: ' + G.aeste.length);
  for (const a of G.aeste) {
    const k = G.N[a.e], c = new Chess(); for (const m of a.s.split(' ').filter(Boolean)) c.move(m);
    assert.equal(epd(c.fen()), a.e, a.id); assert.equal(k.am, 'b', a.id);
    c.move(a.san); assert.ok(G.N[epd(c.fen())]?.z?.length, 'nach dem Ast geht der Baum weiter: ' + a.id);
    assert.ok(a.pflicht || a.anteil >= S.ANTEIL && a.n >= 100, a.id);
    assert.ok(!a.s.includes('dxc3 Bc4'), 'nicht empfohlenes 5.Lc4: ' + a.s);
  }
  for (const [s, san] of [['', 'd5'], ['', 'dxc3'], ['dxc3 Nxc3', 'Bc5'], ['dxc3 Nxc3', 'd6'], ['dxc3 Nxc3 Bc5 Bc4', 'd6'], ['dxc3 Nxc3 Bc5 Bc4 d6 O-O', 'Nf6'],
    ['d5 exd5', 'Qxd5'], ['dxc3 Nxc3 d6 Bc4 Bg4 Qb3', 'Qd7'], ['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5', 'd5'], ['dxc3 Nxc3 Bb4 Bc4 Nf6 e5', 'Ne4']])
    assert.ok(ast(s, san), 'Ast fehlt: ' + s + ' | ' + san);
  // Jede Antwort mit mindestens 5 % in einer Quelle mit n >= 100 an einem erreichbaren schwarzen Knoten ist ein Ast
  for (const a of G.aeste) for (const z of G.N[a.e].z) for (const q of ['human', 'elite']) {
    const d = G.N[a.e].daten?.[q], x = d?.n >= 100 && d.z.find(y => y[0] == z.san);
    if (x && x[1] >= S.ANTEIL && G.N[epd(new Chess(new Chess().fen()).fen())]) { const c = new Chess(); for (const m of a.s.split(' ').filter(Boolean)) c.move(m); c.move(z.san);
      if (G.N[epd(c.fen())]?.z?.length) assert.ok(G.aeste.some(b => b.id == a.e + '|' + z.san), a.s + ' | ' + z.san); }
  }
});

test('Übungspunkte: nach jedem Kapitel, drei bis sechs eigene Züge, nie mehr als zwei Minuten Zuschauen am Stück', () => {
  const ohne = K.teile.map((_, i) => i).filter(i => !G.punkte.some(p => p.teil == i));
  assert.deepEqual(ohne, [], 'Kapitel ohne Übung');
  for (const p of G.punkte) {
    assert.ok(G.N[p.e], p.k); assert.ok(p.sek <= S.ZUSCHAUEN, p.k + ': ' + p.sek + ' s'); assert.ok(p.nach >= 1, p.k);
    for (let s = 1; s <= 3; s++) { const U = S.uebung(G, {}, p, { rng: zufall(s) }); assert.ok(U.max >= S.MIN && U.max <= S.MAX, p.k + ' max ' + U.max);
      const V = spiele({}, p, richtig, { rng: zufall(s) }); assert.ok(V.eigene >= S.MIN || new Chess(V.fen).isCheckmate(), p.k + ': nur ' + V.eigene + ' eigene Züge ' + V.zuege.map(z => z.san)); }
  }
  // Ein Fallen-Kapitel kündigt seine Falle an: die Übung gleich danach zählt für diese Falle nicht
  const pg = G.punkte.find(p => p.k == 'Die Gabel auf c3'), gz = G.fallen.find(z => z.falle.id == 'gabel-c3').id;
  assert.deepEqual(pg.angekuendigt, ['gabel-c3']);
  assert.deepEqual(S.uebung(G, {}, pg, { ziel: gz, kapitel: true }).angekuendigt, ['gabel-c3']); assert.deepEqual(S.uebung(G, {}, pg, { ziel: gz }).angekuendigt, []);
  const st = {}, U = spiele(st, pg, U => U.leit.get(epd(U.fen)) || G.N[epd(U.fen)].z[0].san, { ziel: gz }); U.angekuendigt = ['gabel-c3'];
  assert.equal(S.bewerte(G, st, U, 0).falle, null);
  // Jedes Ziel ist von einem Übungspunkt aus erreichbar
  for (const z of [...G.aeste, ...G.fallen]) assert.ok(G.punkte.some(p => S.weit(z, p.e) != null), z.id);
});

test('Urteil: gesund ohne Teilbaum zählt richtig und geht mit dem Baumzug weiter; Zugumstellung über EPD; Fehler mit Grund, Widerlegung, noch einmal', () => {
  // 5.Db3 ist gesund (Verlust unter 5), hat aber keinen Teilbaum: ein Satz, weiter mit 5.Sxc3
  const p = { ...G.punkte[0], ...knoten('dxc3'), teil: -1 };
  let U = S.uebung(G, {}, p, { ziel: ast('dxc3 Nxc3', 'Bb4').id, rng: zufall() });
  let r = S.zug(G, U, 'Qb3');
  assert.equal(r.ok, true); assert.equal(r.art, 'auch'); assert.equal(r.zurueck, 'Nxc3'); assert.equal(r.satz.startsWith(S.SATZ.auch), true);
  assert.equal(epd(U.fen), knoten('dxc3 Nxc3').e); assert.equal(U.eigene, 1);
  // Zugumstellung: ein gesunder Zug, der über eine andere Folge in den Baum führt, wird nicht zurückgesetzt
  let um = null;
  for (const k of Object.values(G.N)) { if (k.am != 'w' || !k.gesund || k.ply < 7) continue; const c = new Chess(); for (const m of k.s.split(' ').filter(Boolean)) c.move(m);
    for (const g of k.gesund) { if (k.z.some(z => z.san == g.san)) continue; const d = new Chess(c.fen()); d.move(g.san); if (G.N[epd(d.fen())]) { um = { k, san: g.san, fen: c.fen() }; break } } if (um) break }
  assert.ok(um, 'Beispiel für eine Zugumstellung');
  { const V = S.uebung(G, {}, { ...p, fen: um.fen, e: epd(um.fen) }, { rng: zufall() }); r = S.zug(G, V, um.san); assert.equal(r.art, 'baum', um.k.s + ' ' + um.san);
    const d = new Chess(um.fen); d.move(um.san); assert.equal(V.fen, d.fen()); }
  // Fehler: Stelle bleibt, Grund und Widerlegung, beim zweiten Fehler zeigt die App den Zug
  U = S.uebung(G, {}, p, { ziel: ast('dxc3 Nxc3', 'Bb4').id, rng: zufall() });
  const vor = U.fen, f = falsch(U);
  r = ziehe(U, f); assert.equal(r.ok, false); assert.equal(r.nochmal, true); assert.equal(U.fen, vor); assert.ok(r.besser == 'Nxc3' && r.satz.includes(S.SATZ.nochmal));
  r = ziehe(U, f); assert.equal(r.ok, false); assert.equal(r.zeige, 'Nxc3'); assert.equal(epd(U.fen), knoten('dxc3 Nxc3').e);
  // Köder der Falle, in die Weiß tappen kann: Grund ist das Muster, Widerlegung die Strafe
  const gabel = G.fallen.find(z => z.falle.id == 'gabel-c3');
  U = S.uebung(G, {}, { ...p, ...knoten(gabel.o.weg) }, { ziel: gabel.id, rng: zufall() });
  r = S.zug(G, U, 'Nc3'); assert.equal(r.art, 'fehler'); assert.equal(r.grund, gabel.falle.muster); assert.deepEqual(r.widerlegung.slice(0, 2), ['Nc3', gabel.o.strafe.folge.split(' ')[0]]);
  assert.equal(S.muster('Qb3'), 'db3'); assert.equal(S.muster('Bxf7+'), 'lxf7'); assert.equal(S.muster('Re1'), 'te1'); assert.equal(S.muster('h3'), null);
  for (const t of S.texte(P)) assert.ok(!/\b[QRBN][a-h]?[1-8]?x?[a-h][1-8]\b/.test(t), t);
});

test('Buchen: nur zu Ende gespielt, ohne Tipp, ohne Zuschauen; Fehler setzt nur diesen Ast zurück; zwei Tage nötig', () => {
  const a = ast('dxc3 Nxc3', 'Bb4'), p = G.punkte.find(p => S.weit(a, p.e) != null);
  const st = {}, eins = () => spiele(st, p, richtig, { ziel: a.id, rng: zufall(3) });
  let U = eins(); S.abbrechen(U); assert.deepEqual(S.bewerte(G, st, U, 0).aeste, []);
  U = S.uebung(G, st, p, { ziel: a.id, rng: zufall() }); U.zuschauen = true; assert.deepEqual(S.bewerte(G, st, U, 0).aeste, []);
  U = S.uebung(G, st, p, { ziel: a.id, rng: zufall() }); S.tipp(G, U); for (let i = 0; i < 40 && !U.ende; i++) new Chess(U.fen).turn() == 'b' ? S.schwarz(G, U, st) : ziehe(U, richtig(U));
  assert.deepEqual(S.bewerte(G, st, U, 0).aeste, []);
  // Vorzeitiges Ende ohne Abbruch (Übung läuft noch) zählt nicht
  U = S.uebung(G, st, p, { ziel: a.id, rng: zufall() }); assert.deepEqual(S.bewerte(G, st, U, 0).aeste, []);
  assert.deepEqual(st.kap?.goering?.a ?? {}, {});
  for (let i = 0; i < 3; i++) { const b = S.bewerte(G, st, eins(), 0); assert.ok(b.aeste.some(x => x.id == a.id && x.ok)); }
  const g = S.gstand(st); assert.equal(g.a[a.id].r, 3); assert.equal(S.sitzt(g.a[a.id]), false, 'drei an einem Tag reichen nicht');
  S.bewerte(G, st, eins(), 1); assert.equal(S.sitzt(g.a[a.id]), true);
  const andere = Object.keys(g.a).filter(id => id != a.id && S.sitzt(g.a[id])), lern = x => JSON.stringify([x.n, x.ok, x.r, x.tage]), vorher = lern(g.a[andere[0]]);
  // Fehler direkt nach dem Ast: nur dieser Ast fällt zurück
  U = S.uebung(G, st, p, { ziel: a.id, rng: zufall(3) });
  for (let i = 0; i < 40 && !U.ende; i++) { if (new Chess(U.fen).turn() == 'b') { S.schwarz(G, U, st); continue }
    ziehe(U, U.aeste.some(x => x.id == a.id) && U.eigene == U.aeste.find(x => x.id == a.id).ab && U.versuch == 0 ? falsch(U) : richtig(U)); }
  const b = S.bewerte(G, st, U, 2); assert.ok(b.aeste.some(x => x.id == a.id && !x.ok));
  assert.equal(g.a[a.id].r, 0); assert.equal(S.wert(g, a), 1);
  if (andere.length && !b.aeste.some(x => x.id == andere[0])) assert.equal(lern(g.a[andere[0]]), vorher);
});

test('Drei Lernende: übersieht eine Falle, kennt einen Ast nicht, kann alles', () => {
  // Übersieht die Falle „Gabel auf c3“: spielt dort den Köder
  const gabel = G.fallen.filter(z => z.falle.id == 'gabel-c3').map(z => z.e);
  const blind = lerne(U => gabel.includes(epd(U.fen)) ? 'Nc3' : richtig(U));
  assert.equal(blind.tag, null); assert.equal(S.gemeistert(G, blind.st), false);
  const sb = S.stand(G, blind.st, 40); assert.notEqual(sb.fallen.find(f => f.id == 'gabel-c3').stand, 2); assert.equal(sb.gemeistert, false);
  assert.ok(S.gstand(blind.st).f['gabel-c3'].m.n >= 3, 'die Falle kam aufs Brett'); assert.equal(S.gstand(blind.st).f['gabel-c3'].m.ok, 0);
  // Die Äste kann er trotzdem, außer dem, nach dem die Falle steht: dort ist der Köder der falsche Folgezug
  for (const a of G.aeste) assert.equal(sb.aeste.find(x => x.id == a.id).stand == 2, !gabel.includes(nachAst(a)), a.id);
  // Weiß nach 4…d5 nicht weiter: nach dem Ast immer ein falscher Zug
  const d5 = ast('', 'd5'), nachD5 = new Chess(knoten('').fen); nachD5.move('d5'); const e = epd(nachD5.fen());
  const luecke = lerne(U => epd(U.fen) == e && U.versuch == 0 ? falsch(U) : richtig(U));
  assert.equal(luecke.tag, null); const sl = S.stand(G, luecke.st, 40); assert.notEqual(sl.aeste.find(a => a.id == d5.id).stand, 2); assert.equal(sl.gemeistert, false);
  assert.ok(S.gstand(luecke.st).a[d5.id].n >= 3, 'der Ast kam aufs Brett'); assert.ok(sl.fallen.every(f => f.stand == 2), 'die Fallen kann er trotzdem');
  // Kann alles: gemeistert, an mindestens zwei Tagen, jede Falle beherrscht und jeder Ast sitzt
  const alles = lerne(richtig);
  assert.notEqual(alles.tag, null, 'nicht gemeistert: ' + JSON.stringify(S.stand(G, alles.st, 40).aeste.filter(a => a.stand < 2).map(a => a.id).slice(0, 5)));
  assert.ok(alles.tag >= 1); const sa = S.stand(G, alles.st, alles.tag); assert.equal(sa.gemeistert, true);
  for (const f of P.fallen) assert.ok(beherrscht(f, S.gstand(alles.st).f[f.id][S.stand(G, alles.st, 0).fallen.find(x => x.id == f.id).art]), f.id);
  // Wer alles kann, kommt in jedem Ast von Schwarz zum Zug: Zuschauen allein bucht nichts
  assert.equal(Object.keys(S.gstand(alles.st).a).length, G.aeste.length);
});

test('Fehler nach dem zweiten Ast: der frühere Ast bekommt nichts gutgeschrieben; wer Se4 nicht bestraft, meistert weder Falle noch Ast', () => {
  const ziel = ast('dxc3 Nxc3 Bb4 Bc4', 'Nf6'), p = G.punkte.find(p => p.k == 'Was der Bauer bringt'), hier = nachAst(ziel);
  assert.ok(S.weit(ziel, p.e) != null);
  const st = {}, U = spiele(st, p, U => epd(U.fen) == hier && U.versuch == 0 ? falsch(U) : richtig(U), { ziel: ziel.id, rng: zufall(5) });
  const i = U.aeste.findIndex(a => a.id == ziel.id); assert.ok(i >= 2 && U.aeste[i].fehler, U.zuege.map(z => z.san).join(' '));
  const b = S.bewerte(G, st, U, 0); assert.deepEqual(b.aeste.filter(x => !x.ok).map(x => x.id), [ziel.id]);
  // Äste nach dem Fehler zählen (der Fehler lag davor), Äste davor bleiben, wie sie waren
  assert.deepEqual(b.aeste.filter(x => x.ok).map(x => x.id), U.aeste.slice(i + 1).map(a => a.id));
  for (const a of U.aeste.slice(0, i)) assert.deepEqual(S.gstand(st).a[a.id] && [S.gstand(st).a[a.id].n, S.gstand(st).a[a.id].ok], [0, 0], a.id);
  // Weiß bestraft den Springer auf e4 nie
  const e4 = G.fallen.filter(z => z.falle.id == 'e5-dd5' && z.o.zug == 'Ne4').map(z => z.folge[0].e), se4 = ast('dxc3 Nxc3 Bb4 Bc4 Nf6 e5', 'Ne4');
  assert.equal(e4.length, 2); assert.equal(nachAst(se4), e4.find(e => e == nachAst(se4)));
  const r = lerne(U => e4.includes(epd(U.fen)) && U.versuch == 0 ? falsch(U) : richtig(U), { tage: 12 });
  assert.equal(r.tag, null); const sr = S.stand(G, r.st, 12), g = S.gstand(r.st);
  assert.notEqual(sr.fallen.find(f => f.id == 'e5-dd5').stand, 2); assert.ok(g.f['e5-dd5'].s.n > g.f['e5-dd5'].s.ok, 'Fehler gebucht');
  assert.equal(g.a[se4.id]?.ok ?? 0, 0, 'Se4 nie gutgeschrieben');
});
