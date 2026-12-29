// VT.2: vertiefung.json für den Piloten (tools/vertiefung.mjs). Rechnet nichts: jede Bewertung und jeder beste Zug wird in
// vertiefung-wert.json nachgeschlagen, jede Häufigkeit in human.json, jeder Grund und jede Folge auf dem Brett.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Vt from '../vertiefung.js';import * as Wl from '../widerlegung.js';import {LESSONS} from '../lessons.js';import {FOLGEN} from '../folgen.js';
import {NAMEN,PERSON} from '../warum.js';import {PILOT,R,quellen} from '../tools/vertiefung.mjs';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=json('vertiefung.json'),W=json('vertiefung-wert.json'),H=json('human.json');
const Q={openings:json('openings.json'),human:H,traps:json('traps.json'),lektionen:LESSONS,folgen:FOLGEN,person:[NAMEN,PERSON]};
const E=Object.entries(D.e);
const wert=fen=>W.w[Vt.epd(fen)];
// vt-q1: Paket des Vorrats je Eintrag; eigener Zug = Repertoirezug, wo er gilt (Vt.repertoire), sonst Stockfish. linie wie im
// Werkzeug: Hauptvariante weiter, nach einem Wechsel auf den Repertoirezug die Hauptvariante der neuen Stellung.
const VR={},paket=e=>VR[Vt.vorratVon(e)]??=json('vorrat/'+Vt.vorratVon(e)+'.json');
const sanU=(fen,u)=>u?Wl.zug(fen,u)?.san:undefined;
const repIn=(e,fen)=>new Chess(fen).turn()==e.seite?Vt.repertoire(paket(e),fen)?.m??null:null;
function linie(e,fen,n){const o=[];let pv=wert(fen)?.pv||[],j=0;
 while(o.length<n){if(new Chess(fen).isGameOver())break;let z=sanU(fen,pv[j]);const rz=repIn(e,fen);
  if(rz&&rz!=z||!z){z=rz||sanU(fen,wert(fen)?.pv?.[0]);if(!z)break;o.push(z);fen=Wl.zug(fen,z).after;pv=wert(fen)?.pv||[];j=0;continue}
  o.push(z);fen=Wl.zug(fen,z).after;j++}
 return o}
const sicht=(fen,seite)=>{const c=new Chess(fen);if(c.isCheckmate())return c.turn()==seite?-Vt.K.MATT_CP:Vt.K.MATT_CP;const w=wert(fen);return c.turn()==seite?w.cp:-w.cp};

test('VT.2 Pilot: genau die vier Stellungen, jede besteht alle Prüfungen gegen Brett und Daten',()=>{
 assert.deepEqual(E.map(([k])=>k).sort(),PILOT.map(P=>Vt.epd(Vt.start(P))).sort());
 assert.equal(D.v,Vt.V);
 for(const [k,e] of E)assert.deepEqual(Vt.pruefe(e,k,{...Q,vorrat:paket(e)}),[],e.zuege)});

test('VT.2 Tiefe 20 oder mehr; jede Bewertung steht in vertiefung-wert.json mit derselben Tiefe',()=>{
 assert.ok(D.sf.tiefe>=Vt.K.TIEFE_MIN);assert.equal(W.tiefe,D.sf.tiefe);assert.equal(R.TIEFE,D.sf.tiefe);
 for(const [,e] of E){assert.ok(e.verwertung.tiefe>=Vt.K.TIEFE_MIN);for(const c of [...e.antworten.map(a=>a.cp),e.verwertung.cp])assert.ok(Number.isFinite(c))}});

test('VT.2 Häufigkeiten: jeder Schlüssel steht in human.json, Antworten ab 3 % (höchstens fünf), die beste genau einmal',()=>{
 for(const [k,e] of E){const h=H[k];assert.ok(h,'human.json kennt '+e.zuege);assert.equal(e.n,h[0]);
  const A=e.antworten;assert.ok(A.length>=1&&A.length<=Vt.K.ANTWORTEN_MAX);assert.equal(A.filter(a=>a.beste).length,1,e.zuege);
  const oft=h[1].filter(x=>x[1]>=Vt.K.ANTEIL_MIN).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  // die häufigen Züge in Reihenfolge, bis auf den Platz, den die beste Verteidigung braucht
  const ohne=A.filter(a=>!a.beste||oft.slice(0,Vt.K.ANTWORTEN_MAX).includes(a.zug)).map(a=>a.zug);
  assert.deepEqual(ohne,oft.slice(0,ohne.length),e.zuege);
  for(const a of A)if(a.anteil!=null){const x=h[1].find(x=>x[0]==a.zug);assert.equal(a.anteil,x[1]);assert.equal(a.partien,Math.round(h[0]*x[1]))}}});

