// Metadaten ohne Video, Engine oder Netz. Zeitleiste: <id>.<format>.json.
// node tools/kurs-meta.mjs <id|alle> [--format quer|hoch] [--basis https://…/]
//   [--kurse-dir Verzeichnis] [--film-dir Verzeichnis] [--vorschaubild]
// Ausgabe: …/schachcoach/kurse/film/meta/<id>.<format>.{json,txt}.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {merkspruch, kapitel as kursKapitel} from '../kurse.js';
import {Chess} from '../chess.js';

export const BASIS = 'https://pfarrergraf.github.io/schachcoach/';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const ID = /^[enm]-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEITE = {w:'Weiß', b:'Schwarz'};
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
    if (k !== letztesK) kapitel.push({nr:z.nr, k, t0:z.t0, ...(['w', 'b'].includes(z.falle) ? {falle:z.falle} : {})});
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

// opt.sprueche: kurse/merksprueche.json (merksatz ist dort die Kennung); opt.musterTitel: {<m-id>: Titel} für die Stichwörter.
export function metadaten(K, zeitleiste, {basis = BASIS, format = 'quer', sprueche = {}, musterTitel = {}} = {}) {
  const id = kennung(K?.id);
  formatwahl(format);
  const titel = kurzerTitel(text(K.titel, 'Titel'));
  if (!['eroeffnung', 'endspiel', 'muster'].includes(K.art)) throw Error('Kursart muss eroeffnung, endspiel oder muster sein.');
  if ((K.art !== 'muster' || K.seite != null) && !['w', 'b'].includes(K.seite)) throw Error('Kursseite muss w oder b sein.');
  const spruch = merkspruch(K, sprueche);
  if (!spruch && typeof K.merksatz === 'string' && K.merksatz.trim()) throw Error(`Merksatz ${K.merksatz}: Merkspruch fehlt in kurse/merksprueche.json.`);
  const inhalt = [satz(text(K.kurz, 'Kurzbeschreibung')), satz(text(spruch, 'Merksatz'))].join(' ');
  const base = basisadresse(basis), link = base + '#kurs=' + id;
  // Shorts zeigen keine Kapitel: Eine Kurzfassung aus zwei Teilen bekommt deshalb keine erfundenen Marken, sondern keine.
  const marken = () => { try { return kapitelmarken(zeitleiste); } catch (e) {
    if (format === 'hoch' && /Mindestens drei|zehn Sekunden/.test(e.message)) return []; throw e; } };
  const kapitel = marken().map(k => ({...k, link:link + '&zug=' + k.nr}));
  if (format === 'hoch' && zeitleiste.at(-1).t1 > 180) throw Error('Hochkantfilm ist länger als drei Minuten.');
  if (!Array.isArray(K.quellen) || !K.quellen.length) throw Error('Quellen fehlen.');
  const url = q => q.url == null ? '' : ` (${webadresse(q.url).href})`;
  // Partiebezug mit Quelle; nur Überliefertes heißt so.
  const partien = K.quellen.filter(q => q?.art === 'partie' && q.weiss && q.schwarz).map(q =>
    `${text(q.weiss, 'Weiß')} – ${text(q.schwarz, 'Schwarz')}, ${[q.ort, q.jahr].filter(x => x != null && String(x).trim()).join(' ')}`
    + `${q.ergebnis ? ', ' + text(q.ergebnis, 'Ergebnis') : ''}${q.legende === true ? ', der Überlieferung nach' : ''}${url(q)}`);
  const quellen = K.quellen.filter(q => !(q?.art === 'partie' && q.weiss && q.schwarz)).map(q => text(q?.text, 'Quellentext') + url(q));
  // Das Video nennt bei jeder Vertiefung „Link in der Beschreibung“: hier steht er, mit der Schrittnummer des ganzen Kurses.
  const teile = Array.isArray(K.teile) ? K.teile : [];
  const tiefer = teile.length ? kursKapitel(K).map((c, i) => ({...c, stufe:teile[i].stufe})).filter(c => c.tiefer) : [];
  const stufen = [...new Set(tiefer.map(c => c.stufe))].sort((a, b) => a - b);
  const stufe = Number.isInteger(K.stufe) ? `Stufe ${K.stufe}: verständlich ab ${K.stufe} Elo${stufen.length ? `, Vertiefungen für ${stufen.join(' und ')}` : ''}.` : '';
  const beschreibung = [[stufe, inhalt].filter(Boolean).join('\n'), `Hier mitspielen: ${link}`,
    ...(kapitel.length ? ['Kapitel:\n' + kapitel.map(k => `${k.zeit} ${k.falle ? `Falle (${SEITE[k.falle]} stellt sie): ` : ''}${k.k} — ${k.link}`).join('\n')] : []),
    ...(tiefer.length ? ['Vertiefungen:\n' + tiefer.map(c => `Stufe ${c.stufe}: ${c.k} — ${link}&zug=${c.nr}`).join('\n')] : []),
    ...(partien.length ? ['Partien:\n' + partien.map(q => '- ' + q).join('\n')] : []),
    ...(quellen.length ? ['Quellen:\n' + quellen.map(q => '- ' + q).join('\n')] : []),
    'Die Stimme kommt aus dem Rechner (Qwen3-TTS, Stimme B).'].join('\n\n');
  const muster = [...new Set(Object.values(musterTitel).filter(t => typeof t === 'string' && t.trim()).map(t => t.trim()))];
  const stichwoerter = [...new Set(['Schach', 'Schachkurs', {eroeffnung:'Schacheröffnung', endspiel:'Schachendspiel', muster:'Schachmuster'}[K.art],
    text(K.gruppe, 'Gruppe'), ...(K.seite ? [SEITE[K.seite]] : []), ...muster])];
  return {id, format, titel, beschreibung, stichwoerter, dateiname:`${id}.${format}.mp4`, kapitel};
}

