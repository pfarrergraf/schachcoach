// Bewertet jede Stellung der „Zeig mir“-Folgen für die Leiste neben dem Brett -> folgen-wert.json {fen:[cp aus Sicht von Weiß, Tiefe]}, Matt = ±(10000-10n).
// Nur neue Stellungen werden gerechnet, entfallene fliegen raus.  node tools/folgen-wert.mjs [Sekunden je Stellung=20]
import fs from 'fs';import {FOLGEN,bilder} from '../folgen.js';import {Chess} from '../chess.js';import {pool} from './engine.mjs';
const Z=new URL('../folgen-wert.json',import.meta.url),alt=fs.existsSync(Z)?JSON.parse(fs.readFileSync(Z)):{},time=1000*(+process.argv[2]||20),o={};
const F=[...new Set(FOLGEN.flatMap(f=>bilder(f).flatMap(b=>b.zug?[b.zug.before,b.fen]:[b.fen])))],neu=F.filter(f=>!alt[f]);
const E=neu.length?await pool(8,{threads:4,hash:1024}):null;
await Promise.all(neu.map(async f=>{const s=f.split(' ')[1]=='w'?1:-1,c=new Chess(f);if(c.isCheckmate())return alt[f]=[-s*10000,0];const[r]=await E.analyse(f,{time});alt[f]=[s*r.cp,r.depth]}));E?.close();
for(const f of F)o[f]=alt[f];fs.writeFileSync(Z,'{\n'+Object.entries(o).map(([k,v])=>`${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')+'\n}\n');console.log(F.length,'Stellungen,',neu.length,'neu, kleinste Tiefe',Math.min(...Object.values(o).map(v=>v[1]||99)));
