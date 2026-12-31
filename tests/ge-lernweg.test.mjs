// GE.1: Kapitel als Lernweg – Einführung aus dem Meisterkurs (Grenze als Daten), Abfragen, selbst üben, Vertiefen; gesehen nur aus dem Kursstand
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Kp from '../kapitel.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';import * as Ln from '../lernen.js';
import {KAPITEL as G} from '../kapitel/goering.js';import {KAPITEL as V} from '../kapitel/vorstoss.js';
const kurs=JSON.parse(fs.readFileSync(new URL('../kurse/e-goering.json',import.meta.url))),E=Kp.einfuehrung(G,kurs,Ku),tag=Ln.tag(Date.UTC(2026,11,31,12));
const w=()=>new Promise(r=>setImmediate(r)),mit=bis=>({ku:{'e-goering':{bis,r:{}}}});

test('Einführung: Grenze als Daten, nur Kapitel ohne tiefer, fünf bis acht Minuten, der Rest ist Vertiefen',()=>{
 assert.equal(G.einfuehrung,'e-goering');assert.ok(E,'Einführung aus dem Kurs');
 const kap=Ku.kapitel(kurs),g=kap.find(t=>t.k==G.einfuehrungBis);assert.ok(g&&!g.tiefer,'Grenze ist ein Kurskapitel ohne tiefer');
 assert.ok(E.teile.every(t=>!t.tiefer)&&E.teile.length>=5,'nur Kapitel ohne tiefer');assert.deepEqual(E.teile.slice(0,2).map(t=>t.k),['Matt in neun Zügen','Ein Bauer für die Zeit'],'beginnt mit der Idee');
 assert.ok(E.teile.filter(t=>/^Muster/.test(t.k)).length>=3,'die Muster stehen in der Einführung');
 assert.ok(E.min>=5&&E.min<=8,`Dauer ${E.min} Minuten`);assert.equal(E.bis,E.teile.at(-1).bis);
 assert.deepEqual([...E.teile,...E.vertiefen].map(t=>t.nr).sort((a,b)=>a-b),kap.map(t=>t.nr),'jedes Kurskapitel steht genau einmal');
 assert.ok(E.vertiefen.some(t=>t.tiefer&&t.nr<E.bis),'die Vertiefung innerhalb der Einführung steht unter Vertiefen');
 assert.equal(E.film.teile.length,kap.indexOf(g)+1,'Film endet an der Grenze');
 assert.throws(()=>Kp.einfuehrung({...G,einfuehrungBis:'Gibt es nicht'},kurs,Ku));assert.throws(()=>Kp.einfuehrung({...G,einfuehrungBis:kap.find(t=>t.tiefer).k},kurs,Ku));
 assert.equal(Kp.einfuehrung({...V,einfuehrung:undefined},kurs,Ku),null,'Kapitel ohne Einführung')});

test('Großer Knopf: erst die Einführung, weiter am Anfang des nächsten ungesehenen Kapitels, danach der nächste Schritt',()=>{const st={f:{},s:{}};
 let L=Kp.lernweg(G,st,tag,{},E);assert.deepEqual(L.naechstes,{art:'einf',ab:1});assert.equal(L.einf.gesehen,false);assert.equal(L.einf.begonnen,false);
 const m5=E.teile.find(t=>t.k.startsWith('Muster zwei'));L=Kp.lernweg(G,st,tag,mit(m5.nr+2),E);assert.deepEqual(L.naechstes,{art:'einf',ab:m5.nr},'mitten im Kapitel: an seinen Anfang');assert.ok(L.einf.begonnen);
 const t2=E.teile[1],t3=E.teile[2];L=Kp.lernweg(G,st,tag,mit(t2.bis),E);assert.equal(L.naechstes.ab,t3.nr,'die übersprungene Vertiefung zählt nicht');
 L=Kp.lernweg(G,st,tag,mit(E.bis-1),E);assert.equal(L.einf.gesehen,false,'ein Schritt fehlt noch');
 L=Kp.lernweg(G,st,tag,mit(E.bis),E);assert.equal(L.einf.gesehen,true);assert.deepEqual(L.naechstes,Kp.naechstes(G,st,tag));
 assert.deepEqual(Kp.lernweg(G,st,tag,{},null).naechstes,Kp.naechstes(G,st,tag),'ohne Einführung wie bisher');
 const S=Kp.alleSchritte(G);assert.equal(L.abfragen.length+L.ueben.length,S.length);assert.ok(L.abfragen.every(s=>Kp.ABFRAGE.has(s.art))&&L.ueben.every(s=>!Kp.ABFRAGE.has(s.art)));
 assert.ok(L.ueben.some(s=>s.art=='spiel')&&L.abfragen.some(s=>s.art=='blick'))});

