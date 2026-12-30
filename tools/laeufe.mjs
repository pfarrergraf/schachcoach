// DL.6: Findet in app.js Abläufe, die nach einem await das globale alive() prüfen.
// alive gehört dem Lauf, der zuletzt mit start() begonnen hat. Wer nach einem await alive() ruft,
// prüft also den Lauf der neuen Seite, und der alte redet weiter. Richtig: am Anfang festhalten (const a=alive) und a() rufen.
// Aufruf: node tools/laeufe.mjs [datei]  → listet die Stellen (Zeile, Funktion)
import {readFileSync} from 'node:fs';

const KW = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await', 'instanceof']);
const KEIN_FN = new Set(['if', 'for', 'while', 'switch', 'catch', 'with', 'function']);

// Zeichenketten, Kommentare, Regex und Text in Template-Literalen durch Leerzeichen ersetzen (Länge bleibt gleich)
export function maske(s) {
  const o = s.split('');
  const leer = (a, b) => { for (let k = a; k < b; k++) if (o[k] != '\n') o[k] = ' ' };
  let i = 0, prev = '';
  const tpl = [];  // Klammertiefe je offenem ${
  let tiefe = 0;
  const regexDarf = () => !prev || /[(,=:\[!&|?{};+\-*%<>~^]$/.test(prev) || KW.has(prev);
  while (i < s.length) {
    const c = s[i], d = s[i + 1];
    if (c == '/' && d == '/') { const e = s.indexOf('\n', i); const j = e < 0 ? s.length : e; leer(i, j); i = j; continue }
    if (c == '/' && d == '*') { const j = s.indexOf('*/', i + 2) + 2; leer(i, j); i = j; continue }
    if (c == '"' || c == "'") { let j = i + 1; while (s[j] != c) { if (s[j] == '\\') j++; j++ } leer(i + 1, j); i = j + 1; prev = 'str'; continue }
    if (c == '`' || (c == '}' && tpl.length && tpl.at(-1) == tiefe)) {
      if (c == '}') tpl.pop();
      let j = i + 1;
      for (;;) {
        if (s[j] == '\\') { j += 2; continue }
        if (s[j] == '`') { leer(i + 1, j); i = j + 1; prev = 'str'; break }
        if (s[j] == '$' && s[j + 1] == '{') { leer(i + 1, j); tpl.push(tiefe); i = j + 2; prev = '{'; break }
        j++;
      }
      continue;
    }
    if (c == '/' && regexDarf()) {
      let j = i + 1, kl = false;
      while (s[j] != '/' || kl) { if (s[j] == '\\') j++; else if (s[j] == '[') kl = true; else if (s[j] == ']') kl = false; j++ }
      j++; while (/[a-z]/i.test(s[j])) j++;
      leer(i + 1, j - 1); i = j; prev = 're'; continue;
    }
    if ((c == '+' || c == '-') && d == c) { prev = 'x'; i += 2; continue }  // x++ / n-- : danach teilt /
    if (c == '{') tiefe++;
    if (c == '}') tiefe--;
    if (/\s/.test(c)) { i++; continue }
    if (/[\w$]/.test(c)) { let j = i; while (/[\w$]/.test(s[j])) j++; prev = s.slice(i, j); i = j; continue }
    prev = c; i++;
  }
  return o.join('');
}

const pass = (m, i, a, b) => { let t = 0; for (let j = i; j < m.length; j++) { if (m[j] == a) t++; else if (m[j] == b && --t == 0) return j } return -1 };
// Ende eines Ausdrucks-Körpers (Pfeilfunktion ohne Klammern)
const ausdruckEnde = (m, i) => { let t = 0; for (let j = i; j < m.length; j++) { const c = m[j]; if ('([{'.includes(c)) t++; else if (')]}'.includes(c)) { if (t == 0) return j; t-- } else if ((c == ',' || c == ';') && t == 0) return j } return m.length };

// Alle Funktionen: {async, name, kopf, von, bis} (von/bis: Körper ohne Klammern)
export function funktionen(m) {
  const F = [];
  const re = /\bfunction\b|=>|\b([\w$]+)\s*\(/g;
  let x;
  while ((x = re.exec(m))) {
    const i = x.index;
    const vor = m.slice(Math.max(0, i - 40), i);
    if (x[0] == '=>') {
      // Parameter davor: (…) oder ein Name
      let k = i - 1; while (/\s/.test(m[k])) k--;
      let pa;
      if (m[k] == ')') { let t = 0; for (pa = k; pa >= 0; pa--) { if (m[pa] == ')') t++; else if (m[pa] == '(' && --t == 0) break } }
      else { pa = k; while (/[\w$]/.test(m[pa - 1])) pa--; }
      const asy = /\basync\s*$/.test(m.slice(Math.max(0, pa - 8), pa));
      let b = i + 2; while (/\s/.test(m[b])) b++;
      if (m[b] == '{') F.push({async: asy, kopf: asy ? pa - 6 : pa, von: b + 1, bis: pass(m, b, '{', '}'), name: name(m, pa)});
      else F.push({async: asy, kopf: asy ? pa - 6 : pa, von: b, bis: ausdruckEnde(m, b), name: name(m, pa), ausdruck: true});
      continue;
    }
    if (x[0] == 'function') {
      const p = m.indexOf('(', i), q = pass(m, p, '(', ')'), b = m.indexOf('{', q);
      const asy = /\basync\s*$/.test(vor);
      const nm = m.slice(i + 8, p).trim() || name(m, i - (asy ? 6 : 0));
      F.push({async: asy, kopf: i, von: b + 1, bis: pass(m, b, '{', '}'), name: nm});
      continue;
    }
    // Methode: name(…){ – kein Schlüsselwort, nach ) direkt {
    const nm = x[1];
    if (KEIN_FN.has(nm) || nm == 'async' || KW.has(nm) || /\bfunction\s*\*?\s*$/.test(vor)) continue;
    const p = i + x[0].length - 1, q = pass(m, p, '(', ')');
    if (q < 0) continue;
    let b = q + 1; while (/\s/.test(m[b])) b++;
    if (m[b] != '{') continue;
    let v = i - 1; while (/\s/.test(m[v])) v--;
    if (m[v] == '.' ) continue;
    const asy = /\basync\s*$/.test(vor);
    F.push({async: asy, kopf: i, von: b + 1, bis: pass(m, b, '{', '}'), name: nm});
  }
  return F.filter(f => f.bis > f.von);
}
function name(m, i) {
  const v = m.slice(Math.max(0, i - 60), i).match(/([\w$]+)\s*[=:]\s*(?:async\s*)?$/);
  return v ? v[1] : '(anonym)';
}

const zeile = (s, i) => s.slice(0, i).split('\n').length;

// Stellen: alive() im eigenen Körper einer async-Funktion, die selbst await enthält,
// oder in einer darin geschachtelten gewöhnlichen Funktion (läuft zu unbekannter Zeit). Auch alive als Wert
// (weitergereicht oder erst nach einem await festgehalten); erlaubt: const a=alive ganz oben vor dem ersten await, a===alive.
// Eine async-Funktion in einer, die schon festhält, hält nicht neu fest.
export function stellen(src) {
  const m = maske(src), F = funktionen(m), out = [];
  for (const f of F.filter(f => f.async)) {
    const innen = F.filter(g => g !== f && g.von >= f.von && g.bis <= f.bis);
    const asyncInnen = innen.filter(g => g.async);
    const eigen = j => !asyncInnen.some(g => j >= g.kopf && j <= g.bis);
    const syncIn = j => innen.some(g => !g.async && j >= g.kopf && j <= g.bis && !asyncInnen.some(h => g.kopf >= h.kopf && g.bis <= h.bis));
    let erstes = -1;
    for (const a of m.slice(f.von, f.bis).matchAll(/\bawait\b/g)) { const j = f.von + a.index; if (eigen(j) && !syncIn(j)) { erstes = j; break } }
    const tiefe0 = j => { let t = 0; for (let k = f.von; k < j; k++) { if ('{(['.includes(m[k])) t++; else if ('})]'.includes(m[k])) t-- } return t == 0 };
    for (const a of m.slice(f.von, f.bis).matchAll(/(?<![\w$.])alive(?![\w$])/g)) {
      const j = f.von + a.index, vor = m.slice(Math.max(0, j - 4), j), nach = m.slice(j + 5, j + 9);
      if (!eigen(j)) continue;
      if (/^\s*:/.test(nach) || /[!=]==\s*$/.test(vor) || /^\s*[!=]==/.test(nach)) continue;  // Schlüssel, Vergleich mit dem laufenden
      const art = nach.startsWith('()') ? 'ruf' : /[^=!<>]=\s*$/.test(vor) ? 'halt' : 'wert';
      // festhalten nur ganz oben im Körper vor dem ersten await; Aufruf auch vor dem ersten await nicht (Schleife)
      if (art == 'halt' && !syncIn(j) && (erstes < 0 || j < erstes) && tiefe0(j)) {
        // eine innere async-Funktion hält nicht neu fest, sie nimmt den Lauf der äußeren (die kann schon nach einem await stehen)
        if (F.some(g => g.async && g !== f && g.von < f.kopf && g.bis >= f.bis && /^\s*const [\w$]+=alive[;,]/.test(m.slice(g.von, g.von + 40))))
          out.push({zeile: zeile(src, j), fn: f.name, pos: j, kopf: f.kopf, von: f.von, inSync: false, art: 'neu'});
        continue;
      }
      if (syncIn(j) || erstes >= 0) out.push({zeile: zeile(src, j), fn: f.name, pos: j, kopf: f.kopf, von: f.von, inSync: syncIn(j), art});
    }
  }
  return out;
}

if (import.meta.url == `file://${process.argv[1]}`) {
  const s = stellen(readFileSync(process.argv[2] || 'app.js', 'utf8'));
  for (const x of s) console.log(`${x.zeile}\t${x.fn}\t${x.art}${x.inSync ? '\t(in innerer Funktion)' : ''}`);
  console.log(s.length + ' Stellen');
}
