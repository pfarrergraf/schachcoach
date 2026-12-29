// KL.1: Einstiegsprüfung für Kinder (kinder/pruefung.js, kinder/pruefung.json). Rechnet nichts mit Stockfish, vergleicht
// nur mit den gespeicherten Bewertungen aus tools/kinder.mjs.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import {Chess} from '../chess.js';
import {STUFEN,NAMEN,stufeVon} from '../kinder/stufen.js';
import * as P from '../kinder/pruefung.js';
import {fehler,mitEngine} from '../tools/kinder.mjs';

const D=JSON.parse(fs.readFileSync(new URL('../kinder/pruefung.json',import.meta.url),'utf8'));P.laden(D);
const GEMEINSAM='turm laeufer dame koenig springer bauer schlagen schach abwehr matt patt rochade umwandlung enpassant wert gedeckt ungedeckt tausch drohung matt1 mattdame mattturm grundreihe schaefermatt gabel fesselung spiess abzug mitte entwicklung italienisch schwarz_e4 schwarz_d4 fallen uhr beruehrt notation remis ruhe'.split(' ');
const THEMEN=[...new Set(D.a.map(a=>a.thema))];

test('Stufen: Kennungen 0 bis 6, jedes gemeinsame Thema genau einmal, jedes mit Namen',()=>{
 assert.deepEqual(STUFEN.map(s=>s.id),[0,1,2,3,4,5,6]);const T=STUFEN.flatMap(s=>s.themen);
 assert.deepEqual([...T].sort(),[...GEMEINSAM].sort());for(const t of T)assert.ok(NAMEN[t],t);
 for(const s of STUFEN)assert.ok(s.titel.k8,s.id)});

test('mindestens 36 Aufgaben, je Thema drei verschiedene Stellungen, Stufen 0 bis 4 mit je vier Themen',()=>{
 assert.ok(D.a.length>=36);assert.equal(new Set(D.a.map(a=>a.id)).size,D.a.length);
 for(const t of THEMEN){assert.ok(GEMEINSAM.includes(t),t);assert.ok(stufeVon(t)<=4,t);
  const F=new Set(D.a.filter(a=>a.thema==t).map(a=>a.fen.split(' ').slice(0,4).join(' ')));assert.ok(F.size>=3,t)}
 for(let s=0;s<=4;s++)assert.ok(THEMEN.filter(t=>stufeVon(t)==s).length>=P.BLOCK,'Stufe '+s);
 assert.equal(new Set(D.a.map(a=>a.fen)).size,D.a.length,'keine Stellung doppelt')});

test('jede Lösung stimmt: chess.js für Regeln, Felder und Matt; Stockfish-Fenster für Wert und Taktik',()=>{
 for(const a of D.a){const c=new Chess(a.fen),er=c.turn()=='w'?'b':'w';
  if(c.isCheck())assert.ok(['schach','abwehr','matt','patt'].includes(a.thema),a.id+': Seite am Zug steht im Schach');
  assert.ok(!c.isAttacked(c.findPiece({type:'k',color:er})[0],c.turn()),a.id+': König der Seite, die nicht am Zug ist, steht im Schach');assert.deepEqual(fehler(a,D.sf[a.id]),[],a.id);
  if(mitEngine(a)){const s=D.sf[a.id];assert.equal(s.fen,a.fen,a.id);assert.ok(s.t>=20,a.id)}}
 assert.deepEqual(Object.keys(D.sf).sort(),D.a.filter(mitEngine).map(a=>a.id).sort(),'Bewertungen genau für die Engine-Aufgaben')});

test('Aufgabe in der Form der Schnittstelle; wahl nur bei art wahl',()=>{
 for(const {id} of D.a){const a=P.aufgabe(id);
  for(const k of ['id','thema','art','fen','text','ziel','hilfe','warum'])assert.ok(a[k]!=null,id+' '+k);
  assert.ok(['zug','felder','wahl'].includes(a.art),id);assert.ok(['w','b'].includes(a.seite),id);
  assert.equal(a.seite,['matt','patt'].includes(a.thema)?'w':a.fen.split(' ')[1],id+' seite');assert.equal(a.stufe,stufeVon(a.thema));
  for(const k of ['text','hilfe','warum'])assert.ok(a[k].k8,id+' '+k);
  if(a.art=='wahl'){assert.ok(Number.isInteger(a.ziel)&&a.ziel>=0&&a.ziel<a.wahl.length,id)}else{assert.ok(Array.isArray(a.ziel)&&a.ziel.length,id);assert.equal(a.wahl,undefined)}}});

