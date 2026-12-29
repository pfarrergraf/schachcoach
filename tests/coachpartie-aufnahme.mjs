// Nimmt die Stockfish-Werte für tests/coachpartie.test.mjs auf (nicht im Gate; einmal laufen lassen, Ergebnis einchecken).
//   STOCKFISH=$(which stockfish) node tests/coachpartie-aufnahme.mjs ['Züge|Zug' …]   -> tests/coachpartie-faelle.mjs
// Die Werte schwanken von Lauf zu Lauf um einige Hundertstel; nach neuer Aufnahme die Tests prüfen.
// Jede Stellung, die urteil() (und darin widerlegung.js) rechnen lässt, wird mit Tiefe 16 gerechnet und unter
// „EPD|alle“ gespeichert; der Test spielt sie ab und bricht ab, wenn eine Stellung fehlt.
import fs from 'fs';import {Chess} from '../chess.js';import {open} from '../tools/engine.mjs';
import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {WERTE} from './coachpartie-faelle.mjs';
// schon aufgenommene Stellungen bleiben, wie sie sind (sonst verschieben neue Läufe die Werte der alten Fälle); neu gerechnet wird nur, was fehlt
const TIEFE=16,R={...WERTE},e=await open({threads:4,hash:128});
const epd=f=>f.split(' ').slice(0,4).join(' ');
const rechne=async(fen,{alle=false,multi=Co.K.MULTI}={})=>{const k=epd(fen)+'|'+(alle?'a':'');
 if(!R[k]){const n=alle?new Chess(fen).moves().length:multi,l=await e.analyse(fen,{depth:TIEFE,multi:Math.max(n,Co.K.MULTI)});R[k]=l.map(x=>({cp:x.cp,pv:x.pv.slice(0,8),depth:x.depth}))}
 return R[k]};
const D=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url)));
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
export const FAELLE=[
 {name:'englund-dxe5',pfad:'d4 e5',zug:'dxe5',baum:true},
 {name:'englund-lf4',pfad:'d4 e5',zug:'Bf4',baum:true},
 // ohne Baum: spielbar, gleich, ungenau außerhalb der drei Varianten, abgebrochene Folge (tests/coachpartie.test.mjs)
 ...['e4 e5 Nf3 Nc6|d4','e4 c5|Nc3','e4 e5|Qh5','e4 e5 Nf3 Nc6|a3'].map(a=>{const [pfad,zug]=a.split('|');return{name:a,pfad,zug,baum:false}}),
 // CO.9 (d): London 6 „Nicht im Autopilot spielen“, Variante Springer nach b4, h3 statt Sd4 (tests/coachpartie-vertiefen.test.mjs)
 {name:'autopilot-h3',pfad:'d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3 Nb4',zug:'h3',baum:false},
 ...process.argv.slice(2).map(a=>{const [pfad,zug]=a.split('|');return{name:a,pfad,zug,baum:false}}),
];
for(const F of FAELLE){const r=await Co.urteil(fen(F.pfad),F.zug,{baum:F.baum?baum:null,rechne});
 console.log(F.name,r.stufe,r.rang,r.abstand,r.bester,r.autopilot?.zug??'',r.folge?.ergebnis?.satz??'','|',r.satz)}
e.close();
fs.writeFileSync(new URL('coachpartie-faelle.mjs',import.meta.url),'// Aufgenommen mit tests/coachpartie-aufnahme.mjs (Stockfish nativ, Tiefe '+TIEFE+'). Schlüssel: EPD|a (alle Züge) oder EPD|\n'+
 'export const WERTE='+JSON.stringify(R,null,0).replace(/\],"/g,'],\n"')+';\n');
