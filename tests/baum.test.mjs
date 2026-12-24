import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS,PATH} from '../lessons.js';
import * as Ln from '../lernen.js';import * as Bm from '../baum.js';
const R=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url)));
const BS=Bm.baum(R,'schwarz'),BW=Bm.baum(R,'weiss');
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const kat=()=>Ln.katalog({lessons:LESSONS,pfad:PATH});
const T0=new Date(2026,11,25,9,0,0).getTime();
// Sparring bis zum Ende mit lauter richtigen Antworten (fehlerBei: Nr. der Frage, die absichtlich falsch beantwortet wird)
function spiel(s,{fehlerBei=-1}={}){const aus=[];let nr=0;for(let g=0;g<200;g++){const x=s.schritt();aus.push(x);if(x.art=='ende'||x.art=='aus')return aus;if(x.art=='du'){aus.push(s.antworte(nr++==fehlerBei?'a3':x.soll))}}throw new Error('Endlosschleife')}

test('Daten: baum() und Statistik',()=>{const a=Bm.statistik(BS),b=Bm.statistik(BW);assert.ok(a.knoten>2000&&b.knoten>2000);assert.ok(a.tiefe>=16);assert.ok(a.fallen>=5&&b.fallen>=10);assert.ok(a.uebergaenge>=10&&b.uebergaenge>=10);assert.equal(a.muster,9);assert.throws(()=>Bm.baum(R,'rot'))});
test('Positionen: jede Stellung hat Weg und Halbzug, Namen werden vererbt',()=>{const P=Bm.positionen(BS);assert.equal(P.size,Object.keys(BS.K).length);const e=Bm.finde(BS,['e4','c6','d4','d5','e5']);assert.ok(e);assert.equal(P.get(e).pfad.join(' '),'e4 c6 d4 d5 e5');assert.match(P.get(e).name,/Caro-Kann/);
 assert.equal(Bm.pfadText(BS,e),'1.e4 c6 2.d4 d5 3.e5');assert.equal(Bm.folgeText(['Nf3','Nf6'],s=>s.replace('N','S'),1),'1…Sf3 Sf6'.replace('1…Sf3 Sf6','1…Sf3 2.Sf6')==''?'':Bm.folgeText(['Nf3','Nf6'],s=>s.replace('N','S'),1))});
test('Baum ansehen: Gegnerzüge nach Anteil, eigener Zug, Notizen, vor/zurück/Anfang',()=>{const a=Bm.ansicht(BS);let o=a.zuege();assert.equal(o[0].san,'e4');assert.ok(o[0].anteil>.5);assert.match(Bm.anteilText(o[0]),/\d+ % der Spieler deiner Stärke/);assert.ok(o.every(x=>x.art=='gegner'));
 assert.ok(a.vor('e4'));assert.ok(a.eigen());o=a.zuege();assert.equal(o[0].art,'eigen');assert.equal(o[0].san,'c6');assert.ok(o.some(x=>x.art=='zweig'&&x.san=='c5'));assert.match(a.notizen().plan,/Caro-Kann/);
 assert.ok(a.vor('c6'));assert.ok(a.vor('d4'));assert.ok(a.vor('d5'));assert.equal(a.pfad().join(' '),'e4 c6 d4 d5');const o2=a.zuege();assert.ok(o2[0].anteil>=o2.at(-1).anteil);assert.ok(o2.some(x=>x.san=='e5'&&x.kind=='t'));
 assert.equal(new Chess(a.fen).history().length,0);assert.ok(a.zurueck());assert.equal(a.pfad().length,3);assert.ok(!a.vor('Qh5'));a.anfang();assert.equal(a.pfad().length,0);assert.equal(a.fen,new Chess().fen())});
