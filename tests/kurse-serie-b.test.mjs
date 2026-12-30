// KE.6: Serienkurse Endspiele, Paket B (n-damenmatt, n-sechste; Integrator ke-baeume1) gegen die KN.6-Daten.
// Folge, bisMatt und Fehler aus kurse/plan/endspiele.json, Baum und Tablebase-Belege aus der Ablage TB_ABLAGE/serie/<id>.json
// (node tools/kurs-tb.mjs --serie); fehlt die Ablage, laufen die Tablebase-Tests nicht.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';import {ENDSPIELE} from '../endspiele.js';import {TB_ABLAGE} from '../tools/kurs-tb.mjs';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const IDS=['n-damenmatt','n-sechste'],PILOTEN=['n-turmmatt','n-schluesselfelder','n-lucena'],buch=lies('book.json'),plan=lies('kurse/plan/endspiele.json');
const K=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.json`)])),W=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.wert.json`)]));
const P=id=>plan.find(e=>e.id==id),ohne=s=>s.replace(/[!?]+$/,'');
const ablage=id=>{try{return JSON.parse(fs.readFileSync(path.join(TB_ABLAGE,'serie',id+'.json'),'utf8'))}catch{return null}};
// Stellung -> {tb, dtz, dtm} aus Sicht der Seite am Zug, dazu jedes Kind über die Zugliste
function tb(id){const A=ablage(id);if(!A?.stellungen)return null;const T={},Z={};for(const [k,v] of Object.entries(A.stellungen)){T[k]=v;Z[k]=v.zuege||[]}
 for(const v of Object.values(A.stellungen))for(const z of v.zuege||[]){const c=new Chess(v.fen);c.move(z.san);T[Ku.epd(c.fen())]??=z}
 return{T,Z,baum:A.baum}}
const TB=Object.fromEntries(IDS.map(id=>[id,tb(id)])),ohneTB=IDS.some(id=>!TB[id])&&'externe Tablebase-Ablage fehlt: '+path.join(TB_ABLAGE,'serie');
const weiss=(fen,t)=>fen.split(' ')[1]=='w'?t.tb:{win:'loss',loss:'win',draw:'draw'}[t.tb];

test('Paket B: Prüfung ohne Fehler, Werte vollständig, nur erwartete Hinweise',()=>{
 for(const id of IDS){assert.deepEqual(Ku.pruefe(K[id],{wert:W[id],buch}),[],id);
  for(const f of Ku.stellungen(K[id]))assert.ok(Ku.wertVon(W[id],f)!=null||new Chess(f).isGameOver(),`${id}: Wert fehlt für ${f}`);
  const H=Ku.hinweise(K[id],{sprueche:{},stufen:{k:{}},kurse:K});
  assert.ok(H.every(h=>/^Merkspruch n-[a-z-]+ fehlt|^muster-Verweis m-[a-z-]+: kein Musterkurs/.test(h)),id+': '+H.join(' | '))}});

test('Paket B: jeder Wert stammt aus der Tablebase der Ablage (umgerechnet auf Weiß)',{skip:ohneTB},()=>{
 for(const id of IDS){const E=Object.entries(W[id].k);assert.ok(E.length>=20,id);
  for(const [e,v] of E){const t=TB[id].T[e];assert.ok(t&&v.tb,`${id}: ${e} ohne Tablebase-Beleg`);assert.equal(v.tb,weiss(e,t),`${id}: ${e}`);
   const s=e.split(' ')[1]=='w'?1:-1;assert.equal(v.dtm,s*(t.dtm??0)||0,`${id}: dtm ${e}`)}}});

