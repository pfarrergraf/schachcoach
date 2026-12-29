import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {erstelle, dokument, zaehle, pruefePilot, spiele, PILOTPAARE} from '../tools/kurs-muster.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const plan = JSON.parse(read('kurse/plan/muster.json'));
const pflicht = ['f7-f2', 'griechisches-geschenk', 'grundreihe', 'abzug', 'doppelschach',
  'turm-siebte', 'fesselung-e-linie', 'springervorposten', 'minoritaetsangriff',
  'isolierter-damenbauer', 'schlechter-laeufer', 'offene-h-linie', 'ungleiche-rochaden',
  'gabel', 'spiess', 'ueberlastung', 'ablenkung', 'hinlenkung', 'ersticktes-matt',
  'laeuferpaar', 'freibauer', 'bauernhebel', 'schwache-felderfarbe', 'zwischenzug',
  'opfer-e6-f7', 'dauerschach'];

test('MU.1: 30–40 eindeutige Muster einschließlich aller Pflichtmotive', () => {
  assert.equal(plan.v, 1);
  assert.equal(plan.stand, 'auswahl');
  assert.ok(plan.muster.length >= 30 && plan.muster.length <= 40);
  const ids = new Set(plan.muster.map(x => x.id));
  assert.equal(ids.size, plan.muster.length);
  for (const id of pflicht) assert.ok(ids.has('m-' + id), id);
  for (const x of plan.muster) {
    assert.match(x.id, /^m-[a-z0-9-]+$/);
    assert.ok(x.name && x.familie);
    assert.ok([1400, 1600, 1800, 2000, 2200, 2500].includes(x.stufe));
    assert.ok(x.zeichen.length >= 2 && x.zeichen.every(s => typeof s === 'string' && s.length));
    assert.ok(x.bedingungen.length >= 2);
    assert.equal(new Set(x.bedingungen.map(b => b.k)).size, x.bedingungen.length);
    for (const b of x.bedingungen) {
      assert.match(b.k, /^[a-z][a-z0-9]*$/);
      assert.ok(b.kurz);
    }
    assert.ok(x.in.length >= 3);
    assert.equal(new Set(x.in).size, x.in.length);
    assert.equal(x.merksatz, undefined);
    // Nur der vollständig geprüfte Pilot darf bereits Stellungsurteile tragen.
    if (x.id !== 'm-griechisches-geschenk') {
      for (const k of ['geht', 'gehtNicht', 'quellen']) assert.equal(x[k], undefined);
    }
  }
});

test('MU.1: bekannte e-Kennungen oder ausgeschriebene Namen und London beim Piloten', () => {
  const e = JSON.parse(read('kurse/plan/eroeffnungen.json'));
  const ids = new Set([...e.kurse, ...e.auswahl.kandidaten].map(x => x.id));
  for (const x of plan.muster) for (const name of x.in) {
    assert.equal(typeof name, 'string');
    if (name.startsWith('e-')) assert.ok(ids.has(name), `${x.id}: ${name}`);
    else assert.ok(name.length >= 5, name);
  }
  const pilot = plan.muster.find(x => x.id === 'm-griechisches-geschenk');
  assert.ok(pilot.in.includes('e-london'));
  for (const k of ['diagonale', 'springer', 'dame', 'f6', 'g5', 'flucht', 'zentrum', 'verteidigung']) {
    assert.ok(pilot.bedingungen.some(b => b.k === k), k);
  }
});

test('MU.1: lückenloser Rang aus drei begrenzten, offen geschätzten Faktoren', () => {
  assert.deepEqual(plan.muster.map(x => x.rang), plan.muster.map((_, i) => i + 1));
  for (const [i, x] of plan.muster.entries()) {
    const l = x.lerngewinn;
    for (const k of ['haeufig', 'verlust', 'uebertragbar']) assert.ok(l[k] > 0 && l[k] <= 1);
    assert.equal(l.geschaetzt, true);
    assert.equal(x.gewicht, l.haeufig * l.verlust * l.uebertragbar);
    if (i) assert.ok(plan.muster[i - 1].gewicht >= x.gewicht);
  }
  assert.deepEqual(plan.quelle.zielwertung, [1200, 1800]);
  assert.deepEqual(plan.quelle.messwertung, [1200, 1499]);
  for (const q of plan.quelle.dateien) {
    assert.equal(q.sha256, createHash('sha256').update(read(q.datei)).digest('hex'));
  }
  assert.equal(plan.quelle.gesamt,
    JSON.parse(read('human.json'))['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -'][0]);
});

