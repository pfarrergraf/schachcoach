// Nachschlagen: node tools/ask.mjs "e4 c5 Nf3"  -> was spielen 1200-1500er, was sagt Stockfish (5 Züge; nativ Tiefe 22, npm-Rückfall Tiefe 14)
// Umgebung: D=Tiefe, T=Threads (nativ, Standard 8), STOCKFISH=Pfad (siehe tools/engine.mjs)
import {Chess} from '../chess.js';import fs from 'fs';import {open,native} from './engine.mjs';
const nat=native(),e=await open({threads:+(process.env.T||8),hash:512}),H=JSON.parse(fs.readFileSync('human.json')),depth=+(process.env.D||(nat?22:14));
for(const a of process.argv.slice(2)){const c=new Chess();try{for(const s of a.split(/\s+/).filter(Boolean))c.move(s)}catch(z){console.log(a,'->',z.message);continue}
 const h=H[c.fen().split(' ').slice(0,4).join(' ')];console.log('##',a,'| am Zug:',c.turn(),'|',c.fen());if(h)console.log('  Menschen n='+h[0]+':',h[1].map(m=>`${m[0]} ${Math.round(m[1]*100)}% (${m[2]})`).join(', '));
 for(const l of await e.analyse(c.fen(),{depth,multi:5})){const d=new Chess(c.fen());console.log('  SF',Math.abs(l.cp)>9000?'mate '+(l.cp>0?'':'-')+Math.round((1e4-Math.abs(l.cp))/10):l.cp,l.pv.slice(0,8).map(u=>d.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san).join(' '))}}
e.close();process.exit()
