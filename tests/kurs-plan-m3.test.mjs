import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pruefeMuster3, zugfolge3, ziele, grundreihe, ueberlastet, spiele, MUSTER3, STELLEN3} from '../tools/kurs-muster.mjs';

const plan = JSON.parse(readFileSync(new URL('../kurse/plan/muster.json', import.meta.url), 'utf8'));
const geliefert = plan.muster.filter(x => MUSTER3[x.id] && x.geht);
const epd = fen => fen.split(' ').slice(0, 4).join(' ');

test('MU.3: gelieferte Muster folgen dem Rang und bestehen die Prüfung', () => {
  assert.ok(geliefert.length >= 1);
  // Lieferung in Rangfolge: keine Lücke vor dem letzten gelieferten Muster.
  const raenge = geliefert.map(x => x.rang);
  assert.deepEqual(raenge, raenge.map((_, i) => i + 1));
  const seen = new Set();
  for (const x of geliefert) {
    assert.deepEqual(pruefeMuster3(x, seen), [], x.id);
    assert.ok(new Set([...x.geht, ...x.gehtNicht].map(s => s.aus)).size >= 3);
    for (const s of [...x.geht, ...x.gehtNicht]) assert.ok(x.in.includes(s.aus), s.id);
  }
  // Keine Stellung doppelt, auch nicht gegen den Piloten.
  const pilot = plan.muster.find(x => x.id === 'm-griechisches-geschenk');
  for (const s of [...pilot.geht, ...pilot.gehtNicht]) assert.ok(!seen.has(epd(s.fen)), s.id);
});

test('MU.3: Stellungen stammen aus STELLEN3; Gegenbeispiel = eine geänderte Zugentscheidung', () => {
  for (const x of geliefert) for (const s of [...x.geht, ...x.gehtNicht]) {
    const quelle = STELLEN3.find(y => y.id === s.id);
    assert.ok(quelle, s.id);
    assert.equal(quelle.muster, x.id);
    assert.equal(s.s, zugfolge3(quelle));
    if (!quelle.ja) continue;
    const ja = STELLEN3.find(y => y.id === quelle.ja);
    const a = ja.s.split(' '), b = s.s.split(' ');
    assert.equal(a.length, b.length);
    assert.deepEqual(a.map((m, i) => m !== b[i] ? i : -1).filter(i => i >= 0), [quelle.i]);
    assert.equal(s.paar, ja.id);
    assert.equal(s.fehlt, quelle.fehlt);
  }
});

test('MU.3 Gabel: Ziele am Brett und Widerlegung je Bedingung', () => {
  const gabel = plan.muster.find(x => x.id === 'm-gabel');
  assert.ok(gabel.geht.length >= 3 && gabel.gehtNicht.length >= 2);
  assert.deepEqual(new Set(gabel.gehtNicht.map(x => x.fehlt)), new Set(['ziele', 'sicherheit']));
  const nach = s => {const c = spiele(s.s); return {c, zug:c.move(s.m)};};
  for (const s of gabel.geht) {
    const {c, zug} = nach(s);
    assert.ok(ziele(c, zug).length >= 2, s.id);
  }
  const d6 = gabel.gehtNicht.find(x => x.id === 'gabel-london-d6');
  // d6 verstellt f4–c7: nach Dxc7 fehlt die Rücknahme Lxc7.
  assert.ok(spiele(d6.s).get('d6'));
  assert.ok(!spiele('Nc7+ Qxc7', d6.fen).moves().includes('Bxc7'));
  assert.ok(spiele('Nc7+ Qxc7', gabel.geht.find(x => x.id === 'gabel-london').fen).moves().includes('Bxc7'));
  assert.equal(d6.folge[1], 'Qxc7');
  const d4 = gabel.gehtNicht.find(x => x.id === 'gabel-damengambit-d4');
  const {c, zug} = nach(d4);
  assert.deepEqual(ziele(c, zug), ['ke8']);
  assert.equal(d4.besser, 'Qxd4');
});

test('MU.3: beschädigte Belege werden abgewiesen', () => {
  const gabel = plan.muster.find(x => x.id === 'm-gabel');
  const bad = change => {
    const p = structuredClone(gabel);
    change(p);
    assert.ok(pruefeMuster3(p).length, 'beschädigter Beleg muss scheitern');
  };
  bad(p => {p.id = 'm-unbekannt';});
  bad(p => {p.geht = p.geht.slice(0, 1);});
  bad(p => {p.gehtNicht.pop();});
  bad(p => {p.geht[0].s += ' a6';});
  bad(p => {p.geht[0].rechnung.vorher.t = 25;});
  bad(p => {p.geht[0].rechnung.zug.varianten.reverse();});
  bad(p => {p.geht[0].rechnung.zugwert = {cp:10};});
  bad(p => {p.geht[0].folge = [p.geht[0].m];});
  bad(p => {p.geht[0].m = 'Nf3';});
  bad(p => {p.geht[1] = structuredClone(p.geht[0]); p.geht[1].id = 'kopie';});
  bad(p => {p.gehtNicht[0].fehlt = 'beliebig';});
  bad(p => {p.gehtNicht.forEach(x => {x.fehlt = 'sicherheit';});});
  bad(p => {p.gehtNicht.forEach(x => {x.fehlt = 'ziele';});});
  bad(p => {p.gehtNicht[0].besser = 'a4';});
  bad(p => {p.gehtNicht[0].paar = 'falsch';});
  bad(p => {p.gehtNicht[0].aus = 'Französisch';});
  bad(p => {p.gehtNicht[0].rechnung.verlustCp = 0;});
  bad(p => {p.geht.forEach(x => {x.aus = 'e-london';}); p.gehtNicht.forEach(x => {x.aus = 'e-london';});});
  bad(p => {p.gehtNicht[0] = null;});
  // Ein geht-Paar als Gegenbeispiel ausgeben scheitert an der Schwelle.
  bad(p => {p.gehtNicht[0] = {...structuredClone(p.geht[0]), fehlt:'sicherheit', besser:p.geht[0].m, vergleich:'x'};});
});

