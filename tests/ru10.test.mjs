// RU.10 Nachbesserung der Musterkarten: neuester Satz sichtbar (Pause vor jedem Satz löst den Anker), Frage verschwindet mit der
// Antwort, Urteil mit Abstand vor der Folge, Folge mit Spieler auf dem Brett, Merkmal auf jeder Karte, „Unterschied zeigen“ mit Einleitung
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Ur from '../unterschied.js';import {NAMEN} from '../warum.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const R=lies('repertoire.json'),D=lies('unterschied.json');
const BW=Bm.baum(R,'weiss'),BS=Bm.baum(R,'schwarz');
const PFLICHT='d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 Qe7';
const karte=B=>Bm.musterKarte(B,B.muster.find(m=>m.pfad==PFLICHT));
// Attrappe wie in ru3, dazu Pausen und Eingabe im Protokoll
function attrappe({zug=null,wahl=()=>null,ru=D,widerlege,erklaere,urteile}={}){const log=[],brett=[];
 const Brett={set(f,o){brett.push(['set',f,o?.last?.san||null])},hint(q){brett.push(['hint',[].concat(q)])},arrows(l){brett.push(['pfeil',l])}};
 const ctx={B:Brett,ru,widerlege,erklaere,urteile,de:s=>s,pause:async()=>{log.push('pause')},alive:()=>{},acts:()=>{},
  say:(...a)=>log.push('say:'+a[0]+'|'+(a[1]||'')),ask:(...a)=>log.push('ask:'+a[0]),talk:{set innerHTML(h){}},
  choose:async l=>{log.push('choose:'+l.map(x=>x[0]).join('/'));const w=wahl('choose',l);return w===undefined||w===null?l.at(-1)[1]:w},
  input:async()=>{log.push('input');return{m:{san:zug}}}};
 return{ctx,log,brett,gesagt:()=>log.filter(x=>x.startsWith('say:')).map(x=>x.slice(4).split('|')[0])}}
const lauf=async(B,k,o)=>{const A=attrappe(o);const r=await Bm.musterLauf(A.ctx,B,{id:k.id});return{A,r}};
const nachZug=A=>A.log.slice(A.log.indexOf('input')+1);
const keinRechnen=async()=>{throw new Error('nicht rechnen')};
// Urteil wie Wl.urteilKurz/urteilMehr (nur die Felder, die musterLauf braucht)
const urteil=(t,cp,best,W=null)=>async(fen,san)=>({zug:san,cp,best:{cp:best},urteil:{t},widerlegung:W});
const W4={schritte:[{san:'Bxg3',satz:'Bxg3 schlägt den Läufer auf g3.'},{san:'hxg3'},{san:'e5'},{san:'dxe5'}],ergebnis:{art:'material',satz:'Er gewinnt einen Bauern.'}};

test('Frage verschwindet mit der Antwort, vor dem ersten Satz danach',async()=>{const k=karte(BW);
 for(const zug of ['Ne5','O-O','e4']){const {A}=await lauf(BW,k,{zug,urteile:urteil('fehler',-90,60,W4),widerlege:keinRechnen});const n=nachZug(A);
  assert.equal(n[0],'ask:',zug+': Frage geräumt');assert.ok(n.findIndex(x=>x.startsWith('say:'))>0)}});

test('Nach dem Zug kommt jeder Satz nach einer Pause (löst den Anker, neuester Satz sichtbar), auch bei „Unterschied zeigen“',async()=>{const k=karte(BW);
 for(const zug of ['Ne5','O-O','e4']){const {A}=await lauf(BW,k,{zug,urteile:urteil('fehler',-90,60,W4),widerlege:keinRechnen,wahl:(a,l)=>l.some(x=>x[1]=='u')?'u':null});const n=nachZug(A);
  for(let i=0;i<n.length;i++)if(n[i].startsWith('say:'))assert.equal(n[i-1],'pause',zug+': ohne Pause vor '+n[i])}});

