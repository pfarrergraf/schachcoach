// RU.5 Zwillinge üben: Verwechslungen als Paar im Lernstand (baum.js zwMerken/zwDurchgang/zwOffen/zwHeuteItems), Kandidaten ohne
// eigene Verwechslung und Gruppen (unterschied.js zwKandidaten/zwGruppe/zwUnterschied), Übung (baum.js zwillingLauf/zwillingWahl),
// Einstieg in „Mein Repertoire“ und Baustein in „Heute“ (app.js)
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ln from '../lernen.js';import * as Bm from '../baum.js';import * as Ur from '../unterschied.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));const datei=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const R=lies('repertoire.json'),D=lies('unterschied.json'),BW=Bm.baum(R,'weiss'),BS=Bm.baum(R,'schwarz');
const TAG=864e5,T0=Date.UTC(2026,11,1,12);
const san=(fen,zt)=>new Chess(fen).move({from:zt.slice(0,2),to:zt.slice(2,4),promotion:zt[4]}).san;
function attrappe(o={}){const log=[],brett=[];let knoepfe=[];
 const Br={fen:null,can:null,set(f){this.fen=f;brett.push(['set',f])},hint(q){brett.push(['hint',[].concat(q)])},arrows(l){brett.push(['pfeil',l])}};
 const ctx={B:Br,de:s=>s,pause:async()=>{},alive(){},bar(){},line(){},save(){},stand:Ln.neuerStand(),ru:D,
  say:(...a)=>log.push(['say',...a]),ask:(...a)=>log.push(['ask',...a]),acts:l=>{knoepfe=l||[]},hint:q=>brett.push(['hint',[].concat(q)]),
  talk:{innerHTML:'',lastElementChild:null,querySelectorAll:()=>[],querySelector:()=>null},choose:async l=>l[0][1],...o};
 return{ctx,log,brett,knopf:t=>knoepfe.find(k=>k[0]==t),gesagt:()=>log.filter(x=>x[0]=='say').map(x=>x[1])}}
const K0=Ur.zwKandidaten(D,BW)[0];

const cpuMs=()=>{const u=process.cpuUsage();return(u.user+u.system)/1000};   // Rechenzeit statt Uhrzeit: hält auch auf einem ausgelasteten Rechner
test('Tabelle: Verwechslung merken, Schlüssel unabhängig von der Reihenfolge, kurzFaellig (RU.4) lässt sie stehen',()=>{const st=Ln.neuerStand();
 const e=Bm.zwMerken(st,'weiss','B','A');assert.deepEqual({...e,m:0},{f:'weiss',a:'A',b:'B',n:1,t:[],u:null,s:0,m:0});Bm.zwMerken(st,'weiss','A','B');
 assert.deepEqual(Object.keys(st.ru.p),['weiss|A|B']);assert.equal(st.ru.p['weiss|A|B'].n,2);assert.equal(Ur.zwSchluessel('weiss','B','A'),'weiss|A|B');
 Ur.kurzFaellig(st,'weiss x',5);Ur.kurzFaellig(st,'weiss y',6);assert.equal(st.ru.p['weiss|A|B'].n,2,'Tageswechsel leert nur s');
 assert.equal(Bm.zwMerken(st,'weiss','A','A'),null);assert.equal(Bm.zwMerken(st,'weiss','A',undefined),null);assert.equal(Bm.zwMerken(null,'weiss','A','B'),null)});

test('Sicher nach drei fehlerfreien Durchgängen an drei Tagen; Tipp zählt nicht, Fehler und neue Verwechslung setzen zurück',()=>{const st=Ln.neuerStand(),k='schwarz|A|B';
 Bm.zwMerken(st,'schwarz','A','B');for(let i=0;i<3;i++)Bm.zwDurchgang(st,k,{jetzt:T0+i*1000});assert.equal(st.ru.p[k].s,0,'dreimal am selben Tag');assert.equal(st.ru.p[k].t.length,1);
 Bm.zwDurchgang(st,k,{jetzt:T0+TAG,tipp:true});assert.equal(st.ru.p[k].t.length,1,'mit Tipp');
 Bm.zwDurchgang(st,k,{jetzt:T0+TAG});Bm.zwDurchgang(st,k,{jetzt:T0+2*TAG,fehler:1});assert.deepEqual(st.ru.p[k].t,[],'Fehler setzt zurück');
 for(let i=3;i<6;i++)Bm.zwDurchgang(st,k,{jetzt:T0+i*TAG});assert.equal(st.ru.p[k].s,1,'drei Tage fehlerfrei');assert.deepEqual(Bm.zwOffen(st),[]);
 Bm.zwMerken(st,'schwarz','B','A');assert.equal(st.ru.p[k].s,0,'wieder verwechselt: wieder offen');assert.equal(Bm.zwOffen(st,'schwarz').length,1);assert.equal(Bm.zwOffen(st,'weiss').length,0)});

