// KE.6: Serienkurse Endspiele, Paket B (n-damenmatt, n-sechste, n-halten, n-turm-grundreihenmatt, n-fern, n-reserve-tempo, n-koenigsdurchbruch; Integrator ke-baeume1) gegen die KN.6-Daten.
// Folge, bisMatt und Fehler aus kurse/plan/endspiele.json, Baum und Tablebase-Belege aus der Ablage TB_ABLAGE/serie/<id>.json
// (node tools/kurs-tb.mjs --serie); fehlt die Ablage, laufen die Tablebase-Tests nicht.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';import {ENDSPIELE} from '../endspiele.js';import {TB_ABLAGE,serieDatei} from '../tools/kurs-tb.mjs';
import {uebungEnde} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const IDS=['n-damenmatt','n-sechste','n-halten','n-turm-grundreihenmatt','n-fern','n-reserve-tempo','n-koenigsdurchbruch','n-philidor','n-turm-hinter-freibauer','n-turm-spiess','n-gedeckter-freibauer','n-turm-bauer','n-ungleiche-laeufer','n-turm-abtausch-freibauer','n-springergabel-turm','n-turm-aktiver-koenig','n-turm-abschneiden','n-turm-siebte-reihe','n-laeuferspiess-turm','n-vierte-reihe-opposition','n-ferne-opposition','n-dame-spiess','n-kurze-seite','n-dame-schlaegt-turm','n-bauernrennen-schach','n-zwei-gegen-einen','n-dame-dauerschach','n-damentausch-freibauer','n-philidor-von-hinten'],PILOTEN=['n-turmmatt','n-schluesselfelder','n-lucena'],buch=lies('book.json'),plan=lies('kurse/plan/endspiele.json');
const K=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.json`)])),W=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.wert.json`)]));
const P=id=>plan.find(e=>e.id==id),ohne=s=>s.replace(/[!?]+$/,'');
const ablage=(id,dir='serie')=>{try{
 // KN.6 legt neue Belege versionsgebunden ab; alte Serien behalten ihre bisherige Datei.
 const p=P(id),version=dir=='serie'&&p&&serieDatei(p);
 return JSON.parse(fs.readFileSync(version&&fs.existsSync(version)?version:path.join(TB_ABLAGE,dir,id+'.json'),'utf8'));
 }catch{return null}};
// Stellung -> {tb, dtz, dtm} aus Sicht der Seite am Zug, dazu jedes Kind über die Zugliste. Stellungen außerhalb der KN.6-Folge
// (etwa eine Abweichung mit eigener fen) liegen als Tablebase-Belege in TB_ABLAGE/zusatz/<id>.json (gleiches Format).
function tb(id){const A=ablage(id);if(!A?.stellungen)return null;const S={...A.stellungen,...ablage(id,'zusatz')?.stellungen},T={},Z={};
 for(const [k,v] of Object.entries(S)){T[k]=v;Z[k]=v.zuege||[]}
 for(const v of Object.values(S))for(const z of v.zuege||[]){const c=new Chess(v.fen);c.move(z.san);T[Ku.epd(c.fen())]??=z}
 return{T,Z,baum:A.baum}}
const TB=Object.fromEntries(IDS.map(id=>[id,tb(id)])),ohneTB=IDS.some(id=>!TB[id])&&'externe Tablebase-Ablage fehlt: '+path.join(TB_ABLAGE,'serie')
 ||IDS.some(id=>K[id].teile.some(T=>T.fen&&!ablage(id)?.stellungen?.[Ku.epd(T.fen)])&&!ablage(id,'zusatz'))&&'Zusatz-Belege fehlen: node tests/kurse-serie-b-zusatz.mjs <id>';
const weiss=(fen,t)=>fen.split(' ')[1]=='w'?t.tb:{win:'loss',loss:'win',draw:'draw'}[t.tb];

// ke-tempo1: Der aufgesparte Zug wird erklärt; die zweite Frage prüft danach
// die Rettung des angegriffenen Freibauern statt die Erklärung zu wiederholen.
test('Reservetempo: offene Einstiegsfrage, Zugzwang erklärt, zweite Frage am angegriffenen Bauern',()=>{
 const k=K['n-reserve-tempo'],B=Ku.bilder(k),F=B.filter(b=>b.frage);
 assert.equal(F.length,2);
 assert.equal(Ku.epd(F[0].frage.fen),Ku.epd(k.fen));
 assert.doesNotMatch(k.teile[0].z[0]+' '+F[0].frage.q,/h3|zwei einzelne|zweiten Zug|Doppelschritt.*verliert/);
 const h4=B.find(b=>b.zug?.san=='h4'&&b.haupt);assert.match(h4.text,/Zugzwang/);assert.ok(!h4.frage);
 const Q=F[1].frage;assert.equal(Ku.epd(Q.fen),'8/8/3K4/7p/3Pk2P/8/8/8 w - -');
 assert.equal(Q.m,'d5');assert.deepEqual(Object.keys(Q.ok),['Kc5']);
 const schwarz=new Chess(Q.fen.replace(' w ',' b '));
 assert.ok(schwarz.moves({verbose:true}).some(m=>m.from=='e4'&&m.to=='d4'&&m.captured=='p'));
 // Jeder andere Königszug lässt den Bauern auf d4 tatsächlich ungedeckt.
 for(const s of new Chess(Q.fen).moves().filter(s=>![Q.m,...Object.keys(Q.ok)].includes(s))){
  const c=new Chess(Q.fen);c.move(s);assert.ok(c.moves().includes('Kxd4'),s+': d4 muss schlagbar sein')}
 assert.equal(k.ueben[0].ziel,'umwandlung');assert.doesNotMatch(k.ueben[0].text,/matt/i);
 const c=new Chess(k.fen);let n=0;
 for(const b of B.filter(b=>b.haupt&&b.zug)){
  const m=c.move(b.zug.san);if(m.color==k.seite)n++;
  const ende=uebungEnde(k.ueben[0],c,n,m);
  if(m.promotion){assert.equal(ende.bestanden,true);assert.ok(!c.isCheckmate());break}
  assert.equal(ende,null,'Übung läuft bis zur Umwandlung weiter');
 }
});

test('Paket B: Prüfung ohne Fehler, Werte vollständig, nur erwartete Hinweise',()=>{
 for(const id of IDS){assert.deepEqual(Ku.pruefe(K[id],{wert:W[id],buch}),[],id);
  for(const f of Ku.stellungen(K[id]))assert.ok(Ku.wertVon(W[id],f)!=null||new Chess(f).isGameOver(),`${id}: Wert fehlt für ${f}`);
  const H=Ku.hinweise(K[id],{sprueche:{},stufen:{k:{}},kurse:K});
  assert.ok(H.every(h=>/^Merkspruch n-[a-z-]+ fehlt|^muster-Verweis m-[a-z-]+: kein Musterkurs/.test(h)),id+': '+H.join(' | '))}});

test('Paket B: jeder Wert stammt aus der Tablebase der Ablage (umgerechnet auf Weiß)',{skip:ohneTB},()=>{
 for(const id of IDS){const E=Object.entries(W[id].k);// Kurze Mattfolgen brauchen keine zwanzig Stellungen; jede tatsächlich verwendete Stellung wird oben geprüft.
  // Wiederholungen benötigen für dieselbe Stellung keinen zweiten Wert.
  const haupt=new Set([K[id].fen,...Ku.bilder(K[id]).filter(b=>b.haupt&&b.zug).map(b=>b.zug.after)].map(Ku.epd));
  assert.ok(E.length>=Math.min(20,haupt.size),id);
  for(const [e,v] of E){const t=TB[id].T[e];assert.ok(t&&v.tb,`${id}: ${e} ohne Tablebase-Beleg`);assert.equal(v.tb,weiss(e,t),`${id}: ${e}`);
   const s=e.split(' ')[1]=='w'?1:-1;assert.equal(v.dtm,s*(t.dtm??0)||0,`${id}: dtm ${e}`)}}});

test('Paket B: Fragen gegen die Zugliste; „sonst“ sagt nur „gewinnt noch“, wenn alle übrigen Züge gewinnen, und nie „langsamer“ neben einem schnelleren Zug',{skip:ohneTB},()=>{
 for(const id of IDS){for(const b of Ku.bilder(K[id]).filter(b=>b.frage)){const Q=b.frage,e=Ku.epd(Q.fen),zl=TB[id].Z[e],m=ohne(Q.m),ok=Object.keys(Q.ok||{}),w=Object.keys(Q.w||{});
   assert.ok(zl?.length,`${id} ${Q.q}: Stellung ohne Zugliste`);
   const sieg=san=>{const c=new Chess(Q.fen);c.move(san);const v=Ku.wertVon(W[id],c.fen());return c.isCheckmate()||(v!=null&&(Q.seite=='w'?v:-v)>=9000)};
   // Remisstellung (Abweichung wie „Am Rand“): kein Zug gewinnt; die Antwort darf nichts verderben, und der Text sagt, dass es remis bleibt
   if(!zl.some(z=>z.tb=='loss')){const halt=san=>zl.find(z=>z.san==san)?.tb=='draw';assert.ok(halt(m)&&ok.every(halt),`${id} ${Q.q}: Antwort verdirbt das Remis`);
    assert.match(Q.t,/remis|gewinnen kannst du hier nicht/i,`${id} ${Q.q}: Remisstellung, der Text muss es sagen`);
    // Kurs mit ziel remis (Verteidigung): jeder w-Zug verliert, jeder haltende Zug steht als Antwort oder in ok, „sonst“ meint nur verlierende Züge
    if(K[id].ziel=='remis'){for(const s of w)assert.equal(zl.find(z=>z.san==s)?.tb,'win',`${id} ${Q.q}: w ${s} verliert nicht`);
     const rest=zl.filter(z=>![m,...ok,...w].includes(z.san));assert.ok(rest.every(z=>z.tb=='win'),`${id} ${Q.q}: ${rest.filter(z=>z.tb!='win').map(z=>z.san)} hält, steht aber nicht in ok`)}
    continue}
   assert.ok(sieg(m),`${id} ${Q.q}: ${m} gewinnt nicht`);for(const s of ok)assert.ok(sieg(s),`${id}: ok ${s} gewinnt nicht`);for(const s of w)assert.ok(!sieg(s),`${id}: w ${s} gewinnt doch`);
   const gew=zl.filter(z=>z.tb=='loss').map(z=>z.san),rest=zl.map(z=>z.san).filter(s=>![m,...ok,...w].includes(s));
   if(/gewinnt noch/.test(Q.sonst))assert.ok(rest.every(s=>gew.includes(s)),`${id} ${Q.q}: ${rest.filter(s=>!gew.includes(s))} gewinnt nicht`);
   else assert.ok(rest.every(s=>!gew.includes(s)),`${id} ${Q.q}: ${rest.filter(s=>gew.includes(s))} gewinnt, steht aber nicht in ok`);
   const dtm=san=>Math.abs(zl.find(z=>z.san==san).dtm);
   if(/langsamer/.test(Q.sonst))assert.ok(rest.every(s=>dtm(s)>dtm(m)),`${id} ${Q.q}: „langsamer“, aber ${rest.filter(s=>dtm(s)<=dtm(m))} ist nicht langsamer`);
   for(const [s,t] of Object.entries(Q.ok||{}))if(dtm(s)<dtm(m))assert.match(t,/schnell|kürzer/,`${id}: ok ${s} ist schneller als ${m}, der Text muss es sagen`)}}});

test('Paket B: Herkunft T nur, wo die Ablage den Zug aus genau dieser Stellung kennt',{skip:ohneTB},()=>{
 for(const id of IDS){let n=0;for(const b of Ku.bilder(K[id])){if(!b.zug)continue;assert.equal(b.hk,'T',`${id}: ${b.zug.san} ohne Herkunft T`);
   assert.ok(TB[id].Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),`${id}: ${b.zug.san} nicht in der Ablage`);n++}
  assert.ok(n>=Math.min(10,P(id).folge.length),id)}});

test('Paket B: Plan und endspiele.js: Stellung, Titel, Stufe, Muster, Folge, Fehler, Übung mit dem Baum der Ablage',{skip:ohneTB},()=>{
 for(const id of IDS){const k=K[id],p=P(id),alt=ENDSPIELE.find(e=>e.id==p.vorhanden),B=Ku.bilder(k);
  assert.equal(k.stufe,p.stufe);assert.equal(k.fen,p.fen);if(p.vorhanden){assert.ok(alt,id+': vorhandenes Endspiel fehlt');
   // ke-fern1: n-fern hat eine neue Startstellung (Integrator 30.12.); endspiele.js (Shared File) zieht der Integrator nach
   if(alt.id!='fern'||k.fen!='8/8/3k2p1/8/P3K1P1/8/8/8 w - - 0 1')assert.equal(k.fen,alt.fen);assert.equal(k.titel,alt.titel)}else assert.equal(k.titel,p.titel);assert.equal(k.ziel,p.ziel);assert.equal(k.rang,p.rang);assert.equal(k.merksatz,id);
  // muster nur aus der Liste und nur auf Musterkurse, die schon im Repository liegen (ke-lesB1)
  const mu=[...(k.muster||[]),...B.flatMap(b=>b.frage?.muster||[])];assert.ok(mu.every(m=>p.muster.includes(m)&&fs.existsSync(new URL(`../kurse/${m}.json`,import.meta.url))),id+': muster '+mu);
  const fr=B.filter(b=>b.frage);assert.ok(fr.length>=2&&fr.length<=4,id+': zwei bis vier Fragen');
  assert.ok(fr.some(b=>Object.values(b.frage.w||{}).some(x=>Array.isArray(x))),id+': verlockender Fehlzug mit Widerlegung');
  assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge,id+': Hauptfilm wie die Folge der Liste');
  if(p.bisMatt)assert.deepEqual(B.filter(b=>b.tiefer&&b.zug).map(b=>b.zug.san),p.bisMatt,id+': Bis zum Matt wie bisMatt der Liste');
  // jeder Fehler von KN.6 kommt als falsche Antwort einer Frage an genau dieser Stellung
  for(const f of p.fehler){const q=fr.find(b=>Ku.epd(b.frage.fen)==Ku.epd(f.fen));assert.ok(q&&q.frage.w?.[f.m],`${id}: Fehler ${f.m} fehlt als Frage`);
   if(Array.isArray(q.frage.w[f.m])&&f.widerlegung.length){const fo=q.frage.w[f.m][1].split(/\s+/);assert.deepEqual(fo,f.widerlegung.slice(0,fo.length),`${id}: Widerlegung folgt KN.6`) }}
  assert.equal(k.ueben.length,1);assert.equal(k.ueben[0].fen,k.fen);assert.deepEqual(k.ueben[0].baum,TB[id].baum);
  assert.ok(k.quellen.some(q=>q.art=='tablebase'&&q.url==p.urteil.quelle.url))}});

