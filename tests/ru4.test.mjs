// RU.4 Sparring, Kofferpacken und Zugkarten des Repertoires: Tipp in Stufen (Merkmal, Figur, Zug), Verwechslung nach falschem Zug
// (Zug einer Verwandten: Unterschied und Grund), kurzer Unterschied nach dem richtigen Zug (einmal je Stellung und Tag, ohne Bestätigung).
// unterschied.js (hilfe, verwechslung, kurzUnterschied, kurzFaellig), baum.js (ruHilfe, baumSparring), kette.js (zugSpielen), app.js (zugKarte)
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ln from '../lernen.js';import * as Bm from '../baum.js';import * as K from '../kette.js';import * as Ur from '../unterschied.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));const datei=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const R=lies('repertoire.json'),D=lies('unterschied.json'),LD=lies('linien.json'),idx=K.index(LD);
const BW=Bm.baum(R,'weiss'),BS=Bm.baum(R,'schwarz'),RB={w:BW,b:BS};
const PFLICHT='d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 Qe7';
const nach=s=>{const c=new Chess;for(const x of s.split(' '))c.move(x);return c.fen()};
const san=(fen,zt)=>new Chess(fen).move({from:zt.slice(0,2),to:zt.slice(2,4),promotion:zt[4]}).san;
// erste Stellung (in Baumreihenfolge) mit einer Verwandten, deren Zug hier spielbar ist und hier nicht „auch“ geht
function verwechselbar(B,{folge=false}={}){for(const s of Ur.stellungen(B).liste){const H=Ur.hilfe(D,B,s.fen,s.zug);
  const v=H?.verwandte.find(v=>v.legalHier&&v.dortHier&&v.dortHier.art!='auch'&&(!folge||v.dortHier.folge));if(v)return{s,H,v,zug:san(s.fen,v.zt)}}return null}
// Attrappe der Oberfläche: say/ask mit allen Argumenten, Brett mit set/hint/arrows, acts merkt die Knöpfe
function attrappe(o={}){const log=[],brett=[],wo=[];let knoepfe=[];
 const Br={fen:null,can:null,set(f,x){this.fen=f;brett.push(['set',f])},hint(q){brett.push(['hint',[].concat(q)])},arrows(l){brett.push(['pfeil',l])}};
 const ctx={B:Br,de:s=>s,pause:async()=>{},alive(){},bar(){},line(){},save(){},stand:Ln.neuerStand(),kat:{nach:{zug:[]},karten:new Map},
  say:(...a)=>{log.push(['say',...a]);wo.push([a[0],Ur.epd(Br.fen||'8/8/8/8/8/8/8/8 w - -')])},ask:(...a)=>log.push(['ask',...a]),acts:l=>{knoepfe=l||[]},hint:q=>brett.push(['hint',[].concat(q)]),
  talk:{innerHTML:'',querySelectorAll:()=>[],querySelector:()=>null},choose:async l=>l[0][1],...o};
 // kurz(): Stellungen (EPD), in denen der kurze Unterschied gesagt wurde
 return{ctx,log,brett,knopf:t=>knoepfe.find(k=>k[0]==t),gesagt:()=>log.filter(x=>x[0]=='say').map(x=>x[1]),kurz:()=>wo.filter(x=>/^Ähnliche Stellung, dort spielst du: /.test(x[0])).map(x=>x[1])}}

