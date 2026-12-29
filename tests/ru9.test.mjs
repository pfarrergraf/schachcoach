// RU.9 Buch und Engine im Kofferpacken und Sparring (kette.js Abschnitt 5a, baum.js Abschnitt 3a): Buchende mit Tiefe und Bewertung,
// Herkunft und Bewertung je Zug, Übersicht je System. Mit linien-wert.json (Spur bt, docs/buch-und-engine.md) genauer; ohne sie
// steht nur, was linien.json und repertoire.json hergeben. Die Werte von bt werden hier als Attrappe aus echten Zügen gebaut.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS,PATH} from '../lessons.js';import * as Ln from '../lernen.js';import * as K from '../kette.js';import * as Bm from '../baum.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lies('linien.json'),R=lies('repertoire.json'),idx=K.index(D),TIEFE=D.sf.tiefe;
const alle=D.systeme.flatMap(s=>s.linien);
const SAETZE=new Set(K.RU9_SAETZE),ALT='Danach schlägt die Engine den Zug vor: Hier lernst du Stellungen, keine feste Theorie.';
// Gesprochene Form: nur feste Sätze (RU9_SAETZE), der vertonte Satz zur Theorie und „Bis Zug n ist das Theorie.“
const sprichtFest=t=>t.split(/(?<=\.)\s+/).filter(Boolean).every(x=>SAETZE.has(x)||x==ALT||/^Bis Zug \d+ ist das Theorie\.$/.test(x)||x=='Hier lernst du Stellungen, keine feste Theorie.');
// Attrappe linien-wert.json für eine Linie: je Halbzug [t,e,b,z,d,v,k,u]; Zug der Linie ist bester, sonst wie angegeben
function wertAttrappe(L,{e=()=>0,anders={}}={}){const c=new Chess,h=[];
 for(const [i,m] of L.z.split(' ').entries()){const leg=c.moves(),z=leg.find(x=>x!=m)??null;h.push(anders[i]?anders[i](m,leg):[26,e(i),m,z,z?12:null,0,'b',1]);c.move(m)}
 return{v:1,motor:'Stockfish 17',einst:{tiefe:26,knappTiefe:30,knapp:15,gleich:10,fenster:22,multipv:3},linien:{[L.id]:{h,ez:e(h.length)}},baum:{}}}

test('linien.json: th ist die Zahl der Halbzüge vor dem ersten Stockfish-Zug (so liest RU.9 das Buchende)',()=>{
 for(const L of alle){const n=L.z.split(' ').length,i=L.q.indexOf('S');assert.equal(L.q.length,n,L.id);assert.ok(i==L.th||(i<0&&L.th==n),`${L.id}: th ${L.th}, erster S-Zug ${i}`)}});

test('Bewertung in Worten und Zahl: Grenzen 25 / 80 / 200, Vorzeichen, Komma, Matt',()=>{
 const w=K.wertWorte;assert.equal(w(0),'ausgeglichen');assert.equal(w(24),'ausgeglichen');assert.equal(w(-24),'ausgeglichen');
 assert.equal(w(25),'etwas besser für Weiß');assert.equal(w(80),'etwas besser für Weiß');assert.equal(w(81),'deutlich besser für Weiß');
 assert.equal(w(200),'deutlich besser für Weiß');assert.equal(w(201),'klar besser für Weiß');assert.equal(w(-30),'etwas besser für Schwarz');assert.equal(w(-500),'klar besser für Schwarz');
 assert.equal(w(K.MATT-3),'Matt in 3 für Weiß');assert.equal(w(-(K.MATT-2)),'Matt in 2 für Schwarz');
 const z=K.wertZahl;assert.equal(z(30),'+0,3');assert.equal(z(-120),'−1,2');assert.equal(z(0),'0,0');assert.equal(z(4),'0,0');assert.equal(z(K.MATT-3),'+M3');assert.notEqual(z(K.MATT-1),'+99,9');
 assert.equal(K.wertSatz(30),'Weiß steht etwas besser.');assert.equal(K.wertSatz(-300,{ende:true}),'Am Ende der Linie steht Schwarz klar besser.');assert.equal(K.wertSatz(10),'Die Stellung ist ausgeglichen.')});