test('Paket B: Ende matt (bei ziel remis: Patt, Material oder Wiederholung), Bis zum Matt höchstens drei Einträge mit Schlusssatz, kein nackter Zug am Schluss',()=>{
 for(const id of IDS){const B=Ku.bilder(K[id]),T=K[id].teile,letzt=B.filter(b=>b.zug).at(-1);
  if(K[id].ziel=='remis'){const c=new Chess(K[id].fen);for(const b of B.filter(b=>b.haupt&&b.zug))c.move(b.zug.san);assert.ok(c.isStalemate()||c.isInsufficientMaterial()||c.isThreefoldRepetition(),id+': Hauptfilm endet remis');
   assert.ok(!P(id).bisMatt?.length&&!T.some(t=>t.tiefer),id+': kein Bis zum Matt');assert.equal(typeof T.at(-1).z.at(-1),'string',id+': endet mit einem Satz');
   assert.ok(B.filter(b=>b.zug).every(b=>!new Chess(b.zug.after).isCheckmate()),id+': kein Matt in einem Remiskurs');continue}
  assert.ok(new Chess(letzt.zug.after).isCheckmate(),id+': letzter Zug ist matt');
  assert.equal(typeof T.at(-1).z.at(-1),'string',id+': endet mit einem Satz');
  const tief=T.filter(t=>t.tiefer);
  if(P(id).bisMatt){assert.equal(tief.length,1);const t=tief[0];assert.equal(t,T.at(-1));assert.equal(t.k,'Bis zum Matt');assert.ok(t.stufe>K[id].stufe);
   assert.ok(t.z.length<=3&&t.z.slice(0,-1).every(Array.isArray),id);
   const m=B.filter(b=>b.tiefer&&b.zug).map(b=>W[id].k[Ku.epd(b.zug.after)]).filter(Boolean).map(v=>Math.ceil(v.dtm/2));
   assert.ok(m.every(x=>x>0),id+': Weiß setzt in jeder Stellung matt');for(let i=1;i<m.length;i++)assert.ok(m[i]<=m[i-1],`${id}: Mattabstand wächst (${m})`)}
  else{assert.equal(tief.length,0,id+': Hauptfilm endet selbst matt');assert.ok(new Chess(B.filter(b=>b.haupt&&b.zug).at(-1).zug.after).isCheckmate())}}});