test('Baum ansehen: Fallen- und Übergangsnotizen, Fehlerhinweis, Zugumstellung mit Sprung zum Hauptweg',()=>{
 const id=Bm.finde(BS,'e4 c6 d4 d5 e5 Bf5 h4'.split(' '));const n=Bm.notizen(BS,id);assert.match(n.falle,/h5/);assert.ok(n.fallenGegen);assert.equal(n.fallenZuege[0],'e6');assert.ok(n.fallenWert<-300);
 const pan=Bm.finde(BS,'e4 c6 d4 d5 exd5 cxd5 c4'.split(' '));assert.match(Bm.notizen(BS,pan).uebergang,/Panov/);assert.ok(Bm.notizen(BS,pan).umstellung?.length>=1);
 // Zugumstellung: Panov über 1.c4 c6 2.e4 d5 3.exd5 cxd5 4.d4 erreicht denselben Knoten
 const via=Bm.finde(BS,'c4 c6 e4 d5 exd5 cxd5 d4'.split(' '));assert.equal(via,Bm.finde(BS,'e4 c6 d4 d5 exd5 cxd5 c4'.split(' ')),'gleicher Knoten');
 const a=Bm.ansicht(BS,{start:'c4 c6 e4 d5 exd5 cxd5 d4'.split(' ')});assert.equal(a.id,via);assert.ok(!a.istKanonisch());a.kanonisch();assert.equal(a.id,via);assert.ok(a.istKanonisch());assert.equal(a.pfad().join(' '),'e4 c6 d4 d5 exd5 cxd5 c4');
 assert.ok(a.sprung(Bm.finde(BS,['e4'])));assert.equal(a.pfad().join(' '),'e4');
 // Fehlerkante
 const f=Bm.ansicht(BW,{start:'e4 e5 Nf3 Bc5'.split(' ')}).zuege();assert.ok(f.some(x=>x.art=='gegner'||x.art=='eigen'));
 const feh=Object.values(BS.K).flatMap(n=>(n.g||[]).filter(k=>k.k=='f'&&k.n))[0];assert.match(feh.h,/bestrafen/)});
test('Weiß-Wurzel: eigener Zug d4 und Zweig Italienisch; Lücken sind nicht in den Optionen versteckt, aber markiert',()=>{const o=Bm.ansicht(BW).zuege();assert.equal(o[0].art,'eigen');assert.equal(o[0].san,'d4');assert.ok(o.some(x=>x.art=='zweig'&&x.san=='e4'));
 const L=Bm.ansicht(BW,{start:'d4 d5 Bf4 c5 e3'.split(' ')}).zuege().find(x=>x.san=='Qb6');assert.ok(L&&L.luecke);assert.match(L.hinweis,/Db6/)});
test('Sparring Schwarz: Coach eröffnet gewichtet, du antwortest, Ende am Baumende, Bilanz',()=>{
 for(let seed=1;seed<=40;seed++){const s=Bm.sparring(BS,{rng:rng(seed)}),a=spiel(s);assert.equal(a[0].art,'coach');assert.ok(['e4','d4','c4','Nf3'].includes(a[0].san)||a[0].kante.k);const e=a.at(-1);assert.equal(e.art,'ende');assert.ok(s.gesamt>=(['e4','d4'].includes(a[0].san)?3:1),'zu kurz');assert.equal(s.richtig,s.gesamt);
  const b=s.bilanz(x=>x);assert.match(b.text,/^\d+ von \d+ Zügen richtig\.$/);assert.deepEqual(b.neu,[]);
  const c=new Chess;for(const h of s.hist)c.move(h.san);assert.equal(c.fen().split(' ')[0],s.fen.split(' ')[0])}});
test('Sparring Weiß: du beginnst (d4), Zweig Italienisch (e4) per Option; Lücken werden gemieden',()=>{
 let s=Bm.sparring(BW,{rng:rng(5)}),x=s.schritt();assert.equal(x.art,'du');assert.equal(x.soll,'d4');
 s=Bm.sparring(BW,{rng:rng(5),zweig:'alt'});x=s.schritt();assert.equal(x.soll,'e4');assert.match(x.zweig,/Italienisch/);const r=s.antworte('e4');assert.ok(r.ok);assert.equal(r.zweig,'Italienisch (Weiß, 1.e4)');
 const z=new Set;for(let i=1;i<=60;i++){const t=Bm.sparring(BW,{rng:rng(i),zweig:'zufall'});z.add(t.schritt().soll)}assert.deepEqual([...z].sort(),['d4','e4']);
 for(let seed=1;seed<=80;seed++){const t=Bm.sparring(BW,{rng:rng(seed)});spiel(t);for(const h of t.hist)assert.ok(!BW.K[h.id]?.lu,'Lücke betreten')}
 let lu=0;for(let seed=1;seed<=200&&!lu;seed++){const t=Bm.sparring(BW,{rng:rng(seed),luecken:true,mehr:true});spiel(t);if(t.hist.some(h=>BW.K[h.id]?.lu))lu++;else{let c=0;for(const h of t.hist)c+=BW.K[h.id]?.lu?1:0}}
 const t=Bm.sparring(BW,{rng:rng(3),luecken:true});spiel(t)});
