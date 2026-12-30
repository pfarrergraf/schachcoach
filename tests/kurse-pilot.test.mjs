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

// Ohne Zugliste der Stellung davor reicht auch der Beleg über die Stellung danach: Sie steht mit voller Zugliste in der Ablage, und ihr DTM ist genau
// um eins kürzer als das der Stellung davor (dann ist der Zug Tablebase-bester), z. B. Turmmatt Kb5 nach Kc5 Kb7.
const bester=(id,b)=>{const v=TB[id].T[Ku.epd(b.zug.before)],e=Ku.epd(b.zug.after),n=TB[id].T[e];return!!(TB[id].Z[e]?.length&&v?.dtm&&n?.dtm&&Math.abs(n.dtm)==Math.abs(v.dtm)-1&&weiss(e,n)==weiss(Ku.epd(b.zug.before),v))};
test('Herkunft T nur, wo die Tablebase-Ablage den Zug aus genau dieser Stellung kennt oder als besten belegt',{skip:ohneTB},()=>{
 for(const id of IDS){let n=0;for(const b of Ku.bilder(K[id])){if(!b.zug||b.hk!='T')continue;const zl=TB[id].Z[Ku.epd(b.zug.before)];
   assert.ok(zl?.some(z=>z.san==b.zug.san)||bester(id,b),`${id}: ${b.zug.san} trägt T, aber die Ablage belegt den Zug nicht`);n++}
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
 assert.deepEqual(haupt,P('n-lucena').folge,'Lehrweg wie die Folge der Liste');assert.equal(haupt.at(-1),'b8=Q');
 assert.ok(L.some(b=>b.abweichung&&b.zug?.san=='Rf2'));
 // verlockender Fehler von kn: 6.b8=D? Txb8 in der zähesten Verteidigung, als Frage mit Widerlegung
 const f=P('n-lucena').fehler.find(x=>x.m=='b8=Q'),q=L.find(b=>b.frage&&Ku.epd(b.frage.fen)==Ku.epd(f.fen));
 assert.ok(q,'Frage an der Stellung von 6.b8=D?');assert.deepEqual(q.frage.w['b8=Q'][1],f.widerlegung[0])});

test('Nacharbeit 30.12.: Bis zum Matt, Haken, Hoffnung des Verteidigers, Fragen ohne Formel, Turmmatt über c5',()=>{
 const fragen=[];for(const id of IDS){const B=Ku.bilder(K[id]);
  // jedes Gewinnendspiel endet matt: entweder der Hauptfilm selbst oder ein letzter Teil „Bis zum Matt“ (tiefer, höchstens drei Etappen, kein Lehrstoff)
  const T=K[id].teile.at(-1),letzt=B.filter(b=>b.zug).at(-1);
  if(id!='n-turmmatt'){assert.equal(T.k,'Bis zum Matt',id);assert.equal(T.tiefer,true);assert.ok(T.stufe>K[id].stufe);assert.ok(T.z.length<=3&&T.z.every(Array.isArray),id+': höchstens drei Etappen ohne Frage');
   const tz=B.filter(b=>b.tiefer&&b.zug),m=tz.map(b=>W[id].k[Ku.epd(b.zug.after)]).filter(Boolean).map(v=>v.matt??(v.tb=='win'?Math.ceil(v.dtm/2):null));
   assert.ok(m.every(x=>x>0),id+': Weiß setzt in jeder Stellung matt');for(let i=1;i<m.length;i++)assert.ok(m[i]<=m[i-1],`${id}: Mattabstand wächst (${m})`)}
  assert.ok(new Chess(letzt.zug.after).isCheckmate(),id+': letzter Zug ist matt');
  // Haken mit Quelle und eine Hoffnung des Verteidigers
  assert.ok(B.some(b=>/hofft/.test(b.text)),id+': worauf hofft der Verteidiger?');
  for(const b of B)if(b.frage)fragen.push(b.frage.q)}
 assert.equal(new Set(fragen).size,fragen.length,'jede Frage nur einmal');assert.ok(fragen.every(q=>!/^Was spielst du/.test(q)),'Formel „Was spielst du?“');
 assert.ok(K['n-lucena'].quellen.some(q=>q.art=='buch'&&/Lucena.*1497/.test(q.text)),'Haken Lucena mit Quelle');
 const t=Ku.bilder(K['n-turmmatt']).filter(b=>b.zug).map(b=>b.zug.san).join(' ');assert.match(t,/Rc6 Ka7 Kc5 Kb7 Kb5/)});

// ka-gegen1: Zieht der Bauer, rücken die Schlüsselfelder mit (e2: d4 e4 f4, e3: d5 e5 f5). Jede Stellung der Ablage mit dem weißen König
// auf einem Schlüsselfeld gewinnt, gleich wer am Zug ist; ausgenommen nur, wenn Schwarz am Zug den ungedeckten Bauern schlagen kann.
test('Schlüsselfelder rücken mit dem Bauern: König auf einem Schlüsselfeld gewinnt laut Tablebase',{skip:ohneTB},()=>{
 const KEY={e2:['d4','e4','f4'],e3:['d5','e5','f5']},n={e2:0,e3:0},nah=(a,b)=>Math.max(Math.abs(a.charCodeAt(0)-b.charCodeAt(0)),Math.abs(a[1]-b[1]))<=1;
 for(const [e,t] of Object.entries(TB['n-schluesselfelder'].T)){const c=new Chess(e+' 0 1'),P=[],K={};for(const r of c.board())for(const x of r)if(x){if(x.type=='p')P.push(x.square);if(x.type=='k')K[x.color]=x.square}
  if(P.length!=1||!KEY[P[0]]?.includes(K.w)||(c.turn()=='b'&&nah(K.b,P[0])&&!nah(K.w,P[0])))continue;assert.equal(weiss(e,t),'win',e);n[P[0]]++}
 assert.ok(n.e2>=3&&n.e3>=3,JSON.stringify(n));
 const B=Ku.bilder(K['n-schluesselfelder']),q=B.find(b=>b.frage?.m=='e3');assert.match(q.frage.t,/d5, e5 und f5/);assert.equal(q.frage.f,'d5 e5 f5')});

// ka-kurz1: Hochkantfilme brauchen eine kurzfassung (höchstens drei Minuten, Dauer mit node tools/kurs-film.mjs <id> --format hoch --plan); Lucena-Haken mit Sekundärquellen
test('Kurzfassung je Endspiel ohne Vertiefung, Lucena-Haken mit Sekundärquelle',()=>{
 for(const id of IDS){const kf=K[id].kurzfassung;assert.ok(kf?.length>=3,id);assert.ok(kf.every(n=>K[id].teile[n-1]&&K[id].teile[n-1].tiefer!==true),id);
  assert.ok(kf.includes(1)&&kf.includes(K[id].teile.findIndex(T=>T.k=='Was du mitnimmst')+1),id+': Einstieg und Merksatz')}
 const q=K['n-lucena'].quellen;assert.ok(q.some(x=>/Fundamental Chess Endings/.test(x.text)&&/Salvio/.test(x.text))&&q.some(x=>/Oxford Companion/.test(x.text)))});

test('ka-lucena3: In Sätzen deutsche Figurenbuchstaben (K D T L S), englische nur in Zuglisten und Zugfeldern',()=>{
 const re=/(?<![A-Za-z])[QRBN][a-h1-8]?x?[a-h][1-8]|(?<![A-Za-z])=Q/,daten=['zuege','fen','m','a','f','s'],treffer=[];
 // Zugschritt im Teil: [Züge, Satz, Optionen] – Index 0 ist die Zugliste
 const lauf=(v,ort)=>{
  if(typeof v==='string'){if(/[a-zäöü]{3} /.test(v)&&re.test(v))treffer.push(ort+': '+v.slice(0,80));return}
  if(Array.isArray(v)){v.forEach((x,i)=>{if(!(i===0&&typeof v[1]==='string'))lauf(x,ort+'['+i+']')});return}
  if(v&&typeof v==='object')for(const[k,x]of Object.entries(v))if(!daten.includes(k))lauf(x,ort+'.'+k)};
 for(const id of[...IDS,'m-griechisches-geschenk'])lauf(lies(`kurse/${id}.json`),id);
 assert.deepEqual(treffer,[]);
 assert.match(JSON.stringify(K['n-lucena']),/als dein Turm nach d4 ging\..*zieht aber den Turm nach f2\..*droht weiter, nach a8 zu gehen\./s);
});

test('ka-gegen2 (C): Bei „Nur ein Zug gewinnt“ (Kf3) hat der verfrühte Bauernzug e3 einen eigenen Grund, nicht den Satz über den König',()=>{
 const q=Ku.bilder(K['n-schluesselfelder']).find(b=>b.frage?.m=='Kf3').frage;assert.ok(Array.isArray(q.w.e3),'e3 unter w');
 assert.match(q.w.e3[0],/zu früh/);assert.match(q.w.e3[0],/später/);assert.ok(new Chess(q.fen).move('e3')&&q.w.e3[1]=='Ke4')});