test('Buchende ohne linien-wert.json: Zug aus th, Bewertung ausdrücklich am Linienende, Tiefe aus linien.json',()=>{
 for(const L of alle){const a=K.auf(idx,L.id),b=K.buchende(a,null,{tiefe:TIEFE}),n=a.zuege.length;
  assert.equal(b.ply,L.th);assert.equal(b.zug,L.th?Math.floor((L.th-1)/2)+1:0);assert.equal(b.zug,Math.ceil(L.th/2),'wie theorieZug');
  assert.equal(b.cp,L.e);assert.equal(b.wo,'linie');assert.doesNotMatch(b.text,/es steht/,'ohne Werte keine Bewertung am Buchende');
  assert.match(b.text,new RegExp(`am Ende der Linie \\(Zug ${Math.floor((n-1)/2)+1}\\) ${K.wertZahl(L.e).replace('+','\\+')}, ${K.wertWorte(L.e)} \\(Stockfish, Tiefe ${TIEFE}\\)`));
  if(L.th<n)assert.match(b.text,new RegExp(`^Buch endet nach Zug ${b.zug} · `));else assert.match(b.text,/^Die ganze Linie ist Buch/);
  assert.ok(sprichtFest(b.sprich),b.sprich);assert.ok(b.sprich.includes(K.wertSatz(L.e,{ende:true})))}});

test('Buchende mit linien-wert.json: Bewertung h[th][1] und Tiefe h[th][0]; veraltete Werte werden nicht benutzt',()=>{
 const L=alle.find(x=>x.id=='london-h'),a=K.auf(idx,L.id),W=wertAttrappe(L,{e:i=>i==L.th?30:0});W.linien[L.id].h[L.th][0]=30;
 const b=K.buchende(a,W,{tiefe:TIEFE});assert.equal(b.wo,'buch');assert.equal(b.cp,30);assert.equal(b.tiefe,30);
 assert.equal(b.text,`Buch endet nach Zug ${Math.ceil(L.th/2)} · es steht +0,3, etwas besser für Weiß (Stockfish, Tiefe 30)`);
 assert.ok(b.sprich.endsWith('Weiß steht etwas besser.'));assert.ok(sprichtFest(b.sprich));
 const alt={...W,linien:{[L.id]:{h:W.linien[L.id].h.slice(1),ez:0}}};assert.equal(K.werte(alt,L),null,'Halbzüge passen nicht');assert.equal(K.buchende(a,alt,{tiefe:TIEFE}).wo,'linie');
 const g=alle.find(x=>x.th==x.z.split(' ').length);if(g){const W2=wertAttrappe(g,{e:i=>i==g.z.split(' ').length?-250:0}),b2=K.buchende(K.auf(idx,g.id),W2);assert.equal(b2.cp,-250);assert.equal(b2.tiefe,26);assert.match(b2.text,/klar besser für Schwarz/)}});

test('Zug antippen: Herkunft aus q, Stockfish mit Tiefe; mit Werten bester/gleichwertig/schwächer und Bewertung danach',()=>{
 const L=alle.find(x=>x.id=='london-h'),a=K.auf(idx,L.id);
 for(const [p,q] of [...L.q].entries()){const i=K.zugInfo(a,p,null,{tiefe:TIEFE});assert.equal(i.herkunft.startsWith(K.QUELLE[q]),true,`${p} ${q}`);assert.equal(i.buch,p<L.th);
  if(q=='S')assert.match(i.herkunft,new RegExp(`Tiefe ${TIEFE}$`));if(a.eigen[p]&&q!='S')assert.match(i.urteil,/^höchstens 0,\d\d Bauern schwächer als der beste Zug/);if(!a.eigen[p])assert.equal(i.urteil,null);
  assert.equal(i.cp,null,'ohne Werte keine Bewertung je Zug');assert.ok(sprichtFest(i.sprich),i.sprich)}
 const p=L.th,m=a.zuege[p],W=wertAttrappe(L,{anders:{
  [p]:(m,leg)=>[26,40,m,leg.find(x=>x!=m),35,0,'b',1],
  [p+1]:(m,leg)=>{const b=leg.find(x=>x!=m);return[26,40,b,m,5,5,'g',1]},
  [p+2]:(m,leg)=>{const b=leg.find(x=>x!=m);return[26,40,b,m,60,60,'s',1]}}});
 const i0=K.zugInfo(a,p,W,{tiefe:TIEFE}),i1=K.zugInfo(a,p+1,W),i2=K.zugInfo(a,p+2,W);
 assert.match(i0.urteil,/^bester Zug; zweitbester \S+, 0,35 Bauern schwächer$/);assert.match(i0.herkunft,/Tiefe 26$/);assert.equal(i0.cp,40);
 assert.match(i1.urteil,/^gleichwertig mit /);assert.match(i2.urteil,/ ist um 0,60 Bauern besser$/);
 const weiss2=(p+2)%2==0;assert.equal(i2.cp,weiss2?-20:100,'Bewertung nach dem Zug = vorher minus Verlust aus Sicht des Ziehenden');
 assert.ok(i0.sprich.includes(K.URTEIL_SATZ.b));assert.ok(i1.sprich.includes(K.URTEIL_SATZ.g));assert.ok(i2.sprich.includes(K.URTEIL_SATZ.s));
 for(const i of [i0,i1,i2])assert.ok(sprichtFest(i.sprich),i.sprich)});

