import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pruefeMuster3, gegnerabweichung3, brett3, zugfolge3, ziele, grundreihe, ueberlastet, abzug, ablenkung, mattablenkung, hebel, hebellinie, zwischenzug, zentrumschach, spiele, freibauernzug, spiess, spiesszwang, MUSTER3, STELLEN3, koenigshinlenkung, springervorposten, redaktion3, paarinventar3} from '../tools/kurs-muster.mjs';

const plan = JSON.parse(readFileSync(new URL('../kurse/plan/muster.json', import.meta.url), 'utf8'));
const geliefert = plan.muster.filter(x => MUSTER3[x.id] && x.geht);
const epd = fen => fen.split(' ').slice(0, 4).join(' ');

test('MU.3 Springervorposten: Bauerndeckung, künftige Vertreibung und legale Rücknahme', () => {
  const nach = (fen, san) => {const c = spiele('', fen); return springervorposten(c, c.move(san));};
  assert.deepEqual(nach('7k/8/8/2p1p3/4P3/2N5/8/7K w - - 0 1', 'Nd5'),
    {deckung:['e4'], bauern:[], ruecknahmen:[]});
  // Auf c6 kann der Bauer sofort nehmen; von c7 kann er das Feld später erreichen.
  assert.deepEqual(nach('7k/8/2p5/4p3/4P3/2N5/8/7K w - - 0 1', 'Nd5').bauern, ['c6']);
  assert.deepEqual(nach('7k/2p5/8/4p3/4P3/2N5/8/7K w - - 0 1', 'Nd5').bauern, ['c7']);
  assert.deepEqual(nach('7k/8/8/2p1p3/8/2N1P3/8/7K w - - 0 1', 'Nd5').deckung, []);
  assert.deepEqual(nach('3r3k/8/8/2p1p3/4P3/2N5/8/7K w - - 0 1', 'Nd5').ruecknahmen, ['Rxd5']);
  // Schwarz ist gespiegelt: d4 wird von e5 gedeckt; der weiße c2-Bauer könnte vertreiben.
  assert.deepEqual(nach('7k/8/2n5/4p3/8/8/2P5/7K b - - 0 1', 'Nd4'),
    {deckung:['e5'], bauern:['c2'], ruecknahmen:[]});
  assert.equal(nach('7k/8/8/8/4P3/2N5/8/7K w - - 0 1', 'Ne2'), null);
  assert.equal(nach('7k/8/8/3p4/4P3/2N5/8/7K w - - 0 1', 'Nxd5'), null);
  assert.equal(nach('8/7k/8/4P3/6N1/8/8/7K w - - 0 1', 'Nf6+'), null);
});

test('MU.3 Springervorposten: Stützpunkt bleibt oder wird mit dem Bauern zurückgenommen', () => {
  const spec = MUSTER3['m-springervorposten'];
  const fen = '7k/8/2b5/2p1p3/4P3/2N5/8/7K w - - 0 1';
  const x = {fen, m:'Nd5', folge:['Nd5', 'Bxd5', 'exd5']};
  assert.ok(spec.folge(x));
  assert.equal(spec.folge({...x, folge:['Nd5', 'Bxd5']}), false);
  assert.equal(spec.folge({...x, folge:['Nd5', 'Bxd5', 'Kg1']}), false);
  const ruhig = {...x, folge:['Nd5', 'Kh7', 'Kg1']};
  assert.ok(spec.folge(ruhig));
  assert.equal(spec.folge({...x, folge:['Nd5', 'Kh7', 'Ne3']}), false);
});

test('MU.3 Springervorposten: drei Eröffnungen, Turmtempo und zwei unabhängige Fehlbedingungen', () => {
  const p = plan.muster.find(x => x.id === 'm-springervorposten');
  assert.ok(p.geht.length >= 3);
  assert.equal(new Set(p.geht.map(x => x.aus)).size, 3);
  assert.deepEqual(new Set(p.gehtNicht.map(x => x.fehlt)), new Set(['halt', 'deckung']));
  for (const x of p.geht) {
    const c = spiele(x.s), zug = c.move(x.m), v = springervorposten(c, zug);
    assert.deepEqual(v.deckung, ['d4']);
    assert.deepEqual(v.bauern, []);
    assert.ok(ziele(c, zug).includes('rf7'));
    assert.ok(MUSTER3[p.id].folge(x));
    assert.ok(x.rechnung.zugwert.cp >= 200);
    assert.ok(x.rechnung.verlustCp <= 30);
  }
  const halt = p.gehtNicht.find(x => x.fehlt === 'halt');
  const deckung = p.gehtNicht.find(x => x.fehlt === 'deckung');
  assert.equal(halt.folge[1], 'fxe5');
  assert.equal(deckung.folge[1], 'Bxe5');
  const tausch = p.geht.find(x => x.id === 'vorposten-london-tausch');
  assert.deepEqual(tausch.folge, ['Ne5', 'Bxe5', 'dxe5']);
  const ende = spiele(tausch.folge, tausch.fen);
  assert.equal(ende.board().flat().filter(t => t?.type === 'b' && t.color === 'w').length, 2);
  assert.equal(ende.board().flat().filter(t => t?.type === 'b' && t.color === 'b').length, 1);
  const get = x => {const c = spiele(x.s); return springervorposten(c, c.move(x.m));};
  assert.deepEqual(get(halt).deckung, ['d4']);
  assert.deepEqual(get(halt).bauern, ['f6']);
  assert.deepEqual(get(deckung).deckung, []);
  assert.deepEqual(get(deckung).bauern, []);
  const falsch = structuredClone(p);
  for (const x of falsch.gehtNicht) x.fehlt = x.fehlt === 'halt' ? 'deckung' : 'halt';
  assert.ok(pruefeMuster3(falsch).length > 0);
});

test('MU.3 Spieß: Strahl, Wertfolge, Zwang und Deckung hinten', () => {
  const nach = fen => {const c = spiele('', fen), zug = c.move('Rd1'); return [spiess(c, zug), spiesszwang(c, zug)];};
  assert.deepEqual(nach('3r4/8/8/8/3k4/8/8/R6K w - - 0 1')[1], [{vorne:'d4', hinten:'d8', gedeckt:false}]);
  // Ein Bauer hinter dem König zählt nicht; ein eigener Stein versperrt den Strahl.
  assert.deepEqual(nach('3r4/8/3p4/8/3k4/8/8/R6K w - - 0 1')[0], []);
  assert.deepEqual(nach('3r4/8/8/8/3k4/3P4/8/R6K w - - 0 1')[0], []);
  // Der billigere Stein vorne ist eine Fesselung, kein Spieß.
  assert.deepEqual(nach('3k4/8/8/8/3r4/8/8/R6K w - - 0 1')[0], []);
  // Der Springer deckt den Turm hinten; Turm gegen Turm gewinnt dann nichts.
  assert.deepEqual(nach('3r4/5n2/8/8/3k4/8/8/R6K w - - 0 1')[1], [{vorne:'d4', hinten:'d8', gedeckt:true}]);
  // Greift der Zug zusätzlich einen Stein außerhalb des Strahls an, ist es eine Gabel.
  const [geo, zwang] = nach('3r4/8/8/8/3k4/8/8/R5nK w - - 0 1');
  assert.equal(geo.length, 1);
  assert.deepEqual(zwang, []);
});

