// RU.3 Musterkarten: Merkmal, gesprochener Kartentext, Erklärkette nach jedem Zug, Knopf „Unterschied zeigen“ (baum.js musterLauf, unterschied.js)
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ln from '../lernen.js';import * as Bm from '../baum.js';import * as Ur from '../unterschied.js';import {NAMEN} from '../warum.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const R=lies('repertoire.json'),D=lies('unterschied.json');
const BW=Bm.baum(R,'weiss'),BS=Bm.baum(R,'schwarz');
const PFLICHT='d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 Qe7';
const karte=B=>Bm.musterKarte(B,B.muster.find(m=>m.pfad==PFLICHT));
const epd=f=>f.split(' ').slice(0,4).join(' ');
// Attrappe der Oberfläche: protokolliert say/ask mit allen Argumenten, Brett mit set/hint/arrows; wahl(art, liste) steuert input/choose
function attrappe({zug=null,wahl=()=>null,ru=D,widerlege,erklaere}={}){const log=[],rufe=[],brett=[];let html='',offen=[];
 const Brett={fen:null,set(f,o){this.fen=f;brett.push(['set',f])},hint(q){brett.push(['hint',[].concat(q)])},arrows(l){brett.push(['pfeil',l])}};
 const ctx={B:Brett,ru,widerlege,erklaere,de:s=>s,pause:async()=>{},alive:()=>{},acts:()=>{},
  say:(...a)=>{rufe.push(a);log.push('say:'+a[0])},ask:(...a)=>{rufe.push(a);log.push('ask:'+a[0])},
  talk:{set innerHTML(h){html=h},get innerHTML(){return html}},
  choose:async l=>{offen.push(l.map(x=>x[0]));log.push('choose:'+l.map(x=>x[0]).join('/'));const w=wahl('choose',l);return w===undefined||w===null?l.at(-1)[1]:w},
  input:async()=>({m:{san:zug}})};
 return{ctx,log,rufe,brett,offen:()=>offen,html:()=>html,gesagt:()=>log.filter(x=>x.startsWith('say:')).map(x=>x.slice(4))}}
const lauf=async(B,k,o)=>{const A=attrappe(o);const r=await Bm.musterLauf(A.ctx,B,{id:k.id});return{A,r}};

test('Pflichtfall: Karte gefunden, Gründe aus unterschied.json passen zum Kartenzug',()=>{const k=karte(BW);assert.equal(k.id,'w-e5-f4');assert.equal(k.sollZug,'Ne5');
 const {id,g}=Ur.karteGruende(D,BW,k);assert.equal(id,Bm.finde(BW,PFLICHT.split(' ')));assert.ok(g.jetzt.length>=1);assert.ok(g.verwandte.length>=1)});

test('Pflichtfall: falscher Zug -> jetzt, Folge des gespielten Zugs und Knopf „Unterschied zeigen“',async()=>{const k=karte(BW),K=Ur.musterKette(D,BW,k,'Ne5');let gefragt=null;
 const W={schritte:[{san:'cxd4'},{san:'exd4'},{san:'Nxd4'}],ergebnis:{art:'material',satz:'Er gewinnt einen Bauern.'}};
 const {A,r}=await lauf(BW,k,{zug:'a3',widerlege:async(fen,san)=>{gefragt=[epd(fen),san];return W}});
 assert.deepEqual(gefragt,[epd(k.fen),'a3']);assert.equal(r.gefragt,1);assert.equal(r.richtig,0);const s=A.gesagt();
 assert.ok(s.includes('Gesucht war: Ne5.'));for(const t of ['cxd4 lässt du damit zu.','Du spielst: exd4.','Er spielt: Nxd4.'])assert.ok(s.includes(t),'Folge des gespielten Zugs (RU.10: gespielt, mit Spieler): '+t);assert.ok(s.includes('Er gewinnt einen Bauern.'));
 for(const t of K.jetzt)assert.ok(s.includes(t),'jetzt: '+t);assert.ok(K.jetzt.length>=1);
 for(const t of K.weiter)assert.ok(s.includes(t),'weiter: '+t);assert.ok(s.includes('Bd7 entwickelt den Läufer und deckt den Springer auf c6.'));
 assert.ok(A.offen()[0].includes('Unterschied zeigen'),'Knopf');assert.ok(A.offen()[0].includes('Zeig es'))});

