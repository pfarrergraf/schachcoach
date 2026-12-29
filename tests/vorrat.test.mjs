import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';
import * as Vr from '../vorrat.js';
const H=JSON.parse(fs.readFileSync(new URL('../human.json',import.meta.url)));
const fenNach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};
const E=s=>Vr.epd(fenNach(s));

// Kleines Paket von Hand: Londoner System bis 2.Lf4 bzw. Englund-Gambit 1...e5 2.dxe5
const P={v:1,id:'probe',name:'Londoner System',seite:'w',erzeugt:'2026-12-29',sf:{tiefe:24,schluessel:30,multi:3},k:{
 [E('')]:{e:[20,24],p:1644008,z:[{m:'d4',k:'b',d:0,t:24,rep:1,f:'d5 Bf4'},{m:'e4',k:'g',d:5,t:24,a:.6442,n:1059000},{m:'Nf3',k:'g',d:8,t:24}]},
 [E('d4')]:{n:'Damenbauernspiel',e:[20,24],p:400000,z:[{m:'d5',k:'b',d:0,t:24,a:.511,n:204400,f:'Bf4'},{m:'Nf6',k:'b',d:0,t:24,a:.116,n:46400},
  {m:'e5',k:'f',d:150,t:30,a:.084,n:33600,f:'dxe5 Nc6 Nf3',r:'Das Gambit bringt Schwarz keinen Ersatz für den Bauern.',fa:'Englund-Gambit'},{m:'g5',k:'f',d:180,t:24}]},
 [E('d4 d5')]:{e:[25,24],z:[{m:'Bf4',k:'b',d:0,t:24,rep:1,f:'Nf6 e3'},{m:'c4',k:'g',d:3,t:24},{m:'Bg5',k:'s',d:30,t:24,f:'h6 Bh4',r:'Der Läufer wird sofort angegriffen.'},{m:'e4',k:'f',d:210,t:24,a:.03,n:900,f:'dxe4',r:'Der Bauer e4 geht verloren.'}]},
 [E('d4 Nf6')]:{e:[22,24],z:[{m:'c4',k:'b',d:0,t:24},{m:'Bf4',k:'g',d:6,t:24,rep:1}]},
 [E('d4 Nf6 Bf4')]:{e:[16,24],z:[{m:'d5',k:'b',d:0,t:24,a:.4,n:4000}]},
 [E('d4 Nf6 Bf4 d5')]:{e:[18,24],z:[{m:'e3',k:'b',d:0,t:24,rep:1}]},
 [E('d4 e5')]:{n:'Englund-Gambit',e:[170,30],z:[{m:'dxe5',k:'b',d:0,t:30,rep:1,f:'Nc6 Nf3 Qe7'}]},
 [E('d4 d5 Bf4')]:{e:[24,24],z:[{m:'Nf6',k:'b',d:0,t:24}]}}};

test('EPD wie human.json, auch mit en passant; Schwellen wie warum.js und repertoire.json',()=>{
 assert.equal(Vr.epd(fenNach('e4')),'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -');
 for(const z of['e4 c6 e5 d5','e4 e6 e5 d5','e4 d5 exd5 e5']){const k=E(z);assert.notEqual(k.split(' ')[3],'-',z);assert.ok(H[k],z+' fehlt in human.json')}
 assert.equal(Vr.epd(Vr.epd(fenNach('d4'))),Vr.epd(fenNach('d4')));
 const R=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url)));
 assert.equal(Vr.K.FEHLER_CP,R.sf.fehler);assert.equal(Vr.K.SPIELBAR_CP,50);assert.equal(Vr.K.GLEICH_CP,15);assert.equal(Vr.K.ANTEIL_MIN,.02);
 assert.deepEqual([0,14,15,49,50,149,150,900].map(Vr.art),['b','g','s','s','u','u','f','f'])});

test('Paket laden: einmal je Sitzung, Fehler werden nicht gemerkt, falsches Format abgelehnt',async()=>{
 let n=0;const holen=u=>{n++;assert.equal(u,'vorrat/probe.json');return Promise.resolve({ok:true,json:async()=>P})};
 Vr.vergiss();assert.equal(await Vr.lade('probe',{holen}),P);assert.equal(await Vr.lade('probe',{holen}),P);assert.equal(n,1);
 Vr.vergiss('probe');await assert.rejects(Vr.lade('probe',{holen:()=>({ok:false,status:404})}),/404/);
 assert.equal(await Vr.lade('probe',{holen}),P);assert.equal(n,2);
 Vr.vergiss();await assert.rejects(Vr.lade('probe',{holen:async()=>({ok:true,json:async()=>({v:2,k:{}})})}),/Format/);
 await assert.rejects(Vr.lade('../geheim',{holen}),/Ungültig/);Vr.vergiss()});

