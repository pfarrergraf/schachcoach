// GG.1: Göring-Partien aus den Lichess-Rohdaten ziehen (ohne Netz, ohne Engine).
//   node tools/goering-roh.mjs [pgn.zst] [ziel.jsonl]
// Liest $HOME/.local/share/schachcoach/roh/lichess_head.pgn.zst als Strom (zstdcat) und schreibt jede gewertete Partie,
// die mit 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3 beginnt, als eine Zeile {we, se, tc, r, z:'SAN …'} (höchstens 80 Halbzüge)
// nach $HOME/.local/share/schachcoach/goering/arbeit/roh-goering.jsonl. Gezählt wird später in tools/goering-baum.mjs.
import {spawn} from 'node:child_process';import {createInterface} from 'node:readline';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';

const H = os.homedir(), quelle = process.argv[2] || path.join(H, '.local/share/schachcoach/roh/lichess_head.pgn.zst');
const ziel = process.argv[3] || path.join(H, '.local/share/schachcoach/goering/arbeit/roh-goering.jsonl');
export const KERN = 'e4 e5 Nf3 Nc6 d4 exd4 c3';
export const zuege = text => text.replace(/\{[^}]*\}/g, ' ').replace(/\d+\.(\.\.)?/g, ' ').replace(/[?!]+/g, ' ')
  .split(/\s+/).filter(t => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t));

if (import.meta.url === `file://${process.argv[1]}`) {
  const z = spawn('zstdcat', [quelle], {stdio: ['ignore', 'pipe', 'inherit']});
  const out = fs.createWriteStream(ziel + '.teil');
  let kopf = {}, partien = 0, treffer = 0;
  for await (const l of createInterface({input: z.stdout, crlfDelay: Infinity})) {
    if (l[0] === '[') { const m = l.match(/^\[(\w+) "(.*)"\]$/); if (m) kopf[m[1]] = m[2]; continue; }
    if (!l.startsWith('1. ')) continue;
    partien++;
    if (l.includes('4. c3') && l.includes('3... exd4') && /^Rated/.test(kopf.Event || '')) {
      const t = zuege(l);
      if (t.slice(0, 7).join(' ') === KERN) {
        out.write(JSON.stringify({we: +kopf.WhiteElo, se: +kopf.BlackElo, tc: kopf.TimeControl, r: kopf.Result, z: t.slice(0, 80).join(' ')}) + '\n');
        treffer++;
      }
    }
    kopf = {};
  }
  await new Promise(r => out.end(r));
  fs.renameSync(ziel + '.teil', ziel);
  console.log(JSON.stringify({quelle, partien, treffer, ziel}));
}
