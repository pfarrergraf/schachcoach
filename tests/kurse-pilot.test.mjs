// KA.2: die drei Pilot-Endspiele (n-turmmatt, n-schluesselfelder, n-lucena) gegen die Tablebase-Daten der Liste (kurse/plan/endspiele.json, Spur kn).
// Werte stammen aus der Tablebase (Sicht am Zug, hier umgerechnet auf Weiß), nur wo sie fehlen aus Stockfish (kurs-pruef --wert).
// Die vollen Tabellen liegen seit kn d6213e8 außerhalb des Repos (TB_ABLAGE, node tools/kurs-tb.mjs --pilot); fehlen sie, laufen die Tablebase-Tests nicht.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';import {ENDSPIELE} from '../endspiele.js';import {TB_ABLAGE} from '../tools/kurs-tb.mjs';import path from 'node:path';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const IDS=['n-turmmatt','n-schluesselfelder','n-lucena'],buch=lies('book.json'),plan=lies('kurse/plan/endspiele.json'),sprueche=lies('kurse/merksprueche.json');
const K=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.json`)])),W=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.wert.json`)]));
const P=id=>plan.find(e=>e.id==id),ohne=s=>s.replace(/[!?]+$/,'');
// Tablebase der Ablage: Stellung -> {tb, dtz, dtm} aus Sicht der Seite am Zug, dazu jedes Kind über die Zugliste
const ablage=id=>{try{return JSON.parse(fs.readFileSync(path.join(TB_ABLAGE,id+'.json'),'utf8'))}catch{return null}};
function tb(id){const S=ablage(id)?.stellungen;if(!S)return null;const T={},Z={};for(const [k,v] of Object.entries(S)){T[k]=v;Z[k]=v.zuege||[]}
 for(const v of Object.values(S))for(const z of v.zuege||[]){const c=new Chess(v.fen);c.move(z.san);const e=Ku.epd(c.fen());T[e]??=z}
 return{T,Z}}
const TB=Object.fromEntries(IDS.map(id=>[id,tb(id)])),ohneTB=IDS.some(id=>!TB[id])&&'externe Tablebase-Ablage fehlt: '+TB_ABLAGE;
const weiss=(fen,t)=>{const s=fen.split(' ')[1]=='w';return s?t.tb:{win:'loss',loss:'win',draw:'draw'}[t.tb]};

test('Pilot-Endspiele: Prüfung ohne Fehler, Werte vollständig, nur der bekannte Hinweis',()=>{
 for(const id of IDS){assert.deepEqual(Ku.pruefe(K[id],{wert:W[id],buch}),[],id);
  for(const f of Ku.stellungen(K[id]))assert.ok(Ku.wertVon(W[id],f)!=null||new Chess(f).isGameOver(),`${id}: Wert fehlt für ${f}`);
  const H=Ku.hinweise(K[id],{sprueche,stufen:{k:{}},kurse:K});
  assert.ok(H.every(h=>/^muster-Verweis m-[a-z-]+: kein Musterkurs/.test(h)),id+': '+H.join(' | '))}});

test('Werte mit tb stimmen mit der Tablebase der Ablage überein (umgerechnet auf Weiß)',{skip:ohneTB},()=>{
 for(const id of IDS){let n=0;for(const [e,v] of Object.entries(W[id].k)){if(!v.tb)continue;const t=TB[id].T[e];assert.ok(t,`${id}: ${e} nicht in der Ablage`);
   assert.equal(v.tb,weiss(e,t),`${id}: ${e}`);const s=e.split(' ')[1]=='w'?1:-1;if(t.dtm!=null)assert.equal(v.dtm,s*t.dtm||0,`${id}: dtm ${e}`);n++}
  assert.ok(n>=25,id+': zu wenige Tablebase-Werte')}});