test('Urteil zuerst: Fehler mit Abstand, was der Zug zulässt, Folge mit Spieler je Zug auf dem Brett, dann der gesuchte Zug',async()=>{const k=karte(BW);let wl=0;
 const {A}=await lauf(BW,k,{zug:'O-O',urteile:urteil('fehler',-90,60,W4),widerlege:async()=>{wl++;return null}});const s=A.gesagt();
 const soll=['O-O ist ein Fehler.','O-O kostet hier 1,5 Bauern.','Bxg3 lässt du damit zu.','Bxg3 schlägt den Läufer auf g3.','Du spielst: hxg3.','Er spielt: e5.','Du spielst: dxe5.','Er gewinnt einen Bauern.','Gesucht war: Ne5.'];
 const i0=s.indexOf(soll[0]);assert.ok(i0>=0);assert.deepEqual(s.slice(i0,i0+soll.length),soll);assert.equal(wl,0,'Widerlegung kommt aus dem Urteil');
 assert.ok(A.log.includes('say:O-O ist ein Fehler.|trap'),'Fehlerton');
 // jeder Zug der Folge steht danach auf dem Brett, in der Reihenfolge
 const sets=A.brett.filter(x=>x[0]=='set').map(x=>x[2]);const j=sets.indexOf('O-O');assert.ok(j>=0,'Brett zeigt den gespielten Zug');
 assert.deepEqual(sets.slice(j,j+5),['O-O','Bxg3','hxg3','e5','dxe5']);
 const c=new Chess(k.fen);for(const z of ['O-O','Bxg3','hxg3','e5','dxe5'])c.move(z);assert.ok(A.brett.some(x=>x[0]=='set'&&x[1]==c.fen()))});

test('Ungenau, spielbar und gleich gut',async()=>{const k=karte(BW);
 let {A}=await lauf(BW,k,{zug:'O-O',urteile:urteil('fehler',0,100,{schritte:[{san:'Bxg3'}],ergebnis:{art:'nichts'}}),widerlege:keinRechnen});let s=A.gesagt();
 assert.ok(s.includes('O-O ist ungenau.'));assert.ok(s.includes('O-O kostet hier 1,0 Bauern.'));assert.ok(s.includes('Bxg3 lässt du damit zu.'));
 ({A}=await lauf(BW,k,{zug:'O-O',urteile:urteil('geht',20,70),widerlege:keinRechnen}));s=A.gesagt();
 assert.ok(A.log.includes('say:O-O ist spielbar.|'),'ohne Fehlerton');assert.ok(s.includes('O-O kostet hier 0,5 Bauern.'));assert.ok(!s.some(t=>t.endsWith(" lässt du damit zu.")));assert.ok(s.includes('Gesucht war: Ne5.'));
 ({A}=await lauf(BW,k,{zug:'O-O',urteile:urteil('genau',55,60),widerlege:keinRechnen}));s=A.gesagt();
 assert.ok(s.includes('O-O geht hier auch. Das Muster ist aber: Ne5.'));assert.ok(!s.includes('Gesucht war: Ne5.'));assert.ok(!A.log.some(x=>x.endsWith('|trap')&&x.includes('O-O')))});

test('zugUrteil: Stufen, Abstand ab 30 cp, entscheidend, ohne Urteil null',()=>{const R=(t,cp,b)=>({zug:'a3',cp,best:{cp:b},urteil:{t}});
 assert.equal(Ur.zugUrteil(null,'Ne5'),null);assert.equal(Ur.zugUrteil({zug:'a3',cp:null,best:null,urteil:null},'Ne5'),null);
 assert.equal(Ur.zugUrteil(R('genau',50,60),'Ne5').art,'auch');
 assert.deepEqual(Ur.zugUrteil(R('geht',40,60),'Ne5').saetze,['a3 ist spielbar.']);
 assert.deepEqual(Ur.zugUrteil(R('fehler',-89,60),'Ne5').saetze,['a3 ist ungenau.','a3 kostet hier 1,5 Bauern.']);
 assert.deepEqual(Ur.zugUrteil(R('fehler',-90,60),'Ne5').saetze,['a3 ist ein Fehler.','a3 kostet hier 1,5 Bauern.']);
 assert.deepEqual(Ur.zugUrteil(R('fehler',-1000,60),'Ne5').saetze,['a3 ist ein Fehler.','a3 verliert hier entscheidend.'])});