test('MU.3 Spieß: drei Eröffnungen, Gewinn hinten ohne Rücknahme, beide Bedingungen belegt', () => {
  const a = plan.muster.find(x => x.id === 'm-spiess');
  assert.ok(a.geht.length >= 3 && a.gehtNicht.length >= 2);
  assert.equal(new Set(a.geht.map(x => x.aus)).size, 3);
  assert.deepEqual(new Set(a.gehtNicht.map(x => x.fehlt)), new Set(['zwang', 'hinten']));
  for (const x of a.geht) assert.ok(MUSTER3[a.id].folge(x), x.id);
  // Deckt der weichende König das hintere Ziel, ist der Spieß nur ein Tausch.
  const tausch = {fen:'1r4kr/p4pp1/3b4/4n1Bp/NPR4P/6P1/P3PP2/2R3K1 w - - 1 28', m:'Rc8+', folge:['Rc8+', 'Kh7', 'Rxh8+']};
  assert.equal(MUSTER3[a.id].folge(tausch), false);
  const zwang = a.gehtNicht.find(x => x.fehlt === 'zwang'), hinten = a.gehtNicht.find(x => x.fehlt === 'hinten');
  assert.equal(zwang.folge[1], 'Qxg5');
  assert.equal(hinten.besser, 'Kxg2');
  const falsch = structuredClone(a);
  for (const x of falsch.gehtNicht) x.fehlt = x.fehlt === 'zwang' ? 'hinten' : 'zwang';
  assert.ok(pruefeMuster3(falsch).length > 0);
});

test('MU.3 Freibauer: freie Nachbarlinien, Umwandlung und legale Rücknahmen', () => {
  const nach = (fen, san) => {const c = spiele('', fen); return freibauernzug(c, c.move(san));};
  const frei = nach('k7/8/8/7p/5KP1/8/8/8 w - - 0 1', 'g5');
  assert.ok(frei.frei);
  assert.deepEqual(frei.blockade, []);
  const gesperrt = nach('k7/8/7p/8/5KP1/8/8/8 w - - 0 1', 'g5');
  assert.ok(!gesperrt.frei);
  assert.deepEqual(gesperrt.blockade, ['hxg5+']);
  // Auch auf derselben Linie bleibt ein Bauer vor dem Schlüsselbauern ein Hindernis.
  assert.ok(!nach('k7/6p1/8/8/5KP1/8/8/8 w - - 0 1', 'g5').frei);
  // Ein bereits zurückliegender Bauer sperrt die benachbarte Linie nicht mehr.
  assert.ok(nach('k7/8/8/8/5KPp/8/8/8 w - - 0 1', 'g5').frei);
  // Schwarz läuft in die andere Richtung; die Prüfung gilt auch nach der Umwandlung.
  assert.equal(nach('8/8/8/8/5kp1/8/7P/K7 b - - 0 1', 'g3').frei, false);
  assert.ok(nach('8/8/8/8/8/8/6p1/K3k3 b - - 0 1', 'g1=Q+').frei);
  assert.equal(nach('k7/8/8/7p/5KP1/8/8/8 w - - 0 1', 'Ke4'), null);
});

test('MU.3 Freibauer: ein Königsfeld entscheidet das Umwandlungsrennen', () => {
  const a = plan.muster.find(x => x.id === 'm-freibauer');
  assert.ok(a.geht.length >= 3 && a.gehtNicht.length >= 2);
  assert.equal(new Set(a.geht.map(x => x.aus)).size, 3);
  assert.deepEqual(new Set(a.gehtNicht.map(x => x.fehlt)), new Set(['blockade', 'rennen']));
  const nach = x => {const c = spiele(x.s); return freibauernzug(c, c.move(x.m));};
  for (const x of a.geht) {
    const c = spiele(x.s), zug = c.move(x.m);
    assert.ok(MUSTER3[a.id].motiv(c, zug), x.id);
  }
  const ja = a.geht.find(x => x.id === 'frei-caro');
  const nein = a.gehtNicht.find(x => x.fehlt === 'rennen');
  assert.equal(nach(ja).rennen.length, 4);
  assert.ok(nach(ja).rennen.every(x => x.koenigSchlaegt));
  assert.ok(nach(nein).rennen.every(x => !x.koenigSchlaegt));
  assert.equal(nein.besser, 'Kg2');
  assert.ok(nein.rechnung.zugwert.cp < 200);
  assert.ok(nach(a.gehtNicht.find(x => x.fehlt === 'blockade')).blockade.length);
  const falsch = structuredClone(a);
  for (const x of falsch.gehtNicht) x.fehlt = x.fehlt === 'rennen' ? 'blockade' : 'rennen';
  assert.ok(pruefeMuster3(falsch).length > 0);
});

test('MU.3 König im Zentrum: Linienzug, Blockade, Flügelkönig und zentrales Endspiel', () => {
  const nach = (fen, san) => {const c = spiele('', fen); return zentrumschach(c, c.move(san));};
  assert.deepEqual(nach('4k3/8/8/8/8/8/8/K2Q4 w - - 0 1', 'Qe1+'), ['e1']);
  assert.deepEqual(nach('4k3/8/4b3/8/8/8/8/K2Q4 w - - 0 1', 'Qe1'), []);
  assert.deepEqual(nach('6k1/8/8/8/8/8/8/K2Q4 w - - 0 1', 'Qg1+'), []);
  assert.deepEqual(nach('8/8/8/4k3/8/8/8/K2Q4 w - - 0 1', 'Qe1+'), []);
  // Ein Springerschach allein belegt keine offene Angriffslinie.
  assert.deepEqual(nach('4k3/8/8/8/4N3/8/8/K7 w - - 0 1', 'Nf6+'), []);
});