export function alsText(M) {
  return `${M.titel}\n\n${M.beschreibung}\n\nStichwörter: ${M.stichwoerter.join(', ')}\nDateiname: ${M.dateiname}\n${M.vorschaubild ? `Vorschaubild: ${M.vorschaubild}\n` : ''}`;
}

const xml = s => String(s).replace(/[&<>"']/gu, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'}[c]));
// Wortumbruch ohne fremde Schriften oder Grafikbibliotheken. Überlange Wörter teilen wir ebenfalls.
function titelzeilen(titel) {
  const zeilen = [];
  for (const wort of titel.split(' ').flatMap(w => w.match(/.{1,19}/gu))) {
    if (zeilen.length && zeilen.at(-1).length + 1 + wort.length <= 19) zeilen[zeilen.length - 1] += ' ' + wort;
    else zeilen.push(wort);
  }
  return zeilen;
}
// Eigenständiges SVG mit eingebetteten Repo-Figuren; keine Schrift- oder Bildabrufe.
// Die Startstellung kommt aus dem ersten Kernbild, genau wie im Film (auch bei teilweisem Neustart).
export function vorschaubild(K, {fen = K.fen} = {}) {
  const titel = kurzerTitel(text(K.titel, 'Titel')), zeilen = titelzeilen(titel);
  const brett = new Chess(fen).board(), schwarz = K.seite === 'b', figuren = new Map(), felder = [];
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const rank = schwarz ? 7 - r : r, file = schwarz ? 7 - f : f;
    const x = 48 + f * 70, y = 80 + r * 70, figur = brett[rank][file];
    felder.push(`<rect x="${x}" y="${y}" width="70" height="70" fill="${(rank + file) % 2 ? '#749080' : '#e8e7d5'}"/>`);
    if (!figur) continue;
    const name = figur.color + figur.type.toUpperCase();
    if (!figuren.has(name)) figuren.set(name, fs.readFileSync(path.join(ROOT, 'pieces', name + '.svg'), 'utf8'));
    const bild = figuren.get(name).replace(/<svg\b([^>]*)>/u, (_, attr) =>
      `<svg x="${x}" y="${y}" width="70" height="70" fill="#000"${attr.replace(/\s(?:x|y|width|height)="[^"]*"/gu, '')}>`);
    felder.push(`<g data-square="${figur.square}">${bild}</g>`);
  }
  // Konservative Glyphenbreiten halten auch lange Wörter im rechten Textbereich.
  const breite = s => [...s].reduce((n, c) => n + (/[iljtfr .,!:;'|]/u.test(c) ? .4 : /[mwMW@]/u.test(c) ? 1.1 : /[A-ZÄÖÜ]/u.test(c) ? .9 : .75), 0);
  const schrift = Math.min(54, Math.floor(536 / Math.max(...zeilen.map(breite))));
  const art = {eroeffnung:'Eröffnung', endspiel:'Endspiel', muster:'Muster'}[K.art] || 'Schachkurs';
  const stufe = Number.isInteger(K.stufe) ? ` · ab Stufe ${K.stufe}` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720" role="img" aria-labelledby="titel">
<title id="titel">${xml(titel)}</title><rect width="1280" height="720" fill="#101418"/>
<g font-family="DejaVu Sans, sans-serif" fill="#f4f5f6">
<text x="48" y="46" font-size="24" fill="#9ec1ff">Schachcoach · Meisterkurs</text>
${felder.join('\n')}
<text x="672" y="128" font-size="25" fill="#9ec1ff">${xml(art + stufe)}</text>
<g data-titel="true" font-size="${schrift}" font-weight="700">${zeilen.map((z, i) => `<text x="672" y="${232 + i * 66}">${xml(z)}</text>`).join('')}</g>
<text x="672" y="610" font-size="27" fill="#9ec1ff">Verstehen. Mitspielen. Üben.</text>
<text x="672" y="652" font-size="22" fill="#bbc6cf">Link zum Kurs in der Beschreibung</text>
</g></svg>\n`;
}

export function vorschaubildPNG(svg) {
  // ffmpeg ist bereits Teil der Filmpipeline. Nur CPU, ein Bild, keine Server oder Browserprofile.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kf-vorschau-'));
  try {
    const datei = path.join(tmp, 'bild.svg');
    fs.writeFileSync(datei, svg);
    return execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-c:v', 'librsvg', '-i', datei,
      '-frames:v', '1', '-threads', '1', '-f', 'image2pipe', '-c:v', 'png', 'pipe:1'], {maxBuffer:16 << 20});
  } finally { fs.rmSync(tmp, {recursive:true, force:true}); }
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
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--vorschaubild') { opt.vorschau = true; continue; }
    const key = namen[arg], value = rest[++i];
    if (!key || !value || value.startsWith('--')) throw Error('Unbekannte oder unvollständige Option: ' + arg);
    opt[key] = value;
  }
  formatwahl(opt.format);
  basisadresse(opt.basis);
  return {id, ...opt};
}
const lies = file => JSON.parse(fs.readFileSync(file, 'utf8'));
export async function main(args = process.argv.slice(2)) {
  // Erst hier laden: kurs-film.mjs importiert selbst aus dieser Datei.
  const {kursdaten, kursbilder} = await import('./kurs-film.mjs');
  if (!args.length || args[0] === '--help') {
    console.log('node tools/kurs-meta.mjs <id|alle> [--format quer|hoch] [--basis URL] [--kurse-dir Pfad] [--film-dir Pfad] [--vorschaubild]\nZeitleiste: <Filmordner>/<id>.<format>.json. Ausgabe: <Filmordner>/meta/. Vorschaubild: SVG und PNG in 1280×720.');
    return [];
  }
  const opt = argumente(args), dir = opt.filmDir ? pruefeFilmordner(opt.filmDir) : filmordner();
  const ids = opt.id === 'alle' ? lies(path.join(opt.kurseDir, 'index.json')).map(k => kennung(k.id)) : [opt.id];
  if (!ids.length || new Set(ids).size !== ids.length) throw Error('Kursliste ist leer oder enthält doppelte Kennungen.');
  // Erst alle Eingaben prüfen, damit ein ungültiger Kurs keine halbe Metadatenserie hinterlässt.
  const vorschauen = new Map();
  const liste = ids.map(id => {
    const K = lies(path.join(opt.kurseDir, id + '.json'));
    if (K.id !== id) throw Error('Kurskennung passt nicht zur Datei: ' + id);
    const daten = kursdaten(K, opt.kurseDir);
    const M = metadaten(K, lies(path.join(dir, `${id}.${opt.format}.json`)), {...opt, ...daten});
    if (opt.vorschau) {
      const W = lies(path.join(opt.kurseDir, id + '.wert.json'));
      const fen = kursbilder(K, W, daten)[0]?.fen;
      if (!fen) throw Error('Keine Kursstellung für das Vorschaubild: ' + id);
      vorschauen.set(id, vorschaubild(K, {fen}));
      M.vorschaubild = `${id}.${opt.format}.png`;
    }
    return M;
  });
  const pngs = new Map();
  for (const [id, svg] of vorschauen) pngs.set(id, vorschaubildPNG(svg));
  const ziel = pruefeFilmordner(path.join(dir, 'meta'));
  fs.mkdirSync(ziel, {recursive:true});
  for (const M of liste) {
    const name = path.join(ziel, `${M.id}.${M.format}`);
    fs.writeFileSync(name + '.json', JSON.stringify(M, null, 2) + '\n');
    fs.writeFileSync(name + '.txt', alsText(M));
    if (opt.vorschau) {
      fs.writeFileSync(name + '.svg', vorschauen.get(M.id));
      fs.writeFileSync(name + '.png', pngs.get(M.id));
    }
    console.log(name + '.{json,txt}');
  }
  return liste;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(e => { console.error('Kurs-Metadaten: ' + e.message); process.exitCode = 1; });
}