test('MU.3 Grundreihe: Motiv am Brett, zugang und luft im Gegenbeispiel', () => {
  const spec = MUSTER3['m-grundreihe'];
  const gr = plan.muster.find(x => x.id === 'm-grundreihe');
  assert.ok(gr.geht.length >= 4 && gr.gehtNicht.length >= 2);
  assert.deepEqual(new Set(gr.gehtNicht.map(x => x.fehlt)), new Set(['luft', 'zugang']));
  const nach = s => {const c = spiele(s.s); return {c, zug:c.move(s.m)};};
  for (const s of gr.geht) {
    const {c, zug} = nach(s);
    assert.ok(spec.motiv(c, zug), s.id);
    assert.ok(!spec.fehlt.luft.brett(c, zug) && !spec.fehlt.zugang.brett(c, zug), s.id);
  }
  // Matt in einem Zug: Folge nur der Schlüsselzug, Wert aus der Rechnung davor.
  const drache = gr.geht.find(x => x.id === 'grundreihe-drache');
  assert.ok(nach(drache).c.isCheckmate());
  assert.deepEqual(drache.folge, ['Qxc1#']);
  assert.equal(drache.rechnung.zugwertAus, 'vorher');
  const qa8 = gr.gehtNicht.find(x => x.id === 'grundreihe-slawisch-qa8');
  const q = nach(qa8);
  assert.ok(spec.fehlt.zugang.brett(q.c, q.zug));
  assert.deepEqual(grundreihe(q.c, q.zug), {schach:true, flucht:0});
  // Opfer auf d1: Turm c2 sperrt die zweite Reihe; steht er auf b3, flieht der König nach dem Abtausch.
  const zweite = gr.geht.find(x => x.id === 'grundreihe-drache-zweite');
  assert.deepEqual(zweite.folge.slice(0, 3), ['Qd1+', 'Rxd1', 'Rxd1#']);
  const rb3 = gr.gehtNicht.find(x => x.id === 'grundreihe-drache-zweite-rb3');
  const l = nach(rb3);
  assert.ok(spec.fehlt.luft.brett(l.c, l.zug));
  assert.ok(spiele('Qd1+ Rxd1 Rxd1+', rb3.fen).moves().includes('Kf2'));
  assert.equal(spiele('Qd1+ Rxd1 Rxd1#', zweite.fen).isCheckmate(), true);
  assert.equal(rb3.folge[1], 'Rxd1');
});

test('MU.3 Überlastung: Verteidiger mit zwei Aufgaben, aufgaben und reihenfolge im Gegenbeispiel', () => {
  const spec = MUSTER3['m-ueberlastung'];
  const ue = plan.muster.find(x => x.id === 'm-ueberlastung');
  assert.ok(ue.geht.length >= 4 && ue.gehtNicht.length >= 2);
  assert.deepEqual(new Set(ue.gehtNicht.map(x => x.fehlt)), new Set(['aufgaben', 'reihenfolge']));
  const nach = s => {const c = spiele(s.s); return {c, zug:c.move(s.m)};};
  for (const s of ue.geht) {
    const {c, zug} = nach(s);
    assert.ok(spec.motiv(c, zug) && !spec.fehlt.aufgaben.brett(c, zug), s.id);
  }
  // Nimmt der Verteidiger zurück, fällt der zweite Stein.
  const geht = id => ue.geht.find(x => x.id === id);
  assert.deepEqual(ueberlastet(...Object.values(nach(geht('ueberlastung-london')))), ['d5c4']);
  assert.ok(spiele('Rxe4 dxe4 Nxc4', geht('ueberlastung-london').fen));
  assert.ok(spiele('Bxa5 Rxa5 Rxc8#', geht('ueberlastung-slawisch').fen).isCheckmate());
  assert.ok(spiele('Rxa5 Bxa5 exd4', geht('ueberlastung-caro-zweispringer').fen));
  assert.ok(spiele('Qxg6 fxg6 Bxe6', geht('ueberlastung-italienisch').fen));
  // Springer f4 statt e5: c4 ist nicht angegriffen, d5 hat nur eine Aufgabe.
  const nf4 = ue.gehtNicht.find(x => x.id === 'ueberlastung-london-nf4');
  const a = nach(nf4);
  assert.ok(spec.fehlt.aufgaben.brett(a.c, a.zug));
  assert.ok(!spiele('Rxe4 dxe4', nf4.fen).moves().some(m => m.includes('xc4')));
  // Turm f5: Überlastung steht am Brett, doch Weiß schiebt Rxe5+ dazwischen.
  const rf5 = ue.gehtNicht.find(x => x.id === 'ueberlastung-caro-zweispringer-rf5');
  const r = nach(rf5);
  assert.ok(spec.motiv(r.c, r.zug));
  assert.equal(rf5.folge[1], 'Rxe5+');
  assert.ok(spec.fehlt.reihenfolge.antwort(rf5.folge[1]));
});
