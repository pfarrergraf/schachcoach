// KV.1: im Meisterkurs springen (Leiste, Inhalt), Übungen direkt, Kapitel merken. Reine Teile aus kurse-lauf.js und der Film mit gedachtem ctx.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import * as Ln from '../lernen.js';
import {spiele,inhalt,kapitelAn,gemerkt,merke,uebTitel,SAETZE} from '../kurse-lauf.js';
const lade=id=>JSON.parse(fs.readFileSync(new URL(`../kurse/${id}.json`,import.meta.url)));
const w=()=>new Promise(r=>setImmediate(r));
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),css=fs.readFileSync(new URL('../style.css',import.meta.url),'utf8');

// gedachter ctx wie in kurse-lauf.test.mjs; zuege = Züge des Lernenden der Reihe nach (null: diese Eingabe bleibt offen), h = Griffe aus ctx.springe
function ctxFuer(zuege=[],{beimOrt}={}){const o={ges:[],ergebnisse:[],stellen:[],orte:[],h:undefined,griffe:[]};let fen=null;
 o.ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say:t=>o.ges.push(t),acts:l=>o.kn=l.filter(Boolean),bar(){},line(){},wert(){},tick(){},alive(){},
  talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},
  frage:e=>o.ergebnisse.push(e),stelle:nr=>o.stellen.push(nr),ort:nr=>{o.orte.push(nr);beimOrt?.(nr,o)},springe:g=>{o.h=g;o.griffe.push(g)}};
 return o}

test('KV.1 Inhalt: Kapitel mit Grenzen, Falle, Vertiefung und Stufe; Übungen als eigene Einträge',()=>{const K=lade('e-london'),I=inhalt(K);
 assert.equal(I.anzahl,Ku.anzahl(K));assert.equal(I.kapitel.length,K.teile.length);
 assert.deepEqual(I.kapitel.map(t=>t.nr),Ku.kapitel(K).map(t=>t.nr));
 for(const[x,t]of I.kapitel.entries())assert.equal(t.bis,(I.kapitel[x+1]?.nr??I.anzahl+1)-1,t.k);
 assert.equal(I.kapitel.at(-1).bis,I.anzahl);
 assert.deepEqual(I.kapitel.filter(t=>t.falle).map(t=>t.k),K.teile.filter(T=>T.art=='falle').map(T=>T.k));
 assert.ok(I.kapitel.filter(t=>t.tiefer).every(t=>t.stufe>=1600),'Vertiefungen nennen ihre Stufe');
 assert.deepEqual(I.uebungen.map(u=>u.titel),['15 Züge durchhalten','Matt setzen']);assert.deepEqual(I.uebungen.map(u=>u.x),[0,1]);
 assert.deepEqual(inhalt(lade('e-goering')).uebungen.map(u=>u.titel),['15 Züge durchhalten','Den Vorteil verwerten']);
 assert.deepEqual(inhalt(lade('probe-n')).uebungen.map(u=>u.titel),['Matt setzen']);
 assert.equal(uebTitel({ziel:'remis'}),'12 Züge durchhalten','ohne zuege: zwölf wie in uebungEnde');
 assert.equal(uebTitel({ziel:'matt',titel:'  Eigener Titel '}),'Eigener Titel');
 assert.ok(!Object.values(SAETZE).includes('Matt setzen'),'Titel sind nicht gesprochen und stehen nicht in SAETZE')});

test('KV.1 kapitelAn: Schritt → Kapitel',()=>{const K=lade('e-london'),k=Ku.kapitel(K);
 assert.equal(kapitelAn(K,1).k,k[0].k);assert.equal(kapitelAn(K,k[1].nr).k,k[1].k);assert.equal(kapitelAn(K,k[1].nr-1).k,k[0].k);
 assert.equal(kapitelAn(K,Ku.anzahl(K)).k,k.at(-1).k);assert.equal(kapitelAn(K,0).k,k[0].k)});

