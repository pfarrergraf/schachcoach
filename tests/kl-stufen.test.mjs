// KL.2 bis KL.4: Lektionen der Stufen 0 bis 5 (kinder/stufen.js, kinder/stufen/*.json). Rechnet nichts mit Stockfish, vergleicht
// nur mit den gespeicherten Bewertungen aus tools/kinder.mjs.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import {Chess} from '../chess.js';
import * as S from '../kinder/stufen.js';
import {fehler,mitEngine,aufgabenVon,spieleVon,spielFehler,TIEFE} from '../tools/kinder.mjs';

const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const STUFEN=[0,1,2,3,4,5],D=Object.fromEntries(STUFEN.map(n=>[n,lies(S.DATEIEN[n])])),P=lies('kinder/pruefung.json');
const alle=()=>STUFEN.flatMap(n=>D[n].l.map(L=>({n,L})));
const schritte=()=>alle().flatMap(({n,L})=>L.schritte.map(s=>({n,L,s})));
const FELD=/^[a-h][1-8]$/,ARTEN=['zeig','zusammen','allein','spiel'];
const FELDREGEL=['turm','laeufer','dame','koenig','springer','bauer','schach','abwehr','ungedeckt','deckt','eigen','drohung','unentwickelt'],WAHLREGEL=['matt','patt'],SCHACHREGEL=['schach','abwehr','matt','patt'];
// Lektionen je Thema: eine in Stufe 0, 1 und 5 (je Figur, Regel, Eröffnungsthema), zwei in Stufe 2 bis 4; Italienisch in zwei Teilen
const MIN={0:1,1:1,2:2,3:2,4:2,5:1};
const stellung=f=>f.split(' ').slice(0,4).join(' ');

test('jedes Thema hat Lektionen: Stufe 0, 1 und 5 je eine, Stufe 2 bis 4 je zwei, Italienisch zwei',()=>{
 assert.ok(D[5].l.filter(L=>L.thema=='italienisch').length>=2,'Italienisch bis Zug 6 in zwei Lektionen');
 for(const n of STUFEN){const T=S.STUFEN[n].themen;
  for(const t of T)assert.ok(D[n].l.filter(L=>L.thema==t).length>=MIN[n],'Stufe '+n+' '+t);
  for(const L of D[n].l)assert.ok(T.includes(L.thema),L.id+' gehört nicht zu Stufe '+n)}});

test('Lektion: zeigen, zusammen, allein, Spiel in dieser Reihenfolge; mindestens drei allein; fünf bis zehn Schritte',()=>{
 const ids=new Set;
 for(const {L} of alle()){assert.ok(!ids.has(L.id),L.id);ids.add(L.id);assert.ok(L.titel.k8&&L.ziel.k8,L.id);
  const a=L.schritte.map(s=>s.art);assert.ok(a.every(x=>ARTEN.includes(x)),L.id);
  for(const x of ARTEN)assert.ok(a.includes(x),L.id+' ohne '+x);
  assert.deepEqual([...a].sort((x,y)=>ARTEN.indexOf(x)-ARTEN.indexOf(y)),a,L.id+' Reihenfolge');
  assert.ok(a.filter(x=>x=='allein').length>=3,L.id);assert.ok(a.length>=5&&a.length<=10,L.id)}
 for(const {L,s} of schritte()){assert.ok(s.id.startsWith(L.id+'-'),s.id);assert.ok(!ids.has(s.id),s.id);ids.add(s.id)}});

test('Stellungen gültig (nur die Seite am Zug darf im Schach stehen, und nur bei Schach, Abwehr, Matt, Patt), Züge zum Vorspielen erlaubt, Pfeile und Felder echte Felder, Seite stimmt',()=>{
 for(const {L,s} of schritte()){const c=new Chess(s.fen),er=c.turn()=='w'?'b':'w';assert.ok(['w','b'].includes(s.seite),s.id);
  if(c.isCheck())assert.ok(SCHACHREGEL.includes(L.thema),s.id+': Seite am Zug steht im Schach, Thema '+L.thema);
  assert.ok(!c.isAttacked(c.findPiece({type:'k',color:er})[0],c.turn()),s.id+': König der Seite, die nicht am Zug ist, steht im Schach');
  if(s.art!='zeig')assert.equal(s.seite,c.turn(),s.id+' seite');
  // beim kleinen Spiel sind zuege die Antworten des Gegners (zwischen den Zügen des Kindes; tests/kz10.test.mjs spielt sie nach)
  if(s.art!='spiel')for(const m of s.zuege||[])assert.ok(c.move(m),s.id+' '+m);
  for(const [v,n] of s.pfeile||[])assert.ok(FELD.test(v)&&FELD.test(n),s.id);
  for(const f of s.felder||[])assert.ok(FELD.test(f),s.id);
  assert.ok(s.text.k8,s.id)}});

