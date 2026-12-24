// Nachschlagen: node tools/ask.mjs "e4 c5 Nf3"  -> was spielen 1200-1500er, was sagt Stockfish (Tiefe 14, 5 Züge)
import {Chess} from '../chess.js';import {createRequire} from 'module';import fs from 'fs';
const e=createRequire(import.meta.url)(process.env.STOCKFISH)('lite-single',l=>cb(l));let cb=()=>{};await new Promise(r=>setTimeout(r,900));const H=JSON.parse(fs.readFileSync('human.json'));
for(const a of process.argv.slice(2)){const c=new Chess();try{for(const s of a.split(/\s+/).filter(Boolean))c.move(s)}catch(z){console.log(a,'->',z.message);continue}
 const h=H[c.fen().split(' ').slice(0,4).join(' ')];console.log('##',a,'| am Zug:',c.turn(),'|',c.fen());if(h)console.log('  Menschen n='+h[0]+':',h[1].map(m=>`${m[0]} ${Math.round(m[1]*100)}% (${m[2]})`).join(', '));
 const o={};await new Promise(r=>{cb=l=>{const m=l.match(/ multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/);if(m)o[m[1]]=[m[2]+' '+m[3],m[4]];if(/^bestmove/.test(l))r()};e.processCommand('setoption name MultiPV value 5');e.processCommand('position fen '+c.fen());e.processCommand('go depth 14')});
 for(const k in o){const d=new Chess(c.fen());console.log('  SF',o[k][0].replace('cp ',''),o[k][1].split(' ').slice(0,8).map(u=>d.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san).join(' '))}}
process.exit()