test('Vertiefen: gesehen nur, was im Fluss gesehen wurde; die übersprungene Vertiefung nur nach Ja',()=>{const st={f:{},s:{}},t3=E.vertiefen.find(t=>t.nr<E.bis),nach=E.vertiefen.find(t=>t.nr>E.bis);
 let V=Kp.lernweg(G,st,tag,mit(E.bis),E).einf.vertiefen;assert.equal(V.find(t=>t.nr==t3.nr).gesehen,false);assert.equal(V.find(t=>t.nr==nach.nr).gesehen,false);
 V=Kp.lernweg(G,st,tag,{ku:{'e-goering':{bis:nach.bis,r:{},tiefer:{[t3.nr]:true}}}},E).einf.vertiefen;assert.equal(V.find(t=>t.nr==t3.nr).gesehen,true);assert.equal(V.find(t=>t.nr==nach.nr).gesehen,true);
 V=Kp.lernweg(G,st,tag,{ku:{'e-goering':{bis:nach.bis,r:{},tiefer:false}}},E).einf.vertiefen;assert.equal(V.find(t=>t.nr==t3.nr).gesehen,false,'alte Form Nein')});

// Wie kapEinf in app.js: Film bis zur Grenze, tiefer immer übersprungen (ohne die Wahl zu schreiben), gebucht im Kursstand
async function film(R,ab=1){const P=Ku.bilder(E.film),Q=new Map(P.filter(b=>b.frage).map(b=>[b.fen,b.frage.m.replace(/[!?]+$/,'')])),gesagt=[],zeilen=new Set;let fen=null;
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say:t=>gesagt.push(t),acts(){},bar(){},line:k=>zeilen.add(k),tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const m=Q.get(fen);return m?Promise.resolve({m:new Chess(fen).move(m)}):new Promise(()=>{})},stelle:nr=>Ln.kursGesehen(R,E.kurs,nr),tiefer:(nr,v)=>v===undefined?false:undefined};
 const r=await spiele(ctx,E.film,{ab,warte:w});return{r,gesagt,zeilen}}

test('Film der Einführung: endet an der Grenze, überspringt die Vertiefung ohne Frage, danach ist sie gesehen',async()=>{const R=Ln.neuerStand();
 const{r,gesagt,zeilen}=await film(R);assert.equal(r.fertig,true);assert.equal(R.ku[E.kurs].bis,E.bis);assert.equal(R.ku[E.kurs].tiefer,undefined,'keine Wahl geschrieben');
 assert.ok(!gesagt.some(t=>/Vertiefung/.test(t)),'keine Frage nach der Vertiefung');assert.ok(!E.vertiefen.some(t=>zeilen.has(t.k)),'kein Kapitel aus Vertiefen gezeigt');
 assert.ok(E.teile.every(t=>zeilen.has(t.k)),'jedes Kapitel der Einführung gezeigt');assert.equal(Kp.einfGesehen(R,E),true)});

