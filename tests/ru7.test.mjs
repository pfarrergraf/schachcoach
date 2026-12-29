// RU.7 Ton-Lücken: tools/ton-luecken.mjs findet stumme Coach-Texte (drittes Argument), Fließtext nur über innerHTML und Texte ohne
// Sprechform; Schlüssel ohne Zeilennummer; neu() meldet nur unbekannte statische Stellen ohne Grund. Geprüft am künstlichen Quelltext –
// ob das Repo neue Lücken hat, meldet npm run check nur als Hinweis.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as T from '../tools/ton-luecken.mjs';import {norm} from '../voice.js';

const SRC=`function eins(){say('Fester Satz.');say(\`Spiele bis Zug \${n}.\`);say('Stumm hier.','',null);
 ask(x?'Dein Zug?':'Was nun?','',null);say(t,'good',e?.t?undefined:null);say(\`\${de(m.san)}. Gut gespielt.\`)}
async function baumSparring(){say(h.text,'',null)}
const zwei=()=>{talk.innerHTML=\`<div class="bm"><h3>Titel</h3><p>Hier steht ein ganzer Satz für dich.</p></div>\`;el.innerHTML='<b>3</b>'}
function drei(){say('Unbekannter Satz ohne Clip.');say(f(a,b(c)),'stat',null)}`;
const FEST=new Set(['Fester Satz.','Gut gespielt.','Dein Zug?','Springer nach f3'].map(norm)),has=k=>FEST.has(k);
const L=(src=SRC)=>T.luecken(has,{dateien:['x.js'],quelle:()=>src});

test('argumente: verschachtelte Klammern, Zeichenketten mit Komma und Vorlagen mit ${…}',()=>{
 const s="say(`a, ${f(1,2)}`, 'b,c', g(h[1],{x:2}))";assert.deepEqual(T.argumente(s,3).args,["`a, ${f(1,2)}`","'b,c'","g(h[1],{x:2})"])});

test('aufrufe: say/ask mit umgebender Funktion, innerHTML mit Ausdruck',()=>{const A=T.aufrufe('x.js',SRC);
 assert.equal(A.filter(a=>a.fn=='say').length,8);assert.equal(A.filter(a=>a.fn=='ask').length,1);assert.equal(A.filter(a=>a.fn=='innerHTML').length,2);
 assert.deepEqual([...new Set(A.map(a=>a.funktion))],['eins','baumSparring','zwei','drei'])});

test('luecken: stumm, bedingt, nur HTML, ohne Sprechform, zusammengesetzt; Gründe für Sparring und stat',()=>{const X=L(),art=t=>X.find(x=>x.text.includes(t))?.art;
 assert.equal(art('Stumm hier.'),'stumm');assert.equal(art("x?'Dein Zug?'"),'stumm');assert.equal(X.find(x=>x.text.includes("x?'Dein Zug?'")).sprechbar,'nein','„Was nun?“ fehlt in der Satzliste');
 assert.equal(X.find(x=>x.text=='t')?.art,'bedingt');assert.equal(art('Hier steht ein ganzer Satz'),'text');assert.equal(art('Unbekannter Satz'),'nein');
 assert.equal(art('Spiele bis Zug'),'zusammengesetzt');assert.ok(!X.some(x=>/Fester Satz|Gut gespielt/.test(x.text)),'feste Sätze und „Zug, dann fester Rest“ sind keine Lücke');
 assert.ok(!X.some(x=>x.text.includes('<b>3</b>')),'innerHTML ohne Satz zählt nicht');
 assert.match(X.find(x=>x.funktion=='baumSparring').grund,/BE\.3/);assert.match(X.find(x=>x.text.startsWith('f(a')).grund,/stat/);
 assert.ok(X.every(x=>x.vorschlag&&x.zustaendig&&x.wo),'jede Stelle mit Vorschlag, Zuständigkeit und Bildschirm')});

test('Schlüssel ohne Zeilennummer: verschobene Zeilen sind nicht neu, ein neuer stummer Satz schon',()=>{const B=L().map(x=>x.schluessel);
 assert.deepEqual(T.neu(L('\n\n\n'+SRC),B),[]);const N=T.neu(L(SRC+"\nfunction vier(){say('Noch ein stummer Satz.','',null)}"),B);
 assert.equal(N.length,1);assert.equal(N[0].funktion,'vier');assert.ok(!T.neu(L(),[]).some(x=>x.grund||!T.STATISCH.includes(x.art)),'neu: nur statische Arten ohne Grund')});

test('Doku: Abschnitte Stand und bekannt, Liste lesbar; statischer Lauf über das Repo braucht keine Satzliste',()=>{
 const d=fs.readFileSync(T.DOC,'utf8');assert.ok(T.abschnitt(d,'stand')?.includes('| Bildschirm / Übungsform |'));
 const b=T.bekannt(d);assert.ok(Array.isArray(b)&&b.length>0&&b.every(k=>k.split('|').length==4));
 for(const t of ['Sparring','Zahl im Satz','npm run check','RU6_SAETZE'])assert.ok(d.includes(t),t);
 const t0=Date.now(),X=T.luecken(null);assert.ok(X.length>0&&Date.now()-t0<5000);assert.ok(X.every(x=>T.STATISCH.includes(x.art)),'ohne Satzliste nur statische Arten')});
