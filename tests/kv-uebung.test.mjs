// KV.2 Teil 2: „Was machst du, wenn …?“ – Übung mit kapitel/varianten.js und dem gemeinsamen Ablauf baumUebung (kurse-lauf.js), ohne Engine und ohne DOM.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {Chess} from '../chess.js';import {epd} from '../kurse.js';
import * as Kv from '../kapitel/varianten.js';import {baumUebung,baumStand,inhalt,merke} from '../kurse-lauf.js';import * as Ln from '../lernen.js';

const X=JSON.parse(fs.readFileSync(new URL('../kurse/varianten/e-london.json',import.meta.url),'utf8')),V=Kv.auspacken(X);
const zufall=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;
const w=()=>new Promise(r=>setImmediate(r));
const richtig=U=>Kv.tipp(V,{...U,tipp:false});
const gesund=U=>{const e=epd(U.fen),k=V.N[e],s=richtig(U),z=V.fallen.find(f=>f.a=='m'&&f.e==e);return[...(k?.g||[]),...(z?z.o.gesund.map(g=>g.san):[])].find(m=>m!=s&&m!=z?.o.zug)};
// Ein schlechter Zug mit Grund aus X.fehler an dieser Stelle, sonst irgendein nicht gesunder
const falsch=U=>{const e=epd(U.fen),k=V.N[e],gut=new Set([...(k?.g||[]),richtig(U)]),f=Object.keys(V.fe).find(x=>x.startsWith(e+'|'));
 return f?f.split('|')[1]:new Chess(U.fen).moves().find(m=>!gut.has(m))};

// Gedachte Oberfläche: spieler(U, n) liefert den n-ten eigenen Zug (null = nie)
function ctxU(U,stand,{spieler=richtig,urteil=()=>20,widerlege=(f,s)=>{const c=new Chess(f);c.move(s);return[s,c.moves()[0]]}}={}){const o={ges:[],kn:[],sets:[],pfeile:[],gebucht:[],n:0};let fen=U.fen;
 o.ctx={B:{set(f){fen=f;o.sets.push(f)},arrows(a){o.pfeile.push(a)},hint(){},can:null},say:(t,c)=>o.ges.push({t,c,sets:o.sets.length}),acts:l=>(o.kn=l.filter(Boolean)),line(){},tick(){},alive(){},
  talk:{replaceChildren(){}},hush(){},wert(){},stand:()=>stand,tag:1,urteil:(f,s)=>urteil(f,s),widerlege,buche:e=>o.gebucht.push(e),
  input:s=>{assert.equal(s,'w');const m=spieler(U,o.n++);if(m==null)return new Promise(()=>{});return w().then(()=>({m:new Chess(fen).move(m)}))}};
 return o}
const T=o=>o.ges.map(g=>g.t);
const lauf=async(ziel,{stand={},spieler,s=3,tag=1}={})=>{const U=Kv.uebung(V,stand,ziel,{rng:zufall(s)}),o=ctxU(U,stand,{spieler});o.ctx.tag=tag;
 const r=await baumUebung(o.ctx,Kv,V,U,{warte:w});return{r,U,o,stand}};

test('Daten: sechs Antworten, 13 Fallen, Fehler mit Grund, Sätze für die Stimme',()=>{
 assert.equal(V.antworten.length,6);assert.equal(Kv.ziele(V,'falle').length,13);assert.equal(V.ich,'w');
 for(const f of Object.values(V.fe))assert.ok(V.gruende[f.grund],f.grund);
 const t=Kv.texte(X);for(const a of X.antworten)assert.ok(t.includes(a.frage));assert.ok(t.includes(Kv.SATZ.falle));assert.ok(t.every(s=>typeof s=='string'&&s.trim()&&!/\b[NBRQK][a-h]?[1-8]?x?[a-h][1-8]\b/.test(s)),'keine Kurzschrift in gesprochenen Sätzen')});