test('Film weiter ab dem nächsten Kapitel: zählt ab dort im Fluss bis zur Grenze',async()=>{const R=Ln.neuerStand();R.ku={[E.kurs]:{bis:E.teile[1].bis,r:{}}};
 const L=Kp.lernweg(G,{f:{},s:{}},tag,R,E);await film(R,L.naechstes.ab);assert.equal(R.ku[E.kurs].bis,E.bis);assert.equal(Kp.lernweg(G,{f:{},s:{}},tag,R,E).einf.gesehen,true)});

// GE.2: Nichts Unerklärtes
const T=Kp.lade(G,JSON.parse(fs.readFileSync(new URL('../kapitel/goering.json',import.meta.url)))),S=Kp.alleSchritte(G),sta=id=>G.stationen.find(q=>q.id==id),
 fa=q=>G.fallen.filter(f=>q.fallen.includes(f.id)),erledigt=(f)=>Object.fromEntries(S.filter(f).map(s=>[s.id,[1,tag]]));

test('Frei spielen erst nach Einführung und Abfragen (alle zeig und blick); voraus und Theorie zählen nicht',()=>{
 assert.deepEqual(Kp.vorFrei(G,{f:{},s:{}},tag,{},E),{art:'einf',ab:1},'vorher die Einführung');
 assert.equal(Kp.vorFrei(G,{f:{},s:{}},tag,mit(E.bis),E).id,'z:kap-goering-f7','danach die erste Abfrage');
 const st={f:{},s:erledigt(s=>s.art=='zeig'||s.station=='s1')};assert.equal(Kp.vorFrei(G,st,tag,mit(E.bis),E).id,'b:s2','Station für Station');
 const fertig={f:{},s:erledigt(s=>Kp.FREI_NACH.has(s.art))};assert.equal(Kp.vorFrei(G,fertig,tag,mit(E.bis),E),null,'frei, obwohl voraus und Theorie offen sind');
 assert.ok(S.some(s=>s.art=='voraus'&&!fertig.s[s.id]));assert.deepEqual(Kp.vorFrei(G,fertig,tag,{},E),{art:'einf',ab:1},'ohne Einführung nie frei');
 assert.equal(Kp.vorFrei(G,fertig,tag,{},null),null,'ohne Kurs (offline) zählen die Abfragen')});

test('Großer Knopf nach der Einführung: erst alle Abfragen zeig und blick, dann selbst üben; danach ist frei spielen offen',()=>{const st={f:{},s:{}},R=mit(E.bis),weg=[];
 for(let i=0;i<40&&Kp.vorFrei(G,st,tag,R,E);i++){const n=Kp.lernweg(G,st,tag,R,E).naechstes;weg.push(n.id);st.s[n.id]=[1,tag]}
 assert.deepEqual(weg,['z:kap-goering-f7','b:s1','z:kap-goering-e5','b:s2','z:kap-goering-gabel','b:s3'],'sechs Schritte, nur Abschnitt 2');
 assert.equal(Kp.lernweg(G,st,tag,R,E).naechstes.id,'pb:s1','danach Station für Station wie bisher');
 assert.deepEqual(Kp.lernweg(V,{f:{},s:{}},tag,{},null).naechstes,Kp.naechstes(V,{f:{},s:{}},tag),'ohne Einführung unverändert')});