test('KV.1 Merken: gemerkte Kapitel stehen oben, Lernstand bleibt gültig',()=>{const K=lade('e-london'),k=Ku.kapitel(K),st={};
 assert.deepEqual(gemerkt(st,'e-london'),[]);
 assert.equal(merke(st,'e-london',k[5].nr,true),true);merke(st,'e-london',k[2].nr,true);merke(st,'e-london',k[5].nr,true);
 assert.deepEqual(gemerkt(st,'e-london'),[k[2].nr,k[5].nr],'aufsteigend, ohne Doppel');
 const I=inhalt(K,gemerkt(st,'e-london'));assert.deepEqual(I.gemerkt.map(t=>t.k),[k[2].k,k[5].k]);assert.equal(I.kapitel.filter(t=>t.gemerkt).length,2);
 assert.deepEqual(Ln.kursStand(st,'e-london'),{bis:0,anteil:null,richtig:0,beantwortet:0},'Merken beantwortet nichts');
 merke(st,'e-london',k[2].nr,false);merke(st,'e-london',k[5].nr,false);assert.equal('merk' in st.ku['e-london'],false,'leer: kein Feld');
 st.ku['e-london'].bis=7;merke(st,'e-london',1,true);assert.equal(st.ku['e-london'].bis,7,'vorhandener Stand bleibt')});

test('KV.1 Springen: über eine Frage nach vorn – sie gilt nicht als beantwortet, der Kurs nicht als gesehen',async()=>{const K=lade('probe-n');let n=0;
 const o=ctxFuer(['Rh8#'],{beimOrt:(nr,o)=>{if(nr==1&&!n++)setImmediate(()=>assert.equal(o.h.zu(4),true))}});
 const r=await spiele(o.ctx,K,{warte:w});
 assert.equal(r.fertig,true);assert.deepEqual(r.fragen.map(f=>f.nr),[4],'Frage 2 wurde übersprungen, nicht beantwortet');
 assert.deepEqual(o.ergebnisse.map(e=>e.nr),[4]);
 assert.deepEqual([...new Set(o.stellen)],[1],'stelle meldet nach dem Sprung nach vorn nichts dahinter (bis bleibt 1)');
 assert.ok(o.orte.includes(4),'die Leiste steht trotzdem auf dem Schritt');
 assert.equal(o.griffe.at(-1),null,'am Ende meldet der Film die Griffe ab')});

test('KV.1 Springen: zurück hinter den weitesten Schritt im Fluss – ab dort zählt der Film wieder',async()=>{const K=lade('probe-n');let n=0,m=0;
 const o=ctxFuer([null,'Ra7','Rh8#'],{beimOrt:(nr,o)=>{if(nr==1&&!n++)setImmediate(()=>o.h.zu(4));else if(nr==4&&!m++)setImmediate(()=>o.h.zu(2))}});
 const r=await spiele(o.ctx,K,{warte:w});
 assert.deepEqual(r.fragen.map(f=>f.nr).sort(),[2,4]);assert.deepEqual([...new Set(o.stellen)],[1,2,3,4])});

test('KV.1 Springen: ab = gesehen bis zählt als Fluss; Sprung auf den nächsten Schritt ist keine Lücke',async()=>{const K=lade('probe-n');let n=0;
 const o=ctxFuer([null,'Rh8#'],{beimOrt:(nr,o)=>{if(nr==2&&!n++)setImmediate(()=>o.h.zu(3))}});
 await spiele(o.ctx,K,{ab:2,warte:w});assert.deepEqual([...new Set(o.stellen)],[2,3,4])});