test('Antwort: eigene Züge ab 1.d4, Frage einmal und vor dem Zug, dann zwei bis vier Folgezüge, gebucht',async()=>{
 for(const a of V.antworten){const{r,U,o,stand}=await lauf(a.id);
  assert.equal(U.vor,0,a.id+' beginnt in der Grundstellung');assert.equal(r.abbruch,false);assert.equal(U.ende,'fertig',a.id);
  const i=o.ges.findIndex(g=>g.t==a.a.frage);assert.ok(i>=0,a.id+': Frage gesagt');assert.equal(o.ges.filter(g=>g.t==a.a.frage).length,1);
  // Gesagt, als das Brett die Stellung vor der Antwort zeigte; der nächste Satz des Bretts ist die Antwort
  const vor=o.sets[o.ges[i].sets-1],nach=o.sets[o.ges[i].sets];assert.equal(epd(vor),a.e);assert.equal(new Chess(vor).move(a.a.san).san,a.a.san);assert.equal(epd(nach),epd(new Chess(vor).move(a.a.san)&&(()=>{const c=new Chess(vor);c.move(a.a.san);return c.fen()})()));
  const nachher=U.zuege.slice(U.zuege.findIndex((z,j)=>z.am=='b'&&z.san==a.a.san&&j==a.pfad.length-1)+1).filter(z=>z.am=='w').length;
  assert.ok(nachher>=2&&nachher<=4,a.id+': '+nachher+' Folgezüge');
  assert.equal(r.ergebnis.ziel.id,a.id);assert.equal(r.ergebnis.ziel.ok,true);assert.equal(stand.ku['e-london'].v[a.id].r,1);
  assert.ok(T(o).includes(Kv.SATZ.los));assert.ok(T(o).some(t=>t.endsWith(Kv.SATZ.ende)))}});

test('Jede Falle an jedem Ort ist spielbar (auch außerhalb des Baums) und wird mit richtigen Zügen gebucht',async()=>{
 for(const f of V.fallen){const stand={},U=Kv.uebung(V,stand,f.id,{rng:()=>f.ort/f.falle.orte.length+1e-9});assert.equal(U.ort,f.ort);
  const o=ctxU(U,stand),r=await baumUebung(o.ctx,Kv,V,U,{warte:w});
  assert.equal(U.ende,'fertig',f.id+'|'+f.ort);assert.ok(U.ab!=null,'Ziel erreicht: '+f.id);assert.equal(r.ergebnis.ziel?.ok,true,f.id);
  const eigen=U.zuege.filter(z=>z.am=='w').length;assert.ok(eigen>=2&&eigen<=Kv.VOR+Kv.NACH,f.id+': '+eigen+' eigene Züge');
  // Ausweichen: der Köder kommt nie aufs Brett; Bestrafen: die Gegenseite spielt den Köder
  const weg=U.zuege.map(z=>z.san),c=new Chess(f.pfad.at(-1).fen);c.move(f.o.zug);if(f.a=='m')assert.ok(!o.sets.some(s=>epd(s)==epd(c.fen())),f.id+': Köder nie auf dem Brett');
  if(f.a=='s')assert.ok(weg.includes(f.o.zug),f.id+': Köder gespielt');
  assert.ok(T(o).includes(f.o.text),f.id+': Erklärung nach dem richtigen Zug')}});

test('Belegter Fehler: Grund aus X.gruende und Widerlegung aus X.fehler',()=>{const U=Kv.uebung(V,{},'db6',{rng:zufall()});
 for(const m of['d4','Nf6','Bf4','c5'])(new Chess(U.fen).turn()=='w'?Kv.zug(V,U,m):Kv.schwarz(V,U));
 const r=Kv.zug(V,U,'Nf3');assert.equal(r.art,'fehler');assert.equal(r.grund,X.gruende.stellung);assert.equal(r.widerlegung[0],'Nf3');assert.ok(r.widerlegung.length>3);assert.equal(r.nochmal,true)});

test('Gleich guter Zug gilt, weiter geht es mit dem Zug des Kurses',async()=>{const a=V.ziel('c5');
 const{r,U,o}=await lauf('c5',{spieler:(U,n)=>n==1?(gesund(U)||richtig(U)):richtig(U)});
 const auch=o.ges.find(g=>g.t.startsWith(Kv.SATZ.auch));assert.ok(auch,'„Auch ein guter Zug“');assert.ok(o.pfeile.some(p=>p[0][2]=='#15781b'),'Zug des Kurses mit grünem Pfeil');
 assert.ok(U.zuege.some(z=>z.san==a.a.san&&z.am=='b'),'Antwort kommt trotzdem');assert.equal(r.ergebnis.ziel.ok,true)});

test('Fehler nach der Antwort: Grund und Widerlegung, dieselbe Stelle noch einmal, Ziel nicht geschafft',async()=>{const a=V.ziel('db6');let k=-1;
 const{r,U,o,stand}=await lauf('db6',{spieler:(U,n)=>{if(U.ab!=null&&k<0){k=n;return falsch(U)}return richtig(U)}});
 const g=o.ges.find(g=>g.t.startsWith(Kv.SATZ.fehler)||g.t.startsWith(Kv.SATZ.falle));assert.ok(g,'Fehler gesagt');assert.ok(g.t.endsWith(Kv.SATZ.nochmal));
 assert.ok(o.pfeile.some(p=>p[0][2]=='#d62b1f'),'Widerlegung mit roten Pfeilen');assert.equal(U.fehler.size,1);
 assert.equal(r.ergebnis.ziel.ok,false);assert.equal(stand.ku['e-london'].v.db6.r,0);assert.ok(T(o).some(t=>t.endsWith(Kv.SATZ.ende_fehler)))});

