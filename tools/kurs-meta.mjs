// Metadaten ohne Video, Engine oder Netz. Zeitleiste: <id>.<format>.json.
// node tools/kurs-meta.mjs <id|alle> [--format quer|hoch] [--basis https://…/]
//   [--kurse-dir Verzeichnis] [--film-dir Verzeichnis]
// Ausgabe: …/schachcoach/kurse/film/meta/<id>.<format>.{json,txt}.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath, pathToFileURL} from 'node:url';

export const BASIS = 'https://pfarrergraf.github.io/schachcoach/';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const ID = /^[en]-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FORMATE = ['quer', 'hoch'];
const AUSGABEN = [path.join(os.homedir(), '.local/share/schachcoach/kurse/film'), '/tmp/schachcoach-kurse/film'];
const text = (s, name) => {
  if (typeof s !== 'string' || !s.trim()) throw Error(`${name} fehlt.`);
  return s.trim().replace(/\s+/gu, ' ');
};
const kennung = id => {
  if (typeof id !== 'string' || !ID.test(id)) throw Error('Ungültige Kurskennung: ' + id);
  return id;
};
const formatwahl = format => {
  if (!FORMATE.includes(format)) throw Error('Format muss quer oder hoch sein.');
  return format;
};
function webadresse(s) {
  let u;
  try { u = new URL(s); } catch { throw Error('Ungültige Webadresse: ' + s); }
  if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password) throw Error('Webadresse braucht http(s), ohne Zugangsdaten.');
  return u;
}
function basisadresse(s) {
  const u = webadresse(s);
  if (u.hash || u.search) throw Error('Basisadresse darf weder Suchparameter noch Sprungmarke enthalten.');
  return u.href;
}
const satz = s => {
  const erster = [...new Intl.Segmenter('de', {granularity:'sentence'}).segment(s)][0].segment.trim();
  return /[.!?]$/u.test(erster) ? erster : erster + '.';
};
function kurzerTitel(s) {
  if (s.length <= 70) return s;
  let ende = s.slice(0, 69).replace(/[\uD800-\uDBFF]$/u, '');
  const leer = ende.lastIndexOf(' ');
  if (leer >= 45) ende = ende.slice(0, leer);
  return ende.trimEnd() + '…';
}
export function zeitmarke(sekunden) {
  if (!Number.isFinite(sekunden) || sekunden < 0) throw Error('Ungültige Zeit.');
  const s = Math.floor(sekunden + 1e-8), m = Math.floor(s / 60);
  return m < 60 ? `${m}:${String(s % 60).padStart(2, '0')}`
    : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// Keine erfundenen Kapitel: zu kurze Filme/Abschnitte müssen im Schnitt korrigiert werden.
export function kapitelmarken(zeitleiste) {
  if (!Array.isArray(zeitleiste) || !zeitleiste.length) throw Error('Zeitleiste fehlt oder ist leer.');
  const kapitel = [];
  let ende = 0, letztesK;
  for (const [i, z] of zeitleiste.entries()) {
    if (!z || !Number.isInteger(z.nr) || z.nr < 0 || !Number.isFinite(z.t0) || !Number.isFinite(z.t1)
      || z.t0 < 0 || z.t1 <= z.t0 || (i === 0 && z.t0 !== 0) || (i > 0 && Math.abs(z.t0 - ende) > 1e-6)) {
      throw Error(`Ungültige Zeitleiste bei Eintrag ${i + 1}: fortlaufende Zeiten ab 0 und eine Schrittnummer nötig.`);
    }
    const k = text(z.k, `Kapitel in Eintrag ${i + 1}`);
    if (k !== letztesK) kapitel.push({nr:z.nr, k, t0:z.t0});
    letztesK = k;
    ende = z.t1;
  }
  if (kapitel.length < 3) throw Error('Mindestens drei Kapitelmarken nötig; keine Marken erfinden.');
  for (const [i, k] of kapitel.entries()) {
    const bis = kapitel[i + 1]?.t0 ?? ende;
    if (bis - k.t0 < 10 || Math.floor(bis + 1e-8) - Math.floor(k.t0 + 1e-8) < 10) {
      throw Error(`Kapitel „${k.k}“ ist kürzer als zehn Sekunden (auch nach Rundung der Zeitmarken).`);
    }
  }
  return kapitel.map(k => ({...k, zeit:zeitmarke(k.t0)}));
}

export function metadaten(K, zeitleiste, {basis = BASIS, format = 'quer'} = {}) {
  const id = kennung(K?.id);
  formatwahl(format);
  const titel = kurzerTitel(text(K.titel, 'Titel'));
  if (!['eroeffnung', 'endspiel'].includes(K.art)) throw Error('Kursart muss eroeffnung oder endspiel sein.');
  if (!['w', 'b'].includes(K.seite)) throw Error('Kursseite muss w oder b sein.');
  const inhalt = [satz(text(K.kurz, 'Kurzbeschreibung')), satz(text(K.merksatz, 'Merksatz'))].join(' ');
  const base = basisadresse(basis), link = base + '#kurs=' + id;
  const kapitel = kapitelmarken(zeitleiste).map(k => ({...k, link:link + '&zug=' + k.nr}));
  if (format === 'hoch' && zeitleiste.at(-1).t1 > 180) throw Error('Hochkantfilm ist länger als drei Minuten.');
  if (!Array.isArray(K.quellen) || !K.quellen.length) throw Error('Quellen fehlen.');
  const quellen = K.quellen.map(q => {
    const t = text(q?.text, 'Quellentext');
    return q.url == null ? t : `${t} (${webadresse(q.url).href})`;
  });
  const beschreibung = [inhalt, `Hier mitspielen: ${link}`,
    'Kapitel:\n' + kapitel.map(k => `${k.zeit} ${k.k} — ${k.link}`).join('\n'),
    'Quellen:\n' + quellen.map(q => '- ' + q).join('\n'),
    'Die Stimme kommt aus dem Rechner (Qwen3-TTS, Stimme B).'].join('\n\n');
  const stichwoerter = [...new Set(['Schach', 'Schachkurs', K.art === 'eroeffnung' ? 'Schacheröffnung' : 'Schachendspiel',
    text(K.gruppe, 'Gruppe'), K.seite === 'w' ? 'Weiß' : 'Schwarz'])];
  return {id, format, titel, beschreibung, stichwoerter, dateiname:`${id}.${format}.mp4`, kapitel};
}

export function alsText(M) {
  return `${M.titel}\n\n${M.beschreibung}\n\nStichwörter: ${M.stichwoerter.join(', ')}\nDateiname: ${M.dateiname}\n`;
}

// Ein --film-dir dient auch für Probeläufe, bleibt aber in den zwei vereinbarten Ausgabeorten.
export function pruefeFilmordner(dir) {
  const p = path.resolve(dir);
  if (!AUSGABEN.some(root => p === root || p.startsWith(root + path.sep))) throw Error('Filmordner muss unter ' + AUSGABEN.join(' oder ') + ' liegen.');
  // Auch bestehende symbolische Links dürfen die Ausgabe nicht ins Repository umlenken.
  let vorfahr = p;
  while (!fs.existsSync(vorfahr)) vorfahr = path.dirname(vorfahr);
  const real = path.resolve(fs.realpathSync(vorfahr), path.relative(vorfahr, p));
  if (!AUSGABEN.some(root => real === root || real.startsWith(root + path.sep))) throw Error('Filmordner zeigt auf einen anderen Ausgabeort.');
  return p;
}
export function filmordner() {
  for (const dir of AUSGABEN) {
    try { pruefeFilmordner(dir); fs.mkdirSync(dir, {recursive:true}); return dir; }
    catch (e) { if (!['EACCES', 'EPERM', 'EROFS'].includes(e.code)) throw e; }
  }
  throw Error('Keiner der Filmordner ist beschreibbar.');
}
function argumente(args) {
  const [id, ...rest] = args;
  if (id !== 'alle') kennung(id);
  const opt = {format:'quer', basis:BASIS, kurseDir:path.join(ROOT, 'kurse')};
  const namen = {'--format':'format', '--basis':'basis', '--kurse-dir':'kurseDir', '--film-dir':'filmDir'};
  for (let i = 0; i < rest.length; i += 2) {
    const key = namen[rest[i]], value = rest[i + 1];
    if (!key || !value || value.startsWith('--')) throw Error('Unbekannte oder unvollständige Option: ' + rest[i]);
    opt[key] = value;
  }
  formatwahl(opt.format);
  basisadresse(opt.basis);
  return {id, ...opt};
}
const lies = file => JSON.parse(fs.readFileSync(file, 'utf8'));
export function main(args = process.argv.slice(2)) {
  if (!args.length || args[0] === '--help') {
    console.log('node tools/kurs-meta.mjs <id|alle> [--format quer|hoch] [--basis URL] [--kurse-dir Pfad] [--film-dir Pfad]\nZeitleiste: <Filmordner>/<id>.<format>.json. Ausgabe: <Filmordner>/meta/.');
    return [];
  }
  const opt = argumente(args), dir = opt.filmDir ? pruefeFilmordner(opt.filmDir) : filmordner();
  const ids = opt.id === 'alle' ? lies(path.join(opt.kurseDir, 'index.json')).map(k => kennung(k.id)) : [opt.id];
  if (!ids.length || new Set(ids).size !== ids.length) throw Error('Kursliste ist leer oder enthält doppelte Kennungen.');
  // Erst alle Eingaben prüfen, damit ein ungültiger Kurs keine halbe Metadatenserie hinterlässt.
  const liste = ids.map(id => {
    const K = lies(path.join(opt.kurseDir, id + '.json'));
    if (K.id !== id) throw Error('Kurskennung passt nicht zur Datei: ' + id);
    return metadaten(K, lies(path.join(dir, `${id}.${opt.format}.json`)), opt);
  });
  const ziel = pruefeFilmordner(path.join(dir, 'meta'));
  fs.mkdirSync(ziel, {recursive:true});
  for (const M of liste) {
    const name = path.join(ziel, `${M.id}.${M.format}`);
    fs.writeFileSync(name + '.json', JSON.stringify(M, null, 2) + '\n');
    fs.writeFileSync(name + '.txt', alsText(M));
    console.log(name + '.{json,txt}');
  }
  return liste;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { main(); } catch (e) { console.error('Kurs-Metadaten: ' + e.message); process.exitCode = 1; }
}
