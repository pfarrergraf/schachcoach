import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {segments,norm,hash} from '../voice.js';import {TEXTE} from '../tools/stimme.mjs';import {texte,liste} from '../varianten.js';import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';import {teile} from '../varianten.js';
const root=new URL('../',import.meta.url),lies=f=>fs.readFileSync(new URL(f,root),'utf8'),alle=new Set(Object.values(TEXTE).flatMap(p=>Object.keys(p))),da=k=>alle.has(hash(k));
test('Stimme: keine Sprachausgabe des Geräts, keine zweite Stimme',()=>{for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.js')))assert.doesNotMatch(lies(f),/speechSynthesis|SpeechSynthesisUtterance|Gerätestimme|[Pp]iper/,f)});
// Rückfall auf die Sprachausgabe des Geräts nur im Kinderzugang, nur an einer Stelle
test('Stimme: Sprachausgabe des Geräts nur in kinder/ansicht.js',()=>{for(const f of fs.readdirSync(new URL('kinder/',root)).filter(f=>f.endsWith('.js')&&f!='ansicht.js'))assert.doesNotMatch(lies('kinder/'+f),/speechSynthesis|SpeechSynthesisUtterance|[Pp]iper/,f)});
test('Stimme: jeder feste Satz aus say/ask/listen hat einen Text für die Stimme',()=>{const fehlt=[];
 for(const f of ['app.js','kette.js','varianten.js']){const s=lies(f);for(const m of s.matchAll(/(?<![\w.])(?:ctx\.)?(?:say|ask|listen)\('([^'\\]{2,})'(,[^)]*,null)?/g))if(!m[2]&&!segments(m[1],da))fehlt.push(f+': '+m[1])}assert.deepEqual(fehlt,[])});
test('Stimme: Kofferpacken wird vollständig gesprochen',()=>{for(const t of ['Noch einmal ab Zug 7.','Spiele alles von vorn bis Zug 15.','Gesucht war: Sbd2.','Gesucht war: 0-0.','12 Züge richtig. Neuer Rekord.','Bis Zug 9 ist das Theorie. Danach schlägt die Engine den Zug vor: Hier lernst du Stellungen, keine feste Theorie.'])assert.ok(segments(t,da),t);
 for(const S of JSON.parse(lies('linien.json')).systeme)for(const l of S.linien){for(const[z,f]of Object.entries(l.f||{}))for(const t of [`Zug ${z}: ${f.q}`,`Richtig. ${f.w}`,`Nicht ganz. ${f.w}`])assert.ok(segments(t,da),t);if(l.fa)assert.ok(segments(`Der Gegner weicht ab. ${l.fa.q}`,da),l.fa.q)}});
test('Stimme: Nebenvarianten werden vollständig gesprochen',()=>{const V=JSON.parse(lies('varianten.json')).k,fehlt=[];let n=0;
 for(const L of LESSONS)for(const[k,T]of teile(L).entries()){const c=new Chess();for(const[ply,x]of T.nodes.entries()){const san=typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,fen=c.fen();
  if(ply>=T.at)for(const v of liste(x,V[k?`${L.id}~${k}:${ply}`:`${L.id}:${ply}`]?.v)){let e;try{e=texte(v,fen,san)}catch{continue}n++;for(const t of [e.sprechSatz,e.sprechLang])if(!segments(t,da))fehlt.push(t)}c.move(san)}}
 assert.ok(n>100);assert.deepEqual(fehlt.slice(0,8),[])});
test('Ton-Menü: „An“ und „Aus“ schalten die Stimme wirklich',()=>{const z=lies('app.js').split('\n').find(l=>l.includes("on('[data-vid]'"));let klick;const S={voice:false},rufe=[],V={hush:()=>rufe.push('hush')};
 new Function('on','S','V','save','vo','paint','listen',z.replace(/;\s*$/,''))((_,f)=>klick=f,S,V,()=>rufe.push('save'),()=>{},()=>{},t=>rufe.push(t));
 klick({dataset:{vid:'an'}});assert.equal(S.voice,true);assert.deepEqual(rufe,['save','Ich lese dir jetzt vor.']);klick({dataset:{vid:'aus'}});assert.equal(S.voice,false)});