test('Tabelle bleibt klein: höchstens MAX Paare, zuerst fallen sichere, dann die am längsten nicht geübten',()=>{const st=Ln.neuerStand();
 for(let i=0;i<Bm.ZWILLING.MAX;i++){Bm.zwMerken(st,'weiss','a'+i,'b'+i,{jetzt:T0+i*TAG});if(i>0)Bm.zwDurchgang(st,`weiss|a${i}|b${i}`,{jetzt:T0+(i+1)*TAG})}
 st.ru.p['weiss|a5|b5'].s=1;Bm.zwMerken(st,'weiss','x','y',{jetzt:T0+50*TAG});const ks=Object.keys(st.ru.p);assert.equal(ks.length,Bm.ZWILLING.MAX);assert.ok(!ks.includes('weiss|a5|b5'),'sicheres fällt zuerst');
 Bm.zwMerken(st,'weiss','x2','y2',{jetzt:T0+50*TAG});assert.ok(!Object.keys(st.ru.p).includes('weiss|a0|b0'),'dann das älteste');assert.ok(Object.keys(st.ru.p).includes('weiss|x|y'))});

test('Offene Paare: die meisten Verwechslungen zuerst; „Heute“ nur mit offenem Paar, das heute noch nicht geübt wurde',()=>{const st=Ln.neuerStand();
 assert.deepEqual(Bm.zwHeuteItems(st,{jetzt:T0}),[],'ohne Paar nichts');Bm.zwMerken(st,'weiss','A','B');Bm.zwMerken(st,'schwarz','C','D');Bm.zwMerken(st,'schwarz','D','C');
 assert.deepEqual(Bm.zwOffen(st).map(p=>p.schluessel),['schwarz|C|D','weiss|A|B']);
 assert.deepEqual(Bm.zwHeuteItems(st,{jetzt:T0}),[{id:'zw|schwarz|C|D',typ:'baum',art:'zwilling',paar:'schwarz|C|D',farbe:'schwarz',seite:'b',sek:90}]);
 Bm.zwDurchgang(st,'schwarz|C|D',{jetzt:T0});assert.equal(Bm.zwHeuteItems(st,{jetzt:T0})[0].paar,'weiss|A|B','heute geübt: das nächste');
 Bm.zwDurchgang(st,'weiss|A|B',{jetzt:T0});assert.deepEqual(Bm.zwHeuteItems(st,{jetzt:T0}),[]);assert.equal(Bm.zwHeuteItems(st,{jetzt:T0+TAG}).length,1,'am nächsten Tag wieder');
 assert.deepEqual(Bm.zwHeuteItems(st,{jetzt:T0,max:0}),[])});

test('Kandidaten ohne Verwechslung: Musterkarten-Stellungen, nach Nähe sortiert, Zug der Verwandten hier spielbar und teurer; schnell',()=>{
 for(const B of [BW,BS]){delete Ur.stellungen(B).zw;const t=cpuMs(),L=Ur.zwKandidaten(D,B);assert.ok(cpuMs()-t<1500,'Zeit');assert.ok(L.length>=2,B.farbe);
  for(let i=1;i<L.length;i++)assert.ok(L[i-1].naehe>=L[i].naehe);assert.equal(new Set(L.map(p=>p.schluessel)).size,L.length,'jedes Paar einmal');
  for(const p of L){assert.equal(p.schluessel,Ur.zwSchluessel(B.farbe,p.a,p.b));const G=Ur.zwGruppe(B,p.schluessel);assert.equal(G.length,2);assert.notEqual(G[0].zug,G[1].zug);
   assert.ok(G.some(x=>x.s.karte),'eine Stellung ist eine Musterkarte')}
  assert.equal(Ur.stellungen(B).zw.length,L.length,'zwischengespeichert');assert.deepEqual(Ur.zwKandidaten(null,B),[])}});

