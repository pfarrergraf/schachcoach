// GL.4: unabhängige Rechnung zu 20 Alternativfolgen des Piloten.
// node tools/warum-gegenprobe.mjs; liest keine Werte aus warum-wert.json.
// Vier Stockfish-Prozesse mit je vier Fäden, Tiefe 20; kein Netz, keine GPU.
import fs from 'node:fs';
import os from 'node:os';
import {Chess} from '../chess.js';
import {LESSONS} from '../lessons.js';
import * as Wa from '../warum.js';
import {pool} from './engine.mjs';

const auswahl=[
 ['evans-main','haupt','c3','O-O'],
 ['evans-main','haupt','d4','Qb3'],
 ['evans-main','haupt','Qb3','e5'],
 ['evans-main','haupt','Nxc3','Ng5'],
 ['evans-main','alt1','Nbd2','Bd2'],
 ['evans-main','alt1','Nxd2','Bxd2'],
 ['evans-main','alt2','Nc3','h3'],
 ['london-main','haupt','Nbd2','Bd3'],
 ['london-main','haupt','Bh4','O-O'],
 ['london-main','haupt','Ng4','O-O'],
 ['london-main','haupt','Bxe7','Bxh7+'],
 ['london-main','alt1','O-O','Qa4'],
 ['london-main','alt2','Qh5','Nxc6'],
 ['london-main','alt2','Qxf7+','Qxh7+'],
 ['caro-vorstoss-schwarz','haupt','c6','d5'],
 ['caro-vorstoss-schwarz','haupt','c5','Bb4+'],
 ['caro-vorstoss-schwarz','haupt','cxd4','Nd7'],
 ['caro-vorstoss-schwarz','haupt','Ne7','Nc6'],
 ['caro-vorstoss-schwarz','alt2','h5','e6'],
 ['caro-vorstoss-schwarz','alt3','cxd4','Bg4'],
];
const root=new URL('../',import.meta.url),D=JSON.parse(fs.readFileSync(new URL('warum.json',root)));
const P=Wa.PILOT.map(id=>LESSONS.find(l=>l.id===id)),KA=Wa.karten(P);
const san=(fen,pv)=>{const c=new Chess(fen);return pv.map(u=>c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)};
const E=await pool(4,{exe:process.env.STOCKFISH||os.homedir()+'/.local/bin/stockfish',threads:4,hash:128});
try{
 const proben=await Promise.all(auswahl.map(async([lektion,runde,soll,m])=>{
  const k=KA.find(k=>{const p=Wa.plan(P,k.id);return p.l===lektion&&p.runde===runde&&k.soll===soll});
  if(!k)throw Error('Karte fehlt: '+[lektion,runde,soll]);
  const n=D.e[k.id].nicht.find(n=>n.m===m);if(!n)throw Error('Alternative fehlt: '+m);
  const c=new Chess(k.fen);c.move(m);const start=c.fen();
  const [vor]=await E.analyse(start,{depth:20});
  for(const z of n.f)c.move(z);const ende=c.fen();
  const [nach]=await E.analyse(ende,{depth:20});
  // Beide Werte aus Sicht des Gegners unmittelbar nach dem anderen Zug.
  const cpEnde=nach.cp*(n.f.length%2?-1:1);
  console.log(lektion,runde,soll,'stattdessen',m,':',n.f.join(' '),'· eigene PV:',san(start,vor.pv).slice(0,6).join(' '),'· cp',vor.cp,'→',cpEnde);
  return{id:k.id,lektion,runde,soll,m,f:n.f,start,ende,
   rechnung:{tiefe:vor.depth,cp:vor.cp,f:san(start,vor.pv).slice(0,10)},
   endrechnung:{tiefe:nach.depth,cp:cpEnde,f:san(ende,nach.pv).slice(0,10)}};
 }));
 // Das manuelle Gegenlesen und die Befundliste bleiben bei einer neuen Rechnung erhalten.
 const ziel=new URL('handoff/lanes/gl-warum-pruefung.json',root);
 const gelesen=fs.existsSync(ziel)?JSON.parse(fs.readFileSync(ziel)):{};
 fs.writeFileSync(ziel,JSON.stringify({...gelesen,v:1,
  datum:new Date().toISOString(),eintraege:KA.length,
  methode:'Unabhängige Stockfish-Rechnung ohne warum-wert.json: nach dem anderen Zug und am Ende seiner gespeicherten Folge jeweils Tiefe 20, vier Prozesse mit je vier Fäden. cp jeweils aus Sicht des Gegners nach dem anderen Zug. Die eigene PV darf abweichen; Unterschiede werden im Status eingeordnet. Keine Produktionswerte.',
  proben},null,2)+'\n');
}finally{E.close()}