test('Paket B: Fragen gegen die Zugliste; „sonst“ sagt nur „gewinnt noch“, wenn alle übrigen Züge gewinnen, und nie „langsamer“ neben einem schnelleren Zug',{skip:ohneTB},()=>{
 for(const id of IDS){for(const b of Ku.bilder(K[id]).filter(b=>b.frage)){const Q=b.frage,e=Ku.epd(Q.fen),zl=TB[id].Z[e],m=ohne(Q.m),ok=Object.keys(Q.ok||{}),w=Object.keys(Q.w||{});
   assert.ok(zl?.length,`${id} ${Q.q}: Stellung ohne Zugliste`);
   const sieg=san=>{const c=new Chess(Q.fen);c.move(san);const v=Ku.wertVon(W[id],c.fen());return c.isCheckmate()||(v!=null&&(Q.seite=='w'?v:-v)>=9000)};
   assert.ok(sieg(m),`${id} ${Q.q}: ${m} gewinnt nicht`);for(const s of ok)assert.ok(sieg(s),`${id}: ok ${s} gewinnt nicht`);for(const s of w)assert.ok(!sieg(s),`${id}: w ${s} gewinnt doch`);
   const gew=zl.filter(z=>z.tb=='loss').map(z=>z.san),rest=zl.map(z=>z.san).filter(s=>![m,...ok,...w].includes(s));
   if(/gewinnt noch/.test(Q.sonst))assert.ok(rest.every(s=>gew.includes(s)),`${id} ${Q.q}: ${rest.filter(s=>!gew.includes(s))} gewinnt nicht`);
   else assert.ok(rest.every(s=>!gew.includes(s)),`${id} ${Q.q}: ${rest.filter(s=>gew.includes(s))} gewinnt, steht aber nicht in ok`);
   const dtm=san=>Math.abs(zl.find(z=>z.san==san).dtm);
   if(/langsamer/.test(Q.sonst))assert.ok(rest.every(s=>dtm(s)>dtm(m)),`${id} ${Q.q}: „langsamer“, aber ${rest.filter(s=>dtm(s)<=dtm(m))} ist nicht langsamer`);
   for(const [s,t] of Object.entries(Q.ok||{}))if(dtm(s)<dtm(m))assert.match(t,/schnell/,`${id}: ok ${s} ist schneller als ${m}, der Text muss es sagen`)}}});

test('Paket B: Herkunft T nur, wo die Ablage den Zug aus genau dieser Stellung kennt',{skip:ohneTB},()=>{
 for(const id of IDS){let n=0;for(const b of Ku.bilder(K[id])){if(!b.zug)continue;assert.equal(b.hk,'T',`${id}: ${b.zug.san} ohne Herkunft T`);
   assert.ok(TB[id].Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),`${id}: ${b.zug.san} nicht in der Ablage`);n++}
  assert.ok(n>=10,id)}});

test('Paket B: Plan und endspiele.js: Stellung, Titel, Stufe, Muster, Folge, Fehler, Übung mit dem Baum der Ablage',{skip:ohneTB},()=>{
 for(const id of IDS){const k=K[id],p=P(id),alt=ENDSPIELE.find(e=>e.id==p.vorhanden),B=Ku.bilder(k);
  assert.equal(k.stufe,p.stufe);assert.equal(k.fen,p.fen);assert.equal(k.fen,alt.fen);assert.equal(k.titel,alt.titel);assert.equal(k.ziel,p.ziel);assert.equal(k.rang,p.rang);assert.equal(k.merksatz,id);
  assert.deepEqual(k.muster||[],p.muster);
  const fr=B.filter(b=>b.frage);assert.ok(fr.length>=2&&fr.length<=4,id+': zwei bis vier Fragen');
  assert.ok(fr.some(b=>Object.values(b.frage.w||{}).some(x=>Array.isArray(x))),id+': verlockender Fehlzug mit Widerlegung');
  assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge,id+': Hauptfilm wie die Folge der Liste');
  if(p.bisMatt)assert.deepEqual(B.filter(b=>b.tiefer&&b.zug).map(b=>b.zug.san),p.bisMatt,id+': Bis zum Matt wie bisMatt der Liste');
  // jeder Fehler von KN.6 kommt als falsche Antwort einer Frage an genau dieser Stellung
  for(const f of p.fehler){const q=fr.find(b=>Ku.epd(b.frage.fen)==Ku.epd(f.fen));assert.ok(q&&q.frage.w?.[f.m],`${id}: Fehler ${f.m} fehlt als Frage`);
   if(Array.isArray(q.frage.w[f.m])&&f.widerlegung.length)assert.equal(q.frage.w[f.m][1],f.widerlegung[0])}
  assert.equal(k.ueben.length,1);assert.equal(k.ueben[0].fen,k.fen);assert.deepEqual(k.ueben[0].baum,TB[id].baum);
  assert.ok(k.quellen.some(q=>q.art=='tablebase'&&q.url==p.urteil.quelle.url))}});