test('keine Stellung doppelt, keine aus der Prüfung (sonst verrät die Übung die Prüfung)',()=>{
 const F=schritte().map(({s})=>stellung(s.fen));assert.equal(new Set(F).size,F.length);
 const Q=new Set(P.a.map(a=>stellung(a.fen)));for(const {s} of schritte())assert.ok(!Q.has(stellung(s.fen)),s.id)});

test('Aufgaben in der Form der Schnittstelle',()=>{
 for(const {s} of schritte())if(s.art=='zusammen'||s.art=='allein'){
  assert.ok(['zug','felder','wahl'].includes(s.aufgabe),s.id);assert.ok(s.hilfe.k8&&s.warum.k8,s.id);
  if(s.aufgabe=='wahl')assert.ok(Number.isInteger(s.ziel)&&s.ziel<s.wahl.length,s.id);
  else{assert.ok(Array.isArray(s.ziel)&&s.ziel.length,s.id);assert.equal(s.wahl,undefined,s.id)}}
 for(const n of STUFEN)for(const a of aufgabenVon(D[n])){const s=schritte().find(x=>x.s.id==a.id).s;
  assert.equal(s.aufgabe=='felder',FELDREGEL.includes(a.thema),a.id+': Regel '+a.thema+' passt nicht zu '+s.aufgabe);
  assert.equal(s.aufgabe=='wahl',WAHLREGEL.includes(a.thema),a.id+': Regel '+a.thema+' passt nicht zu '+s.aufgabe)}});

test('jede Lösung stimmt: chess.js für Felder, Matt, Mitte und Entwicklung, Buch für Italienisch, Stockfish-Fenster für Wert, Tausch, Abwehr und Fallen',()=>{
 for(const n of STUFEN){const d=D[n];
  for(const a of aufgabenVon(d)){assert.deepEqual(fehler(a,d.sf[a.id]),[],a.id);
   if(mitEngine(a)){assert.equal(d.sf[a.id].fen,a.fen,a.id);assert.ok(d.sf[a.id].t>=TIEFE,a.id)}}
  assert.deepEqual(Object.keys(d.sf).sort(),[...aufgabenVon(d).filter(mitEngine),...spieleVon(d)].map(x=>x.id).sort(),
   'Bewertungen genau für Engine-Aufgaben und Spiele, Stufe '+n)}});

test('jedes Spiel kann sein Ziel erreichen',()=>{
 for(const n of STUFEN)for(const s of spieleVon(D[n])){assert.ok(['matt','mehr','halten'].includes(s.ziel),s.id);
  assert.ok(Number.isInteger(s.grenze)&&s.grenze>=3&&s.grenze<=20,s.id);assert.ok(s.hilfe.k8,s.id);
  assert.deepEqual(spielFehler(s,D[n].sf[s.id]),[],s.id);assert.ok(D[n].sf[s.id].t>=TIEFE,s.id)}});

test('lektionen(): ohne Daten leer, nach laden() mit Texten der Gruppe, ohne Prüfregel; richtig() für Schritte',()=>{
 assert.deepEqual(S.lektionen(6),[]);
 for(const n of STUFEN){assert.equal(S.laden(n,D[n]),D[n].l.length);const L=S.lektionen(n,'k8'),K=S.lektionen(n,'k5');
  if(FERTIG.includes(n))for(const g of GRUPPEN.slice(1)){const G=S.lektionen(n,g);assert.equal(G.length,L.length);
   for(let i=0;i<L.length;i++){assert.equal(G[i].titel,D[n].l[i].titel[g]);assert.equal(G[i].schritte[0].text,D[n].l[i].schritte[0].text[g],'Gruppe '+g)}}
  else assert.deepEqual(K,L,'k5 fehlt noch, also gilt k8');assert.equal(L.length,D[n].l.length);
  for(const l of L){assert.equal(l.stufe,n);assert.equal(typeof l.titel,'string');assert.equal(typeof l.ziel,'string');
   for(const s of l.schritte){assert.equal(typeof s.text,'string',s.id);assert.equal(s.regel,undefined,s.id);
    if(s.hilfe!=null)assert.equal(typeof s.hilfe,'string',s.id)}}}
 const s=S.lektionen(2).flatMap(l=>l.schritte),z=s.find(x=>x.id=='wert-1-zus'),f=s.find(x=>x.id=='ungedeckt-1-a1');
 assert.ok(S.richtig(z,'Nxf5'));assert.ok(!S.richtig(z,'Nxd5'));
 assert.ok(S.richtig(f,['e4','a8']));assert.ok(!S.richtig(f,['e4']));
 const p=S.lektionen(1).flatMap(l=>l.schritte).find(x=>x.id=='patt-1-zus');assert.equal(p.wahl.length,3);assert.equal(typeof p.wahl[1],'string');
 assert.ok(S.richtig(p,1));assert.ok(!S.richtig(p,0))});

