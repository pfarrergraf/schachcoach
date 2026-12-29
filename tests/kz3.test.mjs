// KZ.3 Einstieg und Prüfung (kinder/lauf.js) mit gespielter Bühne: Brett, Knöpfe und Züge kommen aus dem Test. Nur erfundene Daten („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as L from '../kinder/lauf.js';import * as K from '../kinder/ansicht.js';import * as P from '../kinder/pruefung.js';
const datei=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const DATEN=JSON.parse(datei('kinder/pruefung.json'));
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
const text=h=>h.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]*>/g,' ');
class Stop extends Error{}

// Bühne: kind(a) entscheidet je Aufgabe {ok:true|false} oder 'x' (Später weiter); weiter(n) beantwortet „Weiter“ nach der n-ten Antwort
function buehne({st,einstieg='ja',kind=()=>({ok:true}),weiter=()=>1}={}){
 const log={ask:[],say:[],gezeigt:[],tab:null,seite:null,satz:null,arrows:[],hints:[]};let knoepfe=[],zug=null,n=0,lebt=true;
 const B={el:{addEventListener:(t,f)=>{B.tip=f},removeEventListener:()=>{B.tip=null}},set(fen,o={}){B.fen=fen;B.side=o.side},arrows:l=>log.arrows.push(l),hint:l=>log.hints.push(l),at:e=>e.sq,draw(){},can:null};
 const druecke=t=>knoepfe.find(x=>x[0]===t)[1]();
 // die gerade gestellte Aufgabe steht im Speicher (naechste(z) ist aus dem Zustand wiederholbar)
 const jetzt=()=>P.naechste(K.lesen(st).pruefung.z);
 const antworte=()=>{const a=jetzt(),w=kind(a);log.gezeigt.push(a.id);assert.equal(B.fen,a.fen,'die Stellung der Aufgabe steht auf dem Brett');if(w==='x')return druecke(L.KNOPF.spaeter);
  if(a.art==='zug')return zug({m:{san:w.ok?a.ziel[0]:'Kxx'}});
  if(a.art==='felder'){for(const sq of w.ok?a.ziel:['a1'])B.tip({sq,preventDefault(){}});return druecke(L.KNOPF.pruefen)}
  return knoepfe[w.ok?a.ziel:(a.ziel+1)%a.wahl.length][1]()};
 const c={B,say:t=>log.say.push(t),ask:t=>t&&log.ask.push(t),pause:async()=>{},alive:()=>{if(!lebt)throw new Stop},tab:t=>{log.tab=t},start:(t,fn)=>fn(),
  acts:l=>{knoepfe=l.filter(Boolean);if(knoepfe.some(x=>x[0]===L.KNOPF.spaeter))setTimeout(antworte,0)},
  input:()=>new Promise(r=>{zug=r}),
  choose:async l=>{const t=l.map(x=>x[0]);log.knoepfe=t;if(t.includes(L.KNOPF.ja))return einstieg;if(t.includes(L.KNOPF.weiter))return weiter(++n);return l.find(x=>x[2])?.[1]??l[0][1]}};
 const h={app:()=>c,S:K.mitProbe({STUFEN:K.PROBE.STUFEN,lektionen:()=>[]}),gruppe:'k8',st,daten:DATEN,rate:()=>1,seite:(f,satz)=>{log.seite=f;log.satz=satz}};
 return{c,h,log,B,aus:()=>{lebt=false}}}

test('KZ.3 Einstieg „Noch nicht“: gleich Stufe 0, keine Prüfung',async()=>{const st=speicher(),{h,log}=buehne({st,einstieg:'nein'});
 await L.einstieg(h);const s=K.lesen(st);assert.equal(s.einstieg,'nein');assert.equal(s.stufe,0);assert.equal(s.pruefung,null);assert.equal(log.tab,'home');
 assert.equal(log.ask[0],'Weißt du schon, wie man Schach spielt?');assert.equal(K.naechster(s,h.S,'k8').stufe,0)});

