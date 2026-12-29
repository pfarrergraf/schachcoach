import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele,SAETZE} from '../kurse-lauf.js';
const lade=id=>JSON.parse(fs.readFileSync(new URL(`../kurse/${id}.json`,import.meta.url)));
const w=()=>new Promise(r=>setImmediate(r));

// Gedachter ctx: zuege = Züge des Lernenden je Frage der Reihe nach (SAN); jeder Zug wird in der Stellung der Frage gezogen
function ctxFuer(zuege=[],{aktion}={}){const o={ges:[],sets:[],kn:[],ergebnisse:[],stellen:[],inputs:0,arrows:[],hints:[]};let fen=null;
 o.ctx={B:{set(f){fen=f;o.sets.push(f)},arrows(a){o.arrows.push(a)},badge(){},hint(h){o.hints.push(h)},can:null},
  say:(t,c,v)=>{o.ges.push({t,c,v});aktion?.(o)},acts:l=>o.kn=l.filter(Boolean),bar(){},line(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{o.inputs++;const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},
  frage:e=>o.ergebnisse.push(e),stelle:nr=>o.stellen.push(nr)};
 o.druck=t=>o.kn.find(k=>k[0]==t)[1]();return o}
const texte=o=>o.ges.map(g=>g.t);

test('Kurslauf: richtige Antworten beim ersten Versuch, Film läuft bis zum Ende',async()=>{const K=lade('probe-n'),o=ctxFuer(['Ra7','Rh8#']);
 const r=await spiele(o.ctx,K,{warte:w});assert.equal(r.fertig,true);
 assert.deepEqual(r.fragen.map(f=>[f.nr,f.versuche,f.erst,f.geloest]),[[2,1,true,true],[4,1,true,true]]);
 assert.deepEqual(o.ergebnisse.map(e=>e.nr),[2,4]);
 const T=texte(o);for(const b of Ku.bilder(K).filter(b=>b.text))assert.ok(T.includes(b.text),b.text);
 assert.equal(T.filter(t=>t==SAETZE.richtig).length,2);
 assert.equal(new Chess(o.sets.at(-1)).isCheckmate(),true,'am Ende steht das Matt');
 assert.deepEqual([...new Set(o.stellen)],[1,2,3,4])});

test('Kurslauf: ok-Zug wird erklärt und zählt als richtig, dann kommt der Zug des Kurses',async()=>{const K=lade('probe-n'),o=ctxFuer(['Rh7','Rh8#']);
 const r=await spiele(o.ctx,K,{warte:w}),F=K.teile[0].z[1];
 assert.ok(texte(o).includes(F.ok.Rh7));assert.ok(texte(o).includes(F.t));assert.equal(r.fragen[0].erst,true);
 const nachOk=Ku.bilder(K).find(b=>b.antwort&&b.nr==2).fen;assert.ok(o.sets.includes(nachOk),'das Antwortbild zeigt Ra7')});

test('Kurslauf: bekannter Fehler – Grund, Widerlegung vorgespielt, zurück zur Frage',async()=>{const K=lade('probe-n'),o=ctxFuer(['Ra8+','Ra7','Rh8#']);
 const r=await spiele(o.ctx,K,{warte:w}),F=K.teile[0].z[1];
 assert.ok(texte(o).includes(F.w['Ra8+'][0]));
 const c=new Chess(K.fen);c.move('Ra8+');c.move('Kd7');assert.ok(o.sets.includes(c.fen()),'Kd7 wird vorgespielt');
 const i=o.sets.indexOf(c.fen());assert.equal(o.sets[i+1],K.fen,'danach wieder die Stellung der Frage');
 assert.deepEqual([r.fragen[0].versuche,r.fragen[0].fehl,r.fragen[0].erst,r.fragen[0].geloest],[2,1,false,true])});

test('Kurslauf: anderer Zug bekommt sonst; nach zwei Fehlversuchen Tipp, nach dem dritten die Lösung',async()=>{const K=lade('probe-n'),F=K.teile[0].z[1],o=ctxFuer(['Kd2','Ra8+','Rb1','Rh8#']);
 const r=await spiele(o.ctx,K,{warte:w}),T=texte(o);
 assert.ok(T.includes(F.sonst));
 const tipp=T.findIndex(t=>t.includes(F.h)),loes=T.indexOf(SAETZE.loesung);
 assert.ok(tipp>0&&loes>tipp,'erst der Tipp, dann die Lösung');
 assert.equal(T.filter(t=>t.includes(F.h)).length,1,'Tipp nur einmal');
 assert.ok(T.indexOf(F.t)>loes,'danach die Erklärung der Antwort');
 assert.deepEqual([r.fragen[0].versuche,r.fragen[0].fehl,r.fragen[0].tipp,r.fragen[0].erst,r.fragen[0].geloest],[3,3,true,false,false]);
 assert.equal(r.fragen[1].erst,true)});

test('Kurslauf: ab = nr startet am Schritt (fester Link), dort zuerst die zweite Frage',async()=>{const K=lade('probe-n'),o=ctxFuer(['Rh8#']);
 const r=await spiele(o.ctx,K,{ab:4,warte:w});assert.deepEqual(r.fragen.map(f=>f.nr),[4]);assert.equal(o.stellen[0],4);
 const b=Ku.bilder(K).find(b=>b.frage?.nr==4);assert.equal(o.sets[0],b.fen);
 const o2=ctxFuer([]);const r2=await spiele(o2.ctx,K,{ab:99,warte:w});assert.equal(o2.stellen[0],4,'zu große Nummer: letzter Schritt');
 assert.equal(r2.fertig,true)});

test('Kurslauf: Lösung-Knopf an der Frage springt zur Antwort, Tipp-Knopf zeigt h',async()=>{const K=lade('probe-n'),F=K.teile[0].z[1];let n=0;
 const o=ctxFuer([],{aktion:o=>{if(o.ges.at(-1).t==F.q&&!n++)setImmediate(()=>{o.druck('Tipp');o.druck('Lösung')})}});
 const zweite=[];o.ctx.input=()=>{o.inputs++;if(o.inputs==1)return new Promise(()=>{});zweite.push(1);return Promise.resolve({m:new Chess(Ku.bilder(K).find(b=>b.frage?.nr==4).fen).move('Rh8#')})};
 const r=await spiele(o.ctx,K,{warte:w}),T=texte(o);
 assert.ok(T.some(t=>t.includes(F.h)));assert.ok(T.includes(F.t));
 assert.deepEqual([r.fragen[0].erst,r.fragen[0].geloest,r.fragen[0].tipp],[false,false,true]);assert.equal(r.fragen[1].erst,true)});

test('Kurslauf: Zurück an der Frage geht einen Schritt zurück, Pause hält den Film an',async()=>{const K=lade('probe-n');let zur=0;
 const F=K.teile[0].z[3];const o=ctxFuer(['Ra7'],{aktion:o=>{if(o.ges.at(-1).t==F.q&&!zur++)setImmediate(()=>o.druck('Zurück'))}});
 o.ctx.input=()=>{o.inputs++;if(o.inputs==2)return new Promise(()=>{});const s=o.inputs==1?'Ra7':'Rh8#';return Promise.resolve({m:new Chess(o.sets.at(-1)).move(s)})};
 const r=await spiele(o.ctx,K,{warte:w});const T=texte(o),kf=K.teile[0].z[2][1];
 assert.equal(T.filter(t=>t==kf).length,2,'der Schritt vor der Frage kommt noch einmal');assert.equal(r.fertig,true);
 // Pause
 const o2=ctxFuer(['Ra7','Rh8#'],{aktion:o=>{if(o.ges.length==1)o.druck('Pause')}});let fertig=false;const q=spiele(o2.ctx,K,{warte:w}).then(()=>fertig=true);
 for(let k=0;k<20;k++)await w();assert.equal(fertig,false);assert.equal(o2.ges.length,1);o2.druck('Weiter');await q;assert.equal(fertig,true)});

test('Kurslauf: probe-e mit Nebenteilen, Statistik und Falle läuft durch',async()=>{const K=lade('probe-e'),P=Ku.bilder(K);
 const M=P.filter(b=>b.frage).map(b=>b.frage.m.replace(/[!?]+$/,''));const o=ctxFuer(M);
 const r=await spiele(o.ctx,K,{warte:w});assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst));
 assert.equal(new Set(o.stellen).size,Ku.anzahl(K),'jeder Schritt kommt dran, auch Nebenteile');
 assert.ok(o.hints.length>0||!P.some(b=>b.felder.length),'Felder werden markiert')});