// Sprache je Altersgruppe wie in der Prüfung: kurze, vollständige Sätze, kein „Dann“ am Satzanfang, kein Lob ohne Grund.
// k8 höchstens 12 Wörter je Satz; k5 höchstens 8 Wörter und 4 Sätze, nie länger als k8 (fast alles zeigt das Brett);
// k11 höchstens 14 Wörter (mehr Hintergrund), k14 höchstens 16 (sachlich). KL.5: k5, k11, k14 fertig für die Stufen in FERTIG.
const GRUPPEN=['k8','k5','k11','k14'],WORTE={k8:12,k5:8,k11:14,k14:16},FERTIG=[0,1,2,3];
const saetze=s=>s.replace(/„[^“]*“/g,'X').split(/(?<=[.!?])\s+/).filter(Boolean);
const woerter=s=>s.split(/\s+/).filter(w=>/[A-Za-zÄÖÜäöüß0-9]/.test(w)).length;
// alle Textobjekte [wo, {k8, k5?, …}]
function objekte(){const L=[];const rein=(o,w)=>{if(o?.k8)L.push([w,o])};
 for(const {L:l} of alle()){rein(l.titel,l.id);rein(l.ziel,l.id)}
 for(const {s} of schritte()){for(const k of ['text','hilfe','warum'])rein(s[k],s.id);for(const x of s.wahl||[])rein(x,s.id)}
 return L}
const texte=g=>objekte().filter(([,o])=>o[g]).map(([w,o])=>[w,o[g]]);
test('KL.5: in den fertigen Stufen hat jeder Text k5, k11 und k14, auch der Stufentitel; sonst keine Gruppe außer k8',()=>{
 for(const n of STUFEN){const fertig=FERTIG.includes(n);
  for(const g of GRUPPEN.slice(1))assert.equal(!!S.STUFEN[n].titel[g],fertig,'Stufe '+n+' Titel '+g);
  const ids=new Set(D[n].l.flatMap(L=>[L.id,...L.schritte.map(s=>s.id)]));
  for(const [w,o] of objekte())if(ids.has(w))for(const g of GRUPPEN.slice(1))assert.equal(typeof o[g]=='string'&&o[g].length>0,fertig,w+' '+g)}});
for(const g of GRUPPEN){
 test('Sprache '+g+': höchstens '+WORTE[g]+' Wörter je Satz, kein „Dann“ am Anfang, kein leeres Lob, keine Verniedlichung',()=>{
  for(const [w,t] of texte(g)){for(const s of saetze(t)){assert.ok(woerter(s)<=WORTE[g],w+': '+s);assert.ok(!/^(Dann|Und dann)\b/.test(s),w+': '+s)}
   assert.ok(!/\b(Super|Toll|Prima|Klasse|Bravo|Spitze|Wow)\b/i.test(t),w+': '+t);assert.ok(!/\b(?!(Zeichen|Italienischen)\b)[A-ZÄÖÜ][a-zäöüß]+(chen|lein)\b/.test(t),'keine Verniedlichung: '+t)}});
 test('Sprache '+g+': abwechslungsreiche Satzanfänge in Erklärungen und Vorführungen',()=>{
  const A=[];for(const {s} of schritte()){if(s.art!='zeig'&&!s.warum)continue;const t=(s.warum||s.text)[g];if(!t)continue;
   const W=saetze(t).map(x=>x.split(' ')[0]);A.push(...W);
   for(let i=1;i<W.length;i++)assert.notEqual(W[i],W[i-1],s.id+': zweimal „'+W[i]+'“ hintereinander')}
  const n={};for(const w of A)n[w]=(n[w]||0)+1;const top=Math.max(...Object.values(n));assert.ok(top/A.length<=0.25,JSON.stringify(n))})}
test('Sprache k5: sehr kurz, höchstens vier Sätze und nie länger als k8',()=>{
 for(const [w,o] of objekte())if(o.k5){assert.ok(saetze(o.k5).length<=4,w+': '+o.k5);assert.ok(woerter(o.k5)<=woerter(o.k8),w+': k5 länger als k8: '+o.k5)}});
