// Stimme B für die Meisterkurse (tools/stimme.mjs): Was ein Kurs spricht, setzt sich lückenlos aus gesammelten Clips zusammen.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele,uebe,uebung,SAETZE} from '../kurse-lauf.js';
import {hash,norm,segments} from '../voice.js';import {erster} from '../zeigen.js';import {de} from '../explain.js';import {TEXTE} from '../tools/stimme.mjs';

const lies=f=>JSON.parse(fs.readFileSync(new URL('../kurse/'+f,import.meta.url))),sprueche=lies('merksprueche.json');
const KURSE=fs.readdirSync(new URL('../kurse/',import.meta.url)).filter(f=>/^[enm]-[a-z0-9-]+\.json$/.test(f)).map(lies);
const FORM=new Map(Object.values(TEXTE).flatMap(Object.entries)),has=k=>FORM.has(hash(k));
const w=()=>new Promise(r=>setImmediate(r)),ohne=s=>s.replace(/[!?]+$/,'');
function pruefe(t,wo){for(const x of new Set([t,erster(t)])){const S=segments(x,has);assert.ok(S,`${wo}: ohne Sprechform: ${x}`);
 for(const k of S){const f=FORM.get(hash(k));assert.ok(f?.trim(),`${wo}: leere Sprechform: ${k}`);assert.doesNotMatch(f,/\b[SLTDK][a-h]?[1-8]?x?[a-h][1-8]\b|0-0/,`${wo}: Notation in der Sprechform`)}}}

test('Stimme: es gibt Kurse, und jeder hat sein Paket',()=>{assert.ok(KURSE.length);for(const K of KURSE)assert.ok(Object.keys(TEXTE['kurs-'+K.id]||{}).length,K.id)});

test('Stimme: jeder Text eines Kurses (Schritte, Fragen, Antworten, Karten, Übung, Merkspruch) hat eine Sprechform ohne Lücke',()=>{
 for(const K of KURSE){const P=Ku.bilder(K),T=[Ku.merkspruch(K,sprueche),...P.map(b=>b.text)];
  for(const b of P.filter(b=>b.frage)){const F=b.frage,san=de(ohne(F.m));
   T.push(F.h,F.sonst,...Object.values(F.ok||{}),...Object.values(F.w||{}).map(x=>[].concat(x)[0]));
   if(F.karte){if(F.h)T.push('Tipp: '+F.h);T.push(`${san}. ${F.t||'Richtig.'}`);for(const[s,t]of Object.entries(F.ok||{}))T.push(`${de(s)}. ${t}`);
    T.push(`${san} ist es nicht.`)}}
  if(K.art=='muster')for(const S of Ku.mischung(K,undefined,()=>0))T.push(S.warum,S.bedingung&&SAETZE.fehlt.replace('{t}',S.bedingung.text),S.bedingung&&'Bedingung: '+Ku.bedingungKurz(S.bedingung),S.besser&&'Besser ist: '+Ku.zugWorte(S.fen,S.besser)+'.');
  for(const t of T)if(t)pruefe(t,K.id)}});

test('Stimme: auch alles, was der Abspieler tatsächlich mit Stimme sagt',async()=>{
 for(const K of KURSE){const gesagt=[],tiefe=new Set;let fen=null,kn=[],n=0;
  const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say:(t,c,v=t)=>{if(v)gesagt.push(v)},stufen:null,acts:l=>{kn=l.filter(Boolean);const ja=kn.find(x=>x[0]==SAETZE.ja);if(ja)setImmediate(ja[1])},tiefer:async()=>null,bar(){},line(){},tick(){},alive(){},
   talk:{replaceChildren(){}},hush(){},quiet:async()=>{},
   // erst ein falscher Zug nach dem anderen (sonst, Tipp, Lösung), an jeder zweiten Frage der gesuchte
   input:()=>{const c=new Chess(fen),m=c.moves();return Promise.resolve({m:c.move(m[n++%m.length])})}};
  assert.equal((await spiele(ctx,K,{warte:w})).fertig,true);
  if(K.art=='muster'){ctx.acts=l=>{const k=l.filter(Boolean),ja=k.find(x=>x[0]=='Ja');if(ja)setImmediate(ja[1])};
   await uebe(ctx,K,Ku.mischung(K,undefined,()=>0),{warte:w})}
  // Übungen nach dem Film: beliebige Züge, ohne und mit Gegner
  for(const u of K.ueben||[])for(const engine of[null,async f=>new Chess(f).moves()[0]]){ctx.acts=()=>{};await uebung({...ctx,engine,bewerte:async()=>0},u)}
  assert.ok(gesagt.length,K.id);for(const t of gesagt)pruefe(t,K.id)}});