test('Ohne Engine-Urteil wie bisher: gesucht, Folge aus widerlege, jetzt gespielt',async()=>{const k=karte(BW);
 const {A}=await lauf(BW,k,{zug:'O-O',widerlege:async()=>W4});const s=A.gesagt();const g=s.indexOf('Gesucht war: Ne5.');assert.ok(g>=0&&g<s.indexOf('Bxg3 lässt du damit zu.'))});

test('Merkmal steht auf jeder Karte mit eigenem Zug vor der Frage (Lücke aus RU.3 geschlossen)',async()=>{let n=0;
 for(const B of [BW,BS])for(const m of B.muster){const k=Bm.musterKarte(B,m);if(!k.eigenerZug)continue;n++;const K=Ur.musterKette(D,B,k,null);
  assert.ok(K.merkmal,m.id+' Merkmal');assert.ok(!k.x.includes(K.merkmal)&&!(k.f||'').includes(K.merkmal),m.id+' nicht aus dem Kartentext: '+K.merkmal);
  assert.ok(!K.merkmal.includes(k.sollZug)&&!K.merkmal.includes(new Chess(k.fen).move(k.sollZug).to),m.id+' verrät den Zug: '+K.merkmal);
  const {A}=await lauf(B,k,{zug:k.sollZug});const fr=A.log.indexOf('ask:'+Ur.KARTE.frage),i=A.log.findIndex(x=>x.startsWith('say:'+K.merkmal+'|'));assert.ok(i>=0&&i<fr,m.id)}
 assert.equal(n,16)});

test('„Unterschied zeigen“: zuerst was zu sehen ist, dann Unterschied, Zug dort, Grund; Folge auf dem Brett gespielt',async()=>{let mitFolge=0;
 for(const B of [BW,BS])for(const m of B.muster){const k=Bm.musterKarte(B,m);if(!k.eigenerZug)continue;const Z=Ur.unterschiedZeigen(D,B,k);if(!Z.length)continue;
  const {A}=await lauf(B,k,{zug:k.sollZug,wahl:(a,l)=>l.some(x=>x[1]=='u')?'u':null});const s=A.gesagt();
  for(const u of Z){assert.equal(u.saetze[0],Ur.KARTE.zeige);
   const a=s.findIndex((t,j)=>t==u.saetze[0]&&s.slice(j,j+u.saetze.length).join('\n')==u.saetze.join('\n'));assert.ok(a>=0,m.id+' Sätze in Reihenfolge');
   if(u.folge){mitFolge++;const S=Ur.schritteVon(u.folge.start,u.folge.san);assert.equal(S.length,u.folge.san.length,m.id+' Folge spielbar');
    for(const T of Ur.folgeTexte(S))for(const t of T)assert.ok(s.includes(t),m.id+': '+t);assert.ok(A.brett.some(x=>x[0]=='set'&&x[1]==S.at(-1).m.after),m.id+' letzter Zug auf dem Brett')}}}
 assert.ok(mitFolge>=1,'mindestens eine Verwandte mit Folge: '+mitFolge)});

