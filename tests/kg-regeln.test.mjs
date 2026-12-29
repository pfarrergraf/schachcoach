// KG.4: Turnierwissen als Lektionen der Stufe 6 (kinder/turnier.js, REGELN). Form wie tests/kl-stufen.test.mjs; jede Antwort, die
// chess.js entscheiden kann, wird hier nachgerechnet (Felder, Schläge, Patt, Matt, Material, deutsche Schreibweise).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import {Chess} from '../chess.js';
import * as S from '../kinder/stufen.js';
import {REGELN} from '../kinder/turnier.js';

const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const schritte=()=>REGELN.flatMap(L=>L.schritte.map(s=>({L,s})));
const aufgaben=()=>schritte().filter(({s})=>s.art=='zusammen'||s.art=='allein');
const FELD=/^[a-h][1-8]$/,ARTEN=['zeig','zusammen','allein','spiel'],stellung=f=>f.split(' ').slice(0,4).join(' ');
const INHALTE=['uhr','beruehrt','notation','remis','patt','unmoeglich','schiedsrichter','hand','ruhe','niederlage'];
const NACHFRAGEN=['uhr-1','beruehrt-2','notation-1','remis-2','ruhe-1'];
const gegner=c=>c=='w'?'b':'w';
const figuren=(c,farbe)=>c.board().flat().filter(p=>p&&p.color==farbe);
const zuegeVon=(c,feld)=>c.moves({square:feld,verbose:true}).map(m=>m.san).sort();
const sortiert=a=>[...a].sort();
// SAN von chess.js in deutscher Schreibweise (K D T L S, Umwandlung ohne =, Rochade mit Nullen)
const deutsch=san=>san.replace(/^O-O-O/,'0-0-0').replace(/^O-O/,'0-0').replace(/=?([QRBN])(?=[+#]?$)/,(_,p)=>({Q:'D',R:'T',B:'L',N:'S'})[p])
 .replace(/^[QRBNK]/,p=>({Q:'D',R:'T',B:'L',N:'S',K:'K'})[p]);

test('Stufe 6: alle fünf Themen, alle Punkte aus KG.4, eindeutige Kennungen auch gegen die Stufen 0 bis 4',()=>{
 const T=S.STUFEN.find(s=>s.id==6).themen;
 for(const t of T)assert.ok(REGELN.some(L=>L.thema==t),'Thema '+t);
 for(const L of REGELN){assert.equal(L.stufe,6,L.id);assert.ok(T.includes(L.thema),L.id);assert.ok(L.id.startsWith(L.thema+'-'),L.id)}
 assert.deepEqual(sortiert(new Set(REGELN.flatMap(L=>L.inhalt))),sortiert(INHALTE));
 const ids=new Set([0,1,2,3,4].flatMap(n=>lies(S.DATEIEN[n]).l.flatMap(L=>[L.id,...L.schritte.map(s=>s.id)])));
 for(const L of REGELN){assert.ok(!ids.has(L.id),L.id);ids.add(L.id)}
 for(const {L,s} of schritte()){assert.ok(s.id.startsWith(L.id+'-'),s.id);assert.ok(!ids.has(s.id),s.id);ids.add(s.id)}});

test('Lektion: zeigen, zusammen, allein in dieser Reihenfolge; mindestens drei allein; fünf bis zehn Schritte',()=>{
 for(const L of REGELN){assert.ok(L.titel.k8&&L.ziel.k8,L.id);const a=L.schritte.map(s=>s.art);
  assert.ok(a.every(x=>ARTEN.includes(x)),L.id);for(const x of ['zeig','zusammen','allein'])assert.ok(a.includes(x),L.id+' ohne '+x);
  assert.deepEqual([...a].sort((x,y)=>ARTEN.indexOf(x)-ARTEN.indexOf(y)),a,L.id+' Reihenfolge');
  assert.ok(a.filter(x=>x=='allein').length>=3,L.id);assert.ok(a.length>=5&&a.length<=10,L.id)}});

test('Stellungen gültig (nur die Seite am Zug darf im Schach stehen), Seite stimmt, Züge, Pfeile und Felder echt, keine Stellung doppelt',()=>{
 for(const {s} of schritte()){const c=new Chess(s.fen),er=gegner(c.turn());assert.ok(['w','b'].includes(s.seite),s.id);
  assert.equal(figuren(c,'w').filter(p=>p.type=='k').length,1,s.id);assert.equal(figuren(c,'b').filter(p=>p.type=='k').length,1,s.id);
  assert.ok(!c.isAttacked(c.findPiece({type:'k',color:er})[0],c.turn()),s.id+': König der Seite, die nicht am Zug ist, steht im Schach');
  if(s.art!='zeig')assert.equal(s.seite,c.turn(),s.id+' seite');
  // beim kleinen Spiel sind zuege die Antworten des Gegners (zwischen den Zügen des Kindes; tests/kz10.test.mjs spielt sie nach)
  if(s.art!='spiel')for(const m of s.zuege||[])assert.ok(c.move(m),s.id+' '+m);
  for(const [v,n] of s.pfeile||[])assert.ok(FELD.test(v)&&FELD.test(n),s.id);
  for(const f of s.felder||[])assert.ok(FELD.test(f),s.id);assert.ok(s.text.k8,s.id)}
 const F=schritte().map(({s})=>stellung(s.fen));assert.equal(new Set(F).size,F.length);
 const Q=new Set(lies('kinder/pruefung.json').a.map(a=>stellung(a.fen)));for(const {s} of aufgaben())assert.ok(!Q.has(stellung(s.fen)),s.id)});

test('Aufgaben in der Form der Schnittstelle; Wahl mit drei Antworten, die richtige nicht immer an derselben Stelle',()=>{
 const stellen=new Set;
 for(const {s} of aufgaben()){assert.ok(['zug','felder','wahl'].includes(s.aufgabe),s.id);assert.ok(s.hilfe?.k8&&s.warum?.k8,s.id);
  const c=new Chess(s.fen);
  if(s.aufgabe=='wahl'){assert.ok(s.wahl.length>=3&&s.wahl.every(x=>x.k8),s.id);assert.ok(Number.isInteger(s.ziel)&&s.ziel>=0&&s.ziel<s.wahl.length,s.id);stellen.add(s.ziel)}
  else{assert.ok(Array.isArray(s.ziel)&&s.ziel.length,s.id);assert.equal(s.wahl,undefined,s.id)}
  if(s.aufgabe=='zug'){const m=c.moves();for(const z of s.ziel)assert.ok(m.includes(z),s.id+': '+z+' ist nicht erlaubt (SAN von chess.js)')}
  if(s.aufgabe=='felder')for(const f of s.ziel)assert.ok(FELD.test(f)&&c.get(f),s.id+' '+f)}
 assert.equal(stellen.size,3,'richtige Antwort an Stelle 0, 1 und 2')});

test('jede Lösung, die chess.js prüfen kann, stimmt',()=>{
 const n=aufgaben().filter(({s})=>s.regel).length;assert.ok(n>=20,'geprüfte Aufgaben: '+n);
 for(const {s} of aufgaben()){const r=s.regel;if(!r)continue;const c=new Chess(s.fen),ich=c.turn(),er=gegner(ich);
  const nicht=t=>t!='k'&&t!='p';
  switch(r.art){
   case'beruehrt':assert.equal(c.get(r.feld)?.color,ich,s.id);assert.deepEqual(sortiert(s.ziel),zuegeVon(c,r.feld),s.id);break;
   case'schlagen':assert.equal(c.get(r.feld)?.color,er,s.id);
    assert.deepEqual(sortiert(s.ziel),c.moves({verbose:true}).filter(m=>m.to==r.feld&&m.captured).map(m=>m.san).sort(),s.id);break;
   case'festsitzt':assert.equal(c.get(r.feld)?.color,ich,s.id);assert.deepEqual(zuegeVon(c,r.feld),[],s.id);assert.ok(c.moves().length,s.id);break;
   case'rochade':assert.ok(c.moves().includes('O-O'),s.id);break;
   case'notation':{const z=s.text.k8.match(/steht (\S+)\./)?.[1],o=x=>x.replace(/[+#]/g,'');assert.ok(z,s.id);assert.equal(z,deutsch(s.ziel[0]),s.id);
    assert.deepEqual(sortiert(s.ziel),c.moves().filter(m=>o(deutsch(m))==o(z)).sort(),s.id+': '+z+' ist nicht eindeutig');break}
   case'schreiben':{const m=c.moves({verbose:true}).find(m=>m.from==r.von&&m.to==r.nach);assert.ok(m,s.id);
    assert.equal(s.wahl[s.ziel].k8,deutsch(m.san),s.id);assert.equal(s.wahl.filter(x=>x.k8==deutsch(m.san)).length,1,s.id);
    assert.ok(s.text.k8.includes(r.nach),s.id);break}
   case'illegal':assert.equal(c.get(r.von)?.color,ich,s.id);assert.ok(!c.moves({verbose:true}).some(m=>m.from==r.von&&m.to==r.nach),s.id);break;
   case'patt':assert.ok(c.isStalemate(),s.id);break;
   case'matt':assert.ok(c.isCheckmate(),s.id);break;
   case'remis_material':assert.ok(c.isInsufficientMaterial(),s.id);break;
   case'spielbar':assert.ok(!c.isGameOver()&&!c.isInsufficientMaterial(),s.id);break;
   case'gegner_nackt':assert.deepEqual(figuren(c,er).map(p=>p.type),['k'],s.id);break;
   case'gegner_kann_matt':assert.ok(figuren(c,er).some(p=>['q','r','p'].includes(p.type)),s.id);break;
   case'angegriffen':{const F=c.board().flat().filter(p=>p&&p.color==ich);
    assert.ok(!F.some(p=>p.type=='p'&&c.isAttacked(p.square,er)),s.id+': ein Bauer ist angegriffen, die Frage wäre unklar');
    assert.deepEqual(sortiert(s.ziel),F.filter(p=>nicht(p.type)&&c.isAttacked(p.square,er)).map(p=>p.square).sort(),s.id);break}
   case'schlagbar':assert.deepEqual(sortiert(s.ziel),[...new Set(c.moves({verbose:true}).filter(m=>m.captured).map(m=>m.to))].sort(),s.id);break;
   default:assert.fail(s.id+': unbekannte Regel '+r.art)}}});

test('Zeitregel, Remis durch Material und Patt in den Vorführungen stimmen',()=>{
 const z=id=>new Chess(schritte().find(x=>x.s.id==id).s.fen);
 {const c=z('uhr-1-zeit'),er=gegner(schritte().find(x=>x.s.id=='uhr-1-zeit').s.seite);assert.deepEqual(figuren(c,er).map(p=>p.type),['k']);assert.ok(!c.isInsufficientMaterial())}assert.ok(z('remis-1-wenig').isInsufficientMaterial());assert.ok(z('remis-1-zeig').isStalemate());
 const c=new Chess(),wdh=schritte().find(x=>x.s.id=='remis-2-wdh').s;assert.equal(wdh.fen,c.fen());for(const m of wdh.zuege)c.move(m);assert.ok(c.isThreefoldRepetition())});

test('Abweichungen in Kinderturnieren: „Frag vor dem Turnier nach“ in den Lektionen zu Zeit, unmöglichem Zug, Mitschreiben, Remisangebot und Handy',()=>{
 for(const id of NACHFRAGEN){const L=REGELN.find(x=>x.id==id),T=JSON.stringify(L.schritte);assert.ok(/[Ff]rag vor dem Turnier nach/.test(T),id)}});

test('laden(6) und lektionen(6): Texte der Gruppe, ohne Prüfregel; richtig() nimmt jede Lösung an und lehnt Falsches ab',()=>{
 assert.equal(S.laden(6,{l:REGELN}),REGELN.length);const L=S.lektionen(6,'k8');assert.deepEqual(S.lektionen(6,'k5'),L);
 for(const l of L){assert.equal(l.stufe,6);assert.equal(typeof l.titel,'string');
  for(const s of l.schritte){assert.equal(typeof s.text,'string',s.id);assert.equal(s.regel,undefined,s.id);
   if(s.art!='zusammen'&&s.art!='allein')continue;assert.equal(typeof s.hilfe,'string',s.id);
   if(s.aufgabe=='wahl'){assert.ok(s.wahl.every(x=>typeof x=='string'),s.id);assert.ok(S.richtig(s,s.ziel),s.id);assert.ok(!S.richtig(s,(s.ziel+1)%s.wahl.length),s.id)}
   if(s.aufgabe=='zug'){for(const z of s.ziel)assert.ok(S.richtig(s,z),s.id);const f=new Chess(s.fen).moves().find(m=>!s.ziel.includes(m));if(f)assert.ok(!S.richtig(s,f),s.id+' '+f)}
   if(s.aufgabe=='felder'){assert.ok(S.richtig(s,[...s.ziel].reverse()),s.id);assert.ok(!S.richtig(s,s.ziel.slice(1).concat(s.ziel.length>1?[]:['h9'])),s.id)}}}});

// Sprache (k8) wie in tests/kl-stufen.test.mjs: kurze, vollständige Sätze, kein „Dann“ am Satzanfang, kein Lob ohne Grund
const saetze=s=>s.replace(/„[^“]*“/g,'X').split(/(?<=[.!?])\s+/).filter(Boolean);
const woerter=s=>s.split(/\s+/).filter(w=>/[A-Za-zÄÖÜäöüß0-9]/.test(w)).length;
function texte(){const L=[];const rein=(o,w)=>{if(o?.k8)L.push([w,o.k8])};
 for(const l of REGELN){rein(l.titel,l.id);rein(l.ziel,l.id)}
 for(const {s} of schritte()){for(const k of ['text','hilfe','warum'])rein(s[k],s.id);for(const x of s.wahl||[])rein(x,s.id)}
 return L}
test('Sprache k8: höchstens 12 Wörter je Satz, kein „Dann“ am Anfang, kein leeres Lob, keine Verniedlichung',()=>{
 for(const [w,t] of texte()){for(const s of saetze(t)){assert.ok(woerter(s)<=12,w+': '+s);assert.ok(!/^(Dann|Und dann)\b/.test(s),w+': '+s)}
  assert.ok(!/\b(Super|Toll|Prima|Klasse|Bravo|Spitze|Wow)\b/i.test(t),w+': '+t);assert.ok(!/\b(?!Zeichen\b)[A-ZÄÖÜ][a-zäöüß]+(chen|lein)\b/.test(t),'keine Verniedlichung: '+t)}});
test('Sprache k8: abwechslungsreiche Satzanfänge in Erklärungen und Vorführungen',()=>{
 const A=[];for(const {s} of schritte()){const t=(s.warum||s.text).k8;if(s.art!='zeig'&&!s.warum)continue;
  const W=saetze(t).map(x=>x.split(' ')[0]);A.push(...W);
  for(let i=1;i<W.length;i++)assert.notEqual(W[i],W[i-1],s.id+': zweimal „'+W[i]+'“ hintereinander')}
 const n={};for(const w of A)n[w]=(n[w]||0)+1;const top=Math.max(...Object.values(n));assert.ok(top/A.length<=0.25,JSON.stringify(n))});
