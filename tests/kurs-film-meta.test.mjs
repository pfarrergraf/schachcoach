import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {BASIS, metadaten, kapitelmarken, zeitmarke, alsText, pruefeFilmordner, main} from '../tools/kurs-meta.mjs';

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
test('Kommandozeilenablauf: ein Kurs und alle Kurse schreiben JSON und Text ohne Video', t => {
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
  const einzeln = cli('e-probe', '--basis', 'https://example.org/');
  assert.equal(einzeln.length, 1);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'meta/e-probe.quer.json'))).kapitel[0].link, 'https://example.org/#kurs=e-probe&zug=0');
  assert.match(fs.readFileSync(path.join(dir, 'meta/e-probe.quer.txt'), 'utf8'), /Stichwörter: Schach/);
  assert.equal(cli('alle').length, 2);
  assert.ok(fs.existsSync(path.join(dir, 'meta/n-probe.quer.json')));
  assert.throws(() => cli('e-fehlt'), /ENOENT/);
  fs.rmSync(path.join(dir, 'meta'), {recursive:true});
  fs.writeFileSync(path.join(dir, 'n-probe.quer.json'), JSON.stringify(Z.slice(0, 1)));
  assert.throws(() => cli('alle'), /Mindestens drei Kapitelmarken/);
  assert.ok(!fs.existsSync(path.join(dir, 'meta')), 'Keine halbe Serie bei ungültiger Zeitleiste');
  assert.throws(() => cli('e-probe', '--unbekannt', 'x'), /Option/);
  assert.throws(() => main(['e-probe', '--format']), /Option/);
  assert.throws(() => cli('e-probe', '--format', 'rund'), /Format/);
  fs.writeFileSync(path.join(kurse, 'e-probe.json'), JSON.stringify({...K, id:'n-probe'}));
  assert.throws(() => cli('e-probe'), /Kurskennung passt nicht/);
});
