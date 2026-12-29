// KZ.5 Partie gegen den Anfänger-Gegner (spielen in kinder/lauf.js) mit gespielter Bühne. Nur erfundene Stellungen („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';
import * as L from '../kinder/lauf.js';import * as K from '../kinder/ansicht.js';import * as G from '../kinder/gegner.js';import * as Zu from '../zugang.js';
import {Chess} from '../chess.js';
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
const T=k8=>({k8}),S={STUFEN:[{id:0,titel:T('Die Figuren'),themen:['turm']},{id:1,titel:T('Schach'),themen:['schach']},{id:2,titel:T('Nichts verschenken'),themen:['wert']}],lektionen:()=>[]};
const STAND=(o={})=>JSON.stringify({v:1,einstieg:'nein',pruefung:null,stufe:0,fertig:{},...o});
const P=L.PSATZ,KN=L.PKNOPF;

// Bühne: zuege der Reihe nach: {san} (Zug des Kindes) | {knopf} (Knopf in der Partie) | {wahl} (nach einer Warnung). Ist die Liste leer
// und ein Zug gefragt, zieht das Kind den ersten erlaubten Zug.
function buehne({st=speicher({[Zu.sk(K.STAND)]:STAND()}),zuege=[],fen,choose}={}){
 const log={say:[],ask:[],fens:[],arrows:[],hints:[],tab:null,choose:[]};let knoepfe=[],zug=null;
 const B={set(f){B.fen=f;log.fens.push(f)},arrows:l=>log.arrows.push(l),hint:l=>log.hints.push(l),can:null};
 const schritt=()=>{const w=zuege.shift();
  if(w===undefined){const m=new Chess(B.fen).moves()[0];return zug?.({m:{san:m}})}
  if(w.knopf){const k=knoepfe.find(x=>x[0]===w.knopf);assert.ok(k,'Knopf fehlt: '+w.knopf+' ('+knoepfe.map(x=>x[0])+')');return k[1]()}
  assert.ok(w.san,'Zug erwartet, nicht '+JSON.stringify(w));zug({m:{san:w.san}})};
 const c={B,say:(t,a)=>log.say.push([t,a]),ask:t=>t&&log.ask.push(t),pause:async()=>{},alive:()=>{},tab:t=>{log.tab=t},start:(t,fn)=>fn(),
  acts:l=>{knoepfe=l.filter(Boolean)},input:()=>new Promise(r=>{zug=r;setTimeout(schritt,0)}),
  choose:async l=>{const t=l.map(x=>x[0]);log.choose.push(t);if(choose)return choose(l);
   if(t.includes(KN.zurueck)){const w=zuege.shift();assert.ok(w?.wahl,'Wahl nach der Warnung erwartet');return l.find(x=>x[0]===w.wahl)[1]}
   return l.find(x=>x[2])?.[1]??l[0][1]}};
 const h={app:()=>c,S,gruppe:'k8',st,rate:()=>1,rng:G.zufall(7),fen,seite:()=>{}};
 return{c,h,log,B,st,saetze:()=>log.say.map(x=>x[0])}}
const partie=st=>K.lesen(st).partie;

test('KZ.5 Farbe und Stärke wählt die App: erste Stärke nach der Stufe, die Farbe wechselt je Partie',async()=>{
 assert.equal(L.partieStand({stufe:null},S).staerke,1);assert.equal(L.partieStand({stufe:2},S).staerke,2);assert.equal(L.partieStand({stufe:2,partie:{staerke:5}},S).staerke,5);
 const st=speicher({[Zu.sk(K.STAND)]:STAND()});let b=buehne({st,fen:'6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',zuege:[{san:'Ra8#'}]});
 await L.spielen(b.h);assert.equal(partie(st).farbe,'w');assert.ok(b.saetze().includes(P.start));
 b=buehne({st,fen:'1r4k1/8/8/8/8/8/5PPP/6K1 b - - 0 1',zuege:[{san:'Rb1#'}]});await L.spielen(b.h);assert.equal(partie(st).farbe,'b');assert.ok(b.saetze().includes(P.startS));
 assert.equal(b.log.tab,'home')});

test('KZ.5 zwei Siege: der Gegner wird eine Stufe stärker, und das wird gesagt',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND()});
 let b=buehne({st,fen:'6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',zuege:[{san:'Ra8#'}]});await L.spielen(b.h);
 assert.equal(b.log.say.find(x=>x[0].startsWith(P.sieg))[1],'good');assert.equal(Math.round(partie(st).staerke),1);
 b=buehne({st,fen:'1r4k1/8/8/8/8/8/5PPP/6K1 b - - 0 1',zuege:[{san:'Rb1#'}]});await L.spielen(b.h);
 assert.equal(partie(st).staerke,2);assert.ok(b.saetze().join(' ').includes(P.sieg+' '+P.staerker))});

