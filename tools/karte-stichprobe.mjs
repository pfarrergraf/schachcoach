// BE.33: feste Stichprobe der Fehlerkarten aus der Statistik (human.json, Auswahl wie judge() in app.js) mit der besten Zeile des
// Gegners nach dem Zug, für tests/be.test.mjs (das Gate rechnet nichts). Jeder STICH-te Kandidat in fester Reihenfolge.
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/karte-stichprobe.mjs
// Ausgabe tests/karte-stichprobe.json: {v, tiefe, l:[[epd, SAN, cp (nach dem Zug, Sicht des Ziehenden), pv (Zeile des Gegners, UCI)]]}
import fs from 'node:fs';
import {Chess} from '../chess.js';
import {verliert} from '../widerlegung.js';
import {pool} from './engine.mjs';

export const TIEFE = 18, STICH = 20;
const top = h => h[1].reduce((a,m)=>m[2]!=null&&(!a||m[2]>a[2])?m:a,null);
// Fehlerkandidaten wie judge() mit want: genug Partien, ausgeglichene Stellung, häufig gespielt, Abstand und Wl.verliert -> [[epd, SAN, cp]]
export function kandidaten(H) {
  const o = [];
  for (const f of Object.keys(H).sort()) {
    const h = H[f], b = top(h);
    if (h[0]<150||!b||Math.abs(b[2])>250) continue;
    for (const m of h[1]) if (m[2]!=null&&m[1]>=.06&&b[2]-m[2]>=180&&verliert(m[2])) o.push([f,m[0],m[2]]);
  }
  return o;
}
async function main() {
  const H = JSON.parse(fs.readFileSync(new URL('../human.json',import.meta.url))), K = kandidaten(H).filter((_,i)=>i%STICH==0);
  const e = await pool(16,{threads:1,hash:64});
  try {
    const l = await Promise.all(K.map(async([f,san])=>{const c = new Chess(f+' 0 1');c.move(san);const [r] = await e.analyse(c.fen(),{depth:TIEFE});
      return [f,san,-r.cp,r.pv.slice(0,10)]}));
    fs.writeFileSync(new URL('../tests/karte-stichprobe.json',import.meta.url),JSON.stringify({v:1,tiefe:TIEFE,l})+'\n');
    console.log(`${l.length} von ${kandidaten(H).length} Kandidaten`);
  } finally {e.close();}
}
if (process.argv[1]?.endsWith('karte-stichprobe.mjs')) main().catch(x=>{console.error(x.message);process.exitCode=1;});