test('Pflichtfall: richtiger Zug -> jetzt steht ebenfalls da, Frage und Merkmal davor',async()=>{const k=karte(BW),K=Ur.musterKette(D,BW,k,'Ne5');
 const {A,r}=await lauf(BW,k,{zug:'Ne5',widerlege:async()=>{throw new Error('nicht rechnen')}});assert.equal(r.richtig,1);const s=A.gesagt();
 assert.ok(s.includes('Richtig.'));for(const t of K.jetzt)assert.ok(s.includes(t));assert.ok(A.offen()[0].includes('Unterschied zeigen'));
 const fr=A.log.findIndex(x=>x=='ask:'+Ur.KARTE.frage);assert.ok(fr>0,'Frage');assert.equal(Ur.KARTE.frage,'Dein Zug. Welcher Zug setzt das Muster jetzt um?');
 // Brett zeigt nach dem Zug die Stellung nach dem Kartenzug
 assert.ok(A.brett.some(([a,f])=>a=='set'&&f==k.folge[0].fen))});

test('Kartentext wird gesprochen (Titel, Text, Falle), nie mit stummem drittem Argument',async()=>{for(const B of [BW,BS])for(const m of B.muster){const k=Bm.musterKarte(B,m);
  const {A}=await lauf(B,k,{zug:k.sollZug||'a3',widerlege:async()=>null});const s=A.gesagt();
  assert.ok(s.includes(k.t),m.id+' Titel');assert.ok(s.includes(k.x),m.id+' Text');if(k.f)assert.ok(s.includes(k.f),m.id+' Falle');
  for(const a of A.rufe)assert.ok(a.length<3||a[2]!==null,m.id+': stumm: '+a[0])}});

test('Merkmal steht über der Frage, wenn es nicht schon der Kartentext ist',async()=>{let n=0;for(const B of [BW,BS])for(const m of B.muster){const k=Bm.musterKarte(B,m);if(!k.eigenerZug)continue;
  const K=Ur.musterKette(D,B,k,null),{A}=await lauf(B,k,{zug:k.sollZug});const fr=A.log.indexOf('ask:'+Ur.KARTE.frage);assert.ok(fr>0,m.id);
  const mk=K.merkmal;if(mk&&!k.x.includes(mk)&&!(k.f||'').includes(mk)){n++;const i=A.log.indexOf('say:'+mk);assert.ok(i>=0&&i<fr,m.id+' Merkmal vor der Frage')}}
 assert.ok(n>=3,'Karten mit eigenem Merkmal: '+n)});

test('Falscher Zug = Zug einer Verwandten: Verwechslung mit Grund, „geht hier auch“ ehrlich und ohne Fehlerton',async()=>{const k=karte(BW);
 const {A,r}=await lauf(BW,k,{zug:'e4',widerlege:async()=>{throw new Error('nicht rechnen')}});assert.equal(r.richtig,0);
 const i=A.rufe.findIndex(a=>a[0]=='e4 geht hier auch. Das Muster ist aber: Ne5.');assert.ok(i>=0);assert.notEqual(A.rufe[i][1],'trap');
 let verw=0;for(const B of [BW,BS])for(const m of B.muster){const k=Bm.musterKarte(B,m);if(!k.eigenerZug)continue;const S=Ur.stellungen(B);
  for(const v of Ur.musterKette(D,B,k,null).verwandte){if(!v.legalHier)continue;const zt=S.ix.get(v.id).zt,san=new Chess(k.fen).move({from:zt.slice(0,2),to:zt.slice(2,4),promotion:zt[4]}).san;
   const K=Ur.musterKette(D,B,k,san);if(Bm.musterPruefe(k,san))continue;assert.ok(K.gespielt,m.id+' '+san);
   if(K.gespielt.art=='verwandte'){verw++;assert.equal(K.gespielt.saetze[0],`${san} ist der Zug aus einer ähnlichen Stellung.`);assert.ok(K.gespielt.saetze.length>=2,m.id+' mit Grund')}}}
 assert.ok(verw>=1,'mindestens eine Verwechslung mit Grund')});