test('Fallen-Blick: nur Fallen mit gesehener Erklärung, sonst zuerst die Folge; Daten zeigen auf echte Kurskapitel und Folgen',()=>{
 const titel=new Set(Ku.kapitel(kurs).map(t=>t.k)),fid=new Set(G.folgen.map(f=>f.id));
 for(const f of G.fallen){assert.ok(f.erklaert,f.id);for(const k of f.erklaert.kurs||[])assert.ok(titel.has(k),k);for(const i of f.erklaert.folge||[])assert.ok(fid.has(i),i)}
 const LE=st=>Kp.lernweg(G,st,tag,mit(E.bis),E).einf,leer={f:{},s:{}};
 assert.deepEqual(Kp.blickWahl(sta('s1'),fa(sta('s1')),leer,LE(leer)).fallen.map(f=>f.id),['db3-f7'],'Einführung erklärt die Dame auf b3, nicht g5/h5');
 assert.deepEqual(Kp.blickWahl(sta('s3'),fa(sta('s3')),leer,null).zeig?.id,'z:kap-goering-gabel','nichts gesehen: zuerst die Folge');
 for(const q of G.stationen.filter(q=>q.fallen.length)){const st={f:{},s:erledigt(s=>s.art=='zeig'&&s.station==q.id)},b=Kp.blickWahl(q,fa(q),st,null);
  assert.ok(b.fallen?.length&&b.fallen.every(f=>f.erklaert.folge?.some(i=>q.folgen.includes(i))),`${q.id}: die eigene Folge erklärt mindestens eine Falle`)}
 const tief=E.vertiefen.find(t=>t.k=='Der Springer springt nach g4'),R={ku:{'e-goering':{bis:tief.bis,r:{},tiefer:{[tief.nr]:true}}}};
 assert.ok(Kp.blickWahl(sta('s2'),fa(sta('s2')),leer,Kp.lernweg(G,leer,tag,R,E).einf).fallen.some(f=>f.id=='lxf7-sg5'),'Vertiefung gesehen: auch diese Falle')});

test('Satz zur Lage vor der ersten Frage des Fallen-Blicks',()=>{
 assert.equal(Kp.lage(G,Kp.stellung(T,'dxc3 Nxc3 d6 Bc4 Bg4 Qb3')),'Wir stehen im Göring-Gambit nach 7. Db3, und Schwarz ist am Zug.');
 assert.equal(Kp.lage(G,Kp.stellung(T,'dxc3 Nxc3 d6 Bc4')),'Wir stehen im Göring-Gambit nach 6. Lc4, und Schwarz ist am Zug.');
 assert.equal(Kp.lage(G,Kp.stellung(T,'dxc3 Nxc3 d6')),'Wir stehen im Göring-Gambit nach 5… d6, und Weiß ist am Zug.')});

// Partie bis zum ersten eigenen Zug, dann „Aufhören“
async function anfang(st,o){const log=[],P=[];let sprung=0;const B={game:new Chess(),set(f){this.game=new Chess(f)},arrows(){},hint(){}};
 const ctx={B,kap:st,tag,say:t=>log.push(t),ask(){},acts(){},line(){},tick(){},alive(){},save(){},talk:{replaceChildren(){}},still:async()=>{},pause:async ms=>{P.push(ms)},sprungEnde:()=>sprung++,
  analyse:async()=>{throw new Error('kein Stockfish nötig')},brich(){},input:()=>Promise.resolve({aus:true})};
 const r=await Kp.spiel(ctx,T,{ich:'w',fallen:G.fallen,...o});return{r,log,P,sprung}}

test('Erste Partie immer Stufe 1 mit Ankündigung, Anfangszüge in Ruhe, in den ersten drei Partien sagt der Coach vorher, was kommt',async()=>{
 let a=await anfang({f:{},s:{}},{stufe:3});assert.equal(a.r.S,1,'Mit Uhr: die erste Partie trotzdem Stufe 1');assert.equal(a.r.aus,true);
 assert.ok(a.log.includes(Kp.SATZ.erste)&&a.log.includes(Kp.SATZ.vorab)&&a.log.includes(Kp.SATZ.vorab_schnell));assert.ok(a.log.includes(Kp.SATZ.du_stellst)||a.log.includes(Kp.SATZ.ich_stelle),'Ankündigung der Falle');
 assert.ok(a.log.indexOf(Kp.SATZ.erste)<a.log.indexOf(Kp.SATZ.vorab),'erst die Ankündigung, dann der Vorab-Satz');assert.ok(a.P.filter(ms=>ms==Kp.VOR_MS).length>=G.start.split(' ').length,'jeder Anfangszug in Ruhe über pause');assert.equal(a.sprung,1,'Vorspulen endet vor dem ersten eigenen Zug');
 const st={f:{},s:{},p:1};a=await anfang(st,{stufe:2});assert.equal(a.r.S,2,'ab der zweiten Partie wie gewählt');assert.ok(!a.log.includes(Kp.SATZ.erste));assert.ok(a.log.includes(Kp.SATZ.vorab),'zweite Partie: noch mit Vorab-Satz');assert.equal(st.p,1,'abgebrochen zählt nicht');
 a=await anfang({f:{},s:{},p:3},{stufe:2});assert.ok(!a.log.includes(Kp.SATZ.vorab),'ab der vierten Partie ohne');
 assert.equal(Kp.partien({f:{},s:{}}),0);assert.equal(Kp.partien({f:{},s:{'pb:s1':[1,tag]}}),3,'wer vorher gespielt hat, gilt als erfahren');assert.equal(Kp.partien({f:{},s:{},n:2}),3);
 assert.ok(Kp.texte(G).includes(Kp.SATZ.vorab)&&Kp.texte(G).includes(Kp.SATZ.frei_einf),'neue Sätze stehen in texte() (Aufnahme als ganze Sätze)')});