test('Falle ausweichen: Köder → Falle, Grund ohne Lösung, nochmal; zweimal falsch → Zug gezeigt und Erklärung',async()=>{const f=V.fallen.find(f=>f.id=='springer-c2');
 const{r,U,o}=await lauf('springer-c2',{spieler:U=>epd(U.fen)==f.e?f.o.zug:richtig(U)});
 const t=T(o),i=t.findIndex(s=>s.startsWith(Kv.SATZ.falle));assert.ok(i>=0);assert.ok(t[i].endsWith(Kv.SATZ.nochmal));assert.ok(!t.slice(i,i+2).includes(f.o.text),'erst kein „Richtig ist …“');
 assert.ok(t.some(s=>s.startsWith(Kv.SATZ.falle)&&s.endsWith(Kv.SATZ.zeige)),'beim zweiten Mal gezeigt');assert.ok(t.includes(f.o.text),'dann die Erklärung');
 assert.equal(r.ergebnis.ziel.ok,false);assert.ok(!U.zuege.some(z=>z.san==f.o.zug&&z.am=='w'),'Köder nie gespielt')});

test('Falle bestrafen: verpasste Strafe → „Hier war die Strafe drin“ und das Muster, nochmal; gelungen → Erklärung',async()=>{const f=V.fallen.find(f=>f.id=='e5-zu-frueh'&&f.ort==0);let einmal=true;
 const{r,o}=await lauf(f.id,{s:1,spieler:U=>{if(U.ab!=null&&U.eigene==U.ab&&einmal){einmal=false;return falsch(U)}return richtig(U)}});
 const t=T(o),i=t.findIndex(s=>s.startsWith(Kv.SATZ.strafe));assert.ok(t[i].endsWith(Kv.SATZ.nochmal));assert.equal(t[i+1],f.falle.muster,'erst nur das Muster');
 assert.ok(!t.slice(0,i+2).includes(f.falle.strafe)&&!o.pfeile.some(p=>p[0][2]=='#d62b1f'),'keine Lösung vor dem zweiten Versuch');assert.ok(t.includes(f.o.text),'nach der Strafe die Erklärung');
 assert.equal(r.ergebnis.ziel.ok,false);
 const z=await lauf(f.id,{s:1,spieler:U=>U.ab!=null&&U.eigene==U.ab?falsch(U):richtig(U)}),t2=T(z.o);
 assert.ok(t2.some(s=>s.startsWith(Kv.SATZ.strafe)&&s.endsWith(Kv.SATZ.zeige)));assert.ok(t2.includes(f.falle.strafe),'beim zweiten Mal die Strafe in Worten')});

test('Zug außerhalb des Baums: Engine urteilt; ohne Urteil dieselbe Stelle',async()=>{const f=V.fallen.find(f=>f.id=='griechisches-geschenk');
 const U=Kv.uebung(V,{},f.id,{rng:()=>0});assert.ok(U.vor>0,'beginnt mitten in der Partie');assert.ok(!V.N[epd(U.fen)]);
 const c=new Chess(U.fen);if(c.turn()=='b')c.move(U.leit.get(epd(c.fen())));const e=epd(c.fen()),soll=U.leit.get(e),anders=c.moves().find(m=>m!=soll);
 const U2={...U,fen:c.fen(),fehler:new Set,fehlerAb:[]};assert.equal(Kv.zug(V,U2,anders).art,'engine');
 assert.equal(Kv.zug(V,U2,anders,{verlust:2}).art,'auch');assert.equal(epd(U2.fen)!=e,true);
 const{o}=await lauf(f.id,{spieler:(U,n)=>n==0?new Chess(U.fen).moves().find(m=>m!=richtig(U)):richtig(U)});assert.ok(T(o).includes('Ich bewerte die Stellung.'))});

test('Sitzt erst nach dreimal richtig an zwei Tagen; ein Fehler setzt zurück',()=>{const st={};
 for(const t of[1,1,1])Kv.buche(st,'e-london','ld6',true,t);assert.equal(Kv.wert(st.ku['e-london'].v.ld6),1,'drei an einem Tag reichen nicht');
 Kv.buche(st,'e-london','ld6',true,2);assert.equal(Kv.wert(st.ku['e-london'].v.ld6),2);
 Kv.buche(st,'e-london','ld6',false,3);assert.equal(Kv.wert(st.ku['e-london'].v.ld6),1);assert.equal(st.ku['e-london'].v.ld6.r,0)});