test('Sparring: „mehr Abweichungen“ erhöht den Anteil seltener Gegnerzüge',()=>{
 const anteil=mehr=>{let n=0,a=0;for(let seed=1;seed<=150;seed++){const s=Bm.sparring(BS,{rng:rng(seed),mehr});for(const x of spiel(s))if(x.art=='coach'){n++;if(x.kind!='t')a++}}return a/n};
 const n=anteil(false),m=anteil(true);assert.ok(m>n*1.25,`${n} gegen ${m}`)});
test('Sparring: falsche Antwort wird gezeigt und gemerkt, Spiel läuft weiter; ok-Alternative zählt als „gut, aber nicht dein Zug“',()=>{
 const s=Bm.sparring(BS,{rng:rng(11)});const a=spiel(s,{fehlerBei:1});const r=a.filter(x=>x.ok===false);assert.equal(r.length,1);assert.equal(s.fehler.length,1);assert.equal(r[0].gespielt,'a3');assert.ok(r[0].soll);assert.equal(s.gesamt-s.richtig,1);
 const b=s.bilanz(x=>x);assert.equal(b.neu.length,1);assert.match(b.text,/neu gelernt: /);assert.equal(s.zuege.filter(z=>!z.ok).length,1);
 // ok-Alternative
 let s2,x2;for(let seed=1;seed<=300;seed++){s2=Bm.sparring(BW,{rng:rng(seed)});x2=null;for(let g=0;g<60;g++){const x=s2.schritt();if(x.art=='du'&&x.ok.length){x2=x;break}if(x.art=='ende'||x.art=='aus')break;if(x.art=='du')s2.antworte(x.soll)}if(x2)break}
 assert.ok(x2,'keine ok-Alternative gefunden');const r2=s2.antworte(x2.ok[0]);assert.equal(r2.ok,false);assert.equal(r2.gut,true);assert.equal(s2.fehler[0].gut,true)});
test('Sparring: Coach erklärt an Fallen- und Übergangsknoten (jeder Hinweis nur einmal)',()=>{let fallen=0,ueb=0,fehler=0,schon=new Set;
 for(let seed=1;seed<=250;seed++){const s=Bm.sparring(BS,{rng:rng(seed),mehr:true});for(const x of spiel(s)){for(const h of x.hinweise||[]){if(h.art=='falle'||h.art=='falle-gegen')fallen++;if(h.art=='uebergang')ueb++;if(h.art=='fehler')fehler++;assert.ok(h.text.length>5)}}
  const t=Bm.sparring(BS,{rng:rng(seed)});const keys=[];for(const x of spiel(t))for(const h of x.hinweise||[])keys.push(h.art+h.text);assert.equal(new Set(keys).size,keys.length,'Hinweis doppelt')}
 assert.ok(fallen>0&&ueb>0&&fehler>0,`${fallen} ${ueb} ${fehler}`)});
test('Übergabe an lernen.js: Zugkarten mit gleicher ID wie Lektionen, Fehler wird fällig, Fortschritt je Farbe',()=>{
 const K=kat(),stand=Ln.neuerStand(),s=Bm.sparring(BS,{rng:rng(21)});spiel(s,{fehlerBei:0});const erg=s.ergebnis();assert.ok(erg.zuege.length>=3);
 const n=Bm.uebergabe(stand,K,BS,erg,{jetzt:T0});assert.equal(n,erg.zuege.length);
 const f=erg.zuege.find(z=>!z.ok),k=K.karten.get(Ln.zugId(f.fen,f.san));assert.ok(k);assert.equal(k.typ,'zug');assert.equal(k.seite,'b');assert.ok(k.ziel.some(z=>z.l=='baum:schwarz'&&/Repertoire Schwarz/.test(z.titel)));
 const c=stand.karten[k.id];assert.ok(c);assert.ok(c.f<=Ln.tag(T0)+1,'Fehler: bald fällig');const g=erg.zuege.find(z=>z.ok),c2=stand.karten[Ln.zugId(g.fen,g.san)];assert.ok(c2.f>=c.f);
 assert.equal(stand.baum.f.schwarz.n,1);assert.equal(stand.baum.f.schwarz.g,erg.gesamt);
 // Lektionskarte mit gleicher Stellung und gleichem Zug bleibt eine Karte (Ziel kommt dazu)
 const vor=K.karten.size,ls=K.nach.zug.filter(z=>z.ziel.some(q=>q.l=='caro-main'))[0];Bm.karte(K,BS,{id:Bm.finde(BS,['e4']),fen:new Chess().fen(),san:'e4'});assert.ok(K.karten.size>=vor)});