// GE.4: Vorstoß-Kapitel gleich behandelt – Einführung aus dem Meisterkurs e-caro-kann, Fallen-Blick nur mit gesehener Erklärung
import {FOLGEN} from '../folgen.js';
const ck=JSON.parse(fs.readFileSync(new URL('../kurse/e-caro-kann.json',import.meta.url))),EV=Kp.einfuehrung(V,ck,Ku),mitV=bis=>({ku:{'e-caro-kann':{bis,r:{}}}});

test('Vorstoß: Einführung aus e-caro-kann bis zum Hebel, fünf bis acht Minuten, Zurückholen und die anderen Varianten unter Vertiefen',()=>{
 assert.equal(V.einfuehrung,'e-caro-kann');assert.ok(EV);const kap=Ku.kapitel(ck),g=kap.find(t=>t.k==V.einfuehrungBis);assert.ok(g&&!g.tiefer,'Grenze ist kein tiefer');
 assert.ok(EV.teile.every(t=>!t.tiefer));assert.ok(EV.min>=5&&EV.min<=8,`Dauer ${EV.min} Minuten`);assert.equal(EV.bis,EV.teile.at(-1).bis);
 const k=EV.teile.map(t=>t.k);for(const t of['Die Antwort auf e4','Der Läufer kommt vor e6 heraus','Weiß tauscht den Läufer','Der Hebel gegen die Kette'])assert.ok(k.includes(t),t);
 assert.ok(k.indexOf('Die Antwort auf e4')<k.indexOf('Der Läufer kommt vor e6 heraus'),'erst die Idee, dann der Vorstoß');
 assert.deepEqual([...EV.teile,...EV.vertiefen].map(t=>t.nr).sort((a,b)=>a-b),kap.map(t=>t.nr),'jedes Kurskapitel genau einmal');
 assert.equal(EV.vertiefen.find(t=>t.nr>EV.bis).k,'Den Bauern zurückholen','das Zurückholen ist das erste Kapitel nach der Einführung');
 for(const t of['Der Abtausch auf d5','Der Läufer nach f4','Der Springer nach f3','Der Läufer nach c4'])assert.ok(EV.vertiefen.some(v=>v.k==t),t);
 const st={f:{},s:{}};assert.deepEqual(Kp.lernweg(V,st,tag,{},EV).naechstes,{art:'einf',ab:1},'großer Knopf: erst die Einführung');
 assert.deepEqual(Kp.vorFrei(V,st,tag,{},EV),{art:'einf',ab:1},'frei spielen erst nach der Einführung');
 assert.equal(Kp.lernweg(V,st,tag,mitV(EV.bis),EV).einf.gesehen,true);assert.equal(Kp.lernweg(V,st,tag,mitV(EV.bis-1),EV).einf.gesehen,false)});