test('MU.3 König im Zentrum: drei Eröffnungen, Matt und Gewinn mit beiden Farben', () => {
  const a = plan.muster.find(x => x.id === 'm-koenig-im-zentrum');
  assert.ok(a.geht?.length >= 3 && a.gehtNicht?.length >= 2);
  assert.equal(new Set(a.geht.map(s => s.aus)).size, 3);
  assert.deepEqual(new Set(a.gehtNicht.map(s => s.fehlt)), new Set(['linien', 'opfer']));
  const nach = s => {const c = spiele(s.s); return {c, zug:c.move(s.m)};};
  for (const s of a.geht) {
    const {c, zug} = nach(s);
    assert.ok(zentrumschach(c, zug).length, s.id);
  }
  const caro = a.geht.find(s => s.id === 'zentrum-caro');
  const matt = spiele(caro.folge, caro.fen);
  assert.ok(matt.isCheckmate());
  const doppel = spiele(caro.folge.slice(0, 3), caro.fen);
  assert.deepEqual(doppel.attackers('d8', 'w').sort(), ['d1', 'g5']);
  const g6 = a.gehtNicht.find(s => s.fehlt === 'linien'), g = nach(g6);
  assert.equal(g.c.get('g6').type, 'p');
  assert.ok(!g.c.inCheck());
  assert.deepEqual(g6.folge, ['Qh5', 'gxh5']);
  const e2 = a.gehtNicht.find(s => s.fehlt === 'opfer'), e = nach(e2);
  assert.ok(e.c.inCheck());
  assert.equal(e2.folge[1], 'Kxd8');
  assert.equal(spiele('Qd8+ Kxd8 Bg5+', e2.fen).attackers('d8', 'w').length, 1);
  const spanisch = a.geht.find(s => s.id === 'zentrum-spanisch');
  assert.ok(spanisch.rechnung.zugwert.cp <= -200);
  assert.equal(spiele(spanisch.folge, spanisch.fen).get('f7')?.color, 'b');
  // Dieselbe Bedingung darf nicht bloß eine andere Beschriftung erhalten.
  const falsch = structuredClone(a);
  for (const s of falsch.gehtNicht) s.fehlt = s.fehlt === 'linien' ? 'opfer' : 'linien';
  assert.ok(pruefeMuster3(falsch).length > 0);
});

test('MU.3 Ablenkung: nur legale Annahmen; ein zweiter Verteidiger bleibt sichtbar', () => {
  const nach = fen => {const c = spiele('', fen); return ablenkung(c, c.move('f6'));};
  const allein = nach('6k1/3n4/1q6/5P2/8/4B3/8/7K w - - 0 1');
  assert.deepEqual(allein, [{von:'d7', annahme:'Nxf6', ziel:'b6', ersatz:[], schlag:['Bxb6']}]);
  const ersatz = nach('6k1/b2n4/1q6/5P2/8/4B3/8/7K w - - 0 1');
  assert.deepEqual(ersatz[0].ersatz, ['a7']);
  // Läufer a7 ist an König a8 gefesselt: geometrische Deckung erlaubt keine Rücknahme.
  assert.deepEqual(nach('k7/b2n4/1q6/5P2/8/4B3/8/R6K w - - 0 1')[0].ersatz, []);
  // Springer d7 deckt geometrisch f6, darf aber die d-Linie zum König nicht räumen.
  assert.deepEqual(nach('3k4/3n4/1q6/5P2/8/4B3/8/3R3K w - - 0 1'), []);
  // Ohne Angriff auf das bisher gedeckte Ziel gibt es keine Ablenkung.
  assert.deepEqual(nach('6k1/3n4/1q6/5P2/8/8/4B3/7K w - - 0 1'), []);
});

test('MU.3 Abzug: nur neu freigegebene Linien durch das Ausgangsfeld zählen', () => {
  const nach = (fen, san) => {const c = spiele('', fen); return abzug(c, c.move(san));};
  assert.deepEqual(nach('4q2k/8/8/8/4N3/8/8/K3R3 w - - 0 1', 'Nd6'), ['e1e8']);
  // Ein zweiter Blocker auf e6 verhindert den Angriff.
  assert.deepEqual(nach('4q2k/8/4p3/8/4N3/8/8/K3R3 w - - 0 1', 'Nd6'), []);
  // Der vordere Turm bleibt zwischen hinterem Turm und Dame.
  assert.deepEqual(nach('4q2k/8/8/8/8/8/4R3/K3R3 w - - 0 1', 'Re3'), []);
  // Die Linie war bereits offen; der Springer stand daneben.
  assert.deepEqual(nach('4q2k/8/8/8/5N2/8/8/K3R3 w - - 0 1', 'Nd5'), []);
  // Der abziehende Turm selbst ist kein entdeckter Angreifer.
  assert.deepEqual(nach('4q2k/8/8/8/8/8/8/K2R4 w - - 0 1', 'Re1'), []);
  // Diagonaler Abzug durch e4 auf den König h7.
  assert.deepEqual(nach('8/7k/8/8/4N3/8/2B5/K7 w - - 0 1', 'Nd6+'), ['c2h7']);
});