test('MU.1: Zugspuren zählen beide Farben, gerundete Besuchsgewichte und exakte Labels', () => {
  const human = {
    a: [100, [['Bxh7+', .12, 0], ['Bxh2+', .03, 0], ['Nxf7', .20, 0]]],
    b: [20, [['Bxh7', .1, 0], ['Bxh2+', .1, 0], ['Nxe6+', .1, 0]]],
  };
  const traps = [{n: 12, punish: 'Bxh7+', motiv: 'Gabel'},
    {n: 7, punish: 'Nxf7+', motiv: 'Springergabel'}, {n: 4, punish: 'Nxf2', motiv: 'Gabel'}];
  const result = zaehle(human, traps);
  const gift = result.find(x => x.id === 'm-griechisches-geschenk');
  assert.equal(gift.stellungen, 2);
  assert.equal(gift.zugbesuche, 17);
  assert.equal(gift.fallen, 1);
  assert.equal(gift.fallenBesuche, 12);
  const fork = result.find(x => x.id === 'm-gabel');
  assert.equal(fork.fallen, 2);
  assert.equal(fork.fallenBesuche, 16);
  assert.equal(fork.zugbesuche, null);
  const f7 = result.find(x => x.id === 'm-f7-f2');
  assert.equal(f7.zugbesuche, 20);
  assert.equal(f7.fallenBesuche, 11);
  assert.ok(zaehle({}, []).every(x => x.fallen === 0));
});

test('MU.1: jede Zählung gegen die Quelldaten und beide Artefakte reproduzierbar', () => {
  const h = JSON.parse(read('human.json')), t = JSON.parse(read('traps.json'));
  for (const z of plan.zaehlung) {
    const matches = t.filter(x => z.motiv ? x.motiv === z.motiv : new RegExp(z.san).test(x.punish || ''));
    assert.equal(z.fallen, matches.length);
    assert.equal(z.fallenBesuche, matches.reduce((n, x) => n + x.n, 0));
    if (z.san) {
      let n = 0, epds = 0;
      for (const [visits, moves] of Object.values(h)) {
        const found = moves.filter(([san]) => new RegExp(z.san).test(san));
        if (found.length) epds++;
        n += found.reduce((sum, [, p]) => sum + visits * p, 0);
      }
      assert.equal(z.stellungen, epds);
      assert.ok(Math.abs(z.zugbesuche - n) <= .5);
    }
  }
  assert.equal(read('kurse/plan/muster.json'), JSON.stringify(erstelle(), null, 2) + '\n');
  assert.equal(read('docs/meisterkurse/muster.md'), dokument(plan));
  assert.match(dokument(plan), /alle Rangfaktoren geschätzt/i);
});

const pilot = plan.muster.find(x => x.id === 'm-griechisches-geschenk');

test('MU.2: zehn erreichbare Stellungen, vollständige Rechnungen und beide Königswege', () => {
  assert.deepEqual(pruefePilot(pilot), []);
  assert.equal(pilot.geht.length, 5);
  assert.equal(pilot.gehtNicht.length, 5);
  assert.deepEqual(new Set(pilot.geht.map(x => x.paar)), new Set(PILOTPAARE.map(x => x.id)));
  for (const p of PILOTPAARE) {
    const ja = pilot.geht.find(x => x.paar === p.id);
    const nein = pilot.gehtNicht.find(x => x.paar === p.id);
    assert.equal(ja.s, p.s);
    assert.equal(nein.s, p.s.split(' ').map(m => m === p.nein ? p.ersatz : m).join(' '));
    // Der Springer f3 kann erst nach Annahme mit Schach nach g5; der Läufer e7
    // darf ihn in den Negativbeispielen ohne tragfähige Fortsetzung entfernen.
    const c = spiele(nein.s);
    assert.equal(c.get('f3')?.type, 'n');
    assert.equal(c.get('h7')?.type, 'p');
    assert.equal(c.get('f6'), undefined);
    spiele('Bxh7+ Kxh7 Ng5+ Bxg5', nein.fen);
    for (const x of [ja, nein]) {
      assert.deepEqual(spiele(x.s).get('e5'), {type:'p', color:'w'});
      assert.ok(spiele('Bxh7+', x.fen).isCheck());
      assert.ok(spiele('Bxh7+ Kxh7 Ng5+', x.fen).isCheck());
      assert.ok(spiele('Bxh7+ Kxh7 Ng5+ Kg8', x.fen).moves().includes('Qh5'));
    }
    assert.ok(nein.rechnung.zweige.some(x => x.s.join(' ') === 'Bxh7+ Kxh7 Ng5+ Bxg5'));
    if (p.nein === 'h4') {
      assert.equal(c.get('h3')?.type, 'p');
      assert.equal(spiele(ja.s).get('h4')?.type, 'p');
      assert.ok(spiele('Bxh7+ Kxh7 Ng5+ Bxg5 hxg5+', ja.fen).isCheck());
      assert.ok(!spiele('Bxh7+ Kxh7 Ng5+ Bxg5', nein.fen).moves().includes('hxg5'));
    } else {
      assert.equal(c.get('e7')?.type, 'b');
      assert.equal(spiele(ja.s).get('b4')?.type, 'b');
      assert.ok(!spiele('Bxh7+ Kxh7 Ng5+', ja.fen).moves().includes('Bxg5'));
      assert.equal(spiele('Bxh7+ Kxh7 Ng5+ Qxg5 Bxg5', ja.fen).get('g5')?.color, 'w');
    }
  }
});