test('Reihenfolge gemischt, Schwaches öfter, dasselbe nicht zweimal hintereinander, Auswahl nach Art',()=>{const st={},rng=zufall(11),n={};
 Kv.buche(st,'e-london','g6',false,1);for(const id of['ld6','c5','lf5'])for(const t of[1,2,2,3])Kv.buche(st,'e-london',id,true,t);
 let vor=null;const L=[];for(let i=0;i<3000;i++){const z=Kv.naechstes(V,st,4,{art:'antwort',rng,ohne:vor});assert.equal(z.art,'antwort');assert.notEqual(z.id,vor);n[z.id]=(n[z.id]||0)+1;L.push(z.id);vor=z.id}
 assert.ok(n.g6>n.db6&&n.db6>n.ld6,JSON.stringify(n));assert.ok(new Set(L.slice(0,12)).size>=3,'gemischt');
 for(let i=0;i<50;i++)assert.equal(Kv.naechstes(V,st,4,{art:'falle',rng}).art,'falle');
 assert.equal(st.ku['e-london'].bis,0,'Üben verändert „gesehen bis“ nicht')});

test('Lesen legt keinen Kursstand an; Tipp und Abbruch zählen nicht',async()=>{const stand={};Kv.naechstes(V,stand,1);Kv.bericht(V,stand,1);assert.deepEqual(stand,{});
 const U=Kv.uebung(V,stand,'ld6',{rng:zufall()}),o=ctxU(U,stand,{spieler:()=>null}),p=baumUebung(o.ctx,Kv,V,U,{warte:w});
 for(let i=0;i<40&&!o.kn.some(k=>k[0]==Kv.SATZ.ueberspringen);i++)await w();o.kn.find(k=>k[0]==Kv.SATZ.ueberspringen)[1]();const r=await p;
 assert.equal(r.abbruch,true);assert.equal(r.ergebnis,null);assert.deepEqual(stand,{});
 const U2=Kv.uebung(V,stand,'ld6',{rng:zufall()});Kv.tipp(V,U2);U2.ende='fertig';U2.ab=0;U2.eigene=2;assert.deepEqual(Kv.bewerte(V,stand,U2,1),{})});

test('Karte am Ende: was sitzt, was fehlt, Antworten und Fallen einzeln',async()=>{const stand={};for(const t of[1,1,2])Kv.buche(stand,'e-london','c5',true,t);Kv.buche(stand,'e-london','springer-c2',false,1);
 const R=Kv.bericht(V,stand,2);assert.equal(R.aeste.sitzt,1);assert.equal(R.aeste.arbeit,0);assert.equal(R.aeste.von,6);
 assert.match(R.fehlt,/5 von 6 Antworten und 13 von 13 Fallen/);assert.equal(R.fallen.find(f=>f.titel=='Der Springer auf c2').stand,1);
 assert.equal(R.liste.find(a=>a.text=='1.d4 d5 2.Lf4 c5').stand,2);
 const h=baumStand(R,Kv.STAND);assert.ok(h.includes('Antworten: 1 sitzen'));assert.ok(h.includes('<summary>Antworten</summary>'));assert.ok(h.includes('Der Springer auf c2 (ausweichen)'));
 assert.ok(h.includes(Kv.REGEL))});