test('Gruppe: Trio, wenn ein weiteres offenes Paar eine Stellung teilt; fehlt eine Stellung oder passt die Farbe nicht, null',()=>{
 const L=Ur.zwKandidaten(D,BS),p=L[0],q=L.find(x=>x!==p&&([x.a,x.b].includes(p.a)!=[x.a,x.b].includes(p.b)));
 if(q){const G=Ur.zwGruppe(BS,p.schluessel,[{...q,f:'schwarz'}]);assert.equal(G.length,3);assert.equal(new Set(G.map(x=>x.ep)).size,3)}
 const fremd=Ur.zwGruppe(BS,p.schluessel,[{schluessel:'x',f:'schwarz',a:p.a,b:'8/8/8/8/8/8/8/8 w - -'}]);assert.equal(fremd.length,2,'dritte Stellung fehlt: Paar bleibt');
 assert.equal(Ur.zwGruppe(BS,`schwarz|${p.a}|8/8/8/8/8/8/8/8 w - -`),null);assert.equal(Ur.zwGruppe(BW,p.schluessel),null,'andere Farbe');
 const G=Ur.zwGruppe(BS,p.schluessel),U=Ur.zwUnterschied(BS,G);assert.ok(U.text.length>10&&U.text.length<=Ur.GRUND.SATZ_MAX);
 for(const f of U.felder)assert.match(f,/^[a-h][1-8]$/)});

test('Verwechslung in Sparring, Kofferpacken und Zugkarten landet als Paar in der Tabelle (ruHilfe.falsch), „geht hier auch“ nicht',async()=>{
 let fall=null;for(const s of Ur.stellungen(BW).liste){const H=Ur.hilfe(D,BW,s.fen,s.zug),v=H?.verwandte.find(v=>v.legalHier&&v.dortHier&&v.dortHier.art!='auch');if(v){fall={s,H,v};break}}
 const A=attrappe(),hf=Bm.ruHilfe(A.ctx,Ur,fall.H,{side:'w',fen:fall.s.fen}),m=new Chess(fall.s.fen).move(san(fall.s.fen,fall.v.zt));await hf.falsch(m,{spielen:false});
 const k=Ur.zwSchluessel('weiss',Ur.epd(fall.s.fen),Ur.epd(Ur.stellungen(BW).ix.get(fall.v.id).fen));assert.equal(A.ctx.stand.ru.p[k].n,1);
 let auch=null;for(const s of Ur.stellungen(BW).liste){const H=Ur.hilfe(D,BW,s.fen,s.zug),v=H?.verwandte.find(v=>v.legalHier&&v.dortHier?.art=='auch');if(v){auch={s,H,v};break}}
 const B2=attrappe(),h2=Bm.ruHilfe(B2.ctx,Ur,auch.H,{side:'w',fen:auch.s.fen});const V=await h2.falsch(new Chess(auch.s.fen).move(san(auch.s.fen,auch.v.zt)),{spielen:false});
 assert.equal(V.art,'auch');assert.deepEqual(B2.ctx.stand.ru?.p||{},{});
 const C=attrappe({stand:undefined}),h3=Bm.ruHilfe(C.ctx,Ur,fall.H,{side:'w',fen:fall.s.fen});assert.ok(await h3.falsch(m,{spielen:false}),'ohne Lernstand läuft es weiter')});

test('Verwechslung auf einer Musterkarte (musterLauf) landet ebenfalls als Paar in der Tabelle',async()=>{let fall=null;
 for(const B of [BW,BS])for(const k of Bm.musterAlle(B).filter(k=>k.eigenerZug)){const g=Ur.karteGruende(D,B,k).g,v=g?.verwandte.find(v=>v.legalHier&&v.dortHier&&v.dortHier.art!='auch');
  if(v){const zug=san(k.fen,Ur.stellungen(B).ix.get(v.id).zt),K=Ur.musterKette(D,B,k,zug);if(K.gespielt?.art=='verwandte'){fall={B,k,zug,K};break}}}
 assert.ok(fall,'eine Musterkarte mit Verwechslung');const {B,k,zug,K}=fall,st=Ln.neuerStand();let html='';
 const ctx={B:{set(){},hint(){},arrows(){}},ru:D,de:s=>s,pause:async()=>{},alive(){},acts(){},say(){},ask(){},stand:st,talk:{set innerHTML(h){html=h},get innerHTML(){return html}},
  choose:async l=>l.at(-1)[1],input:async()=>({m:{san:zug}})};
 await Bm.musterLauf(ctx,B,{id:k.id});const kk=Ur.zwSchluessel(B.farbe,Ur.epd(k.fen),K.gespielt.ep);assert.equal(st.ru.p[kk]?.n,1,kk)});