test('Paket B: Ende matt, Bis zum Matt höchstens drei Einträge mit Schlusssatz, kein nackter Zug am Schluss',()=>{
 for(const id of IDS){const B=Ku.bilder(K[id]),T=K[id].teile,letzt=B.filter(b=>b.zug&&(b.haupt||b.tiefer)).at(-1);
  assert.ok(new Chess(letzt.zug.after).isCheckmate(),id+': letzter Zug ist matt');
  assert.equal(typeof T.at(-1).z.at(-1),'string',id+': endet mit einem Satz');
  const tief=T.filter(t=>t.tiefer);
  if(P(id).bisMatt){assert.equal(tief.length,1);const t=tief[0];assert.equal(t,T.at(-1));assert.equal(t.k,'Bis zum Matt');assert.ok(t.stufe>K[id].stufe);
   assert.ok(t.z.length<=3&&t.z.slice(0,-1).every(Array.isArray),id);
   const m=B.filter(b=>b.tiefer&&b.zug).map(b=>W[id].k[Ku.epd(b.zug.after)]).filter(Boolean).map(v=>Math.ceil(v.dtm/2));
   assert.ok(m.every(x=>x>0),id+': Weiß setzt in jeder Stellung matt');for(let i=1;i<m.length;i++)assert.ok(m[i]<=m[i-1],`${id}: Mattabstand wächst (${m})`)}
  else{assert.equal(tief.length,0,id+': Hauptfilm endet selbst matt');assert.ok(new Chess(B.filter(b=>b.haupt&&b.zug).at(-1).zug.after).isCheckmate())}}});

test('Paket B: Sprache: Hoffnung des Verteidigers, Fragen nur einmal, keine Zugschrift, kein App/Video, kein Personenbezug',()=>{
 const fragen=[];for(const id of[...IDS,...PILOTEN]){for(const b of Ku.bilder(lies(`kurse/${id}.json`)))if(b.frage)fragen.push(b.frage.q)}
 assert.equal(new Set(fragen).size,fragen.length,'jede Frage nur einmal');assert.ok(fragen.every(q=>!/^Was spielst du/.test(q)));
 const re=/(?<![A-Za-z])[QRBN][a-h1-8]?x?[a-h][1-8]|(?<![A-Za-z])=Q|(?<![A-Za-z])K[a-h][1-8]/,daten=['zuege','fen','m','a','f','s','baum'],treffer=[];
 const lauf=(v,ort)=>{
  if(typeof v==='string'){if(/[a-zäöü]{3} /.test(v)&&(re.test(v)||/\b(App|Video|Film)\b|deine[nr]? Partien/.test(v)))treffer.push(ort+': '+v.slice(0,80));return}
  if(Array.isArray(v)){v.forEach((x,i)=>{if(!(i===0&&typeof v[1]==='string'))lauf(x,ort+'['+i+']')});return}
  if(v&&typeof v==='object')for(const[k,x]of Object.entries(v))if(!daten.includes(k))lauf(x,ort+'.'+k)};
 for(const id of IDS){lauf(K[id],id);assert.ok(Ku.bilder(K[id]).some(b=>/hofft/.test(b.text)),id+': worauf hofft der Verteidiger?')}
 assert.deepEqual(treffer,[])});

test('Paket B: Kurzfassung ohne Vertiefung mit Einstieg und „Was du mitnimmst“',()=>{
 for(const id of IDS){const kf=K[id].kurzfassung;assert.ok(kf?.length>=3,id);assert.ok(kf.every(n=>K[id].teile[n-1]&&K[id].teile[n-1].tiefer!==true),id);
  assert.ok(kf.includes(1)&&kf.includes(K[id].teile.findIndex(T=>T.k=='Was du mitnimmst')+1),id)}});