test('VT.2 Rechnung belegt: beste Verteidigung, eigene Antwort, Folge und Verwertung sind die Züge von Stockfish',()=>{
 for(const [,e] of E){const s0=Vt.start(e),w0=wert(s0),beste=e.antworten.find(a=>a.beste);
  assert.equal(beste.zug,Wl.zug(s0,w0.pv[0]).san,e.zuege);
  for(const a of e.antworten){const f1=Wl.zug(s0,a.zug).after,w=wert(f1);assert.ok(w,a.zug);
   const pv=linie(e,f1,1+R.FOLGE);assert.equal(a.antwort,pv[0],e.zuege+' '+a.zug);assert.equal(a.folge,pv.slice(1).join(' '),e.zuege+' '+a.zug);
   if(!a.rep)assert.equal(a.cp,w.cp,'cp aus Sicht des Lernenden (am Zug): '+a.zug)}
  const S=e.verwertung.schritte;assert.equal(S[0].zug,beste.zug);let fen=s0;
  for(const [i,x] of S.entries()){if(i)assert.equal(x.zug,repIn(e,fen)||Wl.zug(fen,wert(fen).pv[0]).san,e.zuege+' Schritt '+i);fen=Wl.zug(fen,x.zug).after}
  assert.equal(Vt.spiele(S.map(x=>x.zug),s0).zuege.at(-1).color,e.seite,'Verwertung endet mit dem eigenen Zug');
  assert.equal(e.verwertung.cp,sicht(fen,e.seite)||0)}});

test('vt-q1 Antwort ist der Repertoirezug des Vorrats, wenn er höchstens spielbar schlechter ist; stärkerer Zug ab 10 Hundertstel aus moegl',()=>{
 let rep=0,st=0;
 for(const [,e] of E){const P=json('vorrat/'+Vt.vorratVon(e)+'.json'),s0=Vt.start(e);
  for(const a of e.antworten){const f1=Wl.zug(s0,a.zug).after,rp=Vt.repertoire(P,f1),w=wert(f1);
   const c=new Chess(f1),sf=c.move({from:w.pv[0].slice(0,2),to:w.pv[0].slice(2,4),promotion:w.pv[0][4]}).san;
   assert.equal(a.antwort,rp?rp.m:sf,e.zuege+' '+a.zug);assert.equal(!!a.rep,!!rp&&rp.m!=sf,e.zuege+' '+a.zug);
   if(!a.rep){assert.equal(a.staerker,undefined);continue}rep++;
   const f2=Wl.zug(f1,a.antwort).after,w2=wert(f2);assert.equal(a.cp,-w2.cp,'cp nach dem Repertoirezug: '+a.zug);
   const z=e.moegl[Vt.epd(f1)].z,d=z[0][1]-z.find(x=>x[0]==a.antwort)[1];
   if(d>Vt.K.STAERKER_CP&&z[0][0]!=a.antwort){st++;assert.deepEqual([a.staerker?.zug,a.staerker?.d],[z[0][0],d],e.zuege+' '+a.zug)}else assert.equal(a.staerker,undefined)}}
 assert.equal(rep,8,'acht Antworten wie in vt-q1');assert.ok(st>=3)});

test('vt-q1 Eine Hauptantwort je Stellung: jeder eigene Zug in Folge, Verwertung und eigenen Matts ist der Repertoirezug, wo der Vorrat einen kennt',()=>{
 let n=0;
 for(const [,e] of E){const s0=Vt.start(e),pruef=(fen,z,wo)=>{const r=repIn(e,fen);if(r){n++;assert.equal(z,r,e.zuege+' '+wo)}};
  let fen=s0;for(const [i,x] of e.verwertung.schritte.entries()){if(i%2)pruef(fen,x.zug,'Verwertung '+i);fen=Wl.zug(fen,x.zug).after}
  for(const a of e.antworten){let f=Wl.zug(s0,a.zug).after;for(const [i,z] of Vt.weg(a).entries()){if(i%2==0)pruef(f,z,a.zug+' Weg '+i);f=Wl.zug(f,z).after}}}
 assert.ok(n>=40,n+' Stellungen geprüft')});

test('VT.2 Verwertung: höchstens zwölf Halbzüge; vorher nur Schluss, wenn die Lage eindeutig und ruhig ist',()=>{
 for(const [,e] of E){const S=e.verwertung.schritte,s0=Vt.start(e);assert.ok(S.length<=Vt.K.VERWERTUNG_MAX);
  const fen=Vt.spiele(S.map(x=>x.zug),s0).fen,c=new Chess(fen);
  if(S.length<Vt.K.VERWERTUNG_MAX&&!c.isGameOver()){const w=wert(fen),ruhig=!Wl.zug(fen,w.pv[0]).captured,cp=-w.cp,mat=Vt.ergebnis(fen,e.seite).n;
   assert.ok(ruhig&&(cp>=Vt.K.GEWONNEN_CP||mat>=R.MATERIAL_MIN&&cp>=Vt.K.KLAR_CP),e.zuege)}}});