test('Paket B: Sprache: Hoffnung des Verteidigers, Fragen nur einmal, keine Zugschrift, kein App/Video, kein Personenbezug',()=>{
 const SERIE_A=['n-opposition','n-quadrat','n-bauernrennen','n-philidor','n-randbauer','n-matt-statt-patt','n-zwei-tuerme'].filter(id=>fs.existsSync(new URL(`../kurse/${id}.json`,import.meta.url)));
 const fragen=[];for(const id of new Set([...IDS,...PILOTEN,...SERIE_A])){for(const b of Ku.bilder(lies(`kurse/${id}.json`)))if(b.frage)fragen.push(b.frage.q)}
 assert.equal(new Set(fragen).size,fragen.length,'jede Frage nur einmal über alle Endspielkurse');assert.ok(fragen.every(q=>!/^Was spielst du/.test(q)));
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

// ke-lesB1: Eine Behauptung, der Bauer falle, muss die Stellung hergeben: Nach der beschriebenen Folge ist er weg, oder jeder Zug
// seines Besitzers (die Farbe mit Bauern, sonst die Seite des Kurses) endet die Partie (Patt) oder lässt ihn schlagen. Gilt für Schritte, Antworten (t), ok- und w-Texte.
const FAELLT=/Bauer\w* (fällt|geht verloren|ist weg)|schlägt (Schwarz|Weiß|er|der (schwarze |weiße )?König) (den|deinen) Bauern|holt sich den Bauern/;
const bauern=(c,f)=>c.board().flat().filter(x=>x&&x.type=='p'&&x.color==f).length;
function faellt(fen,f,vorher){const c=new Chess(fen);if(bauern(c,f)<vorher)return true;
 const schlaegt=p=>p.moves({verbose:true}).some(z=>z.captured=='p');if(c.turn()!=f)return schlaegt(c);
 return c.moves().every(s=>{const d=new Chess(fen);d.move(s);return d.isGameOver()||schlaegt(d)})}
test('Paket B: „Bauer fällt“ nur, wo er nach der Folge wirklich fällt',()=>{
 const pruef=(id,text,fen,f,vorher)=>{if(FAELLT.test(text||''))assert.ok(faellt(fen,f,vorher),`${id}: „${text}“ stimmt nicht (${fen})`)};
 for(const id of IDS){const c0=new Chess(K[id].fen),hat=['w','b'].filter(x=>bauern(c0,x)),f=hat.length==1?hat[0]:K[id].seite;for(const b of Ku.bilder(K[id])){const n=bauern(new Chess(b.vor||b.fen),f);
   if(b.zug&&b.text&&!b.frage)pruef(id,b.text,b.fen,f,bauern(new Chess(b.zug.before),f));if(!b.frage)continue;const Q=b.frage;
   for(const [s,x] of Object.entries(Q.w||{})){const [t,fo]=[].concat(x),c=new Chess(Q.fen);c.move(s);for(const z of (fo||'').split(/\s+/).filter(Boolean))c.move(z);pruef(id,t,c.fen(),f,n)}
   for(const [s,t] of Object.entries(Q.ok||{})){const c=new Chess(Q.fen);c.move(s);pruef(id,t,c.fen(),f,n)}}}
 // Gegenprobe mit der alten, falschen Fassung aus n-sechste: Nach Kc5 Ke6 deckt Kd4 den Bauern
 assert.equal(faellt('8/8/4k3/2K1P3/8/8/8/8 w - - 0 1','w',1),false);assert.equal(faellt('4k3/4P3/3K4/8/8/8/8/8 w - - 0 1','w',1),true)});

// ke-gegenB1: Jede Antwort mit eigenem Grund: kein Text doppelt, kein „Auch gut.“ als Baustein, ok und sonst mit Begründung,
// das Wort Tablebase nur in quellen; ke-spruch1: keine Felder mit Strich
test('Paket B: Textbausteine: keiner doppelt, ok und sonst mit Grund, Tablebase nur in quellen',()=>{
 for(const id of IDS){const A=[];for(const T of K[id].teile)for(const x of T.z){if(typeof x=='string')A.push(x);else if(Array.isArray(x))A.push(x[1]);
   else A.push(x.t,x.sonst,...Object.values(x.ok||{}),...Object.values(x.w||{}).map(w=>[].concat(w)[0]))}
  const L=A.filter(Boolean),d=L.filter((t,i)=>L.indexOf(t)!=i);assert.deepEqual(d,[],id+': doppelt');
  assert.ok(L.every(t=>!/^Auch gut\b/.test(t)),id+': „Auch gut“ als Baustein');
  for(const b of Ku.bilder(K[id]).filter(b=>b.frage))for(const t of [b.frage.sonst,...Object.values(b.frage.ok||{})])assert.ok(t.split(/\s+/).length>=8,`${id}: ohne Grund: ${t}`);
  assert.deepEqual(Ku.texte(K[id]).filter(t=>/Tablebase/i.test(t)),[],id);
  // ke-spruch1: nie zwei Felder mit Strich (e3–e4), sondern „von e3 nach e4“
  assert.deepEqual(Ku.texte(K[id]).filter(t=>/[a-h][1-8]\s*[–—-]\s*[a-h][1-8]/.test(t)),[],id+': Felder mit Strich')}});

// ke-weiter4: n-bauernrennen (Kurs von ke, Formprüfung in tests/kurse-serie-a.test.mjs). Hier die Aussagen des Textes gegen Brett und Ablage:
// gleich viele Schritte, nur a6 gewinnt; die neue Dame auf a8 gibt Schach und bewacht h1; nach Kb2 bewacht die schwarze Dame auf h1 das Feld a8;
// bei der Umwandlung gewinnt nur die Dame (Turm und Läufer remis, Springer verliert, Königszüge gewinnen noch); vor h3 hat Schwarz nur den Bauernzug.
test('n-bauernrennen: Rennen, lange Diagonale und Umwandlung wie im Text',{skip:!ablage('n-bauernrennen')&&'externe Tablebase-Ablage fehlt'},()=>{
 const k=lies('kurse/n-bauernrennen.json'),S=ablage('n-bauernrennen').stellungen,zl=fen=>S[Ku.epd(fen)].zuege,sieg=fen=>zl(fen).filter(z=>z.tb=='loss').map(z=>z.san).sort();
 assert.deepEqual(sieg(k.fen),['a6']);
 const um='8/P7/5k2/8/7p/8/8/K7 w - - 0 1',tb=s=>zl(um).find(z=>z.san==s).tb;
 assert.deepEqual(sieg(um),['Ka2','Kb1','Kb2','a8=Q']);assert.equal(tb('a8=R'),'draw');assert.equal(tb('a8=B'),'draw');assert.equal(tb('a8=N'),'win');
 const Q=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(Ku.epd(Q[1].fen),Ku.epd(um));assert.deepEqual(Object.keys(Q[1].w).sort(),['a8=B','a8=N','a8=R']);
 // ke-les-n-bauernrennen: Gewinnende Königszüge dürfen nicht als Fehlversuch zählen.
 assert.deepEqual([Q[1].m,...Object.keys(Q[1].ok||{})].sort(),sieg(um));
 const W=lies('kurse/n-bauernrennen.wert.json');
 for(const [san,text] of Object.entries(Q[1].ok)){
  const c=new Chess(um);c.move(san);assert.equal(W.k[Ku.epd(c.fen())]?.tb,'win',san+': Gewinnwert für die Rückmeldung');
  assert.ok(text.split(/\s+/).length>=8,san+': eigener Grund');
 }
 assert.equal(new Set(Object.values(Q[1].ok)).size,3);
 assert.deepEqual([Q[1].m,...Object.keys(Q[1].ok),...Object.keys(Q[1].w)].sort(),new Chess(um).moves().sort());
 const lauf=z=>{const c=new Chess(k.fen);for(const s of z)c.move(s);return c};
 let c=lauf(['a6','h3','a7','h2','a8=Q+']);assert.ok(c.inCheck());assert.ok(c.isAttacked('h1','w'));
 c=lauf(['a6','Kg7','a7','Kf6','a8=Q']);assert.ok(c.isAttacked('h1','w'));assert.ok(c.get('h4')?.type=='p');
 c=lauf(['Kb2','h3','a6','h2','a7','h1=Q']);assert.ok(c.isAttacked('a8','b'));
 c=new Chess('8/8/5K1k/5Q2/7p/8/8/8 b - - 0 1');assert.deepEqual(c.moves(),['h3']);assert.ok(new Chess('8/8/5K1k/5Q2/8/8/8/8 b - - 0 1').isStalemate(),'ohne den Bauern wäre es Patt');c.move('h3');c.move('Qg6#');assert.ok(c.isCheckmate());
 const A=[];for(const T of k.teile)for(const x of T.z){if(typeof x=='string')A.push(x);else if(Array.isArray(x))A.push(x[1]);else A.push(x.t,x.sonst,...Object.values(x.ok||{}),...Object.values(x.w||{}).map(w=>[].concat(w)[0]))}
 const L=A.filter(Boolean);assert.deepEqual(L.filter((t,i)=>L.indexOf(t)!=i),[]);for(const q of Q)assert.ok(q.sonst.split(/\s+/).length>=8);
 assert.deepEqual(Ku.texte(k).filter(t=>/Tablebase|\b(App|Video|Film)\b|[a-h][1-8]\s*[–—-]\s*[a-h][1-8]/.test(t)),[])});

// ke-fern1/ke-fern5: n-fern fragt nach dem Plan; jede gewinnende Antwort steht als m oder ok, an der Zwillingsstellung gewinnt nur ein Zug;
// die Zählung im Gegenbeispiel stimmt (König d4 bis h4 vier, h4 bis g7 drei, b5 bis h8 sechs Züge), und der schwarze König erreicht h8.
test('n-fern: Plan statt Zugsuche, Zählung und der Unterschied einer Linie wie im Text',{skip:!ablage('n-fern')&&'externe Tablebase-Ablage fehlt'},()=>{
 const k=K['n-fern'],S=ablage('n-fern').stellungen,sieg=fen=>S[Ku.epd(fen)].zuege.filter(z=>z.tb=='loss').map(z=>z.san).sort();
 const Q=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(Q.length,3);
 assert.doesNotMatch(Q[0].q,/Welcher Zug gewinnt/);assert.deepEqual([Q[0].m,...Object.keys(Q[0].ok)].sort(),sieg(k.fen));
 assert.deepEqual([Q[1].m,...Object.keys(Q[1].ok)].sort(),sieg(Q[1].fen));
 assert.deepEqual(sieg(Q[2].fen),[Q[2].m]);
 const d=(a,b)=>Math.max(Math.abs(a.charCodeAt(0)-b.charCodeAt(0)),Math.abs(a[1]-b[1]));
 const T=k.teile.find(t=>t.k=='Wann der Köder nicht reicht'),z=T.z.find(x=>Array.isArray(x)&&/vier Züge/.test(x[1]));
 assert.ok(z&&/drei bis g7/.test(z[1])&&/sechs Züge bis h8/.test(z[1]));assert.deepEqual([d('d4','h4'),d('h4','g7'),d('b5','h8')],[4,3,6]);
 const c=new Chess(T.fen);for(const x of T.z)if(Array.isArray(x)&&x[0])for(const s of x[0].split(' '))c.move(s);
 assert.equal(c.get('h8')?.type,'k');assert.equal(S[Ku.epd(c.fen())]?.tb,'draw')});

// ke-weiter4: n-koenigsdurchbruch. Nur König d4 gewinnt (d2 remis, d3 verliert: nach König d5 ist es die Startstellung nach König d4
// mit vertauschten Farben, Schwarz in Opposition); nach e6 dringt nur der König über c4 oder c5 ein; auf a5 sperrt König c5 die b-Felder;
// an der dritten Frage gewinnt jeder Zug und jeder steht als Antwort oder in ok.
test('n-koenigsdurchbruch: Opposition, Eindringen auf der freien Seite, Köder wie im Text',{skip:!ablage('n-koenigsdurchbruch')&&'externe Tablebase-Ablage fehlt'},()=>{
 const k=K['n-koenigsdurchbruch'],S=ablage('n-koenigsdurchbruch').stellungen,zl=fen=>S[Ku.epd(fen)].zuege,sieg=fen=>zl(fen).filter(z=>z.tb=='loss').map(z=>z.san).sort();
 const Q=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(Q.length,3);
 assert.deepEqual(sieg(k.fen),['Kd4']);assert.equal(zl(k.fen).find(z=>z.san=='Kd2').tb,'draw');assert.equal(zl(k.fen).find(z=>z.san=='Kd3').tb,'win');
 assert.deepEqual(Object.keys(Q[0].w).sort(),['Kd2','Kd3']);assert.match(Q[0].sonst,/Schwarz gewinnt/);
 assert.ok(zl(k.fen).filter(z=>!['Kd4','Kd2','Kd3'].includes(z.san)).every(z=>z.tb=='win'),'sonst: alle übrigen verlieren');
 const spiegel=fen=>{const [b,f]=fen.split(' ');return b.split('/').reverse().map(r=>r.replace(/[a-z]/gi,x=>x==x.toLowerCase()?x.toUpperCase():x.toLowerCase())).join('/')+' '+(f=='w'?'b':'w')};
 const nach=(fen,z)=>{const c=new Chess(fen);for(const s of z)c.move(s);return Ku.epd(c.fen())};
 assert.equal(spiegel(nach(k.fen,['Kd3','Kd5'])),Ku.epd(nach(k.fen,['Kd4'])).split(' ').slice(0,2).join(' '));
 assert.equal(nach(Q[1].fen,['Kd3','Kd5']),nach(k.fen,['Kd3','Kd5']),'zweite Frage: d3 führt in dieselbe verlorene Stellung');
 assert.deepEqual([Q[1].m,...Object.keys(Q[1].ok)].sort(),sieg(Q[1].fen));assert.deepEqual(Object.keys(Q[1].w).sort(),['Kc3','Kd3','Ke3']);
 assert.ok(zl(Q[1].fen).filter(z=>['Kc3','Ke3'].includes(z.san)).every(z=>z.tb=='draw'));
 const ein='8/8/8/K1k2p2/P4P2/8/8/8 w - - 0 1';assert.deepEqual(new Chess(ein).moves(),['Ka6']);
 for(const f of ['b4','b5','b6'])assert.ok(new Chess(ein).isAttacked(f,'b'),f);
 assert.deepEqual([Q[2].m,...Object.keys(Q[2].ok)].sort(),new Chess(Q[2].fen).moves().sort());assert.deepEqual([Q[2].m,...Object.keys(Q[2].ok)].sort(),sieg(Q[2].fen));
 const vor=new Chess(Q[2].fen.replace(' w ',' b '));for(const f of ['a6','a7','a8'])assert.ok(vor.isAttacked(f,'b'),f)});

// ke-philidor8: Sperre vor e6, Schachs danach und tatsächliche dreifache Wiederholung.
// Die Endstellung allein enthält die Wiederholung nicht; dafür muss die ganze Partie nachgespielt werden.
test('n-philidor: sechste Reihe, ungedeckter König nach e6 und gesichertes Remis durch Wiederholung',()=>{
 const k=K['n-philidor'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,3);assert.equal(k.seite,'b');assert.equal(k.ziel,'remis');
 const c=new Chess(k.fen);c.move(Q[0].m);
 for(const f of ['c6','d6','e6'])assert.ok(c.isAttacked(f,'b'),f+': sechste Reihe gesperrt');
 c.move('e6');assert.equal(c.get('e6')?.type,'p');const schlag=new Chess(c.fen());schlag.move('Rxe6');assert.ok(schlag.moves().includes('Kxe6'),'König d5 deckt den Bauern');
 c.move(Q[1].m);c.move('Kd6');
 assert.ok(!c.isAttacked('d6','b'),'vor dem Turmschach steht Weiß nicht im Schach');
 c.move(Q[2].m);assert.ok(c.inCheck());assert.ok(c.moves({verbose:true}).every(m=>m.piece=='k'),'Weiß kann den Bauern im Schach nicht vorschieben');
 const partie=new Chess(k.fen),zuege=B.filter(b=>b.haupt&&b.zug);
 for(const [i,b] of zuege.entries()){
  const m=partie.move(b.zug.san);assert.equal(partie.isThreefoldRepetition(),i==zuege.length-1,'Wiederholung erst beim letzten Schach');
  const ende=uebungEnde(k.ueben[0],partie,Math.ceil((i+1)/2),m);
  if(i==zuege.length-1)assert.equal(ende.bestanden,true);else assert.equal(ende,null);
 }
 assert.deepEqual(K['n-halten'].kurzfassung,[1,3,4]);
});

// KE.6: Rückendeckung, freies Königsfeld b7 und die Zwischenzugfolge nach der Umwandlung.
test('n-turm-hinter-freibauer: erst decken, König vor den Bauern, dann Zwischenzug zum Turmgewinn',()=>{
 const k=K['n-turm-hinter-freibauer'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,2);
 const c=new Chess(k.fen);assert.equal(c.get('b5')?.type,'p');
 assert.ok(c.isAttacked('b5','b'));assert.ok(!c.isAttacked('b5','w'));
 c.move(Q[0].m);assert.equal(c.get('b1')?.type,'r');assert.ok(c.isAttacked('b5','w'));
 c.move('Kg6');c.move('b6');assert.ok(c.isAttacked('b6','w'),'Turm deckt auch den vorgerückten Bauern');
 c.move('Kf5');assert.equal(Ku.epd(c.fen()),Ku.epd(Q[1].fen));
 assert.equal(c.get('b7'),undefined);const frueh=new Chess(c.fen());frueh.move('b7');assert.equal(frueh.get('b7')?.type,'p');
 const v=new Chess(k.fen);for(const b of B.filter(b=>b.haupt&&b.zug))v.move(b.zug.san);
 assert.equal(v.get('b8')?.type,'q');assert.ok(v.inCheck());
 v.move('Rxb8');assert.equal(v.get('b8')?.color,'b');assert.ok(!v.moves().includes('Kxb8'),'König c7 deckt den Turm zunächst');
 v.move('Rc1+');assert.ok(v.inCheck());v.move('Kd6');assert.ok(v.moves().includes('Kxb8'));
 v.move('Kxb8');assert.equal(v.board().flat().filter(p=>p?.type=='r'&&p.color=='b').length,0);
 assert.equal(v.board().flat().filter(p=>p?.type=='r'&&p.color=='w').length,1);
 assert.equal(k.ueben[0].ziel,'umwandlung');
});

// KE.6: Der König muss vor dem zweiten Ziel stehen; ein anderes Schach gewinnt keinen Turm.
test('n-turm-spiess: Schach räumt die Linie, jede Königsantwort verliert den Turm',()=>{
 const k=K['n-turm-spiess'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,2);assert.equal(Q[0].m,'Rh1+');assert.equal(Q[1].m,'Rxh8');
 const c=new Chess(k.fen);assert.equal(c.get('h5')?.type,'k');assert.equal(c.get('h8')?.type,'r');
 assert.ok(!c.isAttacked('h8','b'),'Turm hinter dem König ist ungedeckt');
 c.move(Q[0].m);assert.ok(c.inCheck());
 for(const m of c.moves({verbose:true})){
  assert.equal(m.piece,'k');assert.notEqual(m.to[0],'h');
  const d=new Chess(c.fen());d.move(m.san);assert.ok(d.moves().includes('Rxh8'),m.san);
  d.move('Rxh8');assert.equal(d.board().flat().filter(p=>p?.color=='b'&&p.type=='r').length,0);
 }
 const anders=new Chess(k.fen);anders.move('Re5+');assert.ok(anders.inCheck());anders.move('Kg4');
 assert.ok(!anders.moves().some(s=>s.includes('xh8')),'Schach auf e5 legt keinen Turm frei');
 // ke-les-n-turm-spiess: Vor der ersten Frage verrät kein Pfeil das Lösungsfeld h1.
 for(const b of B.slice(0,B.findIndex(b=>b.frage)))assert.ok(!(b.a||[]).some(p=>p[0]=='h1'||p[1]=='h1'),'Pfeil vor der Frage zeigt h1');
 const ende=new Chess(k.fen);for(const b of B.filter(b=>b.haupt&&b.zug))ende.move(b.zug.san);
 assert.ok(ende.isCheckmate());assert.equal(ende.get('c7')?.type,'k');
 for(const f of ['b6','b7','b8'])assert.ok(ende.isAttacked(f,'w'),f+' vom König gesperrt');
 assert.equal(k.ueben[0].ziel,'matt');
});

// KE.6: Die Deckung erlaubt die Königsreise; vor d6 übernimmt der König den Schutz.
test('n-gedeckter-freibauer: Randbauer zuerst, Deckung und Königshilfe bis zur Umwandlung',()=>{
 const k=K['n-gedeckter-freibauer'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.deepEqual(Q.map(q=>q.m),['Ke3','Kf3','Kd5']);
 assert.deepEqual(Object.keys(Q[0].ok),['Ke2']);
 const c=new Chess(k.fen);assert.equal(c.get('e4')?.type,'p');assert.ok(c.isAttacked('d5','w'));
 const schwarz=new Chess(k.fen.replace(' w ',' b '));assert.ok(!schwarz.moves().includes('Kxd5'));
 const haupt=B.filter(b=>b.haupt&&b.zug);let n=0;
 for(const b of haupt){
  if(b.zug.san=='d6+'){
   assert.equal(c.get('c5')?.type,'k');
   assert.ok(c.isAttacked('d6','w'),'erst der König deckt den nächsten Bauernschritt');
  }
  const m=c.move(b.zug.san);if(m.color==k.seite)n++;
  if(b.zug.san=='Kxh2'){
   assert.equal(c.board().flat().filter(p=>p?.color=='b'&&p.type=='p').length,1);
   assert.equal(c.get('d5')?.type,'p');assert.equal(c.get('e4')?.type,'p');
  }
  if(b.frage?.m=='Kd5'){
   assert.ok(c.isAttacked('d6','w'));assert.ok(c.isAttacked('e5','w'));
  }
  const ende=uebungEnde(k.ueben[0],c,n,m);
  if(m.promotion){assert.equal(m.promotion,'q');assert.equal(ende.bestanden,true)}
  else assert.equal(ende,null,'Übung wartet auf die Umwandlung');
 }
 assert.equal(c.get('d8')?.type,'q');assert.equal(k.ueben[0].ziel,'umwandlung');
 // Ohne den neuen Wartezug muss Weiß selbst Platz machen; mit e5 räumt Schwarz d8.
 const vorWarte=new Chess('3k4/3P4/2K5/8/4P3/8/8/8 w - - 0 1');
 vorWarte.move('e5');assert.ok(vorWarte.moves({verbose:true}).every(m=>m.from=='d8'&&m.to!='d8'));
 const falsch=new Chess(k.fen);falsch.move('Kc4');for(const s of Q[0].w.Kc4[1].split(' '))falsch.move(s);
 assert.equal(falsch.get('h2')?.type,'p');assert.ok(falsch.moves().includes('h1=Q'));
});

// KE.6: Die Reihensperre verschafft Zeit; ein sofortiger Angriff von hinten
// lässt den König vor den Bauern. Geschlagen wird erst ohne Königsdeckung.
test('n-turm-bauer: Reihensperre, Königshilfe und sicherer Bauerngewinn',()=>{
 const k=K['n-turm-bauer'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.deepEqual(Q.map(q=>q.m),['Rf5','Kg7']);
 assert.deepEqual(Object.keys(Q[1].ok).sort(),['Kg8','Kh7']);
 const c=new Chess(k.fen);assert.equal(c.get('h8')?.type,'k');
 c.move(Q[0].m);
 for(const f of ['b5','c5','d5','e5','g5','h5'])assert.ok(c.isAttacked(f,'w'),f+': fünfte Reihe gesperrt');
 assert.ok(!c.moves({verbose:true}).some(m=>m.piece=='k'&&m.to[1]=='5'));
 const aussen=new Chess(c.fen());aussen.move('Kb6');aussen.move('Kg7');
 assert.ok(aussen.moves().includes('Ka5'),'über a5 bleibt der Umweg offen; b5 unterbricht die Turmlinie');
 // Der Bauer könnte allein vor, doch der König bleibt hinter der Sperre.
 const allein=new Chess(c.fen());allein.move('b4');assert.ok(!allein.isAttacked('b4','b'));
 const falsch=new Chess(k.fen);falsch.move('Rb1');falsch.move('Kc5');
 assert.ok(falsch.isAttacked('b4','b'));assert.ok(falsch.isAttacked('b5','b'));
 for(const s of Q[0].w.Rb1[1].split(' ').slice(1))falsch.move(s);
 assert.equal(falsch.get('b4')?.type,'p');assert.ok(falsch.isAttacked('b4','b'));
 // Das verlockende Schlagen mit Schach kostet den Turm und endet sofort remis.
 const opfer=new Chess(Q[1].fen);opfer.move('Rxb5+');assert.ok(opfer.inCheck());
 opfer.move('Kxb5');assert.ok(opfer.isInsufficientMaterial());
 const partie=new Chess(k.fen);
 for(const b of B.filter(b=>b.haupt&&b.zug)){
  if(b.zug.san=='Rxb5'){
   assert.equal(partie.get('c2')?.type,'k');assert.ok(!partie.isAttacked('b5','b'));
  }
  partie.move(b.zug.san);
 }
 assert.ok(partie.isCheckmate());assert.equal(partie.get('a1')?.type,'r');
 for(const f of ['b2','b3','b4'])assert.ok(partie.isAttacked(f,'w'),f+': Fluchtfeld gesperrt');
 assert.equal(k.ueben[0].ziel,'matt');
});

// ke-les-n-turm-bauer: Tg5 und Th5 halten die fünfte Reihe und geben trotzdem den Gewinn her.
// Der sonst-Text nennt deshalb keine Regel über die Sperre, nur die nötige Königshilfe.
test('n-turm-bauer: nach Kb6 gewinnt nur der Königszug, auch Turmzüge auf der fünften Reihe nicht',{skip:ohneTB},()=>{
 const Q=Ku.bilder(K['n-turm-bauer']).filter(b=>b.frage).map(b=>b.frage)[1],t=TB['n-turm-bauer'];
 for(const s of new Chess(Q.fen).moves()){const c=new Chess(Q.fen);c.move(s);const v=t.T[Ku.epd(c.fen())];
  assert.ok(v,s+': Ablage');assert.equal(weiss(c.fen(),v)=='win',[Q.m,...Object.keys(Q.ok)].includes(s),s)}
 for(const s of ['Rg5','Rh5']){const c=new Chess(Q.fen);c.move(s);assert.ok(['c5','d5','e5','f5'].every(f=>c.isAttacked(f,'w')),s+' sperrt weiter')}
 assert.doesNotMatch(Q.sonst,/Sperre|neben den/);assert.match(Q.sonst,/König/);
});


// Zwei getrennte Aufgaben, unterschiedliche Feldfarben und die tatsächliche Wiederholung:
// Auf d1 blockiert der Läufer; von c2 aus kann er jede Umwandlung schlagen.
test('n-ungleiche-laeufer: Blockade, sichere Diagonale und dreifache Wiederholung',()=>{
 const k=K['n-ungleiche-laeufer'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(k.ziel,'remis');assert.deepEqual(Q.map(q=>q.m),['Bf3','Bg4']);
 const c=new Chess(k.fen),farbe=f=>(f.charCodeAt(0)-97+Number(f[1])-1)%2;
 assert.equal(c.get('g2')?.type,'b');assert.equal(c.get('e5')?.type,'b');
 assert.notEqual(farbe('g2'),farbe('e5'));assert.equal(farbe('d1'),farbe('g2'));
 assert.ok(c.isAttacked('b4','w'));assert.ok(!c.moves().includes('Kxb4'),'b4 ist noch vom schwarzen König gedeckt');
 const falsch=new Chess(Q[0].fen);falsch.move('Ka4');falsch.move('Kc4');
 for(const f of ['b3','b4'])assert.ok(falsch.isAttacked(f,'b'),f+': Rückweg versperrt');
 const geschenkt=new Chess(Q[1].fen);geschenkt.move('Bd5');assert.equal(geschenkt.move('Kxd5').captured,'b');
 assert.equal(geschenkt.board().flat().filter(p=>p?.color=='w'&&p.type=='b').length,0);
 const blockiert=new Chess(k.fen);for(const s of ['Bf3','d3','Bg4','d2','Bd1'])blockiert.move(s);
 assert.equal(blockiert.get('d1')?.color,'w');assert.equal(blockiert.get('d2')?.type,'p');
 assert.ok(!blockiert.moves({verbose:true}).some(m=>m.from=='d2'),'Bauer kann nicht geradeaus schlagen');
 assert.ok(!blockiert.isAttacked('d1','b'),'auch der schwarze Läufer greift d1 nicht an');
 blockiert.move('Kd4');blockiert.move('Bc2');
 assert.ok(blockiert.isAttacked('d1','w'));
 for(const figur of ['Q','R','B','N']){
  const d=new Chess(blockiert.fen());d.move('d1='+figur);
  assert.equal(d.move('Bxd1').captured,figur.toLowerCase(),'jede Umwandlungsfigur kann geschlagen werden');
 }
 blockiert.move('Ke3');for(const f of ['c2','d1'])assert.ok(!blockiert.isAttacked(f,'b'),f+': Läufer bleibt sicher');
 const zug=B.filter(b=>b.haupt&&b.zug);let wiederholung=0;
 for(let i=0;i<zug.length;i++){
  c.move(zug[i].zug.san);assert.equal(c.get('b3')?.type,'k','König hält seinen Posten');
  if(c.isThreefoldRepetition()){wiederholung++;assert.equal(i,zug.length-1,'Remis erst am erklärten Ende')}
 }
 assert.equal(wiederholung,1);assert.ok(c.isThreefoldRepetition());
 assert.equal(c.isCheckmate(),false);assert.equal(c.isStalemate(),false);
 assert.equal(c.get('d1')?.type,'b');assert.equal(c.get('d4')?.type,'k');
});

// ke-abtausch13: Neue Startstellung (KN): Der Tausch ist der schnellste der drei Gewinnwege (Te1+ und Tb1 brauchen länger).
// Danach gewinnen nur Königszüge vor den Bauern; der voreilige Bauernzug b5 hält nur remis.
test('n-turm-abtausch-freibauer: angegriffener Turm, Tausch als schnellster Gewinn, König vor den Bauern',()=>{
 const k=K['n-turm-abtausch-freibauer'],Q=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage),c=new Chess(k.fen);
 assert.equal(Q.length,2);assert.equal(c.get('d1')?.type,'r');assert.equal(c.get('d8')?.type,'r');
 assert.ok(c.isAttacked('d1','b'),'Turm d1 angegriffen');assert.ok(!c.isAttacked('d1','w'),'Turm d1 ungedeckt');
 const d=new Chess(k.fen);d.move(Q[0].m);assert.ok(!d.inCheck(),'Tausch ohne Schach');assert.ok(d.moves().includes('Kxd8'));d.move('Kxd8');
 assert.equal(Ku.epd(d.fen()),Ku.epd(Q[1].fen));assert.equal(d.board().flat().filter(Boolean).length,3,'reines Bauernendspiel');
 // „Der schwarze König stellt sich vor ihn“: nach b5 Kc7 b6+ Kb7 steht er auf b7 vor dem Bauern b6
 const r=new Chess(Q[1].fen);for(const s of ['b5',...Q[1].w.b5[1].split(' ')])r.move(s);assert.equal(r.get('b7')?.type,'k');assert.equal(r.get('b6')?.type,'p');
 assert.equal(k.ueben[0].ziel,'umwandlung');
 const a=ablage(k.id);if(!a)return;
 const zl=fen=>a.stellungen[Ku.epd(fen)].zuege,gew=fen=>zl(fen).filter(z=>z.tb=='loss').map(z=>z.san).sort();
 assert.deepEqual([Q[0].m,...Object.keys(Q[0].ok)].sort(),gew(k.fen));
 assert.equal(Math.min(...zl(k.fen).filter(z=>z.tb=='loss').map(z=>Math.abs(z.dtm))),Math.abs(zl(k.fen).find(z=>z.san==Q[0].m).dtm),'Tausch ist der schnellste Gewinn');
 assert.deepEqual(gew(Q[1].fen),['Kb5','Kb6','Kc6','Kd6']);assert.deepEqual([Q[1].m,...Object.keys(Q[1].ok)].sort(),gew(Q[1].fen));
 assert.equal(zl(Q[1].fen).find(z=>z.san=='b5').tb,'draw');
});

// Springergabel: nur der Sprung nach f6 gewinnt; danach zählt die Ecke vor dem Randbauern, nicht der Springer.
test('n-springergabel-turm: Gabel mit Schach, der Springer darf fallen, der König sperrt die Ecke',()=>{
 const k=K['n-springergabel-turm'],Q=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage),c=new Chess(k.fen);
 assert.equal(Q.length,2);c.move(Q[0].m);assert.ok(c.inCheck());
 assert.ok(new Chess(c.fen().replace(' b ',' w ')).moves({verbose:true}).some(m=>m.from=='f6'&&m.to=='g8'&&m.captured=='r'),'Gabel greift den Turm an');
 const r=new Chess(k.fen);for(const s of ['a4',...Q[0].w.a4[1].split(' ')])r.move(s);assert.equal(r.get('a1')?.type,'r','Turm hinter dem Bauern');
 const d=new Chess(Q[1].fen);assert.equal(d.get('g8')?.type,'n');assert.ok(d.isAttacked('g8','b'),'Springer hängt');
 d.move('Ne7');assert.ok(d.moves().includes('Kxe7'),'Ne7 läuft dem König in die Arme');
 d.load(Q[1].fen);d.move(Q[1].m);d.move('Ke8');d.move('Kd6');for(const f of ['c7','d7'])assert.ok(d.isAttacked(f,'w'),f+' versperrt');
 assert.equal(k.ueben[0].ziel,'umwandlung');
 const a=ablage(k.id);if(!a)return;
 const z=fen=>a.stellungen[Ku.epd(fen)].zuege;
 assert.deepEqual(z(k.fen).filter(x=>x.tb=='loss').map(x=>x.san),['Nf6+']);
 assert.deepEqual(z(Q[1].fen).filter(x=>x.tb!='loss').map(x=>x.san),['Ne7']);
 assert.ok(z(Q[1].fen).filter(x=>x.san!='Ke5').every(x=>x.tb!='loss'||Math.abs(x.dtm)>Math.abs(z(Q[1].fen).find(y=>y.san=='Ke5').dtm)),'Ke5 ist der kürzeste Weg');
});

// Der König begleitet den Bauern: Der erste Schritt ist kein einziger Gewinnzug,
// die zweite Frage prüft das Ausweichen aus einem echten Schach.
test('Aktiver König: Bauernzug als gleichwertige Alternative, Schachabwehr beim Bauern, Umwandlung mit Rücktausch',()=>{
 const k=K['n-turm-aktiver-koenig'],B=Ku.bilder(k),F=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(F.length,2);assert.equal(F[0].m,'Kf6');assert.deepEqual(Object.keys(F[0].ok),['f5']);
 const c=new Chess(F[0].fen);c.move(F[0].m);
 assert.ok(c.isAttacked('f5','w'),'der König deckt den nächsten Bauernschritt');
 const q=F[1],d=new Chess(q.fen);assert.equal(d.get('g6')?.type,'k');assert.ok(d.isCheck());
 assert.equal(q.m,'Kf7');assert.deepEqual(Object.keys(q.ok),['Kf5']);
 for(const san of [q.m,...Object.keys(q.ok)]){const e=new Chess(q.fen);e.move(san);
  assert.ok(e.isAttacked('f6','w'),'der König bleibt beim Bauern');assert.ok(!e.isCheck());}
 const u=B.find(b=>b.haupt&&b.zug?.san=='f8=Q+');assert.ok(u);assert.ok(new Chess(u.zug.after).isCheck());
 const r=new Chess(u.zug.after);assert.equal(r.move('Rxf8').captured,'q');assert.equal(r.move('Kxf8').captured,'r');
 assert.equal(r.board().flat().filter(p=>p?.type=='r'&&p.color=='w').length,1);
 assert.equal(k.ueben[0].ziel,'umwandlung');
});

// Die Sperre und die später nötige Bauerndeckung sind verschiedene Aufgaben.
// Die allgemeine Serienprüfung vergleicht zusätzlich alle Gewinnalternativen und Werte mit der Ablage.
test('Abschneiden: d-Linie gesperrt, Schachs vertreiben den König, e6 braucht neue Deckung',()=>{
 const k=K['n-turm-abschneiden'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,2);
 const c=new Chess(Q[0].fen);c.move(Q[0].m);
 assert.equal(c.get('d1')?.type,'r');
 for(let r=2;r<=8;r++)assert.ok(c.isAttacked('d'+r,'w'),'d'+r+' gehört zur Sperre');
 assert.ok(c.moves({verbose:true}).filter(m=>m.piece=='k').every(m=>m.to[0]!='d'));
 const f=new Chess(Q[0].fen);f.move('e6');
 for(const [i,s] of Q[0].w.e6[1].split(' ').entries()){
  f.move(s);if(i%2==0)assert.ok(f.isCheck(),'Schwarz gibt Schach');
 }
 assert.equal(f.get('d3')?.type,'k');assert.equal(f.isAttacked('e6','w'),false,'König vom Bauern vertrieben');
 const q=Q[1],d=new Chess(q.fen);
 assert.equal(d.get('e6')?.type,'p');assert.equal(d.isAttacked('e6','w'),false);
 const drohung=new Chess(q.fen.replace(' w ',' b '));
 assert.ok(drohung.moves({verbose:true}).some(m=>m.from=='e2'&&m.to=='e6'&&m.captured=='p'));
 for(const s of [q.m,...Object.keys(q.ok)]){const e=new Chess(q.fen);e.move(s);
  assert.ok(e.isAttacked('e6','w'),s+': deckt den Bauern');}
 const e8=B.find(b=>b.haupt&&b.zug?.san=='e8=Q');assert.ok(e8);
 const r=new Chess(e8.zug.after);
 for(const s of ['Re2+','Kd7','Rxe8','Kxe8'])r.move(s);
 assert.equal(r.board().flat().filter(p=>p?.color=='w'&&p.type=='r').length,1);
 assert.equal(r.board().flat().filter(p=>p?.color=='b'&&p.type!='k').length,0);
 assert.equal(k.ueben[0].ziel,'umwandlung');
});

// Siebte Reihe: Bauer g6 gibt Schach, nur das Schlagen gewinnt; danach hält der Turm von a7 den König auf der Grundreihe,
// der König deckt g5 (g6 liefe ins Matt), und der g-Bauer läuft, sobald der schwarze König beim a-Bauern ist.
test('n-turm-siebte-reihe: Schach vom Bauern, Turm sperrt die Grundreihe, König deckt g5, zweiter Bauer läuft',()=>{
 const k=K['n-turm-siebte-reihe'],Q=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage),c=new Chess(k.fen);
 assert.equal(Q.length,3);assert.ok(c.inCheck(),'Bauer g6 gibt Schach');assert.ok(!c.isAttacked('g6','b'),'g6 ungedeckt');
 assert.ok(['f7','g7','h7'].every(s=>c.isAttacked(s,'w')),'Turm sperrt die siebte Reihe');
 const d=new Chess(k.fen);d.move(Q[0].m);const m=new Chess(d.fen().replace(' b ',' w '));m.move('Rb8');assert.ok(m.isCheckmate(),'Mattdrohung von b8');
 const ra=Ku.bilder(k).find(b=>b.zug?.san=='Ra7'),r=new Chess(ra.zug.after);assert.ok(['e7','f7','g7'].every(s=>r.isAttacked(s,'w'))&&r.isAttacked('a2','w'),'a7 deckt a2 und sperrt');
 assert.ok(new Chess(Q[1].fen).isAttacked('g5','b'),'g5 angegriffen');
 const g=new Chess(Q[1].fen);g.move('g6');g.move(Q[1].w.g6[1]);assert.ok(g.isCheckmate(),'g6 läuft ins Matt');
 const a=new Chess(Q[1].fen);a.move('a5');assert.ok(a.moves().includes('Rxg5'),'nach a5 fällt g5');
 const s8=new Chess(Q[1].fen);s8.move('Ra8+');assert.ok(!s8.moves().includes('Rxg5'),'nach dem Schach kein Schlagen');
 for(const z of ['Rc7','Re7','Rd7+']){const e=new Chess(Q[2].fen);e.move(z);assert.ok(!e.isAttacked('a6','w'),z+': a6 ungedeckt')}
 const e=new Chess(Q[2].fen);e.move('Rc7');assert.ok(!e.isAttacked('c7','w'),'Turm c7 hängt');
 assert.equal(k.ueben[0].ziel,'umwandlung');assert.ok(!k.muster&&Q.every(q=>!q.muster),'m-turm-siebte gibt es noch nicht');
 const A=ablage(k.id);if(!A)return;
 const zl=fen=>A.stellungen[Ku.epd(fen)].zuege,gew=fen=>zl(fen).filter(z=>z.tb=='loss').map(z=>z.san).sort();
 for(const q of Q.slice(0,2))assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),gew(q.fen),q.q);
 assert.deepEqual(Object.keys(Q[2].w).sort(),zl(Q[2].fen).filter(z=>z.tb!='loss').map(z=>z.san).sort(),'nur Rc7, Re7, Rd7+ gewinnen nicht');
});