// Übung: input spielt richtig, außer in den Stellungen aus falschIn (dort den Zug der anderen Stellung)
async function lauf(paar,{falschIn=[],tipp=false,seed=1,stand=null,jetzt=null}={}){const A=attrappe();if(stand)A.ctx.stand=stand;const G=Ur.zwGruppe(BW,paar),gefragt=[];
 A.ctx.input=async()=>{const fen=A.ctx.B.fen,x=G.find(g=>g.fen==fen);gefragt.push(x.ep);if(tipp)A.knopf('Tipp')[1]();
  const zug=falschIn.includes(x.ep)?G.find(g=>g!==x).zug:x.zug;return{m:new Chess(fen).move(zug)}};
 const r=await Bm.zwillingLauf(A.ctx,BW,paar,{rng:()=>(seed*.618)%1});return{A,r,G,gefragt}}

test('Übung: jede Stellung mit Zugfrage, am Ende der Unterschied in einem Satz und beide Bretter im Wechsel; Antworten im Protokoll',async()=>{
 const {A,r,G,gefragt}=await lauf(K0.schluessel),Z=Ur.ZW,s=A.gesagt();
 assert.deepEqual(r,{fehler:0,tipp:false,sicher:false,n:2});assert.deepEqual([...gefragt].sort(),G.map(x=>x.ep).sort());
 assert.equal(s[0],Z.start);assert.equal(A.log.filter(x=>x[0]=='ask'&&x[1]==Z.frage).length,2);assert.equal(s.filter(t=>t==Z.richtig).length,2);
 const U=Ur.zwUnterschied(BW,G),iu=s.indexOf(Z.unterschied);assert.ok(iu>0);assert.equal(s[iu+1],U.text);assert.equal(s[iu+2],Z.wechsel);
 assert.deepEqual(s.slice(iu+3,iu+5),G.map(x=>`Hier spielst du: ${x.zug}.`));assert.equal(s.at(-1),Z.morgen);
 const sets=A.brett.filter(b=>b[0]=='set').map(b=>Ur.epd(b[1])),w=sets.slice(-4);assert.deepEqual(w,[G[0].ep,G[1].ep,G[0].ep,G[1].ep],'zweimal im Wechsel');
 assert.ok(A.brett.some(b=>b[0]=='hint'&&b[1].join()==U.felder.join()),'Unterschiedsfelder markiert');
 const a=A.ctx.stand.log.filter(e=>e.k=='a');assert.equal(a.length,2);for(const e of a){assert.equal(e.y,'zwilling');assert.equal(e.kp,'eroeffnung');assert.equal(e.o,1);assert.match(e.id,/^zw\|weiss\|/);assert.ok(!('h' in e)&&!('f' in e))}
 const p=A.ctx.stand.ru.p[K0.schluessel];assert.equal(p.t.length,1,'Kandidat kommt in die Tabelle');assert.equal(p.n,0);
 for(const x of A.log.filter(x=>x[0]=='say'||x[0]=='ask'))assert.equal(x[3],undefined,'gesprochen (kein stummes drittes Argument): '+x[1])});

test('Übung: falscher Zug (der der anderen Stellung) wird als Verwechslung benannt, der Durchgang zählt nicht; Reihenfolge zufällig',async()=>{
 const G=Ur.zwGruppe(BW,K0.schluessel),{A,r}=await lauf(K0.schluessel,{falschIn:[G[0].ep]}),s=A.gesagt();
 assert.equal(r.fehler,1);assert.ok(s.includes(`Gesucht war: ${G[0].zug}.`));assert.equal(s.at(-1),Ur.ZW.fehler);assert.deepEqual(A.ctx.stand.ru.p[K0.schluessel].t,[]);
 assert.equal(A.ctx.stand.log.filter(e=>e.k=='a'&&!e.o&&e.f==1).length,1);
 const H=Ur.hilfe(D,BW,G[0].fen,G[0].zug);if(Ur.verwechslung(H,G[0].fen,G[1].zug)?.art=='verwandte')assert.ok(s.includes(`${G[1].zug} ist der Zug aus einer ähnlichen Stellung.`));
 const ord=new Set;for(let seed=1;seed<40&&ord.size<2;seed++)ord.add((await lauf(K0.schluessel,{seed})).gefragt.join());assert.equal(ord.size,2,'beide Reihenfolgen kommen vor');
 const t=await lauf(K0.schluessel,{tipp:true});assert.equal(t.r.tipp,true);assert.equal(t.A.gesagt().at(-1),Ur.ZW.mitTipp);assert.ok(t.A.gesagt().includes(Ur.UEBUNG.tipp)||t.A.gesagt().includes(Ur.UEBUNG.figur));
 assert.deepEqual(t.A.ctx.stand.ru.p[K0.schluessel].t,[],'mit Tipp zählt der Tag nicht');assert.ok(t.A.ctx.stand.log.filter(e=>e.k=='a').every(e=>e.h==1))});

