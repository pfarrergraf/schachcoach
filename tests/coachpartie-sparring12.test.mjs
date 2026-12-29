// CO.12 Scheibe 6: absicht.json auch im Sparring (baum.js über Co.sparAufbau) und auf der Namenskarte (vertiefung.js karte). Keine Rechnung.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Vt from '../vertiefung.js';import * as Bg from '../begleiter.js';
import * as Ln from '../lernen.js';import {de} from '../explain.js';import {abdeckung} from '../tools/co-absicht.mjs';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const R=lies('repertoire.json'),BW=Bm.baum(R,'weiss'),A=lies('absicht.json'),O=lies('openings.json');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const F=fen('d4 d5'),SATZ=A[epd(F)]?.t,BS=Bm.baum(R,'schwarz'),BG=lies('begleiter.json');
const ENGLISCH=/(^|[\s.(…])[NBRQ][a-h1-8]?x?[a-h][1-8]/;
// Baum, in dem der Gegner auf dem Weg nur den Zug des Wegs kennt (wie tests/coachpartie-abwaegen-baum.test.mjs)
function zu(B,pfad){const K={...B.K};let id=B.wurzel;
 for(const san of pfad){const n=K[id],g=(n.g||[]).find(k=>k.m==san);if(g){K[id]={...n,g:[g]};id=g.n}else{assert.equal(n.e.m,san);id=n.e.n}}
 return{...B,K,pos:null}}
const bisDu=(s,f)=>{for(let i=0;i<40;i++){const x=s.schritt();if(x.art=='du'&&epd(x.fen)==epd(f))return x;if(x.art=='du')s.antworte(x.soll);if(x.art=='ende'||x.art=='aus')return null}return null};

test('sparAufbau: nach 1.d4 d5 mit neuem Namen der Satz aus absicht.json, sonst still',()=>{
 assert.ok(SATZ,'absicht.json hat 1.d4 d5');
 const B=zu(BW,['d4','d5']),s=Bm.sparring(B,{rng:()=>0}),x=bisDu(s,F);assert.ok(x&&x.name,'Stelle mit Namen');
 assert.deepEqual(Co.sparAufbau(B,x,{absicht:A}),{text:SATZ,quelle:'absicht'});
 assert.ok(!SATZ.includes(de(x.soll)),'verrät den eigenen Zug');
 assert.equal(Co.sparAufbau(B,x,{absicht:null}),null,'ohne absicht still');
 assert.equal(Co.sparAufbau(B,x,{absicht:A,nameAlt:x.name}),null,'Name nicht neu');
 assert.equal(Co.sparAufbau(B,x,{absicht:A,gesagt:new Set(['Vorher. '+SATZ])}),null,'schon gezeigt');
 assert.equal(Co.sparAufbau(B,{...x,name:null},{absicht:A}),null,'ohne Namen');
});

// Attrappe wie tests/coachpartie-abwaegen-baum.test.mjs; eigener Zug = Zug des Baums
function attrappe(B){const log=[];
 const Brett={fen:new Chess().fen(),can:null,set(f){this.fen=f},hint(){},arrows(){}};
 const talk={innerHTML:'',lastElementChild:null,querySelectorAll:()=>[],querySelector:()=>null};
 const P=Bm.positionen(B),zug=f=>{for(const [id,p] of P)if(epd(p.fen)==epd(f))return B.K[id].e?.m;return null};
 const ctx={B:Brett,say:(t,c='',v)=>log.push(t),ask:()=>{},acts:()=>{},talk,de,pause:async()=>{},alive:()=>{},bar:()=>{},stand:Ln.neuerStand(),
  kat:{nach:{zug:[]},karten:new Map},save:()=>{},choose:async l=>l[0][1],input:async()=>({m:new Chess(Brett.fen).move(zug(Brett.fen))})};
 return{ctx,log}}

test('Sparring: der Satz steht einmal nach 1.d4 d5, ohne absicht nicht',async()=>{
 const B=zu(BW,['d4','d5']);
 const a=attrappe(B);a.ctx.absicht=A;await Bm.baumSparring(a.ctx,B,{rng:()=>0});
 assert.equal(a.log.filter(t=>t==SATZ).length,1,a.log.join('\n'));
 const b=attrappe(B);await Bm.baumSparring(b.ctx,B,{rng:()=>0});
 assert.equal(b.log.filter(t=>t==SATZ).length,0);
});

test('absichtSatz: einziger Zugriff, nur für die Seite am Zug',()=>{
 const E4=fen('e4');assert.ok(A[epd(E4)]?.t);
 assert.equal(Co.absichtSatz(A,E4,'b'),A[epd(E4)].t);assert.equal(Co.absichtSatz(A,E4,'w'),null,'nach dem eigenen 1.e4 kein Satz an Schwarz');
 assert.equal(Co.absichtSatz(A,E4),A[epd(E4)].t);assert.equal(Co.absichtSatz(null,E4,'b'),null);assert.equal(Co.absichtSatz(A,fen('a3'),'b'),null);
});

test('Namenskarte: Zeile „absicht“ nach Zug und Anteil, ohne Satz keine',()=>{
 const c=new Chess;c.move('d4');const last=c.move('d5');
 const k=Vt.karte({},O,null,F,{last,seite:'w',absicht:Co.absichtSatz(A,F,'w')});assert.ok(k,'Name zu 1.d4 d5');
 const z=k.zeilen.find(x=>x.art=='absicht');assert.equal(z?.t,SATZ);
 assert.equal(k.zeilen.findIndex(x=>x.art=='absicht'),k.zeilen.findIndex(x=>x.art=='zug')+1);
 assert.equal(Vt.karte({},O,null,F,{last,seite:'w'}).zeilen.some(x=>x.art=='absicht'),false);
 const E4=fen('e4'),l4=new Chess().move('e4');
 assert.equal(Vt.karte({},O,null,E4,{last:l4,seite:'w',absicht:Co.absichtSatz(A,E4,'w')})?.zeilen.some(x=>x.art=='absicht'),false,'eigener Zug');
 assert.equal(Vt.karte({},O,null,E4,{last:l4,seite:'b',absicht:Co.absichtSatz(A,E4,'b')})?.zeilen.find(x=>x.art=='absicht')?.t,A[epd(E4)].t);
});

// Begleiter und Notizen des Baums sagt das Sparring selbst (nach dem Gegnerzug bzw. als Plan nach der Antwort): sparAufbau schweigt dort,
// und in einem ganzen Lauf mit Begleiter steht kein Satz doppelt und keiner in englischer Notation
const L=abdeckung(),stelle=q=>L.find(x=>x.quelle==q);
test('sparAufbau: an Stellen mit Satz aus Baum oder Begleiter still',()=>{
 for(const q of ['baum','begleiter']){const y=stelle(q);assert.ok(y,q);const B0=y.farbe=='weiss'?BW:BS,B=zu(B0,y.pfad),s=Bm.sparring(B,{rng:()=>0}),x=bisDu(s,y.fen);
  assert.ok(x&&x.name,q+': Stelle erreicht');assert.equal(Co.gegnerAufbau(x.fen,{B,begleiter:Bg.begleiter(BW,BG),soll:x.soll})?.quelle,q);
  assert.equal(Co.sparAufbau(B,x,{absicht:A,begleiter:Bg.begleiter(BW,BG)}),null,q)}
});
test('Sparring mit Begleiter und Plan: der Satz zum Aufbau höchstens einmal, kein Satz englisch',async()=>{
 const begl=Bg.begleiter(BW,BG);
 for(const y of [stelle('baum'),stelle('begleiter'),{farbe:'weiss',pfad:['d4','d5'],text:SATZ}]){const B=zu(y.farbe=='weiss'?BW:BS,y.pfad),a=attrappe(B);
  Object.assign(a.ctx,{absicht:A,begleiter:begl,begleite:(G,sans)=>Ln.begleitung(Bg.eintrag(begl,sans),{modus:'coach',darf:Bg.darf,de})?.saetze.map(x=>({t:x.t}))||[]});
  await Bm.baumSparring(a.ctx,B,{rng:()=>0});const t=a.log.filter(x=>typeof x=='string'&&x.length>30);
  for(const x of t)assert.doesNotMatch(x,ENGLISCH,x);
  assert.ok(y.text);assert.ok(t.filter(z=>z.includes(y.text)).length<=1,'doppelt: '+y.text);if(y.text==SATZ)assert.equal(t.filter(z=>z==SATZ).length,1)}
});