test('KZ.5 Niederlage: der Gegner setzt matt, Ergebnis aus Sicht des Kindes',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({partie:{staerke:5,farbe:'b'}})});
 // Weiß (das Kind) stellt den König in die Ecke, Schwarz setzt auf der Grundreihe matt (Stärke 5 sieht Matt immer)
 const b=buehne({st,fen:'r5k1/8/8/8/8/8/5PPP/6K1 w - - 0 1',zuege:[{san:'Kh1'},{wahl:KN.weiter}]});await L.spielen(b.h);assert.equal(b.log.say.find(x=>x[1]==='trap')?.[0]!=null,true,'vor dem Matt gewarnt');
 assert.ok(b.saetze().some(t=>t.startsWith(P.niederlage)));assert.equal(partie(st).staerke,4.75,'die erste Niederlage zählt als −0,25')});

test('KZ.5 Leichter und Schwerer gehen immer, ganze Stufen, gespeichert, zwischen 1 und 8',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({partie:{staerke:1.25}})});
 let b=buehne({st,fen:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1',zuege:[{knopf:KN.leichter},{knopf:KN.schwerer},{knopf:KN.schwerer},{knopf:KN.aufhoeren}]});await L.spielen(b.h);
 assert.equal(partie(st).staerke,3);assert.ok(b.saetze().includes(P.leichter)&&b.saetze().includes(P.schwerer));assert.ok(b.saetze().includes(P.aufgehoert));
 b=buehne({st,fen:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1',zuege:[...Array(9).fill({knopf:KN.schwerer}),{knopf:KN.aufhoeren}]});await L.spielen(b.h);assert.equal(partie(st).staerke,8);
 b=buehne({st,fen:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1',zuege:[...Array(12).fill({knopf:KN.leichter}),{knopf:KN.aufhoeren}]});await L.spielen(b.h);assert.equal(partie(st).staerke,1,'Aufhören ändert die Stärke nicht')});

const DAME='r3k3/8/8/8/8/8/8/3QK3 w - - 0 1';
test('KZ.5 Warnung vor einem groben Fehler: Grund, Felder auf dem Brett, Zurücknehmen stellt die Stellung wieder her',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND()});
 const b=buehne({st,fen:DAME,zuege:[{san:'Qa4'},{wahl:KN.zurueck},{knopf:KN.aufhoeren}]});await L.spielen(b.h);
 const w=b.log.say.find(x=>x[1]==='trap');assert.ok(w,'gewarnt');assert.equal(typeof w[0],'string','Text je Altersgruppe aufgelöst');assert.doesNotMatch(w[0],/[a-h][1-8]/,'der Grund, nicht der bessere Zug');
 assert.ok(b.log.hints.some(x=>x.length),'Felder markiert');assert.equal(b.log.fens.at(-1),DAME,'zurückgenommen');assert.deepEqual(b.log.choose.find(x=>x.includes(KN.zurueck)),[KN.zurueck,KN.weiter])});

test('KZ.5 Warnung abstellbar (gespeichert) und höchstens dreimal je Partie',async()=>{let st=speicher({[Zu.sk(K.STAND)]:STAND()});
 let b=buehne({st,fen:DAME,zuege:[{knopf:KN.warnAus},{san:'Qa4'},{knopf:KN.aufhoeren}]});await L.spielen(b.h);
 assert.ok(!b.log.say.some(x=>x[1]==='trap'),'keine Warnung');assert.equal(partie(st).warnen,false);assert.ok(b.saetze().includes(P.warnAus));
 b=buehne({st,fen:DAME,zuege:[{knopf:KN.warnAn},{knopf:KN.aufhoeren}]});await L.spielen(b.h);assert.equal(partie(st).warnen,true);
 st=speicher({[Zu.sk(K.STAND)]:STAND()});
 b=buehne({st,fen:DAME,zuege:[{san:'Qa4'},{wahl:KN.zurueck},{san:'Qa4'},{wahl:KN.zurueck},{san:'Qa4'},{wahl:KN.zurueck},{san:'Qa4'},{knopf:KN.aufhoeren}]});await L.spielen(b.h);
 // dieselbe Warnung, je Warnung eine erste Blase (KZ.9: höchstens zwei Sätze je Blase)
 const w=b.log.say.filter(x=>x[1]==='trap').map(x=>x[0]);assert.equal(w.filter(t=>t===w[0]).length,L.WARN_MAX)});

test('KZ.5 Was will er? Pfeil und ein fester Satz',()=>{
 assert.deepEqual(L.drohung('1r2k3/8/8/8/8/8/8/1N2K3 w - - 0 1'),{art:'schlagen',pfeil:['b8','b1']});
 assert.deepEqual(L.drohung('r5k1/8/8/8/8/8/5PPP/6K1 w - - 0 1'),{art:'matt',pfeil:['a8','a1']});
 assert.equal(L.drohung('4k3/8/8/8/8/8/8/r3K3 w - - 0 1').art,'schach');assert.equal(L.drohung('4k3/8/8/8/8/8/8/4K3 w - - 0 1').art,'nichts');
 for(const t of Object.values(P.droht))assert.doesNotMatch(t,/[a-h][1-8]|\d/)});

test('KZ.5 Was will er? in der Partie',async()=>{const b=buehne({fen:'1r2k3/8/8/8/8/8/8/1N2K3 w - - 0 1',zuege:[{knopf:KN.droht},{knopf:KN.aufhoeren}]});
 await L.spielen(b.h);assert.ok(b.saetze().includes(P.droht.schlagen));assert.ok(b.log.arrows.some(a=>a.length===1&&a[0].join()==='b8,b1'))});

test('KZ.5 Probewarnung in der Form von warnung(): Matt zugelassen, Dame, Figur verloren; sonst null',()=>{
 const m=L.probeWarnung('rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2','g2g4');assert.equal(m.art,'matt');assert.deepEqual(m.felder,['d8','h4']);
 const d=L.probeWarnung(DAME,'d1a4');assert.equal(d.art,'dame');assert.deepEqual(d.text,{k8:P.warn.dame},'Text in der Form der Schnittstelle');
 const n=L.probeWarnung('1r2k3/8/8/8/8/8/8/2N1K3 w - - 0 1','c1b3');assert.equal(n.art,'haengt');assert.deepEqual(n.felder,['b3']);
 assert.equal(L.probeWarnung(DAME,'d1d2'),null);
 for(const t of Object.values(P.warn))assert.doesNotMatch(t,/[a-h][1-8]|\d/)});

test('KZ.5 Rückblick: genau eine gute Sache und eine zum Üben, beide aus dieser Partie',()=>{
 const v=[{fen:'r3k3/8/8/8/8/8/8/R3K3 w - - 0 1',uci:'a1a8'},{fen:DAME,uci:'d1a4'}];let r=L.rueckblick(v);
 assert.deepEqual(Object.keys(r),['gut','ueben']);assert.equal(r.gut.art,'gewinn');assert.equal(r.gut.fen,v[0].fen);assert.deepEqual(r.gut.pfeile,[['a1','a8']]);
 assert.equal(r.ueben.art,'haengt');assert.equal(r.ueben.fen,DAME);assert.equal(r.ueben.probe,'sicher');
 r=L.rueckblick([{fen:'7k/8/8/8/8/8/8/Rn2K3 w - - 0 1',uci:'e1e2'},{fen:'7k/8/8/8/8/8/4K3/Rn6 w - - 0 1',uci:'e2d3'}]);
 assert.equal(r.ueben.art,'verpasst');assert.equal(r.ueben.ziel,'b1');assert.deepEqual(r.ueben.felder,['b1']);
 r=L.rueckblick([{fen:new Chess().fen(),uci:'g1f3'},{fen:'rnbqkbnr/pppp1ppp/8/4p3/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 2',uci:'b1c3'}]);
 assert.equal(r.gut.art,'raus');assert.equal(r.ueben.art,'schauen');
 for(const g of [P.gut,P.ueben])for(const t of Object.values(g))assert.doesNotMatch(t,/[a-h][1-8]|\d/,'vertonbar: kein Feld, keine Zahl')});

test('KZ.5 nach der Partie: erst das Gute, dann das zum Üben, mit einem Versuch am Brett',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND()});
 // Kind stellt die Dame ein (Weiterspielen nach der Warnung), zieht noch einmal und hört auf; zum Üben ein besserer Zug in derselben Stellung
 const b=buehne({st,fen:DAME,zuege:[{san:'Qa4'},{wahl:KN.weiter},{san:'Qc4'},{knopf:KN.aufhoeren},{san:'Qd3'}]});await L.spielen(b.h);
 const s=b.saetze(),gi=s.findIndex(t=>Object.values(P.gut).includes(t)),ui=s.findIndex(t=>Object.values(P.ueben).includes(t));
 assert.ok(gi>0&&ui>gi,'gut vor üben: '+s.join(' | '));assert.ok(s.includes(P.besser)||s.includes(P.nichtBesser));assert.ok(b.log.ask.includes(P.probier));
 assert.ok(b.log.choose.at(-1).includes(KN.nochmal),'noch eine Partie oder zum Start');assert.equal(b.log.tab,'home')});

test('KZ.5 Sätze fest und kurz, Stand nur unter dem Schlüssel des Zugangs',async()=>{const alle=[];const lauf=o=>{for(const v of Object.values(o))typeof v=='string'?alle.push(v):lauf(v)};lauf(P);
 for(const t of alle)assert.ok(t.split(/\s+/).length<=12,t);
 const st=speicher();const b=buehne({st,fen:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1',zuege:[{knopf:KN.aufhoeren}]});await L.spielen(b.h);
 assert.deepEqual([...st.m.keys()],[Zu.sk(K.STAND)])});

test('KZ.5 Stärke 6 bis 8 mit der Engine; antwortet sie nicht, zieht der Gegner trotzdem',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({partie:{staerke:7,farbe:'b'}})});
 const b=buehne({st,fen:'4k3/8/8/8/8/8/8/R3K3 b - - 0 1',zuege:[{knopf:KN.aufhoeren}]});let gefragt=0;b.c.analyse=async()=>{gefragt++;throw Error('weg')};
 await L.spielen(b.h);assert.equal(gefragt,1);assert.ok(b.log.fens.length>=2,'der Gegner hat gezogen')});