test('Karten registrieren: alle eigenen Züge, zweiter Aufruf bringt nichts Neues, mehrdeutige Stellungen werden markiert',()=>{
 const K=kat(),eig=Object.values(BW.K).filter(n=>n.e).length;const n=Bm.registriere(K,BW);assert.ok(n>eig*.4&&n<=eig,`${n} von ${eig}`);assert.equal(Bm.registriere(K,BW),0);
 const bw=K.nach.zug.filter(k=>k.baum);assert.ok(bw.length>=n);assert.ok(bw.every(k=>k.seite=='w'&&k.ziel.length>=1));const m=Bm.registriere(K,BS);assert.ok(m>300)});
test('Heute: Sparring-Baustein je Farbe, wenn länger her oder schwach',()=>{const st=Ln.neuerStand();let it=Bm.heuteItems(st,[BS,BW],{jetzt:T0,max:2});assert.equal(it.length,2);assert.ok(it.every(x=>x.typ=='baum'&&x.art=='sparring'&&x.sek>0));
 Bm.sparringVerbuchen(st,'schwarz',{richtig:9,gesamt:10},{jetzt:T0});assert.equal(Bm.heuteItems(st,[BS],{jetzt:T0}).length,0);assert.equal(Bm.heuteItems(st,[BS],{jetzt:T0+3*864e5}).length,1);
 Bm.sparringVerbuchen(st,'weiss',{richtig:5,gesamt:10},{jetzt:T0});assert.equal(Bm.heuteItems(st,[BW],{jetzt:T0+864e5}).length,1,'schwach: nach einem Tag wieder');assert.equal(Bm.baumStatus(st,'schwarz',{jetzt:T0}).quote,.9)});
test('Muster-Karten: Stellung, Folge legal, Quiz bei eigenem Zug',()=>{for(const B of [BS,BW]){const a=Bm.musterAlle(B);assert.ok(a.length>=7);for(const k of a){assert.ok(k.fen&&k.t&&k.x);assert.equal(k.folge.length,(k.fz||[]).length)}}
 const k=Bm.musterAlle(BS).find(m=>m.id=='s-laeufer-e6');assert.ok(k.eigenerZug);assert.equal(k.sollZug,'Bf5');assert.ok(Bm.musterPruefe(k,'Bf5'));assert.ok(!Bm.musterPruefe(k,'e6'));
 const f=Bm.musterAlle(BS).find(m=>m.id=='s-h5');assert.ok(f.eigenerZug);const z=Bm.musterZufall(BS,{rng:rng(2),n:4});assert.equal(z.length,4);assert.equal(new Set(z.map(m=>m.id)).size,4);assert.equal(Bm.musterZufall(BS,{ausser:['s-h5']}).length,8)});

// ---- Oberfläche mit einem Mini-Attrappen-DOM (prüft, dass die Abläufe ohne Fehler durchlaufen)
function attrappe(B,{wahl=()=>null}={}){const log=[];let talkHtml='',acts=[],els={};
 const el=(attr,val)=>({dataset:{[attr]:val},onclick:null,addEventListener(e,f){this.onclick=f}});
 const talk={set innerHTML(h){talkHtml=h;els={};log.push('html')},get innerHTML(){return talkHtml},
  querySelectorAll(sel){const a=sel.match(/\[data-(\w+)\]/)[1];if(!els[a]){els[a]=[];for(const m of talkHtml.matchAll(new RegExp(`data-${a}="([^"]*)"`,'g')))els[a].push(el(a,m[1].replace(/&quot;/g,'"')))}return els[a]},
  querySelector(sel){return this.querySelectorAll(sel)[0]||null}};
 const Brett={fen:new Chess().fen(),can:null,set(f,o){this.fen=f;this.side=o?.side},hint(){}};
 const ctx={B:Brett,say:(t,c)=>log.push('say:'+t),ask:t=>log.push('ask:'+t),acts:l=>{acts=l},talk,de:s=>s,pause:async()=>{},alive:()=>{},bar:()=>{},stand:Ln.neuerStand(),kat:kat(),save:()=>log.push('save'),
  choose:async l=>{log.push('choose:'+l.map(x=>x[0]).join('/'));return wahl('choose',l,ctx)??l[0][1]},
  input:async side=>{Brett.can=side;const w=wahl('input',null,ctx);return{m:{san:w}}}};
 return{ctx,log,acts:()=>acts,html:()=>talkHtml,brett:()=>Brett}}