test('Übersicht je System: Zahl der Linien, Buchtiefe kürzeste/mittlere/längste, Bewertung (ohne Werte: am Linienende)',()=>{
 for(const S of D.systeme){const u=K.uebersicht(idx,S.id),z=S.linien.map(L=>Math.ceil(L.th/2)).sort((x,y)=>x-y),n=z.length;
  assert.equal(u.linien,n);assert.equal(u.kurz,z[0]);assert.equal(u.lang,z[n-1]);assert.ok(u.kurz<=u.mittel&&u.mittel<=u.lang);
  assert.equal(u.von,Math.min(...S.linien.map(L=>L.e)));assert.equal(u.bis,Math.max(...S.linien.map(L=>L.e)));assert.equal(u.haupt,S.linien[0].e);assert.equal(u.wo,'linie');
  assert.match(u.text,new RegExp(`^${n} Linien? · Buch bis Zug ${z[0]}, ${u.mittel} und ${z[n-1]} `));assert.match(u.text,/am Linienende: Hauptlinie /);assert.match(u.text,new RegExp(`Tiefe ${TIEFE}\\)$`))}
 const L=D.systeme[0].linien[0],u=K.uebersicht(idx,D.systeme[0].id,wertAttrappe(L,{e:()=>-40}));assert.equal(u.wo,'buch');assert.equal(u.haupt,-40);assert.match(u.text,/am Buchende: Hauptlinie −0,4 \(etwas besser für Schwarz\)/)});

test('Feste Sätze: Liste für tools/stimme.mjs, ohne Person, kurz, jeder gesprochene Satz dieser Schicht steht darin',()=>{
 assert.ok(K.RU9_SAETZE.length>=20);for(const t of K.RU9_SAETZE){assert.ok(t.length<=220);assert.match(t,/^[A-ZÄÖÜ].*[.?:]$/,'Satz, Frage oder „fester Satz:“ vor einem Zug (RU.7)');assert.doesNotMatch(t,/Benjamin/)}
 assert.equal(new Set(K.RU9_SAETZE).size,K.RU9_SAETZE.length)});

// ---------- Kofferpacken (Oberfläche, Attrappen wie tests/kette.test.mjs)
const kat=()=>Ln.katalog({lessons:LESSONS,pfad:PATH});
function koffCtx(a,{wert=null}={}){let cur=null;const log=[],B={set:f=>{cur=f},hint(){},can:null},talk={innerHTML:'',querySelectorAll:()=>[]};
 const st=Ln.neuerStand(),k=kat();K.registriere(k,idx,{systeme:[a.S.id]});
 const ctx={B,say:(...x)=>log.push(x),ask:()=>{},acts:()=>{},pause:async()=>{},alive:()=>{},bar:()=>{},line:()=>{},de:s=>s,talk,stand:st,kat:k,idx,save:()=>{},wert,
  choose:async l=>l.some(x=>x[0]=='Schluss')?-2:l.some(x=>x[0]=='Ich habe sie'||x[0]=='Weiter')?1:l[0][1],
  input:async()=>{const i=a.fen.findIndex(f=>f==cur);assert.ok(i>=0);return{m:{san:a.zuege[i]}}}};
 return{ctx,log,talk}}