test('VT.2 Wörter nie stärker als die Rechnung: „gewonnen“ nur ab der Schwelle, kein Wort, wo der Lernende schlechter steht',()=>{
 for(const [,e] of E){const S=Vt.saetze(e),lagen=S.filter(x=>x.art=='lage').map(x=>x.t);
  const cps=[...e.antworten.map(a=>a.cp),e.verwertung.cp];
  assert.equal(lagen.length,cps.filter(c=>Vt.wortVon(c)).length);
  for(const c of cps){const w=Vt.wortVon(c);if(w=='gewonnen')assert.ok(c>=Vt.K.GEWONNEN_CP);if(c<=-Vt.K.BEQUEM_CP)assert.equal(w,null)}
  assert.ok(!S.some(x=>/gewonnen/.test(x.t)&&x.art!='lage'))}});

test('VT.2 Matts: erzwungen (Stockfish meldet Matt in höchstens fünf Zügen), auf dem Brett geprüft; Fallen aus Lektionen der passenden Art',()=>{
 for(const [,e] of E)for(const M of e.matts||[]){const s0=Vt.start(e),a=Vt.spiele(M.ab||'',s0);assert.ok(a,M.titel);
  if(M.art=='matt'){const w=wert(a.fen);assert.ok(w.cp>=1e4-10*Vt.K.MATT_ZUEGE,M.titel);assert.equal(new Chess(a.fen).turn(),M.seite);
   assert.match(M.titel,/^Matt auf [a-h][1-8]$/)}
  else assert.ok(LESSONS.some(L=>L.title==M.titel&&e.quellen.lektionen.includes(L.id)&&L.kind==(M.seite==e.seite?'set':'avoid')),'Titel aus einer Lektion der passenden Art: '+M.titel)}
 for(const [,e] of E){const t=(e.matts||[]).map(M=>M.titel);assert.equal(new Set(t).size,t.length,'jeder Titel einmal: '+e.zuege)}});

test('VT.2 Quellen: alle Lektionen und Folgen der Seite, deren Weg durch die Stellung führt; die Pilotquellen sind dabei',()=>{
 for(const [k,e] of E)assert.deepEqual(e.quellen,quellen(k,e.seite));
 const q=z=>E.find(([,e])=>e.zuege==z)[1].quellen;
 for(const id of ['englund','englund-nebenwege'])assert.ok(q('d4 e5 dxe5').lektionen.includes(id));
 assert.ok(q('d4 e5 dxe5').folgen.includes('zeig-london-autopilot'));assert.ok(q('d4 d5 Bf4 c5 e3').folgen.includes('zeig-london-db6'));
 assert.ok(q('d4 d5 Bf4 Nf6 e3 e6 Nf3').folgen.includes('zeig-london-plan'));assert.ok(q('e4 c6 d4 d5 e5 Bf5').folgen.includes('zeig-caro-vorstoss'));
 assert.ok(q('d4 d5 Bf4 Nf6 e3 e6 Nf3').lektionen.includes('plaene-london-e5'),'auch über Zugumstellung')});

test('VT.2 Sätze: keine Person, keine offenen Platzhalter; Texte für die Stimme mit de()',()=>{
 const T=Vt.texte(D);assert.ok(T.length>0);
 for(const t of T)assert.doesNotMatch(t,/\{\w+\}/,t)});

test('VT.8 a moegl: je Frage alle legalen Züge mit Wert und Folge, wie in vertiefung-wert.json (alle), Tiefe ab 18',()=>{
 assert.equal(W.alle.tiefe,R.ALLE_TIEFE);assert.ok(R.ALLE_TIEFE>=Vt.K.MOEGL_TIEFE_MIN);let n=0;
 for(const [,e] of E)for(const [k,x] of Object.entries(e.moegl||{})){const fen=k+' 0 1',c=new Chess(fen),L=W.alle.w[k];n++;
  assert.equal(x.t,R.ALLE_TIEFE);assert.ok(L,'Cache kennt '+k);
  assert.deepEqual(x.z.map(z=>z[0]).sort(),c.moves().sort(),'alle legalen Züge in '+k);
  for(const [i,[z,cp,f]] of x.z.entries()){assert.equal(cp,L[i].cp,k+' '+z);assert.equal(Wl.zug(fen,L[i].pv[0]).san,z);
   const g=new Chess(fen);g.move(z);for(const s of f?f.split(' '):[])g.move(s);if(i)assert.ok(cp<=x.z[i-1][1],'beste zuerst')}}
 assert.ok(n>=20,'Fragen: '+n)});