test('Übung: ohne Daten oder mit verschwundener Stellung null; Verwechslungen in der Übung zählen nicht doppelt',async()=>{
 const A=attrappe({ru:null});assert.equal(await Bm.zwillingLauf(A.ctx,BW,K0.schluessel),null);
 const B=attrappe();assert.equal(await Bm.zwillingLauf(B.ctx,BW,`weiss|${K0.a}|8/8/8/8/8/8/8/8 w - -`),null);assert.ok(B.gesagt().includes(Ur.ZW.fehlt));
 const G=Ur.zwGruppe(BW,K0.schluessel),{A:C}=await lauf(K0.schluessel,{falschIn:[G[0].ep,G[1].ep]});assert.equal(C.ctx.stand.ru.p[K0.schluessel].n,0)});

test('Auswahl „Ähnliche Stellungen unterscheiden“: eigene offene Paare zuerst, sonst die nächsten Paare; Rückgabe der gewählte Schlüssel',async()=>{
 const A=attrappe();let knoepfe=[];const html=()=>A.ctx.talk.innerHTML;
 A.ctx.talk.querySelectorAll=()=>knoepfe=[...html().matchAll(/data-z="(\d+)"/g)].map(m=>({dataset:{z:m[1]}}));
 let p=Bm.zwillingWahl(A.ctx,BW,Ur);knoepfe[0].onclick();assert.equal(await p,K0.schluessel);
 assert.match(html(),/Noch keine Verwechslung/);assert.ok(A.gesagt().some(t=>/Noch keine Verwechslung/.test(t)));
 const k=Ur.zwKandidaten(D,BW).at(-1);Bm.zwMerken(A.ctx.stand,'weiss',k.a,k.b);p=Bm.zwillingWahl(A.ctx,BW,Ur);assert.match(html(),/Zuerst die Stellungen, die du verwechselt hast/);
 assert.match(html(),/1-mal verwechselt, fehlerfrei an 0 von 3 Tagen/);assert.ok(knoepfe.length>=2,'dazu Kandidaten');knoepfe[0].onclick();assert.equal(await p,k.schluessel);
 p=Bm.zwillingWahl(A.ctx,BW,Ur);A.knopf('Zurück')[1]();assert.equal(await p,null)});

test('Einbau: Knopf in „Mein Repertoire“, eigener Zweig in baumStart, Baustein in „Heute“ mit Beschriftung und Ausführung, Zugkarten merken',async()=>{
 const A=attrappe();let html='';A.ctx.talk={set innerHTML(h){html=h},get innerHTML(){return html},querySelectorAll:()=>[]};const p=Bm.baumWahl(A.ctx,BW);
 assert.match(html,/data-m="zwillinge"><b>Ähnliche Stellungen unterscheiden<\/b>/);A.knopf('Zurück')[1]();await p;
 const a=datei('app.js');assert.match(a,/w\.modus=='zwillinge'\)\{await ruHol\(\);alive\(\);await Bm\.zwillinge\(ctxB\(\),T\)\}else\{/);
 assert.match(a,/it\.art=='zwilling'\?'Ähnliche Stellungen'/);assert.match(a,/e\.typ=='baum'\?lbl\(e\)/);assert.match(a,/Bm\.zwHeuteItems\(LZ,/);assert.match(a,/it\.typ=='baum'&&it\.art=='zwilling'\)\{.*Bm\.zwillingLauf\(ctxB\(\),T,it\.paar\)/);
 assert.match(a,/hint:sq=>B\.hint\(sq\),stand:LZ\},Ur,H/,'Zugkarten geben den Lernstand an ruHilfe');
 assert.ok(a.indexOf("it.art=='zwilling'){")<a.indexOf("if(it.typ=='baum'){"),'vor dem Sparring')});
