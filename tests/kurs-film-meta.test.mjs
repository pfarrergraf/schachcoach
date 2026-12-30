import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {BASIS, metadaten, kapitelmarken, zeitmarke, alsText, pruefeFilmordner, vorschaubild, vorschaubildPNG, main} from '../tools/kurs-meta.mjs';

const K = {v:1, id:'e-probe', titel:'Das Zentrum festigen', art:'eroeffnung', seite:'w', gruppe:'Zentrum',
  kurz:'Du stärkst dein Zentrum. Ein weiterer Satz gehört nicht in den Vorspann.', merksatz:'Entwickle deine Figuren.',
  quellen:[{k:'probe', art:'engine', text:'Synthetische Testquelle'}, {k:'regeln', art:'buch', text:'Regelwerk', url:'https://example.org/regeln'}]};
// Kein Film und keine echten Kursdaten nötig, Zeiten sind Sekunden.
const Z = [{nr:0, k:'Plan', t0:0, t1:5}, {nr:1, k:'Plan', t0:5, t1:12.9},
  {nr:2, k:'Abtausch', t0:12.9, t1:30}, {nr:3, k:'Merksatz', t0:30, t1:42}];

test('Kurs-Metadaten: zwei Inhaltssätze, alle Kapitel mit echtem Schrittlink, Quellen und Stimme', () => {
  const M = metadaten(K, Z);
  assert.equal(M.titel, K.titel);
  assert.equal(M.beschreibung.split('\n\n')[0], 'Du stärkst dein Zentrum. Entwickle deine Figuren.');
  assert.ok(M.beschreibung.includes(`Hier mitspielen: ${BASIS}#kurs=e-probe`));
  assert.deepEqual(M.kapitel.map(k => [k.zeit, k.nr]), [['0:00', 0], ['0:12', 2], ['0:30', 3]]);
  for (const k of M.kapitel) assert.ok(M.beschreibung.includes(`${k.zeit} ${k.k} — ${BASIS}#kurs=e-probe&zug=${k.nr}`));
  assert.ok(M.beschreibung.includes('Synthetische Testquelle'));
  assert.ok(M.beschreibung.includes('https://example.org/regeln'));
  assert.match(M.beschreibung, /Stimme kommt aus dem Rechner.*Stimme B/u);
  assert.deepEqual(M.stichwoerter, ['Schach', 'Schachkurs', 'Schacheröffnung', 'Zentrum', 'Weiß']);
  assert.equal(M.dateiname, 'e-probe.quer.mp4');
  assert.ok(alsText(M).endsWith('Dateiname: e-probe.quer.mp4\n'));
});
test('Kurs-Metadaten: kurze Titel, Endspiel, eigenes Linkziel, Stunden und Hochkant', () => {
  const M = metadaten({...K, id:'n-probe', art:'endspiel', seite:'b', titel:'Ein ruhiger Kurs über das Zusammenspiel der Figuren im Endspiel '.repeat(3)}, Z,
    {format:'hoch', basis:'https://example.org/schach/index.html'});
  assert.ok(M.titel.length <= 70);
  assert.ok(M.titel.endsWith('…'));
  assert.ok(M.stichwoerter.includes('Schachendspiel') && M.stichwoerter.includes('Schwarz'));
  assert.equal(M.dateiname, 'n-probe.hoch.mp4');
  assert.equal(M.kapitel[1].link, 'https://example.org/schach/index.html#kurs=n-probe&zug=2');
  assert.equal(zeitmarke(3600), '1:00:00');
  // Kurzfassung aus zwei Teilen: hochkant ohne Kapitelblock, quer bleibt die Regel streng.
  const zwei = [{nr:1, k:'Opfer', t0:0, t1:40}, {nr:5, k:'Gegenbeispiel', t0:40, t1:80}];
  const H = metadaten(K, zwei, {format:'hoch'});
  assert.deepEqual(H.kapitel, []);
  assert.ok(!H.beschreibung.includes('Kapitel:'));
  assert.throws(() => metadaten(K, zwei), /Mindestens drei/);
  assert.throws(() => metadaten(K, [{...zwei[0], t0:2}], {format:'hoch'}), /Zeitleiste/);
  assert.equal(zeitmarke(70.9), '1:10');
  assert.equal(metadaten({...K, kurz:'Du übst das Zentrum', merksatz:'Schütze deinen König'}, Z).beschreibung.split('\n\n')[0], 'Du übst das Zentrum. Schütze deinen König.');
});
test('Kapitel: keine erfundenen Marken, mindestens drei und zehn Sekunden je Abschnitt', () => {
  assert.throws(() => kapitelmarken(Z.slice(0, 3)), /Mindestens drei/);
  assert.throws(() => kapitelmarken(Z.map(z => ({...z, t0:z.t0 / 2, t1:z.t1 / 2}))), /zehn Sekunden/);
  assert.throws(() => kapitelmarken([...Z.slice(0, -1), {...Z.at(-1), t1:39.99}]), /zehn Sekunden/);
  const runden = [{nr:0, k:'A', t0:0, t1:10.9}, {nr:1, k:'B', t0:10.9, t1:21.8}, {nr:2, k:'C', t0:21.8, t1:32.8}];
  assert.deepEqual(kapitelmarken(runden).map(k => k.zeit), ['0:00', '0:10', '0:21']);
  assert.throws(() => kapitelmarken([{...runden[0], t1:10.1}, {...runden[1], t0:10.1, t1:19.99}, {...runden[2], t0:19.99}]), /zehn Sekunden/);
});
test('Kapitel: ungültige, lückenhafte oder überlappende Zeitleisten scheitern verständlich', () => {
  for (const a of [null, [], [{...Z[0], t0:1}], [{...Z[0], t1:NaN}], [{...Z[0], nr:-1}],
    [{...Z[0], t1:0}], [Z[0], {...Z[1], t0:4}], [Z[0], {...Z[1], t0:6}]]) assert.throws(() => kapitelmarken(a), /Zeitleiste/);
  assert.throws(() => kapitelmarken([{...Z[0], k:''}]), /Kapitel/);
  assert.throws(() => zeitmarke(-1), /Zeit/);
  assert.throws(() => zeitmarke(Infinity), /Zeit/);
});
test('Kurs-Metadaten: Fehler bleiben sichtbar; kein Pfadausbruch oder ungeeigneter Link', () => {
  assert.throws(() => metadaten({...K, id:'../../x'}, Z), /Kurskennung/);
  assert.throws(() => metadaten({...K, quellen:[]}, Z), /Quellen/);
  assert.throws(() => metadaten({...K, merksatz:''}, Z), /Merksatz/);
  assert.throws(() => metadaten(K, Z, {format:'rund'}), /Format/);
  for (const basis of ['javascript:alert(1)', 'https://name:pass@example.org/', 'https://example.org/#alt', 'https://example.org/?alt=1']) {
    assert.throws(() => metadaten(K, Z, {basis}), /Webadresse|Basisadresse/);
  }
  assert.throws(() => metadaten(K, [...Z.slice(0, -1), {...Z.at(-1), t1:181}], {format:'hoch'}), /drei Minuten/);
  assert.equal(metadaten(K, [...Z.slice(0, -1), {...Z.at(-1), t1:180}], {format:'hoch'}).format, 'hoch');
  assert.throws(() => pruefeFilmordner(fileURLToPath(new URL('../', import.meta.url))), /Filmordner/);
});
test('Kommandozeilenablauf: ein Kurs und alle Kurse schreiben JSON und Text ohne Video', async t => {
  const root = '/tmp/schachcoach-kurse/film';
  fs.mkdirSync(root, {recursive:true});
  const dir = fs.mkdtempSync(path.join(root, 'meta-test-')), kurse = path.join(dir, 'kurse');
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  fs.mkdirSync(kurse);
  const umleitung = path.join(dir, 'umleitung');
  fs.symlinkSync('/tmp', umleitung);
  assert.throws(() => pruefeFilmordner(path.join(umleitung, 'fremd')), /anderen Ausgabeort/);
  const N = {...K, id:'n-probe', art:'endspiel'};
  for (const k of [K, N]) {
    fs.writeFileSync(path.join(kurse, k.id + '.json'), JSON.stringify(k));
    fs.writeFileSync(path.join(dir, k.id + '.quer.json'), JSON.stringify(Z));
  }
  fs.writeFileSync(path.join(kurse, 'index.json'), JSON.stringify([{id:K.id}, {id:N.id}]));
  const cli = (...args) => main([...args, '--kurse-dir', kurse, '--film-dir', dir]);
  const einzeln = await cli('e-probe', '--basis', 'https://example.org/');
  assert.equal(einzeln.length, 1);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'meta/e-probe.quer.json'))).kapitel[0].link, 'https://example.org/#kurs=e-probe&zug=0');
  assert.match(fs.readFileSync(path.join(dir, 'meta/e-probe.quer.txt'), 'utf8'), /Stichwörter: Schach/);
  assert.equal((await cli('alle')).length, 2);
  assert.ok(fs.existsSync(path.join(dir, 'meta/n-probe.quer.json')));
  await assert.rejects(() => cli('e-fehlt'), /ENOENT/);
  fs.rmSync(path.join(dir, 'meta'), {recursive:true});
  fs.writeFileSync(path.join(dir, 'n-probe.quer.json'), JSON.stringify(Z.slice(0, 1)));
  await assert.rejects(() => cli('alle'), /Mindestens drei Kapitelmarken/);
  assert.ok(!fs.existsSync(path.join(dir, 'meta')), 'Keine halbe Serie bei ungültiger Zeitleiste');
  await assert.rejects(() => cli('e-probe', '--unbekannt', 'x'), /Option/);
  await assert.rejects(() => main(['e-probe', '--format']), /Option/);
  await assert.rejects(() => cli('e-probe', '--format', 'rund'), /Format/);
  fs.writeFileSync(path.join(kurse, 'e-probe.json'), JSON.stringify({...K, id:'n-probe'}));
  await assert.rejects(() => cli('e-probe'), /Kurskennung passt nicht/);
});
// KF.6: Stufe in der ersten Zeile, Merkspruch aus der gemeinsamen Datei, Vertiefungslinks, Fallen in den Kapitelmarken, Muster als Stichwörter, Partiebezug.
test('Kurs-Metadaten KF.6: Kern-Zeitleiste des Probekurses mit Stufe, Falle, Vertiefung, Muster und Partie', async () => {
  const {kursbilder, drehplan, kursdaten} = await import('../tools/kurs-film.mjs');
  const lies = n => JSON.parse(fs.readFileSync(new URL('../kurse/' + n, import.meta.url)));
  const P = lies('probe-e.json'), daten = kursdaten(P), zeit = drehplan(kursbilder(P, lies('probe-e.wert.json'), daten)).zeitleiste;
  const partie = {k:'p1', art:'partie', weiss:'Weißspieler', schwarz:'Schwarzspieler', ort:'Testort', jahr:1900, ergebnis:'1-0', url:'https://example.org/partie', legende:true};
  const M = metadaten({...P, id:'e-probe', quellen:[...P.quellen, partie]}, zeit, daten);
  const [kopf, , kapitel] = M.beschreibung.split('\n\n');
  assert.equal(kopf.split('\n')[0], 'Stufe 1400: verständlich ab 1400 Elo, Vertiefungen für 2000.');
  assert.ok(kopf.includes(lies('probe-merksprueche.json')['probe-e'].text));
  assert.ok(!/probe-e\./.test(kopf), 'Kennung statt Merkspruch');
  assert.match(kapitel, /^\d:\d\d Falle \(Weiß stellt sie\): Die Falle mit b6 — .*#kurs=e-probe&zug=16$/mu);
  assert.ok(!kapitel.includes('Was ein Meister hier sieht'), 'tiefer-Teil ist kein Kapitel im Film');
  assert.ok(M.beschreibung.includes(`Vertiefungen:\nStufe 2000: Was ein Meister hier sieht — ${BASIS}#kurs=e-probe&zug=19`));
  assert.ok(M.beschreibung.includes('Partien:\n- Weißspieler – Schwarzspieler, Testort 1900, 1-0, der Überlieferung nach (https://example.org/partie)'));
  assert.ok(!/Quellen:[^]*Weißspieler/u.test(M.beschreibung), 'Partie nicht doppelt');
  assert.ok(M.stichwoerter.includes(lies('probe-m.json').titel));
  assert.ok(M.kapitel.length >= 3 && M.kapitel.some(k => k.falle === 'w'));
  assert.throws(() => metadaten({...P, id:'e-probe'}, zeit, {sprueche:{}}), /Merkspruch fehlt/);
  const Mu = metadaten({...lies('probe-m.json'), id:'m-probe'}, Z, kursdaten(lies('probe-m.json')));
  assert.ok(Mu.stichwoerter.includes('Schachmuster'));
  assert.match(Mu.beschreibung.split('\n')[0], /^Stufe 1600: verständlich ab 1600 Elo\.$/);
});

test('Vorschaubild: eigenständiges SVG, echte Stellung, Orientierung und sichere Kurstexte', () => {
  const fen = '8/8/8/4k3/8/8/8/R3K3 w - - 0 1';
  const svg = vorschaubild({...K, titel:'Turm & König <üben>', art:'endspiel', stufe:1400}, {fen});
  assert.match(svg, /width="1280" height="720"/);
  assert.match(svg, /Turm &amp; König &lt;üben&gt;/);
  assert.match(svg, /Endspiel · ab Stufe 1400/);
  assert.equal((svg.match(/data-square=/g) || []).length, 3);
  assert.match(svg, /data-square="a1"><svg x="48" y="570"/);
  assert.match(svg, /data-square="e5"><svg[^>]*fill="#000"/u, 'Figuren erben nicht die weiße Textfarbe');
  const schwarz = vorschaubild({...K, seite:'b'}, {fen});
  assert.match(schwarz, /data-square="a1"><svg x="538" y="80"/);
  assert.ok(!/<image|<script|<foreignObject|href=/u.test(svg), 'Alle Figuren sind eingebettet, keine externen Abrufe');
  assert.throws(() => vorschaubild(K, {fen:'keine Stellung'}), /fen/i);
  assert.throws(() => vorschaubild({...K, titel:''}), /Titel/);
});

test('Vorschaubild: lokale PNG-Ausgabe mit Metadaten für die drei freigegebenen Kurse', async t => {
  try { execFileSync('ffmpeg', ['-version'], {stdio:'ignore'}); }
  catch (e) { if (e.code === 'ENOENT') { t.skip('ffmpeg fehlt: PNG-Abnahme übersprungen'); return; } throw e; }
  const {kursbilder, drehplan, kursdaten} = await import('../tools/kurs-film.mjs');
  const root = '/tmp/schachcoach-kurse/film';
  fs.mkdirSync(root, {recursive:true});
  const dir = fs.mkdtempSync(path.join(root, 'vorschau-test-'));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  const lies = n => JSON.parse(fs.readFileSync(new URL('../kurse/' + n, import.meta.url)));
  for (const id of ['n-lucena', 'n-turmmatt', 'm-griechisches-geschenk']) {
    const K = lies(id + '.json'), daten = kursdaten(K);
    const zeit = drehplan(kursbilder(K, lies(id + '.wert.json'), daten)).zeitleiste;
    fs.writeFileSync(path.join(dir, id + '.quer.json'), JSON.stringify(zeit));
    const [M] = await main([id, '--vorschaubild', '--film-dir', dir]);
    assert.ok(M.titel.length <= 70);
    assert.ok(M.kapitel.length >= 3);
    assert.ok(M.beschreibung.includes(`Hier mitspielen: ${BASIS}#kurs=${id}`));
    assert.equal(M.vorschaubild, `${id}.quer.png`);
    const name = path.join(dir, 'meta', id + '.quer');
    const png = fs.readFileSync(name + '.png');
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16), 1280);
    assert.equal(png.readUInt32BE(20), 720);
    assert.ok(png.length > 10_000, 'Stellung und Text ergeben ein gefülltes Bild');
    assert.ok(fs.readFileSync(name + '.txt', 'utf8').includes(`Vorschaubild: ${id}.quer.png`));
    assert.equal(JSON.parse(fs.readFileSync(name + '.json')).vorschaubild, M.vorschaubild);
    assert.match(fs.readFileSync(name + '.svg', 'utf8'), /data-square=/);
  }
  // Auch ein einzelnes überlanges Wort wird umgebrochen und bleibt als SVG lesbar.
  const lang = await vorschaubildPNG(vorschaubild({...K, titel:'W'.repeat(100)}));
  assert.equal(lang.readUInt32BE(16), 1280);
});