test('VT.8 d Fehlerfolgen (Feld fehler) belegt: Folge des Vorrats, dann die Züge von Stockfish; cp und gegen aus vertiefung-wert.json',()=>{
 let n=0;
 for(const [,e] of E)for(const x of e.fehler||[]){const w=e.zuege+' | '+x.ab+' '+x.zug,P=paket(e),s0=Vt.start(e),vor=Vt.spiele(x.ab,s0).fen,f1=Wl.zug(vor,x.zug).after,f=x.folge.split(' ');n++;
  // nur, wo der Vorrat keinen Gewinn liefert, und nur für Fehler der Art 'f'
  const offen=[];Vt.fehler(P,{...e,fehler:undefined},{offen});assert.ok(offen.some(o=>o.k=='f'&&o.ab.join(' ')==x.ab&&o.zug==x.zug),w+': steht nicht offen');
  // Folge = Folge des Vorrats, dann linie wie im Werkzeug; höchstens einmal weicht ein Zug des Gegners ab: das Zurückschlagen auf
  // dem Feld des eigenen Schlagzugs davor, danach wieder linie
  const zv=offen.find(o=>o.ab.join(' ')==x.ab&&o.zug==x.zug).f,MAX=Vt.K.FEHLER_FOLGE_MAX,soll=(ab,fen,n)=>{const o=[];
   for(const z of zv.slice(ab.length)){if(ab.length+o.length>=MAX||!Wl.zug(fen,z))break;o.push(z);fen=Wl.zug(fen,z).after}return[...o,...linie(e,fen,MAX-ab.length-o.length)]};
  const S=soll([],f1,MAX);let k=f.findIndex((z,i)=>z!=S[i]),fen=f1;
  if(k>=0){assert.equal(k%2,1,w+': ein eigener Zug weicht ab ('+k+')');const g=Vt.spiele(f.slice(0,k+1),f1).zuege;
   assert.ok(g[k].captured&&g[k].to==g[k-1].to&&g[k-1].captured,w+': Abweichung ist kein Zurückschlagen');
   const vor2=Vt.spiele(f.slice(0,k+1),f1).fen,L=linie(e,vor2,MAX-k-1);assert.deepEqual(f.slice(k+1),L.slice(0,f.length-k-1),w+': nach dem Zurückschlagen nicht linie')}
  for(const z of f)fen=Wl.zug(fen,z).after;
  const c=new Chess(fen);
  if(c.isCheckmate())assert.equal(x.cp,Vt.K.MATT_CP,w);else{assert.equal(x.cp,-wert(fen).cp,w+': cp');assert.equal(x.gegen,sanU(fen,wert(fen).pv[0]),w+': gegen')}}
 assert.ok(n>=1,'Pilot hat Fehlerfolgen aus Stockfish (Englund 4...Sxe5)')});
// VT.8 e: abwehr ist der Zug einer Lektion aus quellen an derselben Stellung, und dort ist der erste Zug der Falle der falsche Zug (w)
test('VT.8 e: Abwehr zur Falle des Gegners = Zug der Lektion an dieser Stellung; moegl kennt alle Züge dort',()=>{let n=0;
 const stellen=L=>{const c=new Chess,o=[];for(const x of L.line||[]){const m=typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,fen=c.fen();o.push({epd:Vt.epd(fen),m:m.replace(/[!?]+$/,''),w:x?.w||{}});try{c.move(m)}catch{break}}return o};
 for(const [,e] of E)for(const M of e.matts||[]){if(M.seite==e.seite){assert.equal(M.abwehr,undefined);continue}
  const a=Vt.spiele(M.ab||'',Vt.start(e)),k=Vt.epd(a.fen),erst=M.folge.split(' ')[0];
  const hit=LESSONS.filter(L=>e.quellen.lektionen.includes(L.id)&&L.kind=='avoid').some(L=>stellen(L).some(s=>s.epd==k&&s.m==M.abwehr&&s.w[erst]));
  assert.ok(hit,e.zuege+': '+M.titel+' '+M.abwehr);assert.equal(e.moegl[k]?.z.length,new Chess(a.fen).moves().length,'moegl an der Abwehr');n++}
 assert.ok(n>=3,'Abwehr-Fälle: '+n);assert.equal(D.e[Object.keys(D.e).find(k=>D.e[k].zuege=='d4 e5 dxe5')].matts[0].abwehr,'Nc3')});
