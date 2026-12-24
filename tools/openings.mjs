// Lichess chess-openings (CC0) -> openings.json {epd:"ECO Name"}
import {Chess} from '../chess.js'; import fs from 'fs'; const o={};
for(const f of 'abcde')for(const l of fs.readFileSync(process.argv[2]+'/'+f+'.tsv','utf8').trim().split('\n').slice(1)){const [e,n,p]=l.split('\t');const c=new Chess();for(const m of p.replace(/\d+\.+\s*/g,'').split(/\s+/))c.move(m);o[c.fen().split(' ').slice(0,3).join(' ')]=e+' '+n}
fs.writeFileSync('openings.json',JSON.stringify(o));console.log(Object.keys(o).length)