test('Vorstoß: Film der Einführung läuft vom Anfang bis zur Grenze (Teil 10 knüpft an Teil 2 an), danach gesehen',async()=>{const R=Ln.neuerStand(),P=Ku.bilder(EV.film),
  Q=new Map(P.filter(b=>b.frage).map(b=>[b.fen,b.frage.m.replace(/[!?]+$/,'')])),zeilen=new Set;let fen=null;
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line:k=>zeilen.add(k),tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const m=Q.get(fen);return m?Promise.resolve({m:new Chess(fen).move(m)}):new Promise(()=>{})},stelle:nr=>Ln.kursGesehen(R,EV.kurs,nr),tiefer:(nr,v)=>v===undefined?false:undefined};
 const r=await spiele(ctx,EV.film,{ab:1,warte:w});assert.equal(r.fertig,true);assert.equal(R.ku['e-caro-kann'].bis,EV.bis);assert.equal(R.ku['e-caro-kann'].tiefer,undefined);
 assert.ok(EV.teile.every(t=>zeilen.has(t.k)),'jedes Kapitel der Einführung gezeigt');assert.ok(!EV.vertiefen.some(t=>zeilen.has(t.k)),'nichts aus Vertiefen');assert.equal(Kp.einfGesehen(R,EV),true)});

test('Vorstoß: Fallen-Blick zeigt erst die Folge, die das Muster erklärt; Fallen ohne Erklärung bleiben sichtbar',()=>{
 const fid=new Set([...V.folgen.map(f=>f.id),...FOLGEN.map(f=>f.id),...JSON.parse(fs.readFileSync(new URL('../kapitel/vorstoss-folgen.json',import.meta.url))).folgen.map(f=>f.id)]),
  sta=id=>V.stationen.find(q=>q.id==id),fa=q=>V.fallen.filter(f=>q.fallen.includes(f.id)),leer={f:{},s:{}},LE=Kp.lernweg(V,leer,tag,mitV(EV.bis),EV).einf;
 assert.deepEqual(V.fallen.filter(f=>f.erklaert).map(f=>f.id).sort(),['geschenk','gift','jagd','stoss','verpufft','zuweit']);
 for(const f of V.fallen.filter(f=>f.erklaert)){assert.ok(f.erklaert.folge?.length,f.id);const q=V.stationen.find(q=>q.fallen.includes(f.id));
  assert.ok(f.erklaert.folge.some(i=>q.folgen.includes(i)),`${f.id}: eine Folge der eigenen Station erklärt sie`);for(const i of f.erklaert.folge)assert.ok(fid.has(i),i)}
 assert.deepEqual(Kp.blickWahl(sta('s1'),fa(sta('s1')),leer,LE).zeig?.id,'z:zeig-caro-vorstoss','nichts gesehen: zuerst die Folge zu h4 h5');
 assert.deepEqual(Kp.blickWahl(sta('s2'),fa(sta('s2')),leer,LE).zeig?.id,'z:kap-vorstoss-e6');assert.deepEqual(Kp.blickWahl(sta('s4'),fa(sta('s4')),leer,LE).zeig?.id,'z:kap-vorstoss-b2');
 assert.deepEqual(Kp.blickWahl(sta('s1'),fa(sta('s1')),{f:{},s:{'z:film-c-h4':[1,tag]}},LE).fallen.map(f=>f.id),['jagd','zuweit'],'Folge gesehen: beide Fallen');
 assert.deepEqual(Kp.blickWahl(sta('s3'),fa(sta('s3')),leer,LE).fallen.map(f=>f.id),['zufrueh','springer'],'ohne Erklärung wie bisher');
 assert.deepEqual(Kp.blickWahl(sta('s5'),fa(sta('s5')),leer,LE).fallen.map(f=>f.id),['diagonale','fessel']);
 assert.equal(Kp.lage(V,Kp.stellung(Kp.lade(V,JSON.parse(fs.readFileSync(new URL('../kapitel/vorstoss.json',import.meta.url)))),'Nf3 e6')),'Wir stehen im Caro-Kann nach 4… e6, und Weiß ist am Zug.')});