test('Kofferpacken: Zugliste markiert das Buchende, Satz zum Buchende mit Bewertung und Tiefe statt nur „Danach schlägt die Engine“',async()=>{
 const L=alle.find(x=>Math.ceil(x.th/2)<5&&x.th<x.z.split(' ').length),a=K.auf(idx,L.id),{ctx,log,talk}=koffCtx(a);let html='';
 const t=ctx.talk;Object.defineProperty(t,'innerHTML',{set(h){html+=h},get(){return html}});
 await K.kettenLauf(ctx,L.id,{block:8});
 const be=K.buchende(a,null,{tiefe:TIEFE}),s=log.find(x=>x[0]==be.text);assert.ok(s,'Satz zum Buchende gesagt');assert.equal(s[2],be.sprich,'gesprochen als feste Sätze');
 assert.match(html,/class="zl"/);assert.ok(html.includes(`<span class="be">${be.text.replace(/</g,'&lt;')}</span>`),'Marke in der Zugliste');
 assert.match(html,new RegExp(`data-p="${L.th-1}">`));assert.match(html,new RegExp(`class="zg sf" data-p="${L.th}">`),'erster Stockfish-Zug kenntlich');
 assert.ok(!log.some(x=>x[0].startsWith('Bis Zug')),'alter Satz ohne Bewertung entfällt');
 for(const x of log)if(x[0]==be.text)assert.ok(sprichtFest(x[2]))});

test('Kofferpacken: zugListeHTML nummeriert wie zugText, Antippen setzt Zug und spricht Herkunft (DOM-Attrappe)',()=>{
 const a=K.auf(idx,'london-h'),be=K.buchende(a),pl=K.plyListe(a,13,18),h=K.zugListeHTML(a,pl,s=>s,{ende:be});
 assert.match(h,/^<div class="zl"[^>]*><button class="zg" data-p="13">7… /);assert.equal((h.match(/class="be"/g)||[]).length,1);
 assert.ok(h.indexOf('class="be"')>h.indexOf('data-p="14"')&&h.indexOf('class="be"')<h.indexOf('data-p="15"'))});

// ---------- Sparring (baum.js)
const BW=Bm.baum(R,'weiss'),BS=Bm.baum(R,'schwarz');
test('Sparring: Herkunft und Bewertung je Zug aus repertoire.json; Buchende vor dem ersten eigenen Stockfish-Zug',()=>{
 for(const B of [BW,BS]){const P=Bm.positionen(B);let n=0,be=0;
  for(const [id,k] of Object.entries(B.K)){if(!P.get(id))continue;
   if(k.e){const i=Bm.baumZugInfo(B,id,k.e.m);n++;assert.ok(i.eigen);assert.ok(i.herkunft.startsWith(K.QUELLE[k.e.q]),id);
    if(k.e.q=='S')assert.match(i.herkunft,new RegExp(`Tiefe ${R.sf.tiefe}$`));
    if(k.e.v!=null)assert.match(i.urteil,k.e.v==0?/^bester Zug/:new RegExp(`^${(k.e.v/100).toFixed(2).replace('.',',')} Bauern schwächer`));assert.ok(sprichtFest(i.sprich),i.sprich);
    const b=Bm.buchendeBaum(B,id,{kante:{b:50}});if(k.e.q=='S'){be++;assert.ok(b);assert.equal(b.cp,B.seite=='w'?50:-50);assert.match(b.text,/^Buch endet nach Zug \d+ · es steht /);assert.ok(sprichtFest(b.sprich))}else assert.equal(b,null)}
   for(const g of (k.g||[]).slice(0,2)){const i=Bm.baumZugInfo(B,id,g.m);assert.equal(i.eigen,false);if(Number.isFinite(g.b))assert.equal(i.cp,B.seite=='w'?g.b:-g.b);assert.ok(sprichtFest(i.sprich),i.sprich)}}
  assert.ok(n>500,B.farbe);assert.ok(be>10,B.farbe+': Stockfish-Züge im Baum')}});

test('Sparring: mit linien-wert.json (baum.<farbe>.<id>) bester Zug, zweitbester mit Abstand, Tiefe der Werte',()=>{
 const id=Object.keys(BW.K).find(i=>BW.K[i].e?.q=='S'&&Bm.positionen(BW).get(i)),k=BW.K[id],c=new Chess(Bm.positionen(BW).get(id).fen),z=c.moves().find(x=>x!=k.e.m);
 const W={baum:{weiss:{[id]:[30,-20,k.e.m,z,18,0,'b',1]}}},i=Bm.baumZugInfo(BW,id,k.e.m,{W,de:s=>s}),b=Bm.buchendeBaum(BW,id,{W,kante:{b:99}});
 assert.equal(i.herkunft,'Vorschlag von Stockfish, Tiefe 30');assert.equal(i.urteil,`bester Zug; zweitbester ${z}, 0,18 Bauern schwächer`);assert.equal(i.cp,-20);
 assert.equal(b.cp,-20,'Wert aus linien-wert.json vor der Kante');assert.equal(b.tiefe,30)});