test('KZ.3 Einstieg „Ja“: Prüfung bis zum Ende, Ergebnis als Zahl, Ergebnisseite mit Knopf zum Start',async()=>{const st=speicher(),{h,log}=buehne({st,einstieg:'ja'});
 await L.einstieg(h);const s=K.lesen(st);assert.equal(s.einstieg,'ja');assert.ok(s.pruefung.ergebnis,'Ergebnis gespeichert');assert.equal(typeof s.stufe,'number');
 assert.ok(log.gezeigt.length>=P.MIN&&log.gezeigt.length<=P.MAX,'8 bis 14 Aufgaben: '+log.gezeigt.length);assert.equal(s.stufe,s.pruefung.ergebnis.stufe);assert.ok(s.stufe>=4,'alles richtig: weit oben');
 assert.equal(log.tab,'home');assert.equal(typeof log.seite,'function');const html=log.seite();assert.match(html,/data-kz="heim"/);assert.match(html,/Zum Start/);assert.match(html,/class="pg kd"/);
 assert.doesNotMatch(text(html),/\d/,'keine Zahl, keine Note');assert.match(text(html),/Das klappt schon/);assert.equal(log.satz,s.pruefung.ergebnis.satz.k8);
 assert.equal(K.naechster(s,h.S,'k8').art,'lektion','danach geht es mit einer Lektion weiter');
 assert.deepEqual(log.knoepfe,[L.KNOPF.weiter],'nach der letzten Antwort nur „Weiter“')});

test('KZ.3 alles falsch: tiefe Stufe, jede Rückmeldung ehrlich',async()=>{const st=speicher(),{h,log}=buehne({st,kind:()=>({ok:false})});
 await L.einstieg(h);const s=K.lesen(st);assert.ok(s.stufe<=1,'Stufe '+s.stufe);assert.ok(log.say.filter(t=>t.startsWith(L.SATZ.falsch)).length>=P.MIN)});

test('KZ.3 abbrechen und später fortsetzen: Stand nach jeder Antwort, es geht mit derselben Aufgabe weiter',async()=>{const st=speicher();
 // drei Antworten, dann „Später weiter“ beim Weiter-Knopf
 let b=buehne({st,weiter:n=>n<3?1:'x'});await L.einstieg(b.h);let s=K.lesen(st);assert.equal(s.pruefung.z.verlauf.length,3);assert.equal(s.pruefung.ergebnis,undefined);assert.equal(b.log.tab,'home');
 assert.equal(K.naechster(s,b.h.S,'k8').art,'pruefung');const offen=P.naechste(s.pruefung.z).id;
 // mitten in einer Aufgabe abbrechen: nichts wird gezählt
 b=buehne({st,kind:()=> 'x'});await L.pruefung(b.h);s=K.lesen(st);assert.equal(s.pruefung.z.verlauf.length,3);assert.deepEqual(b.log.gezeigt,[offen]);
 assert.ok(b.log.say.includes(L.SATZ.weiter),'begrüßt beim Fortsetzen');assert.ok(b.log.say.includes(L.SATZ.spaeter));
 b=buehne({st});await L.pruefung(b.h);s=K.lesen(st);assert.equal(b.log.gezeigt[0],offen,'dieselbe Aufgabe');assert.ok(s.pruefung.ergebnis)});

test('KZ.3 neue Prüfung nach einer fertigen: andere Stellungen, wo es geht',()=>{P.laden(DATEN);const z0=P.start({gruppe:'k8',seed:7});let z=z0;for(let a;(a=P.naechste(z));)z=P.antwort(z,{ok:true});
 const alt={pruefung:{z,ergebnis:P.ergebnis(z)}},neu=L.zustand(alt,P,'k8');assert.equal(neu.verlauf.length,0);assert.deepEqual(neu.vorher,z.verlauf.map(e=>e.id));
 assert.equal(L.zustand({pruefung:{z}},P,'k8'),z,'angefangene geht weiter');assert.equal(L.zustand({pruefung:{z:{v:99}}},P,'k8').verlauf.length,0,'veralteter Zustand: neu')});

