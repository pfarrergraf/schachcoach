// Folgen eines Kapitels: übernimmt Drehbücher aus tools/filme.mjs und rechnet die Bewertungen für die Leiste (auch für die eigenen Folgen in kapitel/<id>.js).
// node tools/kapitel-folgen.mjs vorstoss   (WSL2, nativer Stockfish; rechnet nur Fehlendes) -> kapitel/<id>-folgen.json {folgen, wert:{fen:[cp Weiß]}}
import fs from 'fs';import {Chess} from '../chess.js';import {FILME,WERT} from './filme.mjs';import {FOLGEN,bilder} from '../folgen.js';
const id=process.argv[2]||'vorstoss',datei=`kapitel/${id}-folgen.json`,{KAPITEL:K}=await import('../kapitel/'+id+'.js'),alt=fs.existsSync(datei)?JSON.parse(fs.readFileSync(datei)).wert:{};
const eigen=new Set(K.folgen.map(f=>f.id)),da=new Set(FOLGEN.map(f=>f.id)),folgen=K.stationen.flatMap(s=>s.folgen).filter(i=>!eigen.has(i)&&!da.has(i)).map(i=>{const{titel,kurz,side,teile}=FILME.find(f=>f.id==i);return{id:i,side,titel,kurz,teile}});
const fens=[...new Set([...folgen,...K.folgen].flatMap(F=>bilder(F).flatMap(b=>[b.fen,...(b.zug?[b.zug.before]:[])])))],wert={};for(const f of fens){const w=WERT[f]||alt[f];if(w)wert[f]=[w[0]]}
const neu=fens.filter(f=>!wert[f]);if(neu.length){const{pool}=await import('./engine.mjs'),E=await pool(16,{threads:1,hash:128});await Promise.all(neu.map(async f=>{const c=new Chess(f),s=c.turn()=='w'?1:-1;wert[f]=[c.isCheckmate()?-s*1e4:c.isGameOver()?0:s*(await E.analyse(f,{time:2500}))[0].cp]}));E.close()}
fs.writeFileSync(datei,JSON.stringify({folgen,wert}));console.log(folgen.length,'Folgen,',fens.length,'Stellungen,',neu.length,'neu,',fs.statSync(datei).size/1e3|0,'kB');