test('Tipp in Stufen: erst das Merkmal mit der Frage, dann die Figur, dann der Zug (Pflichtfall)',()=>{const fen=nach(PFLICHT),H=Ur.hilfe(D,BW,fen,'Ne5');
 assert.equal(H.soll,'Ne5');assert.deepEqual(H.stufen.map(x=>x.art),['merkmal','figur','zug']);
 assert.deepEqual(H.stufen[0].saetze,[Ur.UEBUNG.tipp,H.merkmal]);assert.ok(!H.merkmal.includes('Ne5')&&!H.merkmal.includes('Se5'),'Merkmal verrät den Zug nicht');
 assert.deepEqual(H.stufen[1].felder,['f3']);assert.deepEqual(H.stufen[2].pfeil,['f3','e5']);assert.equal(H.stufen[2].saetze[0],'Gesucht ist: Ne5.');
 assert.equal(Ur.hilfe(D,BW,fen,'a3'),null,'anderer Zug als im Repertoire: keine Hilfe');assert.equal(Ur.hilfe(D,BW,new Chess().fen().replace(' w ',' b '),null),null,'Stellung nicht im Baum');
 assert.equal(Ur.hilfe(null,BW,fen),null,'ohne unterschied.json keine Hilfe')});

test('Tipp in Stufen: für jede Stellung beider Farben gibt es Figur und Zug; die Figur steht auf dem Startfeld des Repertoire-Zugs',()=>{
 for(const B of [BW,BS]){let n=0,mk=0;for(const s of Ur.stellungen(B).liste.filter((_,i)=>i%7==0)){const H=Ur.hilfe(D,B,s.fen,s.zug);assert.ok(H,s.id);n++;
  const m=new Chess(s.fen).move(s.zug),st=H.stufen;if(st[0].art=='merkmal')mk++;assert.deepEqual(st.at(-2).felder,[m.from]);assert.deepEqual(st.at(-1).pfeil,[m.from,m.to]);
  assert.equal(new Chess(s.fen).get(m.from).color,s.fen.split(' ')[1])}
  assert.ok(mk/n>.9,`${B.farbe}: Merkmal in ${mk} von ${n}`)}});

test('Verwechslung: Zug einer Verwandten wird benannt, mit Unterschied (Figuren stehen wirklich dort) und Grund; andere Züge nicht',()=>{
 for(const B of [BW,BS]){const x=verwechselbar(B);assert.ok(x,B.farbe);const {s,H,v,zug}=x,V=Ur.verwechslung(H,s.fen,zug);
  assert.equal(V.art,'verwandte');assert.equal(V.id,v.id);assert.equal(V.saetze[0],`${zug} ist der Zug aus einer ähnlichen Stellung.`);
  const U=v.unterschied.slice(0,2);assert.deepEqual(V.saetze.slice(1,1+U.length),U.map(u=>u.text));assert.equal(V.saetze[1+U.length],v.dortHier.saetze[0]);
  const c=new Chess(s.fen);for(const u of U)if(u.hier)assert.ok(c.get(u.hier),`${u.text}: auf ${u.hier} steht eine Figur`);
  for(const t of V.saetze)assert.ok(t.length<=Ur.GRUND.SATZ_MAX);
  assert.equal(Ur.verwechslung(H,s.fen,H.soll),null,'richtiger Zug ist keine Verwechslung');
  const fremd=new Chess(s.fen).moves().find(m=>!H.verwandte.some(w=>w.legalHier&&san(s.fen,w.zt)==m)&&m!=H.soll);assert.equal(Ur.verwechslung(H,s.fen,fremd),null,'kein Zug einer Verwandten: wie bisher erklaere')}});

test('Kurzer Unterschied nach dem richtigen Zug: Satz mit dem Zug der Verwandten und der Unterschied; einmal je Stellung und Tag',()=>{
 const H=Ur.hilfe(D,BW,nach(PFLICHT),'Ne5'),k=Ur.kurzUnterschied(H),v=H.verwandte.find(v=>v.unterschied.length);
 assert.deepEqual(k,[`Ähnliche Stellung, dort spielst du: ${v.zug}.`,v.unterschied[0].text]);assert.equal(Ur.kurzUnterschied(null),null);
 const st=Ln.neuerStand();assert.equal(Ur.kurzFaellig(st,'weiss x',100),true);assert.equal(Ur.kurzFaellig(st,'weiss x',100),false,'zweimal am selben Tag');
 assert.equal(Ur.kurzFaellig(st,'weiss y',100),true,'andere Stellung');assert.equal(Ur.kurzFaellig(st,'weiss x',101),true,'nächster Tag');assert.deepEqual(st.ru,{d:101,s:['weiss x']})});