test('Falscher Zug mit Erklärung aus den Lektionen: erklaere statt Engine',async()=>{const k=karte(BW);
 const {A}=await lauf(BW,k,{zug:'h3',erklaere:(fen,san)=>san=='h3'?{t:'Das kostet Zeit.'}:null,widerlege:async()=>{throw new Error('nicht rechnen')}});
 assert.ok(A.gesagt().includes('h3. Das kostet Zeit.'))});

test('Ohne Daten wie bisher: Frage, Antwort, keine Gründe und kein Unterschied-Knopf',async()=>{const k=karte(BW);const {A,r}=await lauf(BW,k,{zug:'Ne5',ru:null});
 assert.equal(r.richtig,1);assert.ok(!A.offen()[0].includes('Unterschied zeigen'));assert.ok(A.gesagt().includes('Richtig.'))});

test('„Unterschied zeigen“: Verwandte aufs Brett, Felder markiert, Unterschied, Zug dort, Grund, zurück zur Karte',async()=>{const k=karte(BW),Z=Ur.unterschiedZeigen(D,BW,k);
 assert.ok(Z.length>=1&&Z.length<=2);
 const {A}=await lauf(BW,k,{zug:'Ne5',wahl:(art,l)=>l.some(x=>x[1]=='u')?'u':null});const s=A.gesagt();
 for(const u of Z){const i=A.brett.findIndex(([a,f])=>a=='set'&&f==u.fen);assert.ok(i>=0,'Brett zeigt '+u.id);assert.deepEqual(A.brett[i+1],['hint',u.felder]);
  for(const t of u.saetze)assert.ok(s.includes(t),t);assert.ok(u.saetze.includes(`Hier spielst du: ${u.zug}.`));assert.ok(u.saetze.length>=4,'Unterschied und Grund')}
 assert.equal(A.brett.filter(([a])=>a=='set').at(-1)[1],k.fen,'zurück zur Karte');assert.ok(s.includes(Ur.KARTE.zurueck))});

test('Alle Karten: Felder unterscheiden sich wirklich, Sätze kurz, keine Person, Kartenzug = Repertoire-Zug',()=>{for(const B of [BW,BS])for(const m of B.muster){const k=Bm.musterKarte(B,m);if(!k.eigenerZug)continue;
  const {id,g}=Ur.karteGruende(D,B,k);assert.equal(Bm.notizen(B,id)&&B.K[id].e.m.replace(/[+#]/g,''),k.sollZug.replace(/[+#]/g,''),m.id);assert.ok(g,m.id+' Gründe');
  const K=Ur.musterKette(D,B,k,k.sollZug),Z=Ur.unterschiedZeigen(D,B,k);const hier=Ur.brett(k.fen);
  for(const u of Z){const dort=Ur.brett(u.fen);for(const f of u.felder){const i=(8-+f[1])*8+'abcdefgh'.indexOf(f[0]);assert.notEqual(hier[i],dort[i],m.id+' '+f)}}
  for(const t of [K.merkmal,...K.jetzt,...K.weiter,...Z.flatMap(u=>u.saetze)].filter(Boolean)){assert.ok(t.length<=Ur.GRUND.SATZ_MAX,t);assert.doesNotMatch(t,NAMEN,t);assert.doesNotMatch(t,/\{\w+\}/,t)}}});