test('Verwechslung mit Folge aus den Daten: gespielt, mit Ergebnis; die Zugfolge der Karte Zug um Zug auf dem Brett',async()=>{let n=0;
 for(const B of [BW,BS])for(const m of B.muster){const k=Bm.musterKarte(B,m);if(!k.eigenerZug)continue;const S=Ur.stellungen(B);
  for(const v of Ur.musterKette(D,B,k,null).verwandte){if(!v.legalHier)continue;const zt=S.ix.get(v.id).zt,san=new Chess(k.fen).move({from:zt.slice(0,2),to:zt.slice(2,4),promotion:zt[4]}).san;
   const K=Ur.musterKette(D,B,k,san);if(K.gespielt?.art!='verwandte'||!K.gespielt.folge)continue;n++;
   const {A}=await lauf(B,k,{zug:san,widerlege:keinRechnen,urteile:keinRechnen});const s=A.gesagt(),mm=new Chess(k.fen).move(san),St=Ur.schritteVon(mm.after,K.gespielt.folge);
   assert.equal(St.length,K.gespielt.folge.length);assert.ok(s.includes(Ur.folgeTexte(St)[0][0]),m.id+' '+san);assert.ok(A.brett.some(x=>x[0]=='set'&&x[1]==St.at(-1).m.after));
   if(K.gespielt.ergebnis)assert.ok(s.includes(K.gespielt.ergebnis));assert.ok(s.indexOf('Gesucht war: '+k.sollZug+'.')>s.indexOf(Ur.folgeTexte(St)[0][0]))}}
 assert.ok(n>=1,'Verwechslungen mit Folge: '+n);
 const k=karte(BW),{A}=await lauf(BW,k,{zug:'Ne5'});const sets=A.brett.filter(x=>x[0]=='set').map(x=>x[1]);
 for(const f of k.folge)assert.ok(sets.includes(f.fen),'Zugfolge der Karte: '+f.san)});

test('Neue feste Sätze: kurz, ohne Person, Zug am Anfang oder Ende',()=>{for(const t of ['spielbar','ungenau','fehler','laesst','er','du','zeige']){const x=Ur.KARTE[t];
  assert.ok(x.length<=Ur.GRUND.SATZ_MAX);assert.doesNotMatch(x,NAMEN);if(x.includes('{zug}'))assert.match(x,/^\{zug\}|\{zug\}( zu)?\.$/)}});

// Browserbefund 29.12. (390×844): say() hängt „Zeig es mir“ nach dem Rollen an, die Blase ragte 13 px unter den Verlauf.
// Darum holt musterLauf nach jeder Ausgabe den neuesten Satz selbst ins Bild.
test('Nach jedem Satz und vor jeder Knopfreihe wird der neueste Satz ins Bild geholt',async()=>{const k=karte(BW);
 for(const zug of ['Ne5','O-O']){const A=attrappe({zug,urteile:urteil('fehler',-90,60,W4),widerlege:keinRechnen,wahl:(a,l)=>l.some(x=>x[1]=='u')?'u':null});
  A.ctx.talk={set innerHTML(h){},get lastElementChild(){return{scrollIntoView:o=>{assert.equal(o.block,'nearest');A.log.push('nah')}}}};
  await Bm.musterLauf(A.ctx,BW,{id:k.id});const n=nachZug(A);assert.ok(n.some(x=>x.startsWith('say:')));
  for(let i=0;i<n.length;i++)if(n[i].startsWith('say:'))assert.equal(n[i+1],'nah',zug+': nicht ins Bild geholt nach '+n[i])}});

test('Ändert der Verlauf seine Höhe, bleibt der neueste Satz im Bild; danach abgemeldet',async()=>{const k=karte(BW),alt=globalThis.ResizeObserver;let cb=null,an=0,ab=0,nah=0,karteDa=true;
 globalThis.ResizeObserver=class{constructor(f){cb=f}observe(){an++}disconnect(){ab++}};
 try{const A=attrappe({zug:'Ne5'});
  A.ctx.talk={nodeType:1,set innerHTML(h){},querySelector:q=>q=='[data-mk]'&&karteDa?{}:null,get lastElementChild(){return{scrollIntoView:()=>nah++}}};
  await Bm.musterLauf(A.ctx,BW,{id:k.id});assert.equal(an,1);assert.equal(ab,1,'am Ende abgemeldet');
  const n0=nah;cb();assert.equal(nah,n0+1,'bei Größenänderung ins Bild geholt');
  karteDa=false;cb();assert.equal(nah,n0+1);assert.equal(ab,2,'ohne Karte im Verlauf abgemeldet')}
 finally{globalThis.ResizeObserver=alt}});