test('richtig(): Züge ohne Schachzeichen, Felder als Menge, Wahl als Index',()=>{
 const z=P.aufgabe('matt1-1'),f=P.aufgabe('abwehr-1'),w=P.aufgabe('patt-3');
 assert.ok(P.richtig(z,'Qg7#'));assert.ok(P.richtig(z,'Qg7'));assert.ok(!P.richtig(z,'Qh6xh7'));
 assert.ok(P.richtig(f,['f2','d2','e2']));assert.ok(!P.richtig(f,['d2','e2']));assert.ok(!P.richtig(f,['d2','e2','f2','f1']));
 assert.ok(P.richtig(w,2));assert.ok(!P.richtig(w,1))});

// Gedachte Kinder: welche Themen sie sicher können, welche Stufe richtig ist
const T=s=>STUFEN[s].themen;
const KINDER=[
 {name:'kennt nichts',kann:[],stufe:0},
 {name:'kennt die Züge',kann:[...T(0)],stufe:1},
 {name:'kennt die Regeln',kann:[...T(0),...T(1)],stufe:2},
 {name:'verschenkt Figuren',kann:[...T(0),...T(1),...T(3)],stufe:2},
 {name:'kann einfache Taktik',kann:[...T(0),...T(1),...T(2),...T(3),'gabel','fesselung'],stufe:4}];

// eine Prüfung durchspielen; antwort(thema, nummer) -> {ok, tipp, sek}
function lauf(seed,antwort,vorher){let z=P.start({gruppe:'k8',seed,vorher});const ids=[];
 for(let a,i=0;(a=P.naechste(z));i++){assert.ok(i<20);const b=P.naechste(z);assert.deepEqual(a,b,'naechste ist wiederholbar');
  ids.push(a.id);const alt=JSON.stringify(z);z=P.antwort(z,antwort(a.thema,i));
  assert.notEqual(JSON.stringify(z),alt)}
 assert.deepEqual(JSON.parse(JSON.stringify(z)),z,'Zustand ist reines JSON');return{z,ids,e:P.ergebnis(z)}}

test('Beginn in der Mitte: die erste Aufgabe kommt aus Stufe 2',()=>{
 for(let s=0;s<50;s++)assert.equal(P.naechste(P.start({seed:s})).stufe,P.START)});

test('fünf gedachte Kinder landen auf der richtigen Stufe, 8 bis 14 Aufgaben, höchstens fünf Minuten',()=>{
 for(const k of KINDER)for(let s=0;s<200;s++){
  const r=lauf(s,t=>({ok:k.kann.includes(t),sek:20}));
  assert.equal(r.e.stufe,k.stufe,k.name+' seed '+s);assert.ok(r.ids.length>=P.MIN&&r.ids.length<=P.MAX,k.name+' '+r.ids.length);
  assert.equal(new Set(r.ids).size,r.ids.length,'keine Aufgabe doppelt');
  // langsames Kind: 30 s je Aufgabe, Ende vor fünf Minuten
  const l=lauf(s,t=>({ok:k.kann.includes(t),sek:30}));assert.ok(l.z.verlauf.reduce((a,e)=>a+e.sek,0)<=300,k.name)}});

test('einmal Pech kostet keine Stufe und führt nie auf die niedrigste',()=>{
 for(const k of KINDER)for(let s=0;s<200;s++){const pech=s%9;let i=0;
  const r=lauf(s,t=>{const ok=k.kann.includes(t);return{ok:ok&&!(ok&&i++==pech),sek:20}});
  assert.equal(r.e.stufe,k.stufe,k.name+' seed '+s+' Pech '+pech);if(k.stufe>0)assert.ok(r.e.stufe>0)}});

// Raten wie ein Kind: Wahl 1 aus n, ein Feld aus den eigenen bzw. fremden Figuren, mehrere Felder oder ein Zug kaum
function raten(a){const c=new Chess(a.fen);if(a.art=='wahl')return 1/a.wahl.length;if(a.art=='zug')return a.ziel.length/c.moves().length;
 if(a.ziel.length>1)return 0.03;return 1/c.board().flat().filter(p=>p&&p.type!='k').length}
test('mit Zufall (sicher 90 %, sonst raten): jedes Kind meist auf der richtigen Stufe, selten zwei daneben',()=>{
 for(const k of KINDER){let treffer=0,weit=0;const N=400;
  for(let s=0;s<N;s++){let x=s*7919+13;const r=()=>(x=(x*1103515245+12345)%2147483648)/2147483648;
   let z=P.start({seed:s});for(let a;(a=P.naechste(z));)z=P.antwort(z,{ok:r()<(k.kann.includes(a.thema)?0.9:raten(a)),sek:20});
   const e=P.ergebnis(z).stufe;if(e==k.stufe)treffer++;if(Math.abs(e-k.stufe)>1)weit++}
  assert.ok(treffer/N>=0.75,k.name+' '+treffer/N);assert.ok(weit/N<=0.08,k.name+' weit '+weit/N)}});