test('MU.2: unvollständige, illegale und falsch bewertete Belege werden abgewiesen', () => {
  const bad = change => {
    const p = structuredClone(pilot);
    change(p);
    assert.ok(pruefePilot(p).length, 'beschädigter Beleg muss scheitern');
  };
  bad(p => p.geht.pop());
  bad(p => {p.geht[0].s += ' Qh8#';});
  bad(p => {p.geht[0].rechnung.vorher.t = 25;});
  bad(p => {delete p.geht[0].rechnung.vorher.varianten[0].t;});
  bad(p => {p.geht[0].rechnung.vorher.varianten.pop();});
  bad(p => {p.geht[0].rechnung.opfer.varianten[0].wert = {cp:-900};});
  bad(p => {p.geht[0].rechnung.vorher.varianten[0].folge = ['Qh8#'];});
  bad(p => {p.geht[0].rechnung.vorher.varianten[0].wert = {cp:500, matt:3};});
  bad(p => {p.geht[0].rechnung.zweige.pop();});
  bad(p => {p.geht[0].folge = ['Bxh7+', 'Kxh7', 'Qh8#'];});
  bad(p => {p.gehtNicht[0].fehlt = 'beliebig';});
  bad(p => {p.gehtNicht[0].besser = 'a4';});
  bad(p => {p.gehtNicht[0].rechnung.zweige.find(x => x.s.at(-1) === 'Bxg5').rechnung.varianten[0].wert = {cp:500};});
  bad(p => {p.gehtNicht[0].paar = 'falsches-paar';});
  bad(p => {p.gehtNicht[0].fen = 'ungültige FEN';});
  bad(p => {p.gehtNicht[0] = null;});
  bad(p => {p.gehtNicht = {};});
  bad(p => {p.geht[1] = structuredClone(p.geht[0]);});
  bad(p => {p.gehtNicht.forEach(x => {x.aus = 'Französisch';});});
  bad(p => {p.quellen[0].zuege += ' Qxh8#';});
  bad(p => {delete p.quellen;});
  bad(p => {delete p.londonAbgleich;});
});

test('MU.2: London-Beispiel als zusätzlicher Zweig und vollständige belegte Partie', () => {
  const e = JSON.parse(read('kurse/plan/eroeffnungen.json')).kurse.find(x => x.id === 'e-london');
  assert.equal(pilot.londonAbgleich.inHauptfolge, false);
  assert.equal(pilot.londonAbgleich.hauptfilmQuelle, e.hauptfilm.quelle);
  assert.equal(pilot.londonAbgleich.hauptfilmSha256,
    createHash('sha256').update(e.hauptfilm.z).digest('hex'));
  const cFilm = spiele(''), epds = new Set();
  for (const m of e.hauptfilm.z.split(' ')) {
    cFilm.move(m);
    epds.add(cFilm.fen().split(' ').slice(0,4).join(' '));
  }
  for (const x of [...pilot.geht, ...pilot.gehtNicht].filter(x => x.aus === 'e-london')) {
    assert.ok(!epds.has(x.fen.split(' ').slice(0,4).join(' ')), 'London-Zusatzstellung außerhalb der Hauptfolge');
  }
  const q = pilot.quellen[0];
  assert.equal(q.musterHalbzug, 29);
  assert.equal(q.zuege.split(' ').length, 75);
  assert.equal(spiele(q.s).fen(), q.fen);
  assert.equal(spiele(q.zuege).turn(), 'b');
  assert.equal(q.legende, undefined);
  const c = spiele('Bxh7+', q.fen);
  assert.ok(c.isCheck());
});