test('Stellung abfragen mit FEN oder EPD: Name, Bewertung mit Tiefe, eigene Seite',()=>{
 const S=Vr.stellung(P,fenNach('d4'));assert.equal(S.n,'Damenbauernspiel');assert.deepEqual(S.e,[20,24]);assert.equal(S.am,'b');assert.equal(S.eigen,false);
 assert.deepEqual(Vr.stellung(P,E('d4')),S);assert.equal(Vr.stellung(P,fenNach('')).eigen,true);
 assert.equal(Vr.stellung(P,fenNach('e4 e5')),null);assert.equal(Vr.name(P,fenNach('d4 e5')),'Englund-Gambit');assert.equal(Vr.name(P,fenNach('d4 d5')),null)});

test('Zug einordnen: bester, gleich gut, spielbar, häufiger Fehler; unbekannt gibt null',()=>{
 const f=fenNach('d4 d5');
 const b=Vr.einordnen(P,f,'Bf4');assert.equal(b.k,'b');assert.equal(b.art,'bester Zug');assert.deepEqual(b.f,['Nf6','e3']);
 assert.equal(Vr.einordnen(P,f,'c4').art,'gleich gut');
 const s=Vr.einordnen(P,f,'c1g5');assert.equal(s.m,'Bg5');assert.equal(s.k,'s');assert.equal(s.d,30);assert.match(s.r,/angegriffen/);
 const x=Vr.einordnen(P,f,'e4');assert.equal(x.k,'f');assert.equal(x.n,900);assert.deepEqual(x.f,['dxe4']);
 assert.equal(Vr.einordnen(P,f,'Nc3'),null,'nicht im Vorrat: Browser rechnet');assert.equal(Vr.einordnen(P,f,'Ke3'),null,'illegal');
 assert.equal(Vr.einordnen(P,fenNach('e4'),'e5'),null,'Stellung nicht im Vorrat');
 const g=Vr.einordnen(P,fenNach('d4'),'e5');assert.equal(g.fa,'Englund-Gambit');assert.equal(g.t,30);
 assert.deepEqual(Vr.einordnen(P,fenNach('d4'),'Nf6').f,['Bf4','d5','e3'],'ohne f: Folge aus dem Baum, eigene Stellung mit dem Repertoirezug, nicht dem besten');
 assert.deepEqual(Vr.weg(P,fenNach(''),'d4'),['d5','Bf4','Nf6','e3'],'Zugumstellung in den Knoten nach 1...Sf6 2.Lf4 d5');assert.deepEqual(Vr.weg(P,fenNach(''),'d4',2),['d5','Bf4']);assert.deepEqual(Vr.weg(P,fenNach(''),'Ke2'),[])});

test('Gegnerzug nach Häufigkeit: Gewicht nach Partien, fester Zufall, ohne Beleg der beste Zug',()=>{
 const f=fenNach('d4'),sum=204400+46400+33600,at=x=>()=>x/sum;
 assert.equal(Vr.ziehe(P,f,at(0)).m,'d5');assert.equal(Vr.ziehe(P,f,at(204399)).m,'d5');assert.equal(Vr.ziehe(P,f,at(204400)).m,'Nf6');
 assert.equal(Vr.ziehe(P,f,at(sum-1)).m,'e5');assert.equal(Vr.ziehe(P,f,()=>.9999,{ohneFehler:true}).m,'Nf6');
 const z={};for(let i=0;i<1000;i++){const m=Vr.ziehe(P,f,()=>i/1000).m;z[m]=(z[m]||0)+1}
 assert.ok(!z.g5,'Zug ohne Beleg wird nie gezogen');assert.ok(Math.abs(z.d5/1000-204400/sum)<.01);
 assert.equal(Vr.ziehe(P,fenNach('d4 d5 Bf4'),()=>.5).m,'Nf6','ohne Anteil: bester Zug');assert.equal(Vr.ziehe(P,fenNach('e4'),()=>.5),null)});

test('Weiter im Baum: nach eigenen Zügen nur der Repertoirezug, nach Gegnerzügen jeder mit Anteil, beste Verteidigung oder Falle',()=>{
 assert.deepEqual(Vr.weiter(P,fenNach('')).map(z=>z.m),['d4']);
 assert.deepEqual(Vr.weiter(P,fenNach('d4')).map(z=>z.m),['d5','Nf6','e5']);
 assert.equal(Vr.weiter(P,fenNach('d4'))[0].fen,E('d4 d5'));
 assert.deepEqual(Vr.weiter(P,fenNach('d4 Nf6')).map(z=>z.m),['Bf4'],'Repertoirezug statt bestem');assert.equal(Vr.folgezug(P,fenNach('d4 Nf6')).m,'Bf4');assert.equal(Vr.bester(P,fenNach('d4 Nf6')).m,'c4');assert.deepEqual(Vr.bester(P,fenNach('d4 d5')).m,'Bf4')});

test('Grenzen: vorrat.js ist rein (nur chess.js), keine Oberfläche, kein Netz außer dem übergebenen Abruf',()=>{
 const q=fs.readFileSync(new URL('../vorrat.js',import.meta.url),'utf8').split('\n').filter(l=>!l.startsWith('//')).join('\n');
 assert.deepEqual([...q.matchAll(/from '([^']+)'/g)].map(x=>x[1]),['./chess.js']);
 for(const w of[/document\./,/localStorage/,/indexedDB/,/Worker\(/,/stockfish/i])assert.doesNotMatch(q,w)});