test('KZ.3 Aufgabe: höchstens SEK Sekunden je Aufgabe, Tipp zählt, Abbruch löst das Antippen',async()=>{P.laden(DATEN);const st=speicher(),{c,B}=buehne({st});
 c.acts=l=>{c.k=l.filter(Boolean)};let zug;c.input=()=>new Promise(r=>{zug=r});
 const a=P.aufgabe(DATEN.a.find(x=>(DATEN.t[x.thema]||{}).art==='zug').id);const t0=Date.now(),jetzt=Date.now;
 const p=L.aufgabe(c,a,'k8');assert.deepEqual(c.k.map(x=>x[0]),[L.KNOPF.tipp,L.KNOPF.spaeter]);c.k[0][1]();assert.deepEqual(c.k.map(x=>x[0]),[L.KNOPF.spaeter],'Tipp nur einmal');
 Date.now=()=>t0+10*60e3;try{zug({m:{san:a.ziel[0]}});const r=await p;assert.equal(r.sek,L.SEK);assert.equal(r.tipp,true);assert.equal(r.eingabe,a.ziel[0])}finally{Date.now=jetzt}
 const f=P.aufgabe(DATEN.a.find(x=>(DATEN.t[x.thema]||{}).art==='felder').id),b=buehne({st});b.c.acts=l=>{b.c.k=l.filter(Boolean)};
 L.aufgabe(b.c,f,'k8');assert.ok(b.B.tip,'Felder antippen');b.aus();b.B.tip({sq:'a1',preventDefault(){}});assert.equal(b.B.tip,null,'nach dem Verlassen der Übung hört das Brett nicht mehr zu')});

test('KZ.3 Rückmeldung zeigt auf dem Brett, was richtig gewesen wäre',()=>{P.laden(DATEN);const {c,log}=buehne({st:speicher()});
 const nach=art=>P.aufgabe(DATEN.a.find(x=>(DATEN.t[x.thema]||{}).art===art).id);
 // die Rückmeldung eines Aufrufs, alle Blasen zusammen (KZ.9: höchstens zwei Sätze je Blase)
 let n=0;const satz=()=>{const t=log.say.slice(n).join(' ');n=log.say.length;return t};
 const z=nach('zug');L.rueckmeldung(c,z,{ok:false,eingabe:'Kxx'},'k8');assert.equal(log.arrows.at(-1).length,1);assert.match(satz(),/^Nicht ganz\./);
 const f=nach('felder');L.rueckmeldung(c,f,{ok:false,eingabe:['a1']},'k8');assert.deepEqual(log.hints.at(-1),f.ziel);satz();
 const w=nach('wahl');L.rueckmeldung(c,w,{ok:true,eingabe:w.ziel},'k8');const r=satz();assert.match(r,/^Richtig\./);assert.ok(!r.includes(L.SATZ.loesung));
 L.rueckmeldung(c,w,{ok:false,eingabe:(w.ziel+1)%w.wahl.length},'k8');assert.ok(satz().includes(L.SATZ.loesung+' '+w.wahl[w.ziel].k8+'.'),'bei „wählen“ die richtige Antwort im Satz')});

test('KZ.3 feste Sätze: kurz, ohne Zahl, ohne Lob ohne Grund',()=>{for(const t of Object.values(L.SATZ))for(const s of t.split(/(?<=[.?!])\s+/)){assert.ok(s.split(/\s+/).length<=12,s);assert.doesNotMatch(s,/\d|super|toll|klasse/i,s)}});

test('KZ.3 Einbau: Abläufe laden erst beim Tippen, Dateien offline, kein Stand im Repository',()=>{const a=datei('kinder/ansicht.js'),sw=datei('sw.js');
 assert.match(a,/import\('\.\/lauf\.js'\)/);assert.deepEqual(K.LAEUFE,['einstieg','pruefung','lektion','spielen','aufgaben']);
 for(const f of ['kinder/lauf.js','kinder/stufen.js','kinder/pruefung.js','kinder/pruefung.json'])assert.match(sw,new RegExp(`'${f.replace('.','\\.')}'`),f);
 assert.doesNotMatch(datei('kinder/lauf.js'),/localStorage\.setItem/,'schreibt nur über Zu.sk');assert.match(datei('kinder/lauf.js'),/Zu\.sk\(STAND\)/)});

test('KZ.3 Ergebnisseite: die höchsten Themen zuerst, groß geschrieben, höchstens vier',()=>{const S=K.mitProbe({STUFEN:K.PROBE.STUFEN,lektionen:()=>[]});
 const h=L.ergebnisHtml({e:{stufe:5,kann:['turm','wert','drohung','gabel','abzug'],satz:{k8:'Das klappt schon: Gabel und Abzug.'}},S,gruppe:'k8',namen:{drohung:'die Frage „Was will er?“',gabel:'Gabel',abzug:'Abzug'}});
 assert.deepEqual([...h.matchAll(/<li>([^<]*)<\/li>/g)].map(m=>m[1]),['Gabel','Abzug','Wert','Die Frage „Was will er?“']);assert.match(h,/Die Eröffnung/)});