// Läuferspieß: Schach auf der Diagonale, hinter dem König fällt der Turm; ohne Schach (König f4) entkommt er, auf a3 spießt der Turm selbst.
// Danach deckt der dunkle Läufer die hellen Felder c6 und c8 nie: Der König muss helfen. In der Ecke ein Wartezug des Läufers statt Patt.
test('n-laeuferspiess-turm: Spieß gewinnt den Turm, helles Feld braucht den König, Wartezug statt Patt',()=>{
 const k=K['n-laeuferspiess-turm'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,3);assert.deepEqual(k.muster,['m-spiess']);assert.deepEqual(Q[0].muster,['m-spiess']);
 const c=new Chess(k.fen);c.move(Q[0].m);assert.ok(c.inCheck(),'Spieß gibt Schach');
 for(const s of c.moves()){const d=new Chess(c.fen());d.move(s);assert.equal(d.move('Bxh8')?.captured,'r',s+': Turm fällt')}
 const f4=new Chess(k.fen);f4.move('Kf4');f4.move(Q[0].w.Kf4[1]);assert.ok(f4.isAttacked('c1','b'),'Turm greift den Läufer an');assert.ok(!f4.isAttacked('h1','w'),'Turm steht sicher');
 const a3=new Chess(k.fen);a3.move('Ba3');a3.move('Rh3+');assert.ok(a3.inCheck());
 for(const s of a3.moves()){const d=new Chess(a3.fen());d.move(s);assert.equal(d.move('Rxa3')?.captured,'b',s+': Läufer fällt')}
 const hell=f=>('abcdefgh'.indexOf(f[0])+ +f[1])%2==0,laeufer=B.find(b=>b.zug?.san=='Bd4').zug.to;
 assert.ok(hell('c6')&&hell('c8')&&!hell(laeufer),'dunkler Läufer, helle Felder c6 und c8');
 const q=Q[1],h=new Chess(q.fen);assert.ok(!h.isAttacked('c6','w'),'c6 vorher ungedeckt');h.move(q.m);assert.ok(h.isAttacked('c6','w'),'König deckt c6');
 const c6=new Chess(q.fen);c6.move('c6');assert.equal(c6.move(q.w.c6[1]).captured,'p');assert.ok(c6.isInsufficientMaterial(),'ohne Bauern remis');
 const p=Q[2];for(const s of Object.keys(p.w)){const d=new Chess(p.fen);d.move(s);assert.ok(d.isStalemate(),s+' ist Patt')}
 for(const s of [p.m,...Object.keys(p.ok)]){const d=new Chess(p.fen);d.move(s);assert.deepEqual(d.moves(),['Kb8'],s);assert.ok(d.isAttacked('a7','w'),s+': a7 bewacht')}
 assert.ok(new Chess(B.filter(b=>b.haupt&&b.zug).at(-1).zug.after).isCheckmate());assert.equal(k.ueben[0].ziel,'umwandlung');
 const A=ablage(k.id);if(!A)return;
 const zl=fen=>A.stellungen[Ku.epd(fen)].zuege,dtm=(fen,s)=>Math.abs(zl(fen).find(z=>z.san==s).dtm);
 assert.deepEqual(zl(k.fen).filter(z=>z.tb=='loss').map(z=>z.san),['Bb2+']);assert.equal(zl(k.fen).find(z=>z.san=='Ba3').tb,'win','Ba3 verliert');
 assert.ok(zl(q.fen).filter(z=>z.tb=='loss'&&z.san!=q.m).every(z=>Math.abs(z.dtm)>dtm(q.fen,q.m)),'König d5 ist der schnellste Weg');
 const best=Math.min(...zl(p.fen).filter(z=>z.tb=='loss').map(z=>Math.abs(z.dtm)));
 assert.deepEqual(zl(p.fen).filter(z=>z.tb=='loss'&&Math.abs(z.dtm)==best).map(z=>z.san).sort(),[p.m,...Object.keys(p.ok)].sort());
});