// Sparring: der Gegner spielt nach dem Baum; input spielt in der ersten verwechselbaren Stellung den Zug der Verwandten, sonst richtig
async function sparring(B,{seed,tipps=0,vorher=null}){const A=attrappe({ru:D});if(vorher)A.ctx.stand=vorher;let verw=null,tipp=[];
 A.ctx.input=async()=>{const fen=A.ctx.B.fen,H=Ur.hilfe(D,B,fen);if(!tipp.length)for(let i=0;i<tipps;i++)tipp.push(A.knopf('Tipp')[1]());
  const v=!verw&&H?.verwandte.find(v=>v.legalHier&&v.dortHier&&v.dortHier.art!='auch');if(v){verw={fen,zug:san(fen,v.zt),H};return{m:new Chess(fen).move(verw.zug)}}
  const id=Ur.knotenVon(B,fen);return{m:new Chess(fen).move(id?B.K[id].e.m:new Chess(fen).moves()[0])}};
 const r=await Bm.baumSparring(A.ctx,B,{rng:Ln.rng?.(seed)||(()=>((seed=seed*16807%2147483647)/2147483647)),zweig:'haupt'});return{A,r,verw,tipp}}

test('Sparring: Tipp in Stufen, Verwechslung mit Unterschied und Grund, kurzer Unterschied einmal je Stellung und Tag',async()=>{
 const {A,verw,tipp}=await sparring(BW,{seed:7,tipps:3});assert.ok(verw,'eine verwechselbare Stellung kam vor');const s=A.gesagt();
 assert.deepEqual(tipp,['merkmal','figur','zug']);assert.ok(s.includes(Ur.UEBUNG.tipp));assert.ok(A.brett.some(x=>x[0]=='pfeil'),'dritte Stufe zeigt den Zug');
 const V=Ur.verwechslung(verw.H,verw.fen,verw.zug);for(const t of V.saetze)assert.ok(s.includes(t),'Verwechslung: '+t);
 const i=s.indexOf(V.saetze[0]),g=s.findIndex(t=>/^Gesucht war:? /.test(t));assert.ok(i>=0&&g>i,'zuerst die Verwechslung, dann der gesuchte Zug');
 assert.ok(A.brett.some(x=>x[0]=='hint'&&V.felder.every(f=>x[1].includes(f))),'Felder des Unterschieds markiert');
 const kurz=A.kurz();assert.ok(kurz.length>=1,'kurzer Unterschied nach richtigen Zügen');assert.equal(new Set(kurz).size,kurz.length,'jede Stellung höchstens einmal');
 assert.deepEqual(A.ctx.stand.ru.s,kurz.map(e=>'weiss '+e),'Merker im Lernstand je Stellung');
 const B2=await sparring(BW,{seed:7,vorher:A.ctx.stand});assert.ok(!B2.A.kurz().some(e=>kurz.includes(e)),'am selben Tag nicht noch einmal')});

test('Sparring ohne unterschied.json: Tipp zeigt wie bisher die Figur, keine neuen Sätze',async()=>{const A=attrappe();let t=null;
 A.ctx.input=async()=>{t??=A.knopf('Tipp')[1]();const fen=A.ctx.B.fen,id=Ur.knotenVon(BW,fen);return{m:new Chess(fen).move(BW.K[id].e.m)}};
 await Bm.baumSparring(A.ctx,BW,{rng:()=>.3,zweig:'haupt'});assert.equal(t,null);assert.ok(A.brett.some(x=>x[0]=='hint'));
 assert.ok(!A.gesagt().some(t=>t==Ur.UEBUNG.tipp||/^Ähnliche Stellung/.test(t)))});