// KV.2 Teil 3: Einstieg im Inhalt (KV.1), Widerlegung der Engine als SAN, Kurskarte bleibt ohne gesehenen Schritt „nicht begonnen“
const kurs=id=>JSON.parse(fs.readFileSync(new URL(`../kurse/${id}.json`,import.meta.url),'utf8')),app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
test('KV.2 Einstieg: „Varianten abfragen“ und „Fallen vermeiden“ nur für Kurse mit Variantendaten',()=>{
 assert.deepEqual(inhalt(kurs('e-london')).abfragen.map(v=>[v.art,v.titel]),[['antwort','Varianten abfragen'],['falle','Fallen vermeiden']]);
 assert.deepEqual(inhalt(kurs('e-goering')).abfragen,inhalt(kurs('e-london')).abfragen,'KV.3: Göring an derselben Stelle');assert.deepEqual(inhalt(kurs('e-italienisch')).abfragen,[]);
 for(const id of ['e-london'])assert.ok(fs.existsSync(new URL(`../kurse/varianten/${id}.json`,import.meta.url)),id);
 assert.match(app,/data-kvv="\$\{v\.art\}"/);assert.match(app,/\[data-kvv\]'\)\.forEach\(x=>x\.onclick=\(\)=>zu\(\{kv:x\.dataset\.kvv\}\)\)/);
 assert.match(app,/if\(\(w\?\.ueben!=null\|\|w\?\.kv\)&&h\?\.stopp\(w\)\)return;/,'im Film beendet die Abfrage den Film');
 assert.match(app,/kx=r\.ziel\?\.kv\|\|null\}/);assert.match(app,/if\(kx\)\{if\(await kvAb\(kx\)=='x'\)return tab\('lessons'\);wahl=await kvInhalt\(K,Kl,id,\{vorn:vorn\(\)\}\)/);
 assert.match(app,/zn=g\.Kv\.naechstes\(g\.V,gst\(\),Ln\.tag\(\),\{art,ohne:z\.id\}\)/,'nicht zweimal dasselbe hintereinander');
 assert.match(app,/for\(let z=g\.Kv\.naechstes\(g\.V,gst\(\),Ln\.tag\(\),\{art\}\),zn;z;z=zn\)/,'„Nächste“ spielt das vorab gewählte Ziel');
 assert.match(app,/Kl\.baumUebung\(\{[^\n]*urteil:kursVerlust,widerlege:[^\n]*g\.Kv\.widerlegung\(f,s,x\?\.pv\)\},buche:\(\)=>save\(\)\},g\.Kv,g\.V,g\.Kv\.uebung\(g\.V,gst\(\),z\)\)/);
 assert.match(app,/karte\(g\.Kv\.bericht\(g\.V,gst\(\),Ln\.tag\(\),\{naechst:zn\}\)\)/);assert.match(app,/Kl\.baumStand\(R,\(g\.Kv\|\|g\.m\)\.STAND\)/);
 assert.match(app,/if\(!g\)\{[^\n]*say\('Die Varianten sind noch nicht geladen\./,'ohne Daten ein Satz statt Hängen')});
test('KV.2 Widerlegung der Engine: UCI-Hauptvariante nach dem Zug als SAN ab der Stellung davor',()=>{const f=new Chess().fen();
 assert.deepEqual(Kv.widerlegung(f,'f3',['e7e5','g2g4','d8h4','a2a3','a7a6']),['f3','e5','g4','Qh4#'],'nach dem Matt endet die Folge');
 assert.deepEqual(Kv.widerlegung(f,'d4',['d7d5','c2c4','e7e6','b1c3','g8f6','c1g5']),['d4','d5','c4','e6','Nc3'],'höchstens vier Züge');
 assert.deepEqual(Kv.widerlegung(f,'e4',['e7e8q']),null,'regelwidrige Variante: nichts');assert.equal(Kv.widerlegung(f,'e4',[]),null);
 const p='8/P7/8/8/8/8/8/k6K w - - 0 1';assert.deepEqual(Kv.widerlegung(p,'Kg2',['a1b2','a7a8q']),['Kg2','Kb2','a8=Q'])});
test('KV.2 Kurskarte: Abfrage und Stern legen stand.ku an, der Kurs gilt trotzdem nicht als begonnen',()=>{const st={};
 Kv.buche(st,'e-london','db6',true,100);merke(st,'e-goering',3,true);
 for(const id of ['e-london','e-goering']){const s=Ln.kursStand(st,id,{anzahl:50});assert.deepEqual([s.bis,s.beantwortet],[0,0],id)}
 assert.match(app,/const s0=LZ&&Ln\.kursStand\(LZ,e\.id,\{anzahl:e\.schritte\|\|null\}\),s=s0&&\(s0\.bis>0\|\|s0\.beantwortet\)\?s0:null,/)});
test('KV.2 Karte: „Als Nächstes“ nennt das Ziel, das „Nächste“ bringt (Antwort oder Falle)',()=>{const st={},r=zufall(3);Kv.buche(st,'e-london','c5',true,100);
 for(let i=0;i<20;i++){const a=Kv.naechstes(V,st,100,{art:'antwort',ohne:'c5',rng:r});assert.notEqual(a.id,'c5');assert.equal(Kv.bericht(V,st,100,{naechst:a}).naechstes,`Als Nächstes: ${a.a.frage}`);
  const f=Kv.naechstes(V,st,100,{art:'falle',rng:r});assert.equal(f.art,'falle');const t=Kv.bericht(V,st,100,{naechst:f}).naechstes;
  assert.ok(t.includes(`„${f.falle.titel}“`)&&t.includes(Kv.ART[f.a]),t)}
 assert.equal(Kv.bericht(V,st,100).naechstes,Kv.bericht(V,st,100,{naechst:null}).naechstes,'ohne naechst wie bisher')});