test('Fragen: gesuchter Zug und ok gewinnen, w gewinnt nicht; jeder andere gewinnende Zug steht in ok (sonst wäre sonst falsch)',{skip:ohneTB},()=>{
 for(const id of IDS){for(const b of Ku.bilder(K[id]).filter(b=>b.frage)){const Q=b.frage,e=Ku.epd(Q.fen),zl=TB[id].Z[e],m=ohne(Q.m),ok=Object.keys(Q.ok||{}),w=Object.keys(Q.w||{});
   const sieg=san=>{const c=new Chess(Q.fen);c.move(san);const v=Ku.wertVon(W[id],c.fen());return c.isCheckmate()||(v!=null&&(Q.seite=='w'?v:-v)>=9000)};
   assert.ok(sieg(m),`${id} ${Q.q}: ${m} gewinnt nicht`);for(const s of ok)assert.ok(sieg(s),`${id}: ok ${s} gewinnt nicht`);for(const s of w)assert.ok(!sieg(s),`${id}: w ${s} gewinnt doch`);
   if(zl){// Stellung mit voller Zugliste: alle gewinnenden Züge müssen m oder ok sein, wenn sonst „falsch“ sagt; alle nicht gewinnenden in w, wenn sonst „gewinnt noch“ sagt
    const gew=zl.filter(z=>z.tb=='loss'||z.san.endsWith('#')).map(z=>z.san),rest=zl.map(z=>z.san).filter(s=>![m,...ok,...w].includes(s));
    if(/gewinnt noch/.test(Q.sonst))assert.ok(rest.every(s=>gew.includes(s)),`${id} ${Q.q}: sonst sagt „gewinnt noch“, aber ${rest.filter(s=>!gew.includes(s))} gewinnt nicht`);
    else assert.ok(rest.every(s=>!gew.includes(s)),`${id} ${Q.q}: ${rest.filter(s=>gew.includes(s))} gewinnt, steht aber nicht in ok`)}
   else assert.ok(new Chess(Q.fen).moves().every(s=>[m,...ok,...w].includes(s)),`${id} ${Q.q}: ohne Zugliste müssen alle Züge erklärt sein`)}}});

test('Herkunft T nur, wo die Tablebase-Ablage den Zug aus genau dieser Stellung kennt',{skip:ohneTB},()=>{
 for(const id of IDS){let n=0;for(const b of Ku.bilder(K[id])){if(!b.zug||b.hk!='T')continue;const zl=TB[id].Z[Ku.epd(b.zug.before)];
   assert.ok(zl?.some(z=>z.san==b.zug.san),`${id}: ${b.zug.san} trägt T, aber die Ablage hat keine Zugliste dafür`);n++}
  assert.ok(n>=10,id+': zu wenige T-Züge geprüft')}});

test('Endspiele: Stufe, Merkspruch, Titel und Stellung wie in endspiele.js, Übung mit dem Baum der Liste',()=>{
 for(const id of IDS){const k=K[id],p=P(id),alt=ENDSPIELE.find(e=>e.id==p.vorhanden);
  assert.equal(k.stufe,p.stufe);assert.equal(k.fen,p.fen);assert.equal(k.fen,alt.fen);assert.equal(k.titel,alt.titel);assert.equal(k.ziel,p.ziel);assert.equal(k.rang,p.rang);
  assert.equal(sprueche[k.merksatz]?.fuer,id);assert.ok(sprueche[k.merksatz].text.length<=80);
  const fr=Ku.bilder(k).filter(b=>b.frage);assert.ok(fr.length>=2&&fr.length<=4,id+': zwei bis vier Fragen');
  assert.ok(fr.some(b=>Object.values(b.frage.w||{}).some(x=>Array.isArray(x))),id+': verlockender Fehlzug mit Widerlegung');
  assert.equal(k.ueben.length,1);assert.deepEqual(k.ueben[0].baum,p.baum);assert.equal(k.ueben[0].fen,k.fen);
  assert.ok(k.quellen.some(q=>q.art=='tablebase'&&q.url==p.urteil.quelle.url))}
 // Lucena: Hauptfilm baut die Brücke, die zäheste Verteidigung läuft als zweite Linie
 const L=Ku.bilder(K['n-lucena']),haupt=L.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san);
 assert.deepEqual(haupt.slice(0,13),'Rd1+ Ke7 Rd4 Ke6 Kc7 Rc2+ Kb6 Rb2+ Kc6 Rc2+ Kb5 Rb2+ Rb4'.split(' '));assert.equal(haupt.at(-1),'b8=Q');
 assert.ok(L.some(b=>b.abweichung&&b.zug?.san=='Rf2'))});