// Rang 28: Schwarz hält ohne Bauern. Nicht Opposition als Dauerrezept lehren:
// nach d6 muss der König wieder an den Bauern; auf d7 kann er ihn sofort schlagen.
test('n-vierte-reihe-opposition: einzige Remiszüge, gedeckter Durchbruch und Abfangen der neuen Dame',()=>{
 const k=K['n-vierte-reihe-opposition'],B=Ku.bilder(k),F=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(k.seite,'b');assert.equal(k.ziel,'remis');assert.equal(F.length,3);
 const start=new Chess(k.fen);start.move(F[0].m);
 assert.equal(start.get('c6')?.color,'b');assert.equal(start.get('c4')?.color,'w');assert.equal(start.get('c5'),undefined);
 assert.equal(start.turn(),'w');assert.ok(!start.moves().includes('Kc5'),'Opposition versperrt c5');
 const falsch=new Chess(F[0].fen);falsch.move('Ke6');assert.ok(falsch.moves().includes('Kc5'));
 falsch.move('Kc5');assert.equal(falsch.get('d4')?.type,'p');assert.ok(falsch.isAttacked('d4','w'),'König c5 deckt den Bauern');
 const q2=new Chess(F[1].fen);q2.move('Kc6');assert.ok(q2.isAttacked('d6','b'),'König c6 greift d6 an');
 assert.ok(q2.isAttacked('d7','b'),'König c6 bewacht d7');
 const weg=new Chess(F[1].fen);weg.move('Kb7');weg.move('Kd5');assert.ok(weg.isAttacked('d6','w'),'nach dem Rückzug deckt der König den Bauern');
 const q3=new Chess(F[2].fen);assert.ok(!q3.isAttacked('d7','w'),'Bauer auf d7 ist ungedeckt');
 const direkt=new Chess(q3.fen());direkt.move('Kxd7');assert.ok(direkt.isInsufficientMaterial());
 q3.move('Kc7');q3.move('d8=Q+');assert.ok(q3.isCheck());assert.ok(q3.moves().includes('Kxd8'));
 q3.move('Kxd8');assert.ok(q3.isInsufficientMaterial());
 const zuweit=new Chess(F[2].fen);zuweit.move('Kd6');zuweit.move('d8=Q+');assert.ok(zuweit.isCheck());
 assert.ok(!zuweit.moves().includes('Kxd8'),'König d6 erreicht die neue Dame nicht');
 // Die Übung endet mit beiden legalen Rettungen, auch bevor eine neue Dame erscheint.
 const c=new Chess(k.fen);let n=0;
 for(const b of B.filter(b=>b.haupt&&b.zug)){
  const m=c.move(b.zug.san);if(m.color==k.seite)n++;
  const ende=uebungEnde(k.ueben[0],c,n,m);
  if(c.isInsufficientMaterial())assert.equal(ende.bestanden,true);else assert.equal(ende,null);
 }
 assert.equal(uebungEnde(k.ueben[0],direkt,4,{color:'b'}).bestanden,true);
});

test('n-vierte-reihe-opposition: jeder haltende Königszug ist als Antwort zugelassen',{skip:!TB['n-vierte-reihe-opposition']&&'externe Tablebase-Ablage fehlt'},()=>{
 const id='n-vierte-reihe-opposition',F=Ku.bilder(K[id]).filter(b=>b.frage).map(b=>b.frage),Z=TB[id].Z;
 assert.deepEqual(F.map(q=>Z[Ku.epd(q.fen)].filter(z=>z.tb=='draw').map(z=>z.san).sort()),[['Kc6'],['Kc6'],['Kc7','Kxd7']]);
 for(const q of F)assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),Z[Ku.epd(q.fen)].filter(z=>z.tb=='draw').map(z=>z.san).sort());
});

// Entfernte Opposition: erst drei freie Felder, dann seitlich zum Bauern; zwei Freibauern statt verfrühtem f-Vorstoß.
test('n-ferne-opposition: Opposition, Bauerngewinn, Deckung und zweiter Freibauer wie im Text',()=>{
 const k=K['n-ferne-opposition'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,4);assert.deepEqual(Q.map(q=>q.m),['Kd4','Ke5','Kxh5','h5']);
 const c=new Chess(k.fen);assert.ok(c.moves().every(s=>s.startsWith('K')),'Bauern blockiert');
 c.move(Q[0].m);assert.equal(c.get('d4')?.color,'w');assert.equal(c.get('d8')?.color,'b');
 for(const f of ['d5','d6','d7'])assert.equal(c.get(f),undefined,'dazwischen frei');assert.equal(c.turn(),'b');
 c.move('Kd7');c.move('Ke5');assert.ok(c.isAttacked('f5','w'));assert.ok(!c.isAttacked('f5','b'));
 c.move('Ke7');assert.equal(c.move('Kxf5').captured,'p');assert.ok(c.isAttacked('f4','w'));
 const q3=new Chess(Q[2].fen);assert.ok(q3.isAttacked('f6','w'));assert.ok(!q3.isAttacked('h5','b'));
 q3.move('Kxh5');assert.equal(q3.board().flat().filter(p=>p?.color=='b'&&p.type=='p').length,0);
 const falsch=new Chess(Q[2].fen);falsch.move('f7+');assert.ok(falsch.isCheck());falsch.move('Kf8');
 assert.equal(falsch.get('f8')?.type,'k');assert.equal(falsch.get('h5')?.color,'b');assert.equal(falsch.get('h4')?.color,'w');
 const q4=new Chess(Q[3].fen);assert.ok(q4.isAttacked('f6','b'));assert.ok(q4.isAttacked('f6','w'));
 q4.move('h5');assert.ok(q4.isAttacked('f6','w'),'h-Bauernzug lässt f6 gedeckt');
 const frueh=new Chess(Q[3].fen);frueh.move('f7');assert.ok(!frueh.isAttacked('f7','w'));assert.equal(frueh.move('Kxf7').captured,'p');
 const vor=B.find(b=>b.haupt&&b.zug?.san=='f7+');assert.ok(vor);
 const r=new Chess(vor.zug.before);assert.ok(r.isAttacked('g8','w'),'h7 nimmt g8');r.move('f7+');assert.ok(r.isCheck());assert.ok(r.moves().includes('Kxf7'));r.move('Kxf7');assert.ok(r.moves().includes('h8=Q'));
 r.move('h8=Q');assert.equal(r.get('h8')?.type,'q');
 const schluss=B.filter(b=>b.zug).at(-1),m=new Chess(schluss.zug.after);assert.ok(m.isCheckmate());
 assert.equal(m.board().flat().filter(p=>p?.type=='q'&&p.color=='w').length,2);
 const u=new Chess(k.fen);let n=0;
 for(const b of B.filter(b=>b.haupt&&b.zug)){const zug=u.move(b.zug.san);if(zug.color==k.seite)n++;
  const ende=uebungEnde(k.ueben[0],u,n,zug);if(zug.promotion)assert.equal(ende.bestanden,true);else assert.equal(ende,null)}
});

test('n-ferne-opposition: alle Gewinnzüge zugelassen, Werte, Herkunft, Fehler und Baum aus KN.6',{skip:!TB['n-ferne-opposition']&&'externe Tablebase-Ablage fehlt'},()=>{
 const id='n-ferne-opposition',k=K[id],p=P(id),A=ablage(id),{T,Z}=TB[id],B=Ku.bilder(k);
 assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge);
 assert.deepEqual(B.filter(b=>b.tiefer&&b.zug).map(b=>b.zug.san),p.bisMatt);
 assert.deepEqual(k.ueben[0].baum,A.baum);
 for(const f of Ku.stellungen(k)){const e=Ku.epd(f),t=T[e];assert.ok(t,e+' ohne Beleg');const s=f.split(' ')[1]=='w'?1:-1;
  assert.deepEqual(W[id].k[e],{tb:weiss(f,t),dtz:s*(t.dtz??0)||0,dtm:s*(t.dtm??0)||0},e)}
 for(const q of B.filter(b=>b.frage).map(b=>b.frage)){
  assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),Z[Ku.epd(q.fen)].filter(z=>z.tb=='loss').map(z=>z.san).sort(),q.q);
  for(const w of Object.keys(q.w||{}))assert.equal(Z[Ku.epd(q.fen)].find(z=>z.san==w)?.tb,'draw',w);
 }
 for(const f of p.fehler){const q=B.find(b=>b.frage&&Ku.epd(b.frage.fen)==Ku.epd(f.fen))?.frage;
  assert.ok(q?.w[f.m]);assert.deepEqual(q.w[f.m][1].split(' '),f.widerlegung.slice(0,q.w[f.m][1].split(' ').length))}
 for(const b of B.filter(b=>b.zug)){assert.equal(b.hk,'T');assert.ok(Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),b.zug.san)}
});


