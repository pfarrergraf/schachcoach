// DL.6 Browserprüfung (nicht im Gate): Jeden Ablauf mit Ton öffnen, mitten im Reden verlassen, einen anderen öffnen und anhalten.
// Danach darf 15 s lang kein Satz, keine Aufgabe, kein Clip und kein Brettwechsel kommen (der neue ist angehalten oder wartet auf einen Zug).
// Server vorher: python3 -m http.server 9002 --bind 127.0.0.1. Aufruf: node tests/dl-lauf-sicht.mjs [Ablauf …]
// ALT=<rev>: app.js aus dieser Fassung ausliefern (Gegenprobe). PW, CHROME wie in dl-leiste-sicht.mjs. Bilder nach /tmp/dl6.
import {mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
mkdirSync('/tmp/dl6', {recursive: true});
const PORT = process.env.PORT || 9002, WARTE = +(process.env.WARTE || 15000);
const ALT = process.env.ALT ? execFileSync('git', ['show', process.env.ALT + ':app.js'], {maxBuffer: 1 << 26}).toString() : null;
const {chromium} = await import(process.env.PW || process.env.HOME + '/.npm/_npx/31e32ef8478fbf80/node_modules/playwright/index.mjs');
const b = await chromium.launch({executablePath: process.env.CHROME || process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell', args: ['--autoplay-policy=no-user-gesture-required']});

// Abläufe: Knopf, davor nötige Klicks (Abschnitt aufklappen), S: Einstellungen (Kapitel nur mit Schwarz)
const A = {
  zeig: {vor: '[data-g]', sel: '[data-zm]'}, lektion: {vor: '[data-g]', sel: '[data-l]'}, coach: {sel: '[data-cop]'}, kurs: {vor: '[data-g="#kurse"]', sel: '[data-kurs]'},
  taktik: {sel: '#tac'}, kapitel: {vor: '[data-kap]', sel: '[data-kn]', S: {es: 'b'}}, blick: {vor: '#bls', sel: '[data-bsf]'},
};
const NAMEN = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(A);

function spion(S) {
  const T = () => Math.round(performance.now()), ev = window.__ev = [];
  const mo = new MutationObserver(ms => {
    for (const m of ms) {
      const t = m.target, el = t.nodeType == 1 ? t : t.parentElement;
      if (el?.closest('#board')) { if (m.type == 'childList' || el.classList.contains('pc')) ev.push({t: T(), k: 'brett'}); continue }
      if (el?.closest('#task')) { ev.push({t: T(), k: 'aufgabe', x: document.querySelector('#task').textContent.slice(0, 90)}); continue }
      for (const n of m.addedNodes) if (n.nodeType == 1 && n.parentElement?.id == 'talk') ev.push({t: T(), k: 'satz', x: n.textContent.slice(0, 90)});
    }
  });
  addEventListener('DOMContentLoaded', () => mo.observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style']}));
  const pl = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { ev.push({t: T(), k: 'clip'}); return pl.call(this) };
  if (!localStorage.getItem('schachcoach1')) localStorage.setItem('schachcoach1', JSON.stringify({voice: true, ...S}));
}

async function oeffne(p, {vor, sel}) {
  for (const t of ['home', 'lessons', 'tactics', 'game', 'me']) {
    await p.locator(`nav [data-t=${t}]`).first().click();
    await p.waitForTimeout(500);
    if (vor && await p.locator(vor).count()) { const v = p.locator(vor).first(); await v.scrollIntoViewIfNeeded(); await v.click(); await p.locator(sel).first().waitFor({timeout: 5000}).catch(() => {}) }
    const k = p.locator(sel).first();
    if (await k.count() && await k.isVisible()) { await k.scrollIntoViewIfNeeded(); const t0 = await p.evaluate(() => performance.now()); await k.click(); return t0 }
  }
  throw new Error('nicht gefunden: ' + sel);
}

let fehler = 0;
const ok = (c, t) => { console.log(c ? 'OK  ' : 'FEHL', t); if (!c) fehler++ };
for (const n of NAMEN) {
  const nach = n == 'taktik' ? 'lektion' : 'taktik';
  const ctx = await b.newContext({viewport: {width: 412, height: 790}, serviceWorkers: 'block'});
  if (ALT) await ctx.route(/\/app\.js(\?|$)/, r => r.fulfill({body: ALT, contentType: 'text/javascript'}));
  await ctx.addInitScript(spion, A[n].S || {});
  const p = await ctx.newPage();
  p.on('pageerror', e => { console.log('PAGEERR', n, e.message); fehler++ });
  await p.goto(`http://127.0.0.1:${PORT}/`);
  await p.waitForTimeout(1500);
  const t0 = await oeffne(p, A[n]);
  // mitten im Reden: erster Satz oder Clip des Ablaufs, dann kurz weiterreden lassen
  await p.waitForFunction(t0 => __ev.some(e => e.t > t0 && (e.k == 'clip' || e.k == 'satz')), t0, {timeout: 20000}).catch(() => {});
  await p.waitForTimeout(1200);
  const vorher = await p.evaluate(t0 => __ev.filter(e => e.t > t0).map(e => e.k + (e.x ? ':' + e.x : '')), t0);
  await p.screenshot({path: `/tmp/dl6/${n}-vorher.png`});
  // verlassen (die Coach-Partie beendet beim ersten Zurück nur die Runde)
  for (let i = 0; i < 3 && await p.locator('#nav').isHidden(); i++) { await p.locator('#back').click(); await p.waitForTimeout(400) }
  await oeffne(p, A[nach]);
  await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('[data-zg=p]').click());  // den neuen anhalten
  await p.waitForTimeout(300);
  const tb = await p.evaluate(() => performance.now());
  await p.waitForTimeout(WARTE);
  const danach = await p.evaluate(tb => __ev.filter(e => e.t > tb).map(e => `${Math.round(e.t - tb)}ms ${e.k}${e.x ? ':' + e.x : ''}`), tb);
  await p.screenshot({path: `/tmp/dl6/${n}-danach.png`});
  console.log(`${n}: vor dem Verlassen ${vorher.length} Ereignisse (${vorher.filter(x => x == 'clip').length} Clips), erstes: ${vorher.find(x => x != 'clip' && x != 'brett') || '-'}`);
  for (const x of danach.slice(0, 8)) console.log('   ', x);
  ok(vorher.length > 0, `${n}: hat vor dem Verlassen geredet oder gezogen`);
  ok(!danach.length, `${n} → ${nach} (angehalten): ${WARTE / 1000} s lang nichts (${danach.length} Ereignisse)`);
  await ctx.close();
}
await b.close();
console.log(fehler ? `${fehler} Fehler` : 'fertig');
process.exit(fehler ? 1 : 0);
