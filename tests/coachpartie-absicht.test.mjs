// CO.11 (d): Absicht des Gegners in benannten Stellungen – vor der Frage nach dem Zug sagt der Coach, was der Aufbau des Gegners will
// (Tafel, Begleiter, Notizen des Baums). Keine Rechnung; der Gegner zieht aus einem festen Schein-Vorrat.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {de} from '../explain.js';
import {abdeckung} from '../tools/co-absicht.mjs';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const D=lies('repertoire.json'),BG=lies('begleiter.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const nie=()=>{throw new Error('keine Rechnung im Browser')};
// der Gegner spielt genau den nächsten Zug aus zug (SAN); begleite wie app.js: der Gegnerplan als Satz, wenn der Begleiter ihn hat
const q=(zug,mehr={})=>({baum,rechne:nie,vorrat:f=>Co.epd(f)==Co.epd(zug.fen)?[{san:zug.san,a:1}]:null,...mehr});
async function lageNach(farbe,pfad,san,mehr={}){const s=Co.runde({farbe,pfad},q({fen:fen(pfad.join(' ')),san},mehr),{rng:()=>0});
 const g=await s.schritt();assert.equal(g.art,'gegner');assert.equal(g.san,san);const d=await s.schritt();assert.equal(d.art,'du');return d}

test('Pilot 4…Lg4: gegnerAufbau nimmt den Satz der Tafel',()=>{const F=fen('e4 e5 Nf3 Nc6 Bc4 d6 c3 Bg4');
 assert.deepEqual(Co.gegnerAufbau(F,{B:baum.weiss,soll:'d3'}),{text:Co.ABWAEGEN[Co.epd(F)].gegner,quelle:'tafel'})});

test('London gegen frühes …c5 (benannt): der Gegnerplan des Begleiters steht gleich hinter dem Zug, einmal, ohne die Bausteine des Zugs',async()=>{
 const pfad=['d4','d5','Bf4'],gp=BG.e[Co.epd(fen('d4 d5 Bf4 c5'))].gegnerplan;
 const d=await lageNach('weiss',pfad,'c5',{begleiter:BG,begleite:()=>[{t:gp}]});
 assert.match(d.lage[0],/^Eröffnung: /);assert.equal(d.lage[1],Co.fuell(Co.FEST.lageZug,{zug:'c5'}));assert.equal(d.lage[2],gp,d.lage.join('\n'));
 assert.equal(d.lage.filter(x=>x==gp).length,1,d.lage.join('\n'));
 const b=Co.gegnerSatz(fen(pfad.join(' ')),'c5');if(b&&b!=gp)assert.ok(!d.lage.includes(b),d.lage.join('\n'))});

test('ohne Begleiter-Daten im Ablauf: der Satz aus begleite steht trotzdem nur einmal',async()=>{
 const gp=BG.e[Co.epd(fen('d4 d5 Bf4 c5'))].gegnerplan,d=await lageNach('weiss',['d4','d5','Bf4'],'c5',{begleite:()=>[{t:gp}]});
 assert.equal(d.lage.filter(x=>x==gp).length,1,d.lage.join('\n'))});

test('Caro-Kann, Vorstoß mit Nf3 (benannt): Satz aus der Notiz des Baums, deren Gegenstand Weiß ist',async()=>{
 const d=await lageNach('schwarz',['e4','c6','d4','d5','e5','Bf5'],'Nf3');
 assert.ok(d.lage.includes('Weiß will schnell rochieren.'),d.lage.join('\n'));
 assert.equal(d.lage.indexOf('Weiß will schnell rochieren.'),2,d.lage.join('\n'))});

test('Stellung ohne neuen Namen: kein Satz zum Aufbau, die Bausteine des Zugs bleiben',async()=>{
 // 1.d4 d5 2.Bf4 c5 3.e3 Nc6: der Begleiter hätte einen Gegnerplan, der Name bleibt aber derselbe
 const Z={[Co.epd(fen('d4 d5 Bf4'))]:'c5',[Co.epd(fen('d4 d5 Bf4 c5 e3'))]:'Nc6'},F=fen('d4 d5 Bf4 c5 e3');
 const s=Co.runde({farbe:'weiss',pfad:['d4','d5','Bf4']},{baum,rechne:nie,begleiter:BG,vorrat:f=>Z[Co.epd(f)]?[{san:Z[Co.epd(f)],a:1}]:null},{rng:()=>0});
 await s.schritt();await s.schritt();await s.antworte('e3');assert.equal((await s.schritt()).san,'Nc6');const d=await s.schritt();
 const ga=Co.gegnerAufbau(fen('d4 d5 Bf4 c5 e3 Nc6'),{B:baum.weiss,begleiter:BG});assert.ok(ga,'Begleiter hat hier einen Gegnerplan');
 assert.ok(!d.lage.some(x=>x.startsWith('Eröffnung')),d.lage.join('\n'));assert.ok(!d.lage.includes(ga.text),d.lage.join('\n'));
 const b=Co.gegnerSatz(F,'Nc6');if(b)assert.ok(d.lage.includes(b),d.lage.join('\n'))});

test('Abdeckung: jeder Satz nennt nicht den erwarteten Zug und kündigt nichts an; Untergrenze, Quellen bekannt',()=>{
 const A=abdeckung(D,BG),mit=A.filter(x=>x.text);
 assert.ok(A.length>=350,'benannte Stellungen: '+A.length);assert.ok(mit.length>=74,'mit Absichtssatz: '+mit.length);
 for(const x of mit){assert.ok(['tafel','begleiter','baum','absicht'].includes(x.quelle));assert.ok(!Co.enthaelt(x.text,x.soll,de),x.text+' / '+x.soll);
  assert.doesNotMatch(x.text,/\?|Falle|Achtung|\bkann\b|Wege/,x.text)}
 // kein eigener Plan aus den Notizen („du“ als Gegenstand)
 for(const x of mit.filter(x=>x.quelle=='baum'))assert.match(x.text,/^(Weiß|Schwarz|Sein|Seine) /,x.text)});

test('London 2…c5 3.e3 e6: der Gegnerplan steht in der Runde nur einmal, auch wenn der Name der Stellung wechselt (Browser 390×800)',async()=>{
 const Z={[Co.epd(fen('d4 d5 Bf4'))]:'c5',[Co.epd(fen('d4 d5 Bf4 c5 e3'))]:'e6'},gp=BG.e[Co.epd(fen('d4 d5 Bf4 c5'))].gegnerplan;
 const s=Co.runde({farbe:'weiss',pfad:['d4','d5','Bf4']},{baum,rechne:nie,begleiter:BG,vorrat:f=>Z[Co.epd(f)]?[{san:Z[Co.epd(f)],a:1}]:null},{rng:()=>0});
 await s.schritt();const a=await s.schritt();assert.ok(a.lage.includes(gp),a.lage.join('\n'));
 await s.antworte('e3');assert.equal((await s.schritt()).san,'e6');const b=await s.schritt();
 // ST.3: roh wechselt nur die Untervariante (Steinitz Gegengambit -> ohne), angesagt wird Eröffnung und eine Variante: keine zweite Zeile
 assert.ok(!b.lage.some(x=>x.startsWith('Eröffnung')),'derselbe Name zweimal: '+b.lage.join('\n'));assert.ok(!b.lage.includes(gp),b.lage.join('\n'))});