// Damenspieß: Beide Schachs gewinnen die Dame gegen jede legale Antwort.
// Der Bauernzug verpasst den Spieß; der eigene Bauer ist nach dem Damengewinn entbehrlich.
test('n-dame-spiess: beide Spieße erzwingen den Damengewinn, Bauernzug verpasst ihn, Matt ohne Bauern',()=>{
 const k=K['n-dame-spiess'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,2);assert.deepEqual([Q[0].m,...Object.keys(Q[0].ok)].sort(),['Qb2+','Qc3+']);
 for(const san of [Q[0].m,...Object.keys(Q[0].ok)]){
  const c=new Chess(k.fen);c.move(san);assert.ok(c.isCheck());
  for(const s of c.moves()){const d=new Chess(c.fen());assert.equal(d.move(s).piece,'k',s+': König muss weichen');
   assert.equal(d.move('Qxh8').captured,'q',san+' '+s+': Dame fällt');assert.equal(d.get('h8').color,'w')}
 }
 const falsch=new Chess(k.fen);falsch.move('g7');assert.equal(falsch.move(Q[0].w.g7[1]).captured,'p');
 assert.equal(falsch.board().flat().filter(p=>p?.type=='q').length,2,'beide Damen bleiben');
 const c=new Chess(k.fen);let n=0;
 for(const b of B.filter(b=>b.haupt&&b.zug)){
  const m=c.move(b.zug.san);if(m.color==k.seite)n++;
  if(m.san=='Kxg6'){assert.equal(c.board().flat().filter(p=>p?.type=='p').length,0);assert.equal(c.board().flat().filter(p=>p?.color=='b').length,1)}
  const ende=uebungEnde(k.ueben[0],c,n,m);if(c.isCheckmate())assert.equal(ende.bestanden,true);else assert.equal(ende,null);
 }
 assert.ok(c.isCheckmate());assert.equal(c.get('g1').type,'q');assert.ok(c.isAttacked('g2','w')&&c.isAttacked('g3','w'));
 assert.equal(k.teile.at(-1).k,'Was du mitnimmst');
});

test('n-dame-spiess: alle Gewinnantworten, Werte, Herkunft, Widerlegung und Baum aus KN.6',{skip:!TB['n-dame-spiess']&&'externe Tablebase-Ablage fehlt'},()=>{
 const id='n-dame-spiess',k=K[id],p=P(id),{T,Z}=TB[id],B=Ku.bilder(k);
 assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge);
 assert.deepEqual(k.ueben[0].baum,ablage(id).baum);
 for(const f of Ku.stellungen(k)){const e=Ku.epd(f),t=T[e];assert.ok(t,e+' ohne Beleg');const s=f.split(' ')[1]=='w'?1:-1;
  assert.deepEqual(W[id].k[e],{tb:weiss(f,t),dtz:s*(t.dtz??0)||0,dtm:s*(t.dtm??0)||0},e)}
 for(const q of B.filter(b=>b.frage).map(b=>b.frage)){
  assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),Z[Ku.epd(q.fen)].filter(z=>z.tb=='loss').map(z=>z.san).sort(),q.q);
  for(const w of Object.keys(q.w||{}))assert.equal(Z[Ku.epd(q.fen)].find(z=>z.san==w)?.tb,'draw',w);
 }
 const q=B.find(b=>b.frage)?.frage;assert.deepEqual(q.w.g7[1].split(' '),p.fehler[0].widerlegung.slice(0,1));
 for(const b of B.filter(b=>b.zug)){assert.equal(b.hk,'T');assert.ok(Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),b.zug.san)}
});


// Kurze Seite: Der König weicht rechts aus; der Turm schacht mit Abstand von links.
test('n-kurze-seite: kurze Königsseite, seitliche Schachs, Fehler verlieren und dreifache Wiederholung hält',()=>{
 const k=K['n-kurze-seite'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,2);assert.equal(Q[0].m,'Kf8');assert.deepEqual(Object.keys(Q[0].ok),['Rb6+']);
 const c=new Chess(k.fen);c.move(Q[0].m);assert.equal(c.get('f8').type,'k');
 c.move('Ra8+');assert.ok(c.isCheck());assert.ok(c.moves().includes('Kg7'));c.move('Kg7');
 assert.equal(c.get('g7').color,'b');assert.ok(!c.isCheck());
 c.move('Ke7');assert.equal(Ku.epd(c.fen()),Ku.epd(Q[1].fen));assert.equal(Q[1].m,'Rb7+');
 for(const san of ['Rb7+','Kd6','Rb6+','Kd7','Rb7+','Kd6','Rb6+','Kd7','Rb7+','Kd6']){
  const m=c.move(san);if(m.color=='b'){
   assert.equal(m.piece,'r');assert.equal(m.to[0],'b');assert.ok(c.isCheck());
   const king=c.board().flat().find(p=>p?.color=='w'&&p.type=='k');
   assert.equal(king.square[1],m.to[1]);assert.ok(king.square.charCodeAt(0)-'b'.charCodeAt(0)>=2);
  }
  assert.equal(c.get('e5')?.type,'p');assert.equal(c.get('g7')?.type,'k');
 }
 assert.ok(c.isThreefoldRepetition());assert.ok(!c.isCheckmate());
 const d=new Chess(Q[0].fen);d.move('Kd8');d.move(Q[0].w.Kd8[1]);assert.ok(d.isCheck());assert.equal(d.get('d8').type,'k');
 const e=new Chess(Q[1].fen);e.move('Re1');e.move(Q[1].w.Re1[1]);assert.equal(e.get('e6').type,'p');assert.ok(!e.isCheck());
 const u=new Chess(k.fen);let n=0;
 for(const b of B.filter(b=>b.haupt&&b.zug)){const m=u.move(b.zug.san);if(m.color==k.seite)n++;
  const ende=uebungEnde(k.ueben[0],u,n,m);if(u.isThreefoldRepetition())assert.equal(ende.bestanden,true);else assert.equal(ende,null)}
 assert.equal(k.teile.at(-1).k,'Was du mitnimmst');assert.ok(!k.teile.some(t=>t.tiefer));
});

test('n-kurze-seite: alle Remisantworten, Werte, Herkunft, Widerlegungen und Baum aus KN.6',{skip:!TB['n-kurze-seite']&&'externe Tablebase-Ablage fehlt'},()=>{
 const id='n-kurze-seite',k=K[id],p=P(id),{T,Z}=TB[id],B=Ku.bilder(k);
 assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge);
 assert.deepEqual(k.ueben[0].baum,ablage(id).baum);
 assert.deepEqual(Ku.pruefe(k,{wert:W[id],buch}),[]);
 for(const f of Ku.stellungen(k)){const e=Ku.epd(f),t=T[e];assert.ok(t,e+' ohne Beleg');const s=f.split(' ')[1]=='w'?1:-1;
  assert.deepEqual(W[id].k[e],{tb:weiss(f,t),dtz:s*(t.dtz??0)||0,dtm:s*(t.dtm??0)||0},e)}
 for(const q of B.filter(b=>b.frage).map(b=>b.frage)){
  assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),Z[Ku.epd(q.fen)].filter(z=>z.tb=='draw').map(z=>z.san).sort(),q.q);
  for(const w of Object.keys(q.w||{}))assert.equal(Z[Ku.epd(q.fen)].find(z=>z.san==w)?.tb,'win',w);
 }
 for(const f of p.fehler){const q=B.find(b=>b.frage&&Ku.epd(b.frage.fen)==Ku.epd(f.fen))?.frage;
  assert.ok(q?.w[f.m]);assert.deepEqual(q.w[f.m][1].split(' '),f.widerlegung.slice(0,q.w[f.m][1].split(' ').length))}
 for(const b of B.filter(b=>b.zug)){assert.equal(b.hk,'T');assert.ok(Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),b.zug.san);
  if(b.haupt)assert.equal(T[Ku.epd(b.zug.after)].tb,'draw',b.zug.san+' muss remis halten')}
});


// Die offene d-Linie bedroht beide Schwerfiguren; der sofortige Schlag mit Schach
// gewinnt am schnellsten. Nach dem Turmgewinn bleibt die Dame vor dem König geschützt.
test('n-dame-schlaegt-turm: gegenseitiger Angriff, Turmgewinn mit Schach, Königshilfe und Damenverlust',()=>{
 const k=K['n-dame-schlaegt-turm'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,2);
 const start=new Chess(k.fen);assert.ok(start.isAttacked('d8','w'));assert.ok(start.isAttacked('d1','b'));
 assert.equal(Q[0].m,'Qxd8+');const schlag=start.move(Q[0].m);assert.equal(schlag.captured,'r');assert.ok(start.isCheck());
 assert.ok(start.moves({verbose:true}).every(m=>m.piece=='k'),'Schwarz muss mit dem König ausweichen');
 assert.equal(start.board().flat().filter(p=>p?.color=='b').length,1);
 const falsch=new Chess(k.fen);falsch.move('Kb1');const r=falsch.move(Q[0].w.Kb1[1]);
 assert.equal(r.captured,'q');assert.ok(falsch.isCheck());assert.equal(falsch.get('d1').type,'r');
 assert.equal(Q[1].m,'Ka2');const hilfe=new Chess(Q[1].fen);hilfe.move(Q[1].m);assert.equal(hilfe.get('a2').type,'k');
 const opfer=new Chess(Q[1].fen);assert.ok(opfer.move('Qf6+').san.endsWith('+'));
 assert.equal(opfer.move('Kxf6').captured,'q');assert.ok(opfer.isInsufficientMaterial(),'ungedecktes Schach verschenkt den Gewinn');
 const c=new Chess(k.fen);let n=0;
 for(const b of B.filter(b=>b.haupt&&b.zug)){
  const m=c.move(b.zug.san);if(m.color==k.seite)n++;
  const ende=uebungEnde(k.ueben[0],c,n,m);
  if(c.isCheckmate())assert.equal(ende.bestanden,true);else assert.equal(ende,null,'Übung läuft nach dem Turmgewinn bis Matt');
 }
 assert.ok(c.isCheckmate());assert.equal(c.get('c3').type,'k');assert.equal(c.get('f1').type,'q');assert.equal(c.get('d1').type,'k');
 const frei=new Chess(c.fen());frei.remove('d1'); // Der König verdeckt vor dem Wegziehen den Damenstrahl nach c1.
 for(const f of ['c1','c2','d2','e1','e2'])assert.ok(frei.isAttacked(f,'w'),f+': kein Fluchtfeld');
 assert.equal(k.teile.at(-1).k,'Was du mitnimmst');assert.equal(typeof k.teile.at(-1).z.at(-1),'string');
});

test('n-dame-schlaegt-turm: alle Gewinnantworten, Schachfallen, Werte, Herkunft, Widerlegung und Baum aus KN.6',{skip:!TB['n-dame-schlaegt-turm']&&'externe Tablebase-Ablage fehlt'},()=>{
 const id='n-dame-schlaegt-turm',k=K[id],p=P(id),A=ablage(id),{T,Z}=TB[id],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.deepEqual(A.eintrag,p,'versionsgebundene Belege passen zum Plan');
 assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge);
 assert.deepEqual(k.ueben[0].baum,A.baum);assert.deepEqual(Ku.pruefe(k,{wert:W[id],buch}),[]);
 for(const f of Ku.stellungen(k)){const e=Ku.epd(f),t=T[e];assert.ok(t,e+' ohne Beleg');const s=f.split(' ')[1]=='w'?1:-1;
  assert.deepEqual(W[id].k[e],{tb:weiss(f,t),dtz:s*(t.dtz??0)||0,dtm:s*(t.dtm??0)||0},e)}
 for(const q of Q){const zl=Z[Ku.epd(q.fen)];
  assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),zl.filter(z=>z.tb=='loss').map(z=>z.san).sort(),q.q);
  for(const w of Object.keys(q.w||{}))assert.notEqual(zl.find(z=>z.san==w)?.tb,'loss',w);
 }
 const zl=Z[Ku.epd(k.fen)];assert.equal(zl.find(z=>z.san=='Qb1').tb,'draw');
 assert.ok(zl.filter(z=>z.tb=='loss'&&z.san!=Q[0].m).every(z=>Math.abs(z.dtm)>Math.abs(zl.find(z=>z.san==Q[0].m).dtm)),'Turmgewinn ist schnellster Gewinnweg');
 assert.equal(zl.find(z=>z.san=='Kb1').tb,'win');
 assert.deepEqual(Q[0].w.Kb1[1].split(' '),p.fehler[0].widerlegung);
 const z2=Z[Ku.epd(Q[1].fen)];
 assert.deepEqual(z2.filter(z=>z.tb=='draw').map(z=>z.san).sort(),['Qf6+','Qf8+','Qg8+','Qh8+']);
 for(const san of z2.filter(z=>z.tb=='draw').map(z=>z.san)){const c=new Chess(Q[1].fen);c.move(san);
  const schlaege=c.moves({verbose:true}).filter(z=>z.piece=='k'&&z.captured=='q');assert.equal(schlaege.length,1);
  c.move(schlaege[0].san);assert.ok(c.isInsufficientMaterial(),san+': Damenschlag endet mit bloßen Königen');
 }
 for(const b of B.filter(b=>b.zug)){assert.equal(b.hk,'T');assert.ok(Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),b.zug.san)}
});