test('Wiederholung zeigt andere Stellungen; abbrechen und fortsetzen ergibt denselben Lauf',()=>{
 for(let s=0;s<50;s++){const k=KINDER[s%5],f=t=>({ok:k.kann.includes(t),sek:20});
  const a=lauf(s,f),b=lauf(s+1000,f,a.ids);for(const id of b.ids)assert.ok(!a.ids.includes(id),id);
  // Zustand speichern, laden, weiter
  let z=P.start({seed:s});for(let i=0;i<3;i++)z=JSON.parse(JSON.stringify(P.antwort(z,f(P.naechste(z).thema))));
  while(P.naechste(z))z=P.antwort(z,f(P.naechste(z).thema));assert.deepEqual(z,a.z)}});

test('Tipp zählt halb; ohne Antwort bleibt der Zustand',()=>{
 let z=P.start({seed:3});for(let i=0;i<4;i++)z=P.antwort(z,{ok:true,tipp:i<3,sek:10});
 // drei mit Tipp und eine ohne: 2,5 Punkte nach vier Aufgaben reichen knapp
 assert.equal(z.ent[2],'ja');const e=P.ergebnis(z);assert.ok(e.ueben.length==3&&e.kann.length==1);
 let y=P.start({seed:3});while(P.naechste(y))y=P.antwort(y,{ok:false,sek:10});assert.equal(P.antwort(y,{ok:true}),y)});

test('Ergebnis: zuerst, was klappt, dann, wo es losgeht; keine Zahl, keine Note',()=>{
 for(const k of KINDER){const e=lauf(5,t=>({ok:k.kann.includes(t),sek:20})).e;
  assert.ok(!/\d/.test(e.satz.k8),e.satz.k8);assert.deepEqual(e.kann.filter(t=>e.ueben.includes(t)),[]);
  for(const t of e.kann)assert.ok(k.kann.includes(t));for(const t of e.ueben)assert.ok(!k.kann.includes(t));
  if(e.kann.length)assert.match(e.satz.k8,/^Das klappt schon: /);else assert.match(e.satz.k8,/^Wir fangen ganz vorne an\./);
  assert.ok(e.satz.k8.includes(e.stufe==0?'wie die Figuren ziehen':e.stufe==5?'Eröffnung':STUFEN[e.stufe].titel.k8),e.satz.k8)}});

// Sprache (k8): kurze, vollständige Sätze, kein „Dann“ am Satzanfang, kein Lob ohne Grund
const saetze=s=>s.replace(/„[^“]*“/g,'X').split(/(?<=[.!?])\s+/).filter(Boolean);
const woerter=s=>s.split(/\s+/).filter(w=>/[A-Za-zÄÖÜäöüß0-9]/.test(w)).length;
function texte(){const L=[];const rein=(o,w)=>{if(o?.k8)L.push([w,o.k8])};
 for(const [t,v] of Object.entries(D.t)){rein(v.text,t);rein(v.hilfe,t);for(const x of v.wahl||[])rein(x,t)}
 for(const a of D.a){rein(a.text,a.id);rein(a.warum,a.id)}
 for(const s of STUFEN)rein(s.titel,'Stufe '+s.id);
 for(const k of KINDER)for(let s=0;s<20;s++)rein(lauf(s,t=>({ok:k.kann.includes(t),sek:20})).e.satz,k.name);return L}
test('Sprache k8: höchstens 12 Wörter je Satz, kein „Dann“ am Anfang, kein leeres Lob',()=>{
 for(const [w,t] of texte()){for(const s of saetze(t)){assert.ok(woerter(s)<=12,w+': '+s);assert.ok(!/^(Dann|Und dann)\b/.test(s),w+': '+s)}
  assert.ok(!/\b(Super|Toll|Prima|Klasse|Bravo|Spitze|Wow)\b/i.test(t),w+': '+t);assert.ok(!/\b(?!Zeichen\b)[A-ZÄÖÜ][a-zäöüß]+(chen|lein)\b/.test(t),'keine Verniedlichung: '+t)}});
test('Sprache k8: abwechslungsreiche Satzanfänge in den Erklärungen',()=>{
 const A=[];for(const a of D.a){const S=saetze(a.warum.k8).map(s=>s.split(' ')[0]);A.push(...S);
  for(let i=1;i<S.length;i++)assert.notEqual(S[i],S[i-1],a.id+': zweimal „'+S[i]+'“ hintereinander')}
 const n={};for(const w of A)n[w]=(n[w]||0)+1;const top=Math.max(...Object.values(n));assert.ok(top/A.length<=0.25,JSON.stringify(n))});
