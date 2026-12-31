// GG.4: Bewertungen für die eigenen Folgen des Kapitels goering (Ersatz für tools/kapitel-folgen.mjs: keine Drehbücher aus tools/filme.mjs, höchstens 12 Fäden).
// STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/goering-folgen.mjs   (WSL2; rechnet nur Fehlendes) -> kapitel/goering-folgen.json {folgen:[], wert:{fen:[cp Weiß]}}
import fs from 'fs';import {Chess} from '../chess.js';import * as Kp from '../kapitel.js';import {bilder} from '../folgen.js';import {KAPITEL as K} from '../kapitel/goering.js';
const datei='kapitel/goering-folgen.json',alt=fs.existsSync(datei)?JSON.parse(fs.readFileSync(datei)).wert:{};
const fens=[...new Set(K.folgen.flatMap(F=>bilder(F).flatMap(b=>[b.fen,...(b.zug?[b.zug.before]:[])])))],wert={};for(const f of fens)if(alt[f])wert[f]=alt[f];for(const f of Kp.ortFens(Kp.lade(K,JSON.parse(fs.readFileSync('kapitel/goering.json')))))if(alt[f])wert[f]=alt[f];   // GE.6: Werte der Folgen je Ort (tools/kapitel-orte.mjs) bleiben
const neu=fens.filter(f=>!wert[f]);if(neu.length){const{pool}=await import('./engine.mjs'),E=await pool(Math.min(12,neu.length),{threads:1,hash:128});
 await Promise.all(neu.map(async f=>{const c=new Chess(f),s=c.turn()=='w'?1:-1;wert[f]=[c.isCheckmate()?-s*1e4:c.isGameOver()?0:s*(await E.analyse(f,{time:2500}))[0].cp]}));E.close()}
fs.writeFileSync(datei,JSON.stringify({folgen:[],wert}));console.log(K.folgen.length,'Folgen,',fens.length,'Stellungen,',neu.length,'neu,',fs.statSync(datei).size/1e3|0,'kB');