// Bauernrennen mit Schach: Nur die Umwandlung mit Schach (Dame oder Turm) gewinnt das Tempo; danach bewacht die Dame g1
// oder greift den Bauern mit sicherem Schach an. Ka2 nimmt der neuen schwarzen Dame zwar das Schach, lässt sie aber zu.
test('n-bauernrennen-schach: Umwandlung mit Schach, Turm bewacht g1, Ka2 lässt die zweite Dame zu, Dame stoppt den Bauern',()=>{
 const k=K['n-bauernrennen-schach'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.equal(Q.length,2);assert.equal(Q[0].m,'d8=Q+');assert.deepEqual(Object.keys(Q[0].ok),['d8=R+']);
 for(const san of [Q[0].m,...Object.keys(Q[0].ok)]){const c=new Chess(k.fen);c.move(san);assert.ok(c.isCheck(),san);
  assert.ok(c.moves({verbose:true}).every(m=>m.piece=='k'),san+': Schwarz kann nicht umwandeln');
  if(san=='d8=R+')for(const s of c.moves()){const d=new Chess(c.fen());d.move(s);d.move('Rd1');assert.ok(d.isAttacked('g1','w'),s+': Turm bewacht g1')}}
 for(const san of ['Kb2','Kb1','d8=B','d8=N']){const c=new Chess(k.fen);c.move(san);assert.ok(!c.isCheck(),san);assert.ok(c.moves().some(m=>m.startsWith('g1=')),san)}
 const ka2=new Chess(k.fen);ka2.move('Ka2');const [g1,d8]=Q[0].w.Ka2[1].split(' ');ka2.move(g1);assert.ok(!ka2.isCheck(),'kein Schach nach Ka2');
 ka2.move(d8);assert.equal(ka2.board().flat().filter(p=>p?.type=='q').length,2,'je eine Dame');
 const kb1=new Chess(k.fen);kb1.move('Kb1');assert.ok(kb1.move('g1=Q+').san.endsWith('+'),'auf der ersten Reihe kommt die Dame mit Schach');
 assert.equal(Q[1].fen,(()=>{const c=new Chess(k.fen);c.move('d8=Q+');c.move('Kg7');return c.fen()})());
 const g5=new Chess(Q[1].fen);g5.move(Q[1].m);assert.ok(g5.isCheck());assert.ok(g5.isAttacked('g2','w'));
 const fr=new Chess(g5.fen());fr.remove('g2');assert.ok(fr.isAttacked('g1','w'),'nach der Umwandlung ist g1 frei');
 for(const san of ['Qd1','Qd4+','Qb6']){const c=new Chess(Q[1].fen);c.move(san);assert.ok(c.isAttacked('g1','w'),san)}
 for(const san of ['Qc7+','Qd7+','Qe7+']){const c=new Chess(Q[1].fen);c.move(san);assert.ok(c.isCheck());assert.ok(c.moves({verbose:true}).every(m=>m.piece=='k'&&!m.captured),san)}
 const f6=new Chess(Q[1].fen);f6.move('Qf6+');assert.equal(f6.move(Q[1].w['Qf6+'][1]).captured,'q');
 for(const san of ['Qd2','Qd5','Qh4']){const c=new Chess(Q[1].fen);c.move(san);assert.ok(c.move('g1=Q+').san.endsWith('+'),san+': Dame mit Schach')}
 const c=new Chess(k.fen);let n=0;
 for(const b of B.filter(b=>(b.haupt||b.tiefer)&&b.zug)){const m=c.move(b.zug.san);if(m.color==k.seite)n++;
  if(m.san=='Qxg2')assert.equal(c.board().flat().filter(p=>p?.type=='p').length,0);
  const ende=uebungEnde(k.ueben[0],c,n,m);if(c.isCheckmate())assert.equal(ende.bestanden,true);else assert.equal(ende,null,'Übung läuft bis Matt')}
 assert.ok(c.isCheckmate());assert.equal(k.teile.at(-1).k,'Bis zum Matt');assert.equal(k.teile.at(-2).k,'Was du mitnimmst');
 assert.equal(k.teile[1].art,'abweichung');
});

test('n-bauernrennen-schach: alle Gewinnantworten, Werte, Herkunft, Widerlegung und Baum aus KN.6',{skip:!TB['n-bauernrennen-schach']&&'externe Tablebase-Ablage fehlt'},()=>{
 const id='n-bauernrennen-schach',k=K[id],p=P(id),A=ablage(id),{T,Z}=TB[id],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.deepEqual(A.eintrag,p,'versionsgebundene Belege passen zum Plan');
 assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge);assert.deepEqual(B.filter(b=>b.tiefer&&b.zug).map(b=>b.zug.san),p.bisMatt);
 assert.deepEqual(k.ueben[0].baum,A.baum);assert.deepEqual(Ku.pruefe(k,{wert:W[id],buch}),[]);
 for(const f of Ku.stellungen(k)){const e=Ku.epd(f),t=T[e];assert.ok(t,e+' ohne Beleg');const s=f.split(' ')[1]=='w'?1:-1;
  assert.deepEqual(W[id].k[e],{tb:weiss(f,t),dtz:s*(t.dtz??0)||0,dtm:s*(t.dtm??0)||0},e)}
 for(const q of Q){const zl=Z[Ku.epd(q.fen)],dtm=san=>Math.abs(zl.find(z=>z.san==san).dtm);
  assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),zl.filter(z=>z.tb=='loss').map(z=>z.san).sort(),q.q);
  assert.ok(Object.keys(q.ok||{}).every(s=>dtm(s)>dtm(q.m)),q.q+': Antwort ist der schnellste Gewinn');
  for(const w of Object.keys(q.w||{}))assert.notEqual(zl.find(z=>z.san==w)?.tb,'loss',w)}
 const z0=Z[Ku.epd(k.fen)];assert.deepEqual(z0.filter(z=>z.tb=='draw').map(z=>z.san).sort(),['Ka2','Kb2']);
 assert.deepEqual(z0.filter(z=>z.tb=='win').map(z=>z.san).sort(),['Kb1','d8=B','d8=N']);
 assert.deepEqual(Q[0].w.Ka2[1].split(' '),p.fehler[0].widerlegung.slice(0,2));
 const z1=Z[Ku.epd(Q[1].fen)];assert.equal(z1.find(z=>z.san=='Qf6+').tb,'win');
 assert.ok(z1.filter(z=>z.san[0]=='K').every(z=>z.tb=='draw'),'Königszüge halten nur remis');
 for(const b of B.filter(b=>b.zug)){assert.equal(b.hk,'T');assert.ok(Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),b.zug.san)}
});

test('n-zwei-gegen-einen: König voran, Gegenüberstellung, gedeckter Bruch auf f4 und der aufgesparte Schritt nach g3',()=>{
 const k=K['n-zwei-gegen-einen'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage),nach=(fen,...zz)=>{const c=new Chess(fen);for(const x of zz)c.move(x);return c};
 assert.deepEqual(Q.map(q=>q.m),['Kf2','Ke3','f4','g3']);
 // f4 sofort: Schlagen mit Schach, der König auf f5 deckt den neuen Bauern
 const f4=nach(k.fen,'f4',Q[0].w.f4[1]);assert.ok(f4.isCheck());assert.ok(f4.isAttacked('f4','b'));
 // Ke3: Könige auf der e-Linie mit einem Feld dazwischen, Schwarz am Zug, f4 gedeckt; e4 ist für Schwarz gesperrt
 const ke3=nach(Q[1].fen,'Ke3');assert.equal(ke3.turn(),'b');assert.ok(ke3.isAttacked('f4','w'));assert.ok(!ke3.moves().includes('Ke4'));
 // f4+ von f2 aus ist ungedeckt und wird geschlagen
 const f4p=nach(Q[1].fen,'f4+');assert.ok(!f4p.isAttacked('f4','w'));assert.equal(f4p.move(Q[1].w['f4+'][1]).captured,'p');
 // f4 mit König auf e3: greift g5 an, ist gedeckt; nach dem Tausch steht der König auf f4 vor dem Bauern auf g2
 const br=nach(Q[2].fen,'f4');assert.ok(br.isAttacked('g5','w'));assert.ok(br.isAttacked('f4','w'));
 const tausch=nach(Q[2].fen,'f4','gxf4+','Kxf4');assert.equal(tausch.get('f4')?.type,'k');assert.equal(tausch.get('g2')?.type,'p');
 // g4 zu früh: nach Ke5 ist f4 mit Schach der einzige Bauernzug, und der g-Bauer schlägt wieder mit Schach
 const g4=nach(Q[2].fen,'g4',Q[2].w.g4[1]);assert.deepEqual(g4.moves({verbose:true}).filter(m=>m.piece=='p').map(m=>m.san),['f4+']);
 assert.ok(nach(g4.fen(),'f4+','gxf4+').isCheck());
 // Aufgesparter Schritt: Könige auf f4 und f6, Schwarz hat keinen Bauern mehr, nach g3 muss der König ziehen und g4 bleibt übrig
 const g3=new Chess(Q[3].fen);assert.equal(g3.get('f4')?.type,'k');assert.equal(g3.get('f6')?.type,'k');g3.move('g3');
 assert.ok(g3.moves({verbose:true}).every(m=>m.piece=='k'));assert.ok(!g3.get('g4'));
 // Unterwegs: Gegenüberstellung auf g4/g6 und g5/g7, der König auf h7 bewacht g8
 const c=new Chess(k.fen);let n=0;
 for(const b of B.filter(b=>(b.haupt||b.tiefer)&&b.zug)){const m=c.move(b.zug.san);if(m.color==k.seite)n++;
  if(b.haupt&&m.color=='w'&&['Kg4','Kg5'].includes(m.san)){const r=+m.to[1]+2;assert.equal(c.get(m.to[0]+r)?.type,'k',m.san+': gegenüber')}
  if(m.san=='g7')assert.ok(c.isAttacked('g8','w'));
  const ende=uebungEnde(k.ueben[0],c,n,m);if(c.isCheckmate())assert.equal(ende.bestanden,true);else assert.equal(ende,null,'Übung läuft bis Matt')}
 assert.ok(c.isCheckmate());assert.equal(k.teile.at(-1).k,'Bis zum Matt');assert.equal(k.teile.at(-2).k,'Was du mitnimmst');
});

test('n-zwei-gegen-einen: alle Gewinnantworten, Remisfehler, Werte, Herkunft, Widerlegungen und Baum aus KN.6',{skip:!TB['n-zwei-gegen-einen']&&'externe Tablebase-Ablage fehlt'},()=>{
 const id='n-zwei-gegen-einen',k=K[id],p=P(id),A=ablage(id),{T,Z}=TB[id],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.deepEqual(A.eintrag,p,'versionsgebundene Belege passen zum Plan');
 assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge);assert.deepEqual(B.filter(b=>b.tiefer&&b.zug).map(b=>b.zug.san),p.bisMatt);
 assert.deepEqual(k.ueben[0].baum,A.baum);assert.deepEqual(Ku.pruefe(k,{wert:W[id],buch}),[]);
 for(const f of Ku.stellungen(k)){const e=Ku.epd(f),t=T[e];assert.ok(t,e+' ohne Beleg');const s=f.split(' ')[1]=='w'?1:-1;
  assert.deepEqual(W[id].k[e],{tb:weiss(f,t),dtz:s*(t.dtz??0)||0,dtm:s*(t.dtm??0)||0},e)}
 for(const q of Q){const zl=Z[Ku.epd(q.fen)],dtm=san=>Math.abs(zl.find(z=>z.san==san).dtm);
  assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),zl.filter(z=>z.tb=='loss').map(z=>z.san).sort(),q.q);
  // Gleich schnelle Gewinnzüge (g3 neben f4, Kg4 neben g3) heißen nie langsamer
  for(const [s,t] of Object.entries(q.ok||{})){assert.ok(dtm(s)>=dtm(q.m),q.q+': Antwort ist ein schnellster Gewinn');if(dtm(s)==dtm(q.m))assert.match(t,/genauso schnell/,s)}
  for(const w of Object.keys(q.w||{}))assert.equal(zl.find(z=>z.san==w)?.tb,'draw',w)}
 // jeder KN.6-Fehler steht an seiner Stellung, die Widerlegung beginnt wie in der Liste
 for(const f of p.fehler){const q=Q.find(q=>Ku.epd(q.fen)==Ku.epd(f.fen));assert.ok(q?.w?.[f.m],f.m);assert.deepEqual(q.w[f.m][1].split(' '),f.widerlegung.slice(0,1),f.m)}
 // Am aufgesparten Schritt hält der Doppelschritt nur remis, ebenso jeder Königszug außer nach g4
 const z3=Z[Ku.epd(Q[3].fen)];assert.equal(z3.find(z=>z.san=='g4').tb,'draw');
 assert.deepEqual(z3.filter(z=>z.san[0]=='K'&&z.tb=='draw').map(z=>z.san).sort(),['Ke3','Ke4','Kf3','Kg3']);
 for(const b of B.filter(b=>b.zug)){assert.equal(b.hk,'T');assert.ok(Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),b.zug.san)}
});

// Rang 43: Dauerschach gegen den a-Bauern. Nur Schachs halten; an b6 ist jedes andere Schach schlagbar, an b3 hält nur das Schach von d5;
// der Hauptfilm endet mit der dritten Wiederholung nach dem Schach von a5, vorher nie.
test('n-dame-dauerschach: Schach um Schach, schlagbare Schachs, einziges Schach neben der Dame und dreifache Wiederholung',()=>{
 const k=K['n-dame-dauerschach'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage),nach=(fen,...zz)=>{const c=new Chess(fen);for(const x of zz)c.move(x);return c};
 assert.equal(k.ziel,'remis');assert.equal(k.seite,'w');assert.deepEqual(Q.map(q=>q.m),['Qe6+','Qe6+','Qd5+']);
 const schach=fen=>new Chess(fen).moves().filter(s=>nach(fen,s).isCheck());
 // Start: nur zwei Schachs, beide stehen als Antwort; nach Kf1 wird der Bauer zur Dame und greift die Dame auf e1 an
 assert.deepEqual(schach(Q[0].fen).sort(),['Qe6+','Qe8+']);assert.deepEqual(nach(Q[0].fen,'Qe8+').moves(),['Kh7']);
 const kf1=nach(Q[0].fen,'Kf1',Q[0].w.Kf1[1]);assert.equal(kf1.get('a1')?.type,'q');assert.ok(kf1.isAttacked('e1','b'));
 // König auf b6: jedes andere Schach schlägt der König oder die Dame, das Schach von e6 niemand
 for(const s of schach(Q[1].fen)){const c=nach(Q[1].fen,s),to=c.history({verbose:true})[0].to,cap=c.moves({verbose:true}).some(m=>m.to==to);assert.equal(cap,s!='Qe6+',s)}
 assert.equal(nach(Q[1].fen,'Qb4+',Q[1].w['Qb4+'][1]).get('b4')?.color,'b');
 // König auf b3 neben seiner Dame: d5 über c4 frei, die Dame kann nicht dazwischen; der Bauer auf a2 ist gedeckt
 const d5=nach(Q[2].fen,'Qd5+');assert.ok(d5.isCheck());assert.ok(!d5.moves({verbose:true}).some(m=>m.piece=='q'));
 const a2=nach(Q[2].fen,'Qxa2+',Q[2].w['Qxa2+'][1]);assert.equal(a2.get('a2')?.type,'k');assert.ok(!a2.board().flat().some(x=>x&&x.type=='q'&&x.color=='w'));
 // Hauptfilm: jeder weiße Zug ist Schach, die Wiederholung erst beim letzten Zug
 const c=new Chess(k.fen),Z=B.filter(b=>b.haupt&&b.zug);Z.forEach((b,i)=>{const m=c.move(b.zug.san);if(m.color=='w')assert.ok(c.isCheck(),m.san);
  assert.equal(c.isThreefoldRepetition(),i==Z.length-1,'Wiederholung erst am Ende');assert.ok(!c.get('a1')&&c.get('a2')?.type=='p','Bauer bleibt auf a2')});
 assert.equal(k.teile.at(-1).k,'Was du mitnimmst');assert.equal(k.ueben[0].ziel,'remis');
 if(!TB['n-dame-dauerschach'])return;
 // Gegen die Ablage: jeder haltende Zug steht als Antwort oder ok, jeder Fehlzug verliert
 const {Z:L}=TB['n-dame-dauerschach'];
 for(const q of Q){const zl=L[Ku.epd(q.fen)];assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),zl.filter(z=>z.tb=='draw').map(z=>z.san).sort(),q.q);
  for(const w of Object.keys(q.w))assert.equal(zl.find(z=>z.san==w)?.tb,'win',w)}
});