test('MU.3: gelieferte Muster folgen dem Rang und bestehen die Prüfung', () => {
  assert.ok(geliefert.length >= 1);
  // Lieferung in Rangfolge: keine Lücke vor dem letzten gelieferten Muster.
  // Ausnahme: m-zugzwang ist noch vorgezogen (mu-vorrang2).
  // m-f7-f2 gehört seit Lieferung von Rang 12 wieder zur lückenlosen Rangfolge.
  const VORRANG = ['m-zugzwang'];
  const raenge = geliefert.filter(x => !VORRANG.includes(x.id)).map(x => x.rang);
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

test('MU.3 Gabel-Nachtrag: bewegliche Ziele König und Turm, Turmgewinn gegen beste Verteidigung', () => {
  const gabel = plan.muster.find(x => x.id === 'm-gabel');
  assert.ok(gabel.geht.length >= 4);
  const s = gabel.geht.find(x => x.id === 'gabel-london-koenig-turm');
  assert.ok(s);
  // Vor der Gabel sind beide Ziele beweglich: keine schon gefangene Figur.
  const f = s.fen.split(' '); f[1] = 'b';
  const vorher = spiele('', f.join(' '));
  assert.ok(vorher.moves({square:'e8'}).length > 0);
  assert.ok(vorher.moves({square:'a8'}).includes('Rb8'));
  const c = spiele(s.s), zug = c.move(s.m);
  assert.deepEqual(ziele(c, zug).sort(), ['ke8', 'ra8']);
  assert.ok(c.isCheck());
  assert.equal(s.folge.length, 3);
  assert.equal(c.move(s.folge[1]).piece, 'k');
  const gewinn = c.move(s.folge[2]);
  assert.equal(gewinn.from, 'c7');
  assert.equal(gewinn.to, 'a8');
  assert.equal(gewinn.captured, 'r');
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
  // Opfer auf d1: Turm c2 sperrt die zweite Reihe; steht der Bauer noch auf g2, flieht der König nach h2.
  const zweite = gr.geht.find(x => x.id === 'grundreihe-drache-zweite');
  assert.deepEqual(zweite.folge.slice(0, 3), ['Qd1+', 'Rxd1', 'Rxd1#']);
  const g2 = gr.gehtNicht.find(x => x.id === 'grundreihe-drache-zweite-g2');
  const l = nach(g2);
  assert.ok(spec.fehlt.luft.brett(l.c, l.zug));
  assert.deepEqual(spiele('Qd1+ Rxd1 Rxd1+', g2.fen).moves(), ['Kh2']);
  assert.equal(spiele('Qd1+ Rxd1 Rxd1#', zweite.fen).isCheckmate(), true);
  assert.deepEqual(g2.folge, ['Qd1+', 'Rxd1', 'Rxd1+', 'Kh2']);
  assert.ok(paarinventar3(g2.fen, zweite.fen));
  // Ein stehen gebliebener Bauer (Turm b3 statt c2, Bauer c2 bleibt) ist kein Einzelstein-Paar mehr.
  assert.equal(paarinventar3('3r4/5pk1/1Q4p1/7p/PR5P/1r1q1PP1/2P5/1R4K1 b - - 0 29', zweite.fen), false);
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

test('MU.3 Abzug: drei Eröffnungen, freie Linie und tragfähiges Tempo', () => {
  const spec = MUSTER3['m-abzug'];
  const a = plan.muster.find(x => x.id === 'm-abzug');
  assert.ok(a.geht.length >= 3 && a.gehtNicht.length >= 2);
  assert.deepEqual(new Set(a.gehtNicht.map(x => x.fehlt)), new Set(['linie', 'tempo']));
  const nach = s => {const c = spiele(s.s); return {c, zug:c.move(s.m)};};
  const geht = id => a.geht.find(s => s.id === id);
  for (const [id, linie] of [
    ['abzug-italienisch', 'd1h5'], ['abzug-caro-vorstoss', 'e3c5'], ['abzug-london', 'f5d3'],
  ]) {
    const {c, zug} = nach(geht(id));
    assert.deepEqual(abzug(c, zug), [linie], id);
    assert.ok(spec.motiv(c, zug) && !spec.fehlt.linie.brett(c, zug), id);
  }
  // Beste Verteidigung: erst Läufer tauschen, dann mit dem abgezogenen Springer zurücknehmen.
  assert.deepEqual(geht('abzug-caro-vorstoss').folge.slice(0, 3), ['Nxf5', 'Bxe3', 'Nxe3']);
  assert.deepEqual(geht('abzug-london').folge.slice(0, 3), ['Nxd2', 'Nxd2', 'Bxd3']);
  const bg5 = a.gehtNicht.find(s => s.fehlt === 'linie');
  const l = nach(bg5);
  assert.ok(spec.fehlt.linie.brett(l.c, l.zug));
  assert.equal(bg5.folge[1], 'Qxg5');
  const e3 = a.gehtNicht.find(s => s.fehlt === 'tempo');
  const t = nach(e3);
  assert.ok(spec.motiv(t.c, t.zug) && spec.fehlt.tempo.brett(t.c, t.zug));
  assert.equal(e3.folge[1], 'Qxg5');
  assert.ok(spec.fehlt.tempo.antwort(e3.folge[1], t.zug));
  assert.ok(!spiele('Ng5', e3.fen).attackers('g5', 'w').includes('c1'));
  assert.ok(spiele('Ng5', geht('abzug-italienisch').fen).attackers('g5', 'w').includes('c1'));
  for (const s of a.gehtNicht) {
    const p = spiele(geht(s.paar).s), q = spiele(s.s), diff = [];
    for (const f of 'abcdefgh') for (const r of '12345678') {
      const sq = f + r;
      if (JSON.stringify(p.get(sq)) !== JSON.stringify(q.get(sq))) diff.push(sq);
    }
    // Genau ein versetzter Stein, ohne zusätzlichen Schlag oder Materialänderung.
    assert.equal(diff.length, 2);
    const [u, v] = diff;
    assert.deepEqual(p.get(u), q.get(v));
    assert.deepEqual(p.get(v), q.get(u));
    assert.ok(!p.get(u) || !p.get(v));
  }
  // Eine Widerlegung der anderen Bedingung darf den Beleg nicht ersetzen.
  const vertauscht = structuredClone(a);
  for (const s of vertauscht.gehtNicht) s.fehlt = s.fehlt === 'linie' ? 'tempo' : 'linie';
  assert.ok(pruefeMuster3(vertauscht).length > 0);
});

test('MU.3 Ablenkung: erst der erzwungene Wegzug macht das Springerschach zum Matt', () => {
  const a = plan.muster.find(x => x.id === 'm-ablenkung');
  const spec = MUSTER3[a.id];
  assert.equal(a.geht.length, 3);
  assert.equal(a.gehtNicht.length, 2);
  assert.deepEqual(new Set(a.geht.map(s => s.aus)), new Set(['e-london', 'e-italienisch', 'e-caro-vorstoss']));
  assert.deepEqual(new Set(a.gehtNicht.map(s => s.fehlt)), new Set(['zwang', 'ersatz']));
  for (const s of [...a.geht, ...a.gehtNicht]) assert.equal(spiele(s.s).history().join(' '), s.s, s.id + ': kanonisches SAN');
  for (const s of a.geht) {
    assert.deepEqual(s.folge, ['Qg8+', 'Rxg8', 'Nf7#']);
    const c = spiele(s.s), zug = c.move(s.m);
    assert.ok(spec.motiv(c, zug), s.id);
    assert.deepEqual(c.moves(), ['Rxg8'], 'Annahme ist erzwungen; keine legale Ablehnung');
    assert.deepEqual(mattablenkung(c, zug), [{art:'matt', von:'f8', annahme:'Rxg8', ziel:'f7',
      ersatz:[], schlag:['Nf7#'], sofort:'Nf7+', ruecknahme:'Rxf7'}]);
    assert.ok(spiele(s.folge, s.fen).isCheckmate());
    // Der Folgezug allein ist kein Matt. Der nicht abgelenkte Turm schlägt den Springer legal.
    const direkt = spiele('Nf7+', s.fen);
    assert.ok(!direkt.isCheckmate());
    assert.equal(direkt.move('Rxf7').from, 'f8');
    assert.ok(!direkt.get('f7') || direkt.get('f7').type !== 'n');
    const be = s.rechnung.ablenkung;
    assert.equal(be.verteidiger, 'f8');
    assert.equal(be.ziel, 'f7');
    assert.equal(be.sofort, 'Nf7+');
    assert.equal(be.ruecknahme, 'Rxf7');
    assert.equal(be.rechnung.fen, spiele(be.sofort, s.fen).fen());
    assert.equal(be.rechnung.t, 26);
    assert.equal(be.rechnung.multi, 3);
    assert.equal(be.rechnung.varianten[0].folge[0], 'Rxf7');
    assert.ok(be.rechnung.varianten[0].wert.cp < 200, 'ohne Ablenkung kein klarer Gewinn');
    assert.ok(s.rechnung.zweige.every(z => z.art === 'annahme'));
    assert.equal(s.rechnung.zweige.length, 1);
    assert.ok(s.rechnung.vorher.varianten.slice(1).every(v => v.wert.cp < 200), 'keine bereits gewinnende Alternative');
  }
  const zwang = a.gehtNicht.find(s => s.fehlt === 'zwang');
  assert.equal(spiele(zwang.s).get('e3').type, 'n');
  assert.throws(() => spiele('Nf7+', zwang.fen));
  assert.equal(zwang.folge[0], 'Qg8+');
  assert.ok(['Rxg8', 'Kxg8'].includes(zwang.folge[1]));
  assert.ok(!spiele(zwang.folge, zwang.fen).isCheckmate());
  const ersatz = a.gehtNicht.find(s => s.fehlt === 'ersatz');
  const e = spiele(ersatz.s), z = e.move(ersatz.m);
  assert.deepEqual(mattablenkung(e, z)[0].ersatz, ['e7']);
  assert.deepEqual(new Set(e.moves()), new Set(['Rxg8', 'Nxg8']));
  assert.deepEqual(ersatz.folge, ['Qg8+', 'Nxg8']);
  assert.ok(spiele('Qg8+ Rxg8 Nf7#', ersatz.fen).isCheckmate(), 'falsche Annahme verliert weiterhin');
  const gehalten = spiele('Qg8+ Nxg8 Nf7+ Rxf7', ersatz.fen);
  assert.equal(gehalten.get('f7').type, 'r');
  assert.ok(!gehalten.isCheckmate());
  const bad = change => {
    const p = structuredClone(a); change(p);
    assert.ok(pruefeMuster3(p).length, 'beschädigter Ablenkungsbeleg muss scheitern');
  };
  bad(p => {delete p.geht[0].rechnung.ablenkung;});
  bad(p => {p.geht[0].rechnung.vorher.varianten[1].wert = {cp:300};});
  bad(p => {p.geht[0].rechnung.ablenkung.verteidiger = 'a8';});
  bad(p => {p.geht[0].rechnung.ablenkung.ziel = 'g8';});
  bad(p => {p.geht[0].rechnung.ablenkung.ruecknahme = 'Kg8';});
  bad(p => {p.geht[0].rechnung.ablenkung.rechnung.t = 25;});
  bad(p => {p.geht[0].rechnung.ablenkung.rechnung.varianten[0].wert = p.geht[0].rechnung.vorher.varianten[0].wert;});
  bad(p => {p.geht[0].rechnung.zweige = [];});
  bad(p => {p.geht[0].rechnung.zweige[0].art = 'ablehnung';});
  bad(p => {p.geht[0].rechnung.zweige[0].rechnung.t = 25;});
  bad(p => {p.geht[0].rechnung.zweige[0].s = ['a3', 'a6'];});
  bad(p => {p.geht[0].rechnung.zweige.push(p.geht[0].rechnung.zweige[0]);});
  bad(p => {p.gehtNicht.find(s => s.fehlt === 'ersatz').rechnung.zweige.pop();});
  bad(p => {for (const s of p.gehtNicht) s.fehlt = s.fehlt === 'zwang' ? 'ersatz' : 'zwang';});
});

test('MU.3 Ablenkung: die drei verworfenen Materialbeispiele erfüllen das neue Motiv nicht', () => {
  const alt = [["1r2q1k1/1p3pp1/p3p2p/P2pN3/2rPn2Q/R1P1R2P/1P3PP1/6K1 w - - 21 37", "Rxe4"], ["6k1/2Q2pp1/1rn1rn1p/p3p3/P3q3/2P1NN1P/1P3PP1/R3R1K1 w - - 1 22", "Ng4"], ["3B1kr1/ppr2p2/1q2p3/1nbpP3/6PP/2N5/PP1Q1P2/3K1B1R w - - 1 20", "Nxb5"]];
  for (const [fen, san] of alt) {
    const c = spiele('', fen), zug = c.move(san);
    // Legal angebotene Figuren genügen nicht: Ziel hing schon oder Abzug/Überlastung gewann.
    assert.ok(ablenkung(c, zug).length > 0);
    assert.deepEqual(mattablenkung(c, zug), []);
    assert.ok(!MUSTER3['m-ablenkung'].motiv(c, zug));
  }
});

test('MU.3 f7/f2: nur der König deckt, ein zweiter Stein stützt; deckung und angreifer im Gegenbeispiel', () => {
  const f = plan.muster.find(x => x.id === 'm-f7-f2');
  const spec = MUSTER3[f.id];
  assert.ok(f.geht.length >= 3 && f.gehtNicht.length >= 2);
  assert.deepEqual(new Set(f.geht.map(s => s.aus)), new Set(['e-laeuferspiel', 'e-philidor', 'e-italienisch']));
  assert.deepEqual(new Set(f.gehtNicht.map(s => s.fehlt)), new Set(['deckung', 'angreifer']));
  assert.deepEqual(f.bedingungen.map(b => b.k), ['deckung', 'angreifer']);
  const nach = s => {const c = spiele(s.s); return {c, zug:c.move(s.m)};};
  const hole = id => [...f.geht, ...f.gehtNicht].find(s => s.id === id);
  for (const s of f.geht) {
    const {c, zug} = nach(s);
    assert.ok(spec.motiv(c, zug) && !spec.fehlt.deckung.brett(c, zug) && !spec.fehlt.angreifer.brett(c, zug), s.id);
  }
  // Schäfermatt, Legalls Matt und die Springergabel nach h6.
  assert.deepEqual(hole('f7-laeuferspiel').folge, ['Qxf7#']);
  assert.deepEqual(hole('f7-philidor-legall').folge, ['Bxf7+', 'Ke7', 'Nd5#']);
  assert.deepEqual(hole('f7-zweispringer-h6').folge, ['Nxf7', 'Qe7', 'Nxh8']);
  const nh6 = hole('f7-laeuferspiel-nh6'), n = nach(nh6);
  assert.ok(spec.fehlt.deckung.brett(n.c, n.zug) && !spec.motiv(n.c, n.zug));
  assert.ok(n.c.attackers('f7', 'b').includes('h6'));
  assert.equal(nh6.folge[1], 'Nxf7');
  const bb5 = hole('f7-zweispringer-bb5'), b = nach(bb5);
  assert.ok(spec.fehlt.angreifer.brett(b.c, b.zug) && !spec.fehlt.deckung.brett(b.c, b.zug));
  assert.equal(bb5.folge[1], 'Kxf7');
  for (const s of f.gehtNicht) {
    const p = spiele(hole(s.paar).s), q = spiele(s.s), diff = [];
    for (const file of 'abcdefgh') for (const r of '12345678') {
      const sq = file + r;
      if (JSON.stringify(p.get(sq)) !== JSON.stringify(q.get(sq))) diff.push(sq);
    }
    assert.equal(diff.length, 2, s.id);
  }
  const vertauscht = structuredClone(f);
  for (const s of vertauscht.gehtNicht) s.fehlt = s.fehlt === 'deckung' ? 'angreifer' : 'deckung';
  assert.ok(pruefeMuster3(vertauscht).length > 0);
});

test('MU Gegenlesung: gesprochene Felder enthalten Klartext und je Satz einen Gedanken', () => {
  for (const p of geliefert) for (const s of [...p.geht, ...p.gehtNicht]) {
    assert.deepEqual(redaktion3(s.warum), [], s.id);
  }
  for (const text of ['Nach Rxd1 flieht der König.', 'Da4+ trifft nur den König.', 'Nach Txd4 fällt der Bauer.', 'Es folgt axb5.', 'Dann 0-0.']) {
    assert.ok(redaktion3(text).includes('Zugschrift im gesprochenen Feld'), text);
  }
  assert.ok(redaktion3('Ein Gedanke; ein zweiter Gedanke.').length);
  assert.deepEqual(redaktion3('Der Turm auf d4 fällt. Der König flieht nach f2.'), []);
});

test('MU Gegenlesung: alle Paare mit gleichem Figuren- und Bauerninventar', () => {
  const abweichend = [];
  for (const p of geliefert) for (const s of p.gehtNicht) {
    const ja = p.geht.find(y => y.id === s.paar);
    if (!paarinventar3(s.fen, ja.fen)) abweichend.push(s.id);
  }
  assert.deepEqual(abweichend, []);
});

test('MU Gegenlesung: Lehrfolgen enden vor den beanstandeten späteren Fehlern', () => {
  const stellen = geliefert.flatMap(p => [...p.geht, ...p.gehtNicht]);
  const hole = id => stellen.find(s => s.id === id);
  assert.deepEqual(hole('ueberlastung-slawisch').folge, ['Bxa5', 'Nxg3', 'hxg3']);
  assert.deepEqual(hole('gabel-damengambit-d4').folge, ['Qa4+', 'b5', 'Qd1']);
  // Zugzwang folgt der längsten Tablebase-Verteidigung, geprüft in kurs-plan-m-zugzwang.
  for (const s of stellen.filter(x => !x.rechnung.tablebase && STELLEN3.find(y => y.id === x.id)?.bis)) {
    const quelle = STELLEN3.find(y => y.id === s.id);
    assert.equal(s.folge.length, quelle.bis);
    const pv = [s.m, ...(s.rechnung.zug.varianten[0]?.folge ?? [])];
    assert.deepEqual(s.folge, pv.slice(0, quelle.bis));
    // Nach Matt gibt es keine weiteren PV-Züge, auch beim sofortigen Matt nicht.
    // Nicht beendete Lehrfolgen bleiben gegenüber dem vollständigen Beleg gekürzt.
    // Beim Dauerschach bricht Stockfish die Variante an der Wiederholung ab; dort darf die Folge die ganze Variante zeigen.
    const spec = MUSTER3[quelle.muster];
    if (spiele(s.folge, s.fen).isGameOver()) assert.equal(pv.length, s.folge.length, s.id);
    else assert.ok(pv.length > s.folge.length || (spec.ziel === 'remis' && !s.fehlt && spec.folge(s)), s.id);
  }
  assert.match(hole('grundreihe-drache-zweite-g2').warum, /g2/);
  assert.doesNotMatch(hole('gabel-damengambit-d4').warum, /nur den König/);
});

test('MU Werkzeug: spätere Gegnerzüge jeder Folge sind gegen Alternativen gerechnet', () => {
  for (const p of geliefert) for (const s of [...p.geht, ...p.gehtNicht]) {
    const gegner = s.rechnung.gegner;
    assert.deepEqual(gegner.map(g => g.i), s.folge.map((_, i) => i).filter(i => i >= 3 && i % 2), s.id);
    for (const g of gegner) assert.ok(gegnerabweichung3(g, s.folge[g.i]) <= 50, s.id + ' ' + g.i);
  }
  // Schwarz am Zug: der gespielte Zug liegt vier Bauern hinter dem besten.
  const fen = '6k1/8/8/8/8/8/8/6K1 b - - 0 1';
  const rechnung = {varianten:[{wert:{cp:-300}, folge:['Kf7']}, {wert:{cp:100}, folge:['Kh7']}]};
  assert.equal(gegnerabweichung3({fen, rechnung}, 'Kh7'), 400);
  assert.equal(gegnerabweichung3({fen, rechnung}, 'Kf7'), 0);
  // Außerhalb der MultiPV zählt die Rechnung nach dem gespielten Zug; ohne sie keine Bewertung.
  assert.equal(gegnerabweichung3({fen, rechnung, nach:{varianten:[{wert:{matt:3}}]}}, 'Kg7'), 10270);
  assert.ok(Number.isNaN(gegnerabweichung3({fen, rechnung}, 'Kg7')));
  // Fehlt die Gegnerrechnung, scheitert die Übernahme.
  const ohne = structuredClone(geliefert.find(p => p.id === 'm-gabel'));
  delete ohne.geht.find(s => s.id === 'gabel-italienisch').rechnung.gegner;
  assert.ok(pruefeMuster3(ohne).some(e => e.includes('gabel-italienisch: spätere Gegnerzüge nicht gerechnet')));
  // Ein gespielter Gegnerzug, der mehr als 0,5 verliert, scheitert ebenfalls.
  const schlecht = structuredClone(geliefert.find(p => p.id === 'm-gabel'));
  const g = schlecht.geht.find(s => s.id === 'gabel-italienisch').rechnung.gegner[0];
  // Schwarz nimmt mit dem König; Läufer d8 wäre hier künstlich 3,7 Bauern besser.
  const [k, l] = g.rechnung.varianten;
  g.rechnung.varianten.splice(0, 2, {...l, wert:{cp:500}}, k);
  assert.ok(pruefeMuster3(schlecht).some(e => /gabel-italienisch: Gegnerzug 4 .* verliert/.test(e)));
});

test('MU Werkzeug: Brettbehauptungen „ungedeckt“, „nur“, „frei“ beim Schlüsselzug', () => {
  for (const p of geliefert) for (const s of [...p.geht, ...p.gehtNicht]) assert.deepEqual(brett3(s), [], s.id);
  const z = (fen, m, warum) => brett3({fen, m, folge:[m], warum});
  const meldet = (fen, m, warum) => assert.equal(z(fen, m, warum).length, 1, warum);
  const still = (fen, m, warum) => assert.deepEqual(z(fen, m, warum), [], warum);
  // Alte Fehler aus der Gegenlesung: gemeldet; berichtigte Fassung: still.
  const d4 = geliefert.find(p => p.id === 'm-gabel').gehtNicht.find(s => s.id === 'gabel-damengambit-d4');
  assert.match(brett3({...d4, warum:'Die Dame trifft nur den König.'})[0], /a4 trifft nicht nur König/);
  meldet('6k1/8/8/8/8/8/2P5/6K1 w - - 0 1', 'Kh1', 'Die zweite Reihe ist frei.');
  still('6k1/8/8/8/8/8/8/6K1 w - - 0 1', 'Kh1', 'Die zweite Reihe ist frei.');
  still('6k1/8/8/8/8/8/2P5/6K1 w - - 0 1', 'Kh1', 'Die zweite Reihe ist nicht frei.');
  // Ungedeckt: der Bauer e5 deckt den Springer.
  meldet('4k3/8/8/4p3/3n4/8/8/Q3K3 w - - 0 1', 'Qa4+', 'Die Dame greift den ungedeckten Springer auf d4 an.');
  still('4k3/8/8/8/3n4/8/8/Q3K3 w - - 0 1', 'Qa4+', 'Die Dame greift den ungedeckten Springer auf d4 an.');
  // Nur: ohne Feld ist die Figur des Schlüsselzugs gemeint.
  meldet('4k3/8/8/8/3n4/8/8/Q3K3 w - - 0 1', 'Qa4+', 'Die Dame greift nur den König an.');
  still('4k3/8/8/8/8/8/8/Q3K3 w - - 0 1', 'Qa4+', 'Die Dame greift nur den König an.');
  // Deckungsaufgaben zählen nur angegriffene eigene Steine, und nur vor dem Schlüsselzug.
  const u = geliefert.find(p => p.id === 'm-ueberlastung'), aufgabe = 'Der Bauer auf d5 hat nur eine Deckungsaufgabe.';
  assert.equal(brett3({...u.geht.find(s => s.id === 'ueberlastung-london'), warum:aufgabe}).length, 1);
  assert.deepEqual(brett3({...u.gehtNicht.find(s => s.id === 'ueberlastung-london-nf4'), warum:aufgabe}), []);
  meldet('6k1/8/8/3p4/2r1n3/8/1N6/4R1K1 w - - 0 1', 'Kh1', 'Der Bauer auf d5 hat nur eine Deckungsaufgabe.');
  still('6k1/8/8/3p4/2r1n3/8/8/4R1K1 w - - 0 1', 'Kh1', 'Der Bauer auf d5 hat nur eine Deckungsaufgabe.');
  // Feldbeziehungen aus kurse.js dürfen in irgendeiner Stellung der Folge stimmen.
  meldet('4k3/8/8/8/3n4/8/8/Q3K3 w - - 0 1', 'Qa4+', 'Die Dame auf a4 greift den Springer auf c6 an.');
  still('4k3/8/8/8/3n4/8/8/Q3K3 w - - 0 1', 'Qa4+', 'Die Dame auf a4 greift den Springer auf d4 an.');
});

test('MU.3 Bauernhebel: Kontakt zu einem Bauern und eigene Linie durch das geräumte Feld', () => {
  const nach = (fen, san) => {const c = spiele('', fen), zug = c.move(san); return [hebel(c, zug), hebellinie(c, zug)];};
  assert.deepEqual(nach('4k3/8/8/3pp3/3P4/8/8/3QK3 w - - 0 1', 'dxe5'), [true, ['d1d4']]);
  // Ein Bauer, der eine Figur schlägt, ist kein Hebel.
  assert.equal(nach('4k3/8/8/3pn3/3P4/8/8/3QK3 w - - 0 1', 'dxe5')[0], false);
  // Vorstoß mit Kontakt; ohne gegnerischen Bauern kein Hebel.
  assert.deepEqual(nach('4k3/8/8/1p6/8/8/P7/R3K3 w - - 0 1', 'a4'), [true, ['a1a2']]);
  assert.equal(nach('4k3/8/8/8/8/8/P7/R3K3 w - - 0 1', 'a4')[0], false);
  // Kontakt ohne Linienfigur hinter dem Bauern.
  assert.deepEqual(nach('4k3/8/8/3pp3/3P4/8/8/4K3 w - - 0 1', 'dxe5'), [true, []]);
  // Schwarzer Hebel: der Läufer sieht über das geräumte Feld d7.
  assert.deepEqual(nach('2b1k3/3p4/8/8/4P3/8/8/4K3 b - - 0 1', 'd5'), [true, ['c8d7']]);
});

test('MU.3 Bauernhebel: drei Eröffnungen, geöffnete Linie und Rücknahme belegt', () => {
  const a = plan.muster.find(x => x.id === 'm-bauernhebel');
  const spec = MUSTER3[a.id];
  assert.ok(a.geht.length >= 3 && a.gehtNicht.length >= 2);
  assert.deepEqual(new Set(a.geht.map(s => s.aus)), new Set(['e-spanisch', 'e-caro-vorstoss', 'e-slawisch']));
  assert.deepEqual(new Set(a.gehtNicht.map(x => x.fehlt)), new Set(['oeffnung', 'ruecknahme']));
  const nach = s => {const c = spiele(s.s); return {c, zug:c.move(s.m)};};
  const geht = id => a.geht.find(s => s.id === id);
  for (const [id, linie] of [['hebel-spanisch', 'c8d7'], ['hebel-caro-vorstoss', 'e3d4'], ['hebel-slawisch', 'd1d4']]) {
    const {c, zug} = nach(geht(id));
    assert.ok(hebellinie(c, zug).includes(linie), id);
    assert.ok(spec.motiv(c, zug) && !spec.fehlt.oeffnung.brett(c, zug), id);
  }
  // Der Gewinn läuft über die geöffnete Linie.
  assert.deepEqual(geht('hebel-spanisch').folge, ['d5', 'exd5', 'Bxg4']);
  assert.deepEqual(geht('hebel-slawisch').folge, ['dxe5', 'Ne4', 'Qxd5']);
  // Schwarzer Schlüsselzug: Werte aus Weißsicht.
  assert.ok(geht('hebel-spanisch').rechnung.zugwert.cp <= -200);
  const nh6 = a.gehtNicht.find(s => s.fehlt === 'ruecknahme');
  const r = nach(nh6);
  assert.ok(spec.fehlt.ruecknahme.brett(r.c, r.zug));
  assert.equal(nh6.folge[1], 'Bxd5');
  assert.ok(spec.fehlt.ruecknahme.antwort(nh6.folge[1], r.zug));
  const bh6 = a.gehtNicht.find(s => s.fehlt === 'oeffnung');
  const o = nach(bh6);
  assert.ok(spec.fehlt.oeffnung.brett(o.c, o.zug) && hebel(o.c, o.zug));
  for (const s of a.gehtNicht) {
    const p = spiele(geht(s.paar).s), q = spiele(s.s), diff = [];
    for (const f of 'abcdefgh') for (const rank of '12345678') {
      const sq = f + rank;
      if (JSON.stringify(p.get(sq)) !== JSON.stringify(q.get(sq))) diff.push(sq);
    }
    // Genau ein versetzter Stein, ohne Materialänderung.
    assert.equal(diff.length, 2);
    const [u, v] = diff;
    assert.deepEqual(p.get(u), q.get(v));
    assert.deepEqual(p.get(v), q.get(u));
  }
  // Eine Widerlegung der anderen Bedingung darf den Beleg nicht ersetzen.
  const vertauscht = structuredClone(a);
  for (const s of vertauscht.gehtNicht) s.fehlt = s.fehlt === 'oeffnung' ? 'ruecknahme' : 'oeffnung';
  assert.ok(pruefeMuster3(vertauscht).length > 0);
});

test('MU.3 Zwischenzug: eben geschlagen, Rücknahme legal, stattdessen Schach oder Angriff', () => {
  const fen = '2r3k1/5ppp/1q6/8/8/1B6/P4PPP/2R3K1 b - - 0 1';
  const nach = s => {const c = spiele(s.slice(0, -1).join(' '), fen), zug = c.move(s.at(-1)); return zwischenzug(c, zug);};
  assert.equal(nach(['Qxb3', 'Rxc8+']), 'b3');
  // Die Rücknahme selbst ist kein Zwischenzug.
  assert.equal(nach(['Qxb3', 'axb3']), null);
  // Vorher kein Schlag: nichts zurückzunehmen.
  assert.equal(nach(['Qb5', 'Rxc8+']), null);
  // Ein stiller Zug ohne Schach und ohne lohnendes Ziel zwingt nicht.
  assert.equal(nach(['Qxb3', 'h3']), null);
  // Ohne Zugfolge im Verlauf bleibt das Motiv unbelegt.
  const c = spiele('', '2r3k1/5ppp/8/8/8/1q6/P4PPP/2R3K1 w - - 0 2');
  assert.equal(zwischenzug(c, c.move('Rxc8+')), null);
});

test('MU.3 Zwischenzug: drei Eröffnungen, Rücknahme auf dem Schlagfeld, beide Bedingungen belegt', () => {
  const a = plan.muster.find(x => x.id === 'm-zwischenzug');
  const spec = MUSTER3[a.id];
  assert.ok(a.geht.length >= 3 && a.gehtNicht.length >= 2);
  assert.deepEqual(new Set(a.geht.map(s => s.aus)), new Set(['e-slawisch', 'e-caro-vorstoss', 'e-caro-kann']));
  assert.deepEqual(new Set(a.gehtNicht.map(x => x.fehlt)), new Set(['tempo', 'rueckkehr']));
  const nach = s => {const c = spiele(s.s); return {c, zug:c.move(s.m)};};
  for (const s of a.geht) {
    const {c, zug} = nach(s), X = zwischenzug(c, zug);
    assert.ok(X && c.inCheck(), s.id);
    // Die Folge endet mit dem Rückschlag auf dem ursprünglichen Schlagfeld.
    assert.equal(spiele(s.folge, s.fen).history({verbose:true}).at(-1).to, X, s.id);
  }
  // Schwarzer Schlüsselzug: Werte aus Weißsicht.
  assert.ok(a.geht.find(s => s.id === 'zwischen-caro-kann').rechnung.zugwert.cp <= -200);
  const ke7 = a.gehtNicht.find(s => s.fehlt === 'tempo'), t = nach(ke7);
  assert.ok(spec.fehlt.tempo.brett(t.c, t.zug) && !zwischenzug(t.c, t.zug));
  assert.match(ke7.folge[1], /#$/);
  const be3 = a.gehtNicht.find(s => s.fehlt === 'rueckkehr'), r = nach(be3);
  assert.ok(spec.fehlt.rueckkehr.brett(r.c, r.zug) && spec.fehlt.rueckkehr.antwort(be3.folge[1], r.zug));
  for (const s of a.gehtNicht) {
    const p = spiele(a.geht.find(x => x.id === s.paar).s), q = spiele(s.s), diff = [];
    for (const f of 'abcdefgh') for (const rank of '12345678') {
      const sq = f + rank;
      if (JSON.stringify(p.get(sq)) !== JSON.stringify(q.get(sq))) diff.push(sq);
    }
    assert.equal(diff.length, 2);
    assert.deepEqual(p.get(diff[0]), q.get(diff[1]));
  }
  const vertauscht = structuredClone(a);
  for (const s of vertauscht.gehtNicht) s.fehlt = s.fehlt === 'tempo' ? 'rueckkehr' : 'tempo';
  assert.ok(pruefeMuster3(vertauscht).length > 0);
});


test('MU.3 Hinlenkung: Königsannahme erzeugt Doppelschach, ein versetzter Turm verhindert es', () => {
  const stellen = STELLEN3.filter(x => x.muster === 'm-hinlenkung');
  const nach = id => {const x = stellen.find(y => y.id === id), c = spiele(zugfolge3(x)); return {c, zug:c.move('Qd8+')};};
  const ja = nach('hin-caro');
  assert.deepEqual(koenigshinlenkung(ja.c, ja.zug), [{annahme:'Kxd8', feld:'d8', doppelschach:['Ba5+', 'Bg5+']}]);
  // Der König kann nach dem Doppelschach beide Wege nehmen; beide enden matt.
  const x = stellen.find(y => y.id === 'hin-caro');
  for (const ende of ['Ke8 Rd8#', 'Kc7 Bd8#']) {
    assert.ok(spiele('Qd8+ Kxd8 Bg5+ ' + ende, spiele(x.s).fen()).isCheckmate());
  }
  const nein = nach('hin-caro-re2');
  assert.deepEqual(koenigshinlenkung(nein.c, nein.zug), [{annahme:'Kxd8', feld:'d8', doppelschach:[]}]);
  // Mit Dame b6 bleibt das Doppelschach möglich; die Dame darf das Angebot selbst nehmen.
  const alternativ = nach('hin-caro-qb6');
  assert.deepEqual(koenigshinlenkung(alternativ.c, alternativ.zug), [{annahme:'Kxd8', feld:'d8', doppelschach:['Bg5+']}]);
  assert.ok(alternativ.c.moves().includes('Qxd8'));
  const still = spiele('Qd8+ Kxd8', spiele(x.s).fen());
  assert.deepEqual(koenigshinlenkung(still, still.history({verbose:true}).at(-1)), []);
});

test('MU.3 Hinlenkung: drei Eröffnungen, vollständige Annahmen und zwei getrennte Fehlbedingungen', () => {
  const p = plan.muster.find(x => x.id === 'm-hinlenkung');
  assert.equal(p.geht.length, 3);
  assert.equal(new Set(p.geht.map(x => x.aus)).size, 3);
  assert.deepEqual(new Set(p.gehtNicht.map(x => x.fehlt)), new Set(['annahme', 'alternativen']));
  for (const x of p.geht) {
    assert.deepEqual(x.folge.slice(0, 3), ['Qd8+', 'Kxd8', 'Bg5+']);
    assert.equal(x.folge.length, 5);
    assert.ok(MUSTER3[p.id].folge(x));
    assert.equal(x.rechnung.zugwert.matt, 3);
    const nach = spiele(x.folge.slice(0, 3), x.fen);
    for (const san of nach.moves()) {
      const d = spiele([san], nach.fen());
      assert.ok(d.moves().some(m => m.endsWith('#')), x.id + ': ' + san);
    }
  }
  const a = p.gehtNicht.find(x => x.fehlt === 'alternativen');
  assert.equal(a.folge[1], 'Qxd8');
  assert.equal(a.rechnung.zweige.length, 2);
  assert.ok(a.rechnung.zweige.find(x => x.s[1] === 'Kxd8'));
  assert.ok(!spiele('Qd8+ Kxd8 Bg5+ Ke8 Rd8+', a.fen).isCheckmate());
  assert.ok(spiele('Qd8+ Kxd8 Bg5+ Ke8 Rd8+', a.fen).moves().includes('Qxd8'));
  assert.ok(a.rechnung.zweige.find(x => x.s[1] === 'Qxd8').rechnung.varianten[0].wert.cp < 200);
  const bad = f => {const q = structuredClone(p); f(q); assert.ok(pruefeMuster3(q).length);};
  bad(q => {q.geht[0].rechnung.zweige = [];});
  bad(q => {q.gehtNicht.find(x => x.fehlt === 'alternativen').rechnung.zweige.pop();});
  bad(q => {for (const x of q.gehtNicht) x.fehlt = x.fehlt === 'annahme' ? 'alternativen' : 'annahme';});
  bad(q => {q.geht[0].folge = q.geht[0].folge.slice(0, 3);});
});