test('Sparring Schwarz: Verwechslung wird benannt',async()=>{let x=null;for(let seed=1;seed<=30&&!x;seed++){const r=await sparring(BS,{seed});if(r.verw)x=r}
 assert.ok(x,'eine verwechselbare Stellung mit Schwarz');const V=Ur.verwechslung(x.verw.H,x.verw.fen,x.verw.zug);assert.ok(x.A.gesagt().includes(V.saetze[0]))});

// Kofferpacken: Linie aus linien.json, deren Stellung im Baum steht und eine Verwandte mit spielbarem Zug hat
function kofferFall(){for(const S of LD.systeme)for(const L of S.linien){const a=K.auf(idx,L.id),B=RB[a.seite];
  for(let p=0;p<Math.min(a.zuege.length,16);p++){if(!a.eigen[p])continue;const H=Ur.hilfe(D,B,a.fen[p],a.zuege[p]);const v=H?.verwandte.find(v=>v.legalHier&&v.dortHier&&v.dortHier.art!='auch');
   if(v)return{id:L.id,a,p,H,zug:san(a.fen[p],v.zt)}}}return null}

test('Kofferpacken: Tipp in Stufen, Verwechslung vor „Gesucht war“, kurzer Unterschied nach dem richtigen Zug',async()=>{const F=kofferFall();assert.ok(F,'Linie mit verwechselbarer Stellung');
 const {a,p}=F,n=K.zugNr(p),A=attrappe({ru:D,rb:RB,idx});let falsch=0,tipp=[];
 A.ctx.input=async()=>{const i=a.fen.indexOf(A.ctx.B.fen);if(i==p&&!falsch++){for(let j=0;j<3;j++)tipp.push(A.knopf('Tipp')[1]());return{m:new Chess(a.fen[i]).move(F.zug)}}return{m:new Chess(a.fen[i]).move(a.zuege[i])}};
 const r=await K.fehlerRunde(A.ctx,F.id,{tiefe:Math.max(1,n-1)});assert.equal(r.fehler,1);const s=A.gesagt();
 assert.deepEqual(tipp.filter(Boolean),F.H.stufen.map(x=>x.art));
 const V=Ur.verwechslung(F.H,a.fen[p],F.zug);for(const t of V.saetze)assert.ok(s.includes(t),'Verwechslung: '+t);
 assert.ok(s.indexOf(V.saetze[0])<s.findIndex(t=>/^Gesucht war:? /.test(t)));
 const kurz=A.kurz();assert.ok(kurz.length>=1);assert.equal(new Set(kurz).size,kurz.length,'je Stellung einmal am Tag, auch wenn die Züge nach dem Fehler wiederholt werden')});

test('Kofferpacken ohne unterschied.json: wie bisher (fehlerRunde-Attrappe aus kette.test.mjs)',async()=>{const F=kofferFall(),{a,p}=F,A=attrappe({idx});let falsch=0;
 A.ctx.input=async()=>{const i=a.fen.indexOf(A.ctx.B.fen);if(i==p&&!falsch++)return{m:{san:F.zug}};return{m:{san:a.zuege[i]}}};
 await K.fehlerRunde(A.ctx,F.id,{tiefe:Math.max(1,K.zugNr(p)-1)});assert.ok(!A.gesagt().some(t=>/ähnlichen Stellung|^Ähnliche/.test(t)))});