// Rang 44: Damentausch in das gewonnene Bauernendspiel. Am Start steht Weiß im Schach, jeder Zug außer dem Tausch verliert die Dame auf d1;
// danach bewacht nur der König auf f7 die Felder e7 und e8 (d7 deckt der Bauer), e7 mit Schach führt nach e8 zu Patt oder Bauernverlust.
test('n-damentausch-freibauer: Schach am Start, Tausch auf d8, König vor den Bauern, Patt nach dem frühen Bauernschach, Umwandlung und Matt',()=>{
 const k=K['n-damentausch-freibauer'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage),nach=(fen,...zz)=>{const c=new Chess(fen);for(const x of zz)c.move(x);return c};
 assert.deepEqual(Q.map(q=>q.m),['Qxd8+','Kf7']);assert.ok(new Chess(k.fen).inCheck(),'Weiß steht im Schach');
 // jeder Zug außer dem Tausch lässt die Dame auf d1 schlagen; e7 hält das Schach auf
 for(const s of new Chess(k.fen).moves().filter(s=>s!='Qxd8+'))assert.ok(nach(k.fen,s).moves().includes('Qxd1'),s);
 assert.equal(nach(k.fen,'e7',Q[0].w.e7[1]).get('d1')?.color,'b');assert.deepEqual(nach(k.fen,'Qxd8+').moves(),['Kxd8']);
 // König auf f7: e7 und e8 bewacht, d7 vom Bauern; Schwarz muss auf die c-Linie
 const f7=nach(Q[1].fen,'Kf7');for(const q of ['e7','e8'])assert.ok(f7.isAttacked(q,'w'),q);assert.ok(f7.isAttacked('d7','w'));
 assert.deepEqual(f7.moves().sort(),['Kc7','Kc8']);
 // e7 mit Schach: der König geht nach e8, von e6 aus gedeckt ist es Patt, jeder andere Königszug lässt den Bauern schlagen
 const e7=nach(Q[1].fen,'e7+',Q[1].w['e7+'][1]);assert.equal(e7.get('e8')?.type,'k');
 for(const s of e7.moves()){const c=nach(e7.fen(),s);if(s=='Ke6')assert.ok(c.isStalemate());else assert.ok(c.moves().includes('Kxe7'),s)}
 // die übrigen Königszüge lassen den schwarzen König vor den Bauern
 for(const s of new Chess(Q[1].fen).moves().filter(s=>s[0]=='K'&&s!='Kf7'))assert.ok(nach(Q[1].fen,s).moves().some(x=>/^Ke[78]$/.test(x)),s);
 // Hauptfilm endet mit der neuen Dame, die Übung läuft bis Matt
 const c=new Chess(k.fen);let n=0;
 for(const b of B.filter(b=>(b.haupt||b.tiefer)&&b.zug)){const m=c.move(b.zug.san);if(m.color==k.seite)n++;
  if(b.haupt&&m.san=='e7')assert.ok(c.isAttacked('e7','w')&&c.isAttacked('e8','w'),'Bauer und Umwandlungsfeld gedeckt');
  const ende=uebungEnde(k.ueben[0],c,n,m);if(c.isCheckmate())assert.equal(ende.bestanden,true);else assert.equal(ende,null,'Übung läuft bis Matt')}
 assert.ok(c.isCheckmate());assert.equal(B.filter(b=>b.haupt&&b.zug).at(-1).zug.promotion,'q');
 assert.equal(k.teile.at(-1).k,'Bis zum Matt');assert.equal(k.teile.at(-2).k,'Was du mitnimmst');assert.equal(k.ueben[0].ziel,'matt');
});

test('n-damentausch-freibauer: einziger Gewinnzug an beiden Fragen, Fehler, Werte, Herkunft, Widerlegungen und Baum aus KN.6',{skip:!TB['n-damentausch-freibauer']&&'externe Tablebase-Ablage fehlt'},()=>{
 const id='n-damentausch-freibauer',k=K[id],p=P(id),A=ablage(id),{T,Z}=TB[id],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.deepEqual(A.eintrag,p,'versionsgebundene Belege passen zum Plan');
 assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge);assert.deepEqual(B.filter(b=>b.tiefer&&b.zug).map(b=>b.zug.san),p.bisMatt);
 assert.deepEqual(k.ueben[0].baum,A.baum);assert.deepEqual(Ku.pruefe(k,{wert:W[id],buch}),[]);
 for(const f of Ku.stellungen(k)){const e=Ku.epd(f),t=T[e];assert.ok(t,e+' ohne Beleg');const s=f.split(' ')[1]=='w'?1:-1;
  assert.deepEqual(W[id].k[e],{tb:weiss(f,t),dtz:s*(t.dtz??0)||0,dtm:s*(t.dtm??0)||0},e)}
 // an beiden Fragen gewinnt genau ein Zug; am Start verliert alles andere, nach dem Tausch hält alles andere nur remis
 const [z0,z1]=Q.map(q=>Z[Ku.epd(q.fen)]);
 assert.deepEqual(z0.filter(z=>z.tb=='loss').map(z=>z.san),['Qxd8+']);assert.ok(z0.filter(z=>z.san!='Qxd8+').every(z=>z.tb=='win'));
 assert.deepEqual(z1.filter(z=>z.tb=='loss').map(z=>z.san),['Kf7']);assert.ok(z1.filter(z=>z.san!='Kf7').every(z=>z.tb=='draw'));
 assert.ok(Q.every(q=>!q.ok));assert.equal(z1.find(z=>z.san=='e7+').tb,'draw');
 // der Tausch ist der schnellste Weg: dtm des Starts ist genau Folge plus Bis zum Matt
 assert.equal(Math.abs(T[Ku.epd(k.fen)].dtm),p.folge.length+p.bisMatt.length);
 for(const f of p.fehler){const q=Q.find(q=>Ku.epd(q.fen)==Ku.epd(f.fen));assert.ok(q?.w?.[f.m],f.m);assert.deepEqual(q.w[f.m][1].split(' '),f.widerlegung.slice(0,1),f.m)}
 for(const b of B.filter(b=>b.zug)){assert.equal(b.hk,'T');assert.ok(Z[Ku.epd(b.zug.before)]?.some(z=>z.san==b.zug.san),b.zug.san)}
});

// Rang 30: Das Rückenschach zwingt den König von f6. Erst danach hält Kd8;
// nach e7+ bleiben Kd7 und Ke8 am Umwandlungsfeld. Der Hauptfilm endet durch echte Wiederholung.
test('n-philidor-von-hinten: Rückenschach, Zeitpunkt des Königszugs, Umwandlungsfeld und dritte Wiederholung',()=>{
 const k=K['n-philidor-von-hinten'],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 const nach=(fen,...zz)=>{const c=new Chess(fen);for(const s of zz)c.move(s);return c};
 assert.equal(k.seite,'b');assert.equal(k.ziel,'remis');assert.deepEqual(Q.map(q=>q.m),['Rf1+','Kd7']);
 const schach=nach(k.fen,'Rf1+');assert.ok(schach.inCheck());assert.ok(schach.moves({verbose:true}).every(m=>m.piece=='k'&&m.from=='f6'));
 assert.equal(schach.get('e6')?.type,'p');assert.ok(!schach.moves().includes('e7'));
 // Der König auf f6 bewacht e7; nach Ke5 nicht mehr. Die beiden Kd8-Stellungen sind verschieden.
 const f6=new Chess(k.fen);f6.remove('h7');assert.ok(f6.isAttacked('e7','w'));const e5=nach(k.fen,'Rf1+','Ke5');e5.remove('h7');assert.ok(!e5.isAttacked('e7','w'));
 assert.equal(nach(k.fen,'Kd8','Rh8+').inCheck(),true);
 const kd8=nach(k.fen,'Kd8',...Q[0].w.Kd8[1].split(' '));assert.equal(kd8.get('e7')?.type,'p');assert.equal(kd8.get('c7')?.type,'k');
 const d7=nach(Q[1].fen,'Kd7');assert.ok(d7.isAttacked('e8','b'));
 const dame=nach(d7.fen(),'e8=Q+');assert.ok(dame.inCheck());assert.ok(dame.moves().includes('Kxe8'));
 dame.move('Kxe8');assert.ok(!dame.board().flat().some(x=>x&&['p','q'].includes(x.type)));assert.equal(dame.get('e8')?.color,'b');
 const block=nach(Q[1].fen,'Ke8');assert.equal(block.get('e8')?.type,'k');assert.ok(!block.moves().some(s=>s.startsWith('e8=')));
 // Auf c7 ist e8 nicht mehr bewacht; die neue Dame überlebt die ganze belegte Widerlegung.
 const c7=nach(Q[1].fen,'Kc7');assert.ok(!c7.isAttacked('e8','b'));const wider=nach(c7.fen(),...Q[1].w.Kc7[1].split(' '));
 assert.equal(wider.get('b8')?.type,'q');assert.equal(wider.get('b8')?.color,'w');assert.equal(wider.get('a5')?.type,'k');
 const c=new Chess(k.fen),Z=B.filter(b=>b.haupt&&b.zug);let n=0;
 Z.forEach((b,i)=>{const m=c.move(b.zug.san);if(m.color==k.seite)n++;
  assert.equal(c.isThreefoldRepetition(),i==Z.length-1,'Wiederholung erst beim letzten Zug');
  const ende=uebungEnde(k.ueben[0],c,n,m);if(i==Z.length-1)assert.equal(ende.bestanden,true);else assert.equal(ende,null,'Übung geht bis zum Remis weiter');
  if(i==17)assert.equal(c.isThreefoldRepetition(),false,'erst zweite Wiederholung')});
 assert.equal(c.board().flat().filter(x=>x?.type=='r').length,2);assert.equal(c.isInsufficientMaterial(),false);
 assert.equal(k.teile.at(-1).k,'Was du mitnimmst');assert.ok(k.teile.every(t=>!t.tiefer));assert.equal(k.ueben[0].ziel,'remis');
});

test('n-philidor-von-hinten: alle Remisantworten, Verlustfehler, Werte, Herkunft, Widerlegungen und Baum aus KN.6',{skip:!TB['n-philidor-von-hinten']&&'externe Tablebase-Ablage fehlt'},()=>{
 const id='n-philidor-von-hinten',k=K[id],p=P(id),A=ablage(id),{T,Z}=TB[id],B=Ku.bilder(k),Q=B.filter(b=>b.frage).map(b=>b.frage);
 assert.deepEqual(A.eintrag,p,'versionsgebundene Belege passen zum Plan');assert.deepEqual(B.filter(b=>b.haupt&&b.zug).map(b=>b.zug.san),p.folge);
 assert.deepEqual(k.ueben[0].baum,A.baum);assert.deepEqual(Ku.pruefe(k,{wert:W[id],buch}),[]);
 for(const f of Ku.stellungen(k)){const e=Ku.epd(f),t=T[e];assert.ok(t,e+' ohne Beleg');const s=f.split(' ')[1]=='w'?1:-1;
  assert.deepEqual(W[id].k[e],{tb:weiss(f,t),dtz:s*(t.dtz??0)||0,dtm:s*(t.dtm??0)||0},e)}
 for(const q of Q){const zl=Z[Ku.epd(q.fen)];assert.equal(q.seite,'b');
  assert.deepEqual([q.m,...Object.keys(q.ok||{})].sort(),zl.filter(z=>z.tb=='draw').map(z=>z.san).sort(),q.q);
  for(const s of Object.keys(q.w))assert.equal(zl.find(z=>z.san==s)?.tb,'win',s+': Schwarz verliert');}
 assert.deepEqual(Z[Ku.epd(Q[0].fen)].filter(z=>z.tb=='draw').map(z=>z.san),['Rf1+']);
 assert.deepEqual(Z[Ku.epd(Q[1].fen)].filter(z=>z.tb=='draw').map(z=>z.san).sort(),['Kd7','Ke8']);
 // Kd8 verliert nur vor dem Rückenschach; danach ist es eine haltende Königswanderung.
 const c=new Chess(k.fen);assert.equal(Z[Ku.epd(c.fen())].find(z=>z.san=='Kd8').tb,'win');c.move('Rf1+');c.move('Ke5');
 assert.equal(Z[Ku.epd(c.fen())].find(z=>z.san=='Kd8').tb,'draw');
 for(const f of p.fehler){const q=Q.find(q=>Ku.epd(q.fen)==Ku.epd(f.fen));assert.ok(q?.w?.[f.m],f.m);assert.deepEqual(q.w[f.m][1].split(' '),f.widerlegung,f.m)}
 for(const b of B.filter(b=>b.zug)){assert.equal(b.hk,'T');const zl=Z[Ku.epd(b.zug.before)];assert.ok(zl?.some(z=>z.san==b.zug.san),b.zug.san);assert.equal(zl.find(z=>z.san==b.zug.san).tb,'draw','Hauptfolge hält remis')}
});