test('KV.1 Inhalt vor dem Start: Kapitel hinter „gesehen bis“ (Option bis) zählt nicht als gesehen, die Frage schon',async()=>{const K=lade('probe-n');
 const o=ctxFuer(['Rh8#']);const r=await spiele(o.ctx,K,{ab:4,bis:1,warte:w});
 assert.deepEqual(o.stellen,[]);assert.deepEqual(r.fragen.map(f=>[f.nr,f.erst]),[[4,true]]);assert.deepEqual(o.ergebnisse.map(e=>e.nr),[4]);
 const o2=ctxFuer(['Rh8#']);await spiele(o2.ctx,K,{ab:4,bis:3,warte:w});assert.deepEqual([...new Set(o2.stellen)],[4],'direkt hinter gesehen bis: weiter im Fluss');
 assert.match(app,/K,\{ab,bis:wahl\?\.nr\?\(LZ&&Ln\.kursStand\(LZ,id\)\?\.bis\)\|\|0:null\}\)/,'kursStart gibt bis nur bei einer Wahl im Inhalt mit')});

test('KV.1 stopp: Übung aus dem Inhalt beendet den Film mit dem Ziel',async()=>{const K=lade('e-london');let n=0;
 const o=ctxFuer([],{beimOrt:(nr,o)=>{if(!n++)setImmediate(()=>assert.equal(o.h.stopp({ueben:1}),true))}});
 const r=await spiele(o.ctx,K,{warte:w});assert.equal(r.fertig,false);assert.deepEqual(r.ziel,{ueben:1});assert.deepEqual(r.fragen,[])});

test('KV.1 Springen: während einer Übung im Film (ctx.ueben) gilt kein Sprung',async()=>{const K=lade('probe-n');let fertig,warten=new Promise(r=>fertig=r),ergebnis=null;
 const o=ctxFuer(['Ra7','Rh8#']);o.ctx.ueben=async nr=>{if(nr!=2)return;ergebnis=[o.h.zu(4),o.h.stopp({ueben:0})];assert.deepEqual(o.orte.at(-1),null,'Leiste aus');fertig()};
 const r=await spiele(o.ctx,K,{warte:w});await warten;assert.deepEqual(ergebnis,[false,false]);assert.equal(r.fertig,true);assert.deepEqual(r.fragen.map(f=>f.nr),[2,4])});

test('KV.1 Einbau: Leiste, Inhalt, Karte und Merken in app.js und style.css',()=>{
 assert.match(app,/function kursStart\(id,ab=1,zu=null,o=\{\}\)/);assert.match(app,/if\(o\.inhalt\)\{[^\n]*kvInhalt\(K,Kl,id,\{vorn:vorn\(\)\}\)/);
 assert.match(app,/springe:g=>\{h=g\},ort:nr=>\{jn=nr;lst\?\.\(nr\)\}/,'Griffe und Ort aus dem Film');
 assert.match(app,/classList\.remove\('zwei'\);\$\('#kvl'\)\?\.remove\(\)/,'start() räumt die Leiste weg');
 assert.match(app,/on\('\[data-kurs\]',d=>kursStart\(d\.kurs,\+d\.ab\|\|1,null,\{inhalt:!!d\.inh\}\)\);on\('\[data-kinh\]'/);
 assert.match(app,/const durch=s&&e\.schritte&&s\.bis>=e\.schritte/,'bis zum Ende gesehen → Inhalt zuerst');
 assert.match(app,/<input type="range" min="1" max="\$\{N\}"[^>]*aria-label="Stelle im Kurs"/);assert.match(app,/aria-valuetext/);
 assert.match(app,/Kl\.merke\(LZ,id,/);assert.match(app,/aria-pressed="\$\{!!t\.gemerkt\}" aria-label="„\$\{esc\(t\.k\)\}“ immer wieder üben"/);
 assert.match(app,/for\(let u=v,x=ux\?\?0;/,'Übung aus dem Inhalt beginnt sofort an ihrer Stelle');
 for(const sel of ['.kvs input','.kvi','.kvb','.kvst'])assert.ok(css.includes(sel),sel);
 assert.match(css,/\.kvs\{[^}]*height:44px/);assert.match(css,/\.kvi\{[^}]*min-height:44px/);assert.match(css,/\.kvst\{[^}]*min-height:48px/);assert.match(css,/\.kvb\{[^}]*min-height:44px/)});
