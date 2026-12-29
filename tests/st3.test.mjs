// ST.3 Eröffnungsnamen: richtiges Deutsch in Schrift und Ton. repertoire.json (nm) und openings.json führen die Namen roh
// („Damenbauernspiel: beschleunigt London-System“); was die Übungen ansagen, geht durch vertiefung.js nameDe.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Bm from '../baum.js';import {coachLauf,KNOPF} from '../coachpartie-lauf.js';import {nameDe,namenDe} from '../vertiefung.js';
import {TEXTE} from '../tools/stimme.mjs';import {hash,norm,segments} from '../voice.js';import {de} from '../explain.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const R=json('repertoire.json'),baum={weiss:Bm.baum(R,'weiss'),schwarz:Bm.baum(R,'schwarz')};
const roh=new Set;JSON.stringify(R,(k,v)=>{if(k=='nm'&&typeof v=='string')roh.add(v);return v});
// Vorrat: die Namen vor dem Doppelpunkt der Folgentitel (tools/vorrat.mjs nameVon)
const vorrat=fs.readdirSync(new URL('../vorrat/',import.meta.url)).filter(f=>f.endsWith('-folgen.json')).flatMap(f=>json('vorrat/'+f).folgen.map(F=>F.titel.split(': ')[0]));

// ungebeugtes Adjektiv vor einem Nomen, englische Reste, Personenname ohne Bindestrich vor dem Kopfwort, Doppelpunkt
const FEHLER=[[/\b(beschleunigt|abgelehnt|angenommen|klassisch|modern|offen|geschlossen|normal|symmetrisch|umgekehrt|verzögert|alt|ruhig) [A-ZÄÖÜ]/,'ungebeugt'],
 [/\b(Variation|Attack|Defen[cs]e|Old|Indian|Accelerated|Accepted|Declined|Opening|Line|Sicilian|Knight|Bishop|Queen|King|Fried|Liver)\b/,'englisch'],
 [/(?<![\p{L}-])\p{Lu}[\p{L}'-]*[a-df-qs-zäöüß] (Variante|Verteidigung|Angriff|Gambit|System|Linie|Eröffnung)\b/u,'ohne Bindestrich'],[/:/,'Doppelpunkt']];
const fehler=t=>FEHLER.filter(([r])=>r.test(t)).map(([,w])=>w);

test('ST.3: die Beispiele des Eigentümers – gebeugt, Normalvariante, mit und ohne ECO',()=>{
 assert.equal(nameDe('Damenbauernspiel: beschleunigt London-System'),'Damenbauernspiel, beschleunigtes London-System');
 assert.equal(nameDe('Indische Verteidigung: beschleunigt London-System'),'Indische Verteidigung, beschleunigtes London-System');
 assert.equal(nameDe('Königsspringerspiel: normal Variante'),'Königsspringerspiel, Normalvariante');
 assert.equal(nameDe('C40 Königsspringerspiel: normal Variante'),'Königsspringerspiel, Normalvariante');
 assert.equal(nameDe('Caro-Kann: beschleunigt Panov Angriff, modern Variante'),'Caro-Kann, beschleunigter Panow-Angriff');
 assert.equal(nameDe('Blackmar-Diemer-Gambit angenommen: Ziegler Verteidigung'),'Angenommenes Blackmar-Diemer-Gambit, Ziegler-Verteidigung');
 assert.equal(nameDe('Polnische Eröffnung, mit d5'),'Polnische Eröffnung mit d5');
 assert.equal(nameDe(null),null)});

test('ST.3: jeder Name des Repertoires und des Vorrats ist deutsch und gebeugt',()=>{
 assert.ok(roh.size>200,'Namen im Repertoire: '+roh.size);assert.ok(vorrat.length>20,'Folgen im Vorrat: '+vorrat.length);
 // die Prüfung selbst greift: roh fällt sie an
 for(const t of ['Damenbauernspiel: beschleunigt London-System','Sizilianisch: Alapin Variante','Bird-Eröffnung: Dutch Variante'])assert.ok(fehler(t).length,t);
 const schlecht=[...roh,...vorrat].map(t=>[t,nameDe(t)]).filter(([,d])=>fehler(d).length).map(([t,d])=>`${t} -> ${d} (${fehler(d)})`);
 assert.deepEqual(schlecht,[])});

// Schein-Kontext wie tests/st2.test.mjs: zuege = eigene Züge in SAN, danach „Runde beenden“
function schein(zuege){const log=[],Q=[...zuege];let jetzt=[];
 return{log,B:{can:null,set(){},hint(){}},say:(t,c='',v=t)=>log.push({t,v}),ask(){},bar(){},pause:async()=>{},alive:()=>true,de,acts:l=>{jetzt=l},
  input:()=>{const z=Q.shift();if(!z){const b=jetzt.find(x=>x[0]==KNOPF.beenden);setTimeout(()=>b[1](),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{const k=l.map(x=>x[0]);if(k.includes(KNOPF.nochEine))return 0;return k.includes(KNOPF.weiter)?'weiter':l.at(-1)[1]}}}
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const namenDerRunde=async(system,zuege)=>{const c=schein(zuege);await coachLauf(c,{system},{baum,rechne:nie},{rng:()=>0,ende:6});
 return c.log.filter(x=>x.t.startsWith('Eröffnung: '))};

test('ST.3: die Coach-Runde sagt den Namen deutsch an, Schrift und Ton gleich, und je Name nur einmal',async()=>{
 const L=await namenDerRunde('london',['d4','Bf4','Nf3','e3','Bd3']),I=await namenDerRunde('ital',['e4','Nf3','Bc4','c3','d3']),C=await namenDerRunde('caro',['c6','d5']);
 const T=[...L,...I,...C].map(x=>x.t);
 assert.ok(T.includes('Eröffnung: Damenbauernspiel, beschleunigtes London-System.'),T.join('\n'));
 assert.ok(T.includes('Eröffnung: Königsspringerspiel, Normalvariante.'),T.join('\n'));
 assert.ok(T.includes('Eröffnung: Caro-Kann, Vorstoßvariante.'),T.join('\n'));
 for(const x of [...L,...I,...C]){assert.equal(x.v,x.t);assert.deepEqual(fehler(x.t.slice(11)),[],x.t)}
 for(const l of [L,I,C])assert.equal(new Set(l.map(x=>x.t)).size,l.length,l.map(x=>x.t).join('\n'))});

test('ST.3: Liste für die Vertonung – jeder Name als eigener Baustein, „Eröffnung:“ + Name lässt sich sprechen',()=>{
 const N=namenDe(R),H=new Set(Object.values(TEXTE).flatMap(Object.keys));
 assert.equal(N.length,new Set([...roh].map(nameDe)).size);assert.ok(N.length>150,'Namen: '+N.length);
 const fehlt=N.filter(n=>!H.has(hash(norm(n+'.'))));assert.deepEqual(fehlt,[]);
 const has=k=>H.has(hash(k));for(const n of N)assert.ok(segments(`Eröffnung: ${n}.`,has),'nicht zusammensetzbar: '+n)});

test('ST.3: Kartentitel des Repertoires deutsch, wenn app.js nameDe mitgibt (baum.js lädt vertiefung.js nicht: Zyklus über begleiter.js)',async()=>{
 const Ln=await import('../lernen.js'),{LESSONS,PATH}=await import('../lessons.js');
 const titel=B=>{const K=Ln.katalog({lessons:LESSONS,pfad:PATH});Bm.registriere(K,B);return[...new Set(K.nach.zug.flatMap(k=>k.ziel.filter(z=>z.l=='baum:weiss').map(z=>z.titel)))]};
 const T=titel(Bm.baum(R,'weiss',{nameDe})),roh=titel(Bm.baum(R,'weiss'));
 assert.ok(roh.some(t=>t.includes('beschleunigt London-System')),'ohne nameDe roh wie bisher');
 assert.ok(T.includes('Repertoire Weiß: Damenbauernspiel, beschleunigtes London-System'),T.join('\n'));
 for(const t of T)assert.deepEqual(fehler(t.replace(/^Repertoire [^:]+: /,'')),[],t)});

test('ST.3: „Baum ansehen“ zeigt den Namen der Stellung deutsch (notizen().name), ohne nameDe roh wie bisher',()=>{
 const B=Bm.baum(R,'weiss',{nameDe}),id=Bm.finde(B,['d4','d5','Bf4']);
 assert.equal(Bm.notizen(B,id).name,'Damenbauernspiel, beschleunigtes London-System');
 assert.equal(Bm.notizen(Bm.baum(R,'weiss'),id).name,'Damenbauernspiel: beschleunigt London-System')});