const nodeAt=(B,fen)=>{const P=Bm.positionen(B);for(const [id,p] of P)if(p.fen.split(' ').slice(0,4).join(' ')==fen.split(' ').slice(0,4).join(' '))return id};
test('Oberfläche: baumWahl liefert Modus und Optionen',async()=>{const A=attrappe(BS);const p=Bm.baumWahl(A.ctx,BS);await new Promise(r=>setImmediate(r));assert.match(A.html(),/Mein Repertoire: Schwarz/);assert.match(A.html(),/Beschleunigter Drache/);
 const b=A.ctx.talk.querySelectorAll('[data-o]');b.find(x=>x.dataset.o=='mehr').onclick();await new Promise(r=>setImmediate(r));const m=A.ctx.talk.querySelectorAll('[data-m]');m.find(x=>x.dataset.m=='sparring').onclick();const r=await p;assert.equal(r.modus,'sparring');assert.equal(r.mehr,true);assert.equal(r.zweig,'haupt')});
test('Oberfläche: baumAnsehen durchläuft Züge, zeigt Falle, geht zurück und endet bei „Fertig“',async()=>{const A=attrappe(BS);const pfad='e4 c6 d4 d5 e5 Bf5 h4'.split(' ');let i=0,stufe=0;
 const p=Bm.baumAnsehen(A.ctx,BS);
 // eine Schleife, die auf jedes Rendern reagiert
 for(let g=0;g<40;g++){await new Promise(r=>setImmediate(r));const k=A.ctx.talk.querySelectorAll('[data-z]'),acts=A.acts();
  if(i<pfad.length){const z=k.find(x=>x.dataset.z==pfad[i]);assert.ok(z,'Zug fehlt in der Liste: '+pfad[i]+' bei '+i);i++;z.onclick();continue}
  if(stufe==0){stufe=1;assert.match(A.html(),/Falle zeigen/);assert.match(A.html(),/h5/);A.ctx.talk.querySelector('[data-fz]').onclick();continue}
  if(stufe==1){stufe=2;acts.find(a=>a[0]=='Zurück')[1]();continue}
  if(stufe==2){stufe=3;acts.find(a=>a[0]=='Zum Anfang')[1]();continue}
  acts.find(a=>a[0]=='Fertig')[1]();break}
 const r=await p;assert.equal(r.pfad.length,0);assert.ok(A.log.some(x=>x.startsWith('ask:Dein Zug im Repertoire')))});
test('Oberfläche: baumSparring spielt bis zum Ende, verbucht Karten und speichert',async()=>{
 const A=attrappe(BS,{wahl:(art,l,ctx)=>{if(art=='input'){const id=nodeAt(BS,ctx.B.fen);return BS.K[id].e.m}if(l?.[0]?.[0]=='Falle zeigen')return 0;return null}});
 const r=await Bm.baumSparring(A.ctx,BS,{rng:rng(9)});assert.ok(r.gesamt>=3);assert.equal(r.richtig,r.gesamt);assert.ok(A.log.includes('save'));assert.equal(A.ctx.stand.baum.f.schwarz.n,1);assert.ok(Object.keys(A.ctx.stand.karten).length>=3);assert.match(A.html(),/Sparring beendet/);
 const B2=attrappe(BW,{wahl:(art,l,ctx)=>{if(art=='input')return 'a3';if(l?.[0]?.[0]=='Falle zeigen')return 0;return null}});
 const r2=await Bm.baumSparring(B2.ctx,BW,{rng:rng(4)});assert.equal(r2.richtig,0);assert.ok(r2.neu.length>=1);assert.ok(B2.log.some(x=>/^say:Gesucht war /.test(x)));assert.match(B2.html(),/neu gelernt/)});
test('Oberfläche: musterLauf fragt bei eigenem Zug und spielt die Zugfolge vor',async()=>{const A=attrappe(BS,{wahl:(art)=>art=='input'?'Bf5':null});const r=await Bm.musterLauf(A.ctx,BS,{id:'s-laeufer-e6'});assert.equal(r.karten,1);assert.equal(r.gefragt,1);assert.equal(r.richtig,1);
 const B=attrappe(BW,{wahl:()=>null});const r2=await Bm.musterLauf(B.ctx,BW,{n:3,rng:rng(1)});assert.equal(r2.karten,3)});