test('Zugkarten (app.js): Repertoire-Stellung über ruKarte, Tipp über ruHilfe, Verwechslung vor der Engine, kurzer Unterschied nach dem richtigen Zug',()=>{const a=datei('app.js');
 assert.ok(!/import \* as Ur from/.test(a),'unterschied.js erst bei Bedarf');assert.match(a,/Ur\?\?=await import\('\.\/unterschied\.js'\)/);
 const sw=datei('sw.js');for(const f of ['unterschied.js','unterschied.json','widerlegung.js','begleiter.js'])assert.ok(sw.includes(`'${f}'`),'offline: '+f);
 assert.match(a,/ruHol=async\(\)=>\{try\{Ur\?\?=await import\('\.\/unterschied\.js'\)\}catch\{return null\}const U=await need\('unterschied','unterschied\.json',null\)/);
 assert.match(a,/const R=typeof ruKarte=='function'\?await ruKarte\(k\):null/);assert.match(a,/\['Tipp',\(\)=>\{tipp=true;if\(R\)R\.tipp\(\);else B\.hint/);
 assert.match(a,/const ruKarte=async k=>\{[^\n]*Ur\.hilfe\(U,T,k\.fen,k\.soll\)/);assert.match(a,/falsch:m=>hf\.falsch\(m,\{spielen:false\}\),richtig:\(\)=>hf\.richtig\(LZ,f\+' '\+Ur\.epd\(k\.fen\)\)/);
 assert.match(a,/const V=R&&!r\.text\?await R\.falsch\(m\):null/);assert.match(a,/const nw=!r\.text&&!V&&/,'Verwechslung vor warum.json und Engine');
 assert.match(a,/if\(R\)\{await R\.richtig\(\);lebt\(\)\}break\}/);
 assert.match(a,/ru:D\.unterschied\|\|null,rb:D\.unterschied\?\{w:BM\.weiss\|\|RUB\.weiss,b:BM\.schwarz\|\|RUB\.schwarz\}:null/,'ctxK: Kofferpacken');
 assert.match(a,/function koffer\(g\)\{start\('Kofferpacken',async\(\)=>\{const lebt=alive;await lernen\(\);await lwert\(\);await ruHol\(\)/);
 assert.match(a,/else if\(w\.modus=='sparring'\)\{await ruHol\(\);lebt\(\);await Bm\.baumSparring/);
 // offline ohne warum.js (nicht in sw.js, TE.10) scheitert der Import: dann wie bisher, die Übung läuft weiter
 assert.match(datei('kette.js'),/import\('\.\/baum\.js'\)\]\)\.catch\(\(\)=>\[null,null\]\)/);assert.match(datei('baum.js'),/Ur=D\?await import\('\.\/unterschied\.js'\)\.catch\(\(\)=>null\):null/);
 for(const n of new Set([...a.matchAll(/\bUr\.(\w+)/g)].map(m=>m[1])))assert.ok(n in Ur,'Ur.'+n)});

test('ruHilfe ohne DOM: Zugkarte mit Verwechslung spricht die Sätze, spielt die Folge nur auf Wunsch',async()=>{const x=verwechselbar(BW,{folge:true});assert.ok(x);
 const A=attrappe(),hf=Bm.ruHilfe(A.ctx,Ur,x.H,{side:'w',fen:x.s.fen}),m=new Chess(x.s.fen).move(x.zug);
 const V=await hf.falsch(m,{spielen:false});assert.equal(V.art,'verwandte');assert.ok(!A.brett.some(b=>b[0]=='set'),'ohne Folge auf dem Brett');
 const B=attrappe(),hf2=Bm.ruHilfe(B.ctx,Ur,x.H,{side:'w',fen:x.s.fen});await hf2.falsch(m);assert.ok(B.brett.filter(b=>b[0]=='set').length>=1,'Folge gespielt');
 if(V.ergebnis)assert.ok(B.gesagt().includes(V.ergebnis));
 const C=attrappe(),hf3=Bm.ruHilfe(C.ctx,Ur,x.H,{side:'w',fen:x.s.fen});assert.equal(await hf3.richtig(C.ctx.stand,'k'),true);assert.equal(await hf3.richtig(C.ctx.stand,'k'),false);
 assert.equal(C.log.filter(l=>l[0]=='say').length,2,'kurzer Unterschied: zwei Sätze, keine Knöpfe')});