test('Sparring: Ablauf sagt das Buchende einmal, Zugliste am Ende mit Marke und antippbaren Zügen',async()=>{
 // erster Stockfish-Knoten, dessen Weg nur Hauptzüge des Repertoires (e.m) und keine Stockfish-Züge davor enthält
 const haupt=i=>{const p=Bm.positionen(BW).get(i)?.pfad;if(!p)return false;let n=BW.wurzel;for(const m of p){const k=BW.K[n];if(k.e&&(k.e.m!=m||k.e.q=='S'))return false;n=Bm.finde(BW,[...Bm.positionen(BW).get(n).pfad,m])}return true};
 const id=Object.keys(BW.K).find(i=>BW.K[i].e?.q=='S'&&haupt(i)),pfad=Bm.positionen(BW).get(id).pfad;
 // rng so, dass der Coach genau den Pfad zum ersten Stockfish-Knoten spielt (Gewichte wie Bm.waehle mit luecken)
 const fenPfad=new Map;for(const [,p] of Bm.positionen(BW))fenPfad.set(p.fen.split(' ').slice(0,4).join(' '),p.pfad);const pfadAus=f=>fenPfad.get(f.split(' ').slice(0,4).join(' '));
 let cur=null,html='';const log=[],asks=[];
 const rng=()=>{const p=pfadAus(cur),g=(BW.K[Bm.finde(BW,p)].g||[]).filter(k=>k.n),w=g.map(k=>Math.max(Bm.GEWICHT.min,k.a??.02)),s=w.reduce((x,y)=>x+y,0),i=g.findIndex(k=>k.m==pfad[p.length]);
  if(i<0)return 0;let v=0;for(let j=0;j<i;j++)v+=w[j];return(v+w[i]/2)/s};
 const ctx={B:{set:f=>{cur=f},hint(){}},say:(...x)=>log.push(x),ask:(...x)=>asks.push(x),acts:()=>{},pause:async()=>{},alive:()=>{},bar:()=>{},de:s=>s,
  talk:{set innerHTML(h){html=h},get innerHTML(){return html}},stand:Ln.neuerStand(),kat:kat(),save:()=>{},choose:async l=>l[0][1],
  input:async()=>({m:{san:BW.K[Bm.finde(BW,pfadAus(cur))].e.m}})};
 const r=await Bm.baumSparring(ctx,BW,{rng,luecken:true});
 const be=log.filter(x=>/^Buch endet nach Zug/.test(x[0]));assert.equal(be.length,1,'Buchende einmal');assert.equal(be[0][2],null,'Blase still (BE.3)');
 const fr=asks.filter(x=>x[2]&&x[2]!='Dein Zug?');   // ST.2: „Dein Zug?“ spricht einmal je Lauf
 assert.equal(fr.length,1,'Buchende über die Aufgabenzeile gesprochen');assert.ok(sprichtFest(fr[0][2]),fr[0][2]);assert.match(fr[0][2],/^Bis Zug \d+ ist das Theorie\./);
 assert.match(html,/Die Züge der Partie/);assert.match(html,/class="be">Buch endet nach Zug/);assert.ok((html.match(/data-i="/g)||[]).length>=pfad.length);assert.ok(r.gesamt>0)});

test('Mein Repertoire: Übersicht je System der Farbe, nur Systeme im Repertoire',()=>{
 const u=Bm.buchUebersicht({idx,imRep:g=>g=='Londoner System (Weiß)'},BW);assert.deepEqual(u.map(x=>x.id),['london']);
 const s=Bm.buchUebersicht({idx},BS);assert.ok(s.every(x=>x.seite=='b')&&s.length==D.systeme.filter(x=>x.seite=='b').length);
 const h=Bm.ubHTML(u);assert.match(h,/Buch und Engine je System/);assert.ok(h.includes(u[0].text.replace(/</g,'&lt;')));assert.equal(Bm.buchUebersicht({},BW).length,0)});

// ---------- Antippen mit DOM-Attrappe: Text nur in die Zeile [data-zi], gesprochen über ctx.ton, keine Blase über say()
function dom(html){const knoepfe=[...html.matchAll(/data-(p|i)="(\d+)"/g)].map(m=>({dataset:{[m[1]]:m[2]},onclick:null,disabled:false,classList:{toggle(){}}})),zi={textContent:''};
 return{talk:{innerHTML:html,querySelector:s=>s=='[data-zi]'&&/data-zi/.test(html)?zi:null,querySelectorAll:s=>knoepfe.filter(k=>s=='[data-p]'?'p' in k.dataset:'i' in k.dataset)},knoepfe,zi}}
test('Kofferpacken: Antippen zeigt den Zug, schreibt Herkunft in die Zeile, spricht über ton, nicht über say; danach abschaltbar',()=>{
 const a=K.auf(idx,'london-h'),{talk,knoepfe,zi}=dom(K.zugListeHTML(a,K.plyListe(a,0,20),s=>s,{ende:K.buchende(a)}));let brett=null;const ton=[],say=[];
 const aus=K.antippbar({B:{set:(f,o)=>{brett=[f,o]}},talk,de:s=>s,say:(...x)=>say.push(x),ton:v=>ton.push(v)},a,{tiefe:TIEFE});
 const k=knoepfe.find(b=>b.dataset.p=='15');k.onclick();const i=K.zugInfo(a,15,null,{tiefe:TIEFE});
 assert.equal(brett[0],a.fen[16]);assert.equal(brett[1].last.san,a.zuege[15]);assert.equal(zi.textContent,i.text);assert.deepEqual(ton,[i.sprich]);assert.equal(say.length,0,'keine Blase');
 aus();assert.ok(knoepfe.every(b=>b.onclick==null&&b.disabled),'während des Nachspielens nicht antippbar')});
test('Sparring: Antippen der Partie-Zugliste spricht über ton, nicht über say',()=>{
 const p=['d4','d5','Bf4'],hist=[];let id=BW.wurzel;const c=new Chess;for(const m of p){hist.push({id,san:m,fen:c.fen()});c.move(m);id=Bm.finde(BW,hist.map(h=>h.san))}
 const zl=Bm.sparZuege(BW,hist,{de:s=>s}),{talk,knoepfe,zi}=dom(Bm.sparListeHTML(zl,s=>s));const ton=[],say=[];let brett=null;
 Bm.antippen({B:{set:f=>{brett=f}},talk,say:(...x)=>say.push(x),ton:v=>ton.push(v)},zl,'w');knoepfe[1].onclick();
 assert.equal(brett,zl[1].nach);assert.equal(zi.textContent,zl[1].text);assert.deepEqual(ton,[zl[1].sprich]);assert.equal(say.length,0);
 assert.match(zl[1].text,/^1…\sd5: .*bester Zug/,'Gegnerzug ohne Kosten heißt bester Zug')});

// ---------- Echte linien-wert.json (Spur bt): nur wenn sie da ist. Sonst fiele die Anzeige nach dem Merge still auf „am Linienende“ zurück.
const WERT=new URL('../linien-wert.json',import.meta.url);
test('linien-wert.json (falls vorhanden): passt zu jeder Linie, Buchende mit Bewertung, jeder Zug lesbar, Stockfish-Züge mit zweitbestem',{skip:!fs.existsSync(WERT)&&'linien-wert.json noch nicht da (Spur bt)'},()=>{
 const W=JSON.parse(fs.readFileSync(WERT));
 for(const L of alle){const a=K.auf(idx,L.id);assert.ok(K.werte(W,L),L.id+': Werte fehlen oder veraltet');const b=K.buchende(a,W);assert.equal(b.wo,'buch',L.id);assert.ok(Number.isFinite(b.cp));
  for(let p=0;p<a.zuege.length;p++){const i=K.zugInfo(a,p,W);assert.ok(i.urteil,`${L.id} ${p}`);if(L.q[p]=='S'&&W.linien[L.id].h[p][3])assert.match(i.urteil,/zweitbester|gleichwertig|besser/)}}
 const B=Bm.baum(R,'weiss'),id=Object.keys(B.K).find(i=>B.K[i].e&&W.baum?.weiss?.[i]);if(id)assert.ok(Bm.baumZugInfo(B,id,B.K[id].e.m,{W}).urteil)});
