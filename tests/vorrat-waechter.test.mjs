// VR.5 Wächter: Pakete ohne Rechnung prüfen (Folgen spielbar, jeder Wert mit Tiefe, Häufigkeit belegt, Prüfsumme des
// Repertoires). Geprüft werden alle Pakete in vorrat/ und ein Ersatzpaket aus einer Ersatz-Engine, an dem jede Prüfung
// einmal anschlagen muss.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {Chess} from '../chess.js';import {epd} from '../vorrat.js';
import {packe,pruefe,repPruef,abweichungen,rechne,lies,daten,repertoire,SYSTEME} from '../tools/vorrat.mjs';
const D=await daten();
const fenNach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};
const ersatzEngine=(cp=[20,10,-5])=>({size:4,analyse:async(fen,{depth,multi=1})=>new Chess(fen).moves({verbose:true}).slice(0,multi).map((m,i)=>({cp:cp[i]??-50,pv:[m.lan],depth}))});
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vorrat-w-')),datei=path.join(dir,'london.jsonl');
await rechne('london',D,{E:ersatzEngine(),datei,maxply:3});const M=lies(datei);fs.rmSync(dir,{recursive:true});
const P0=packe('london',D,M,{erzeugt:'2026-12-29'}),neu=()=>structuredClone(P0);

const ordner=new URL('../vorrat/',import.meta.url),pakete=fs.existsSync(ordner)?fs.readdirSync(ordner).filter(f=>f.endsWith('.json')&&!f.endsWith('-folgen.json')):[];
for(const f of pakete)test('Paket '+f+': Wächter ohne Befund',()=>{const P=JSON.parse(fs.readFileSync(new URL(f,ordner),'utf8'));
 assert.equal(P.id+'.json',f);assert.ok(SYSTEME[P.id],'unbekanntes System');assert.deepEqual(pruefe(P,D).slice(0,20),[])});

test('Ersatzpaket: Kopf mit Prüfsumme des Repertoires, Wächter ohne Befund',()=>{const P=neu();
 assert.match(P.rep.pruef,/^[0-9a-f]{16}$/);assert.ok(P.rep.n>0);assert.equal(typeof P.rep.offen,'number');assert.deepEqual(pruefe(P,D),[])});

test('Prüfsumme hängt nur an den eigenen Stellungen des Pakets und ihren Repertoirezügen',()=>{const P=neu(),rep=repertoire(D.R.weiss);
 assert.deepEqual(repPruef(P,rep),{n:P.rep.n,pruef:P.rep.pruef});
 const fremd=new Map(rep);fremd.set(epd(fenNach('e4 e5 Nf3 Nc6')),'Bb5');assert.equal(repPruef(P,fremd).pruef,P.rep.pruef,'Italienisch ändert London');
 const anders=new Map(rep);anders.set(epd(fenNach('d4 d5')),'c4');assert.notEqual(repPruef(P,anders).pruef,P.rep.pruef)});

test('Geändertes Repertoire oder falsches rep:1: Wächter schlägt an',()=>{const e=epd(fenNach('d4 d5'));
 const P=neu();P.rep.pruef='0'.repeat(16);assert.ok(pruefe(P,D).some(x=>/Prüfsumme/.test(x)));
 const Q=neu(),z=Q.k[e].z,r=z.find(y=>y.rep),o=z.find(y=>!y.rep);assert.equal(r.m,'Bf4');delete r.rep;o.rep=1;
 const b=pruefe(Q,D);assert.ok(b.includes(e+': Bf4: Repertoirezug ohne rep:1'));assert.ok(b.includes(e+': '+o.m+': rep:1, Repertoire hat Bf4'))});

test('Jede Prüfung schlägt an: Folge, Tiefe, Anteil, Partien, p, Art, Kopf',()=>{
 const fall=(was,f)=>{const P=neu();f(P);const b=pruefe(P,D);assert.ok(b.length,was+' nicht erkannt');return b};
 const e=epd(fenNach('d4')),mitF=P=>Object.entries(P.k).flatMap(([k,x])=>x.z.filter(z=>z.f).map(z=>[k,z]))[0];
 assert.ok(mitF(neu()),'kein Zug mit Folge im Ersatzpaket');
 assert.ok(fall('Folge',P=>{mitF(P)[1].f+=' Ke8xe1'}).some(x=>/Folge nicht spielbar/.test(x)));
 assert.ok(fall('Tiefe am Zug',P=>{delete P.k[e].z[1].t}).some(x=>/Wert ohne Tiefe/.test(x)));
 assert.ok(fall('Tiefe am Knoten',P=>{P.k[e].e=[20]}).some(x=>/Bewertung ohne Tiefe/.test(x)));
 const mitA=P=>P.k[e].z.find(z=>z.a);
 assert.ok(fall('Anteil',P=>{mitA(P).a+=.01}).some(x=>/ohne Beleg/.test(x)));
 assert.ok(fall('Partien',P=>{mitA(P).n+=1}).some(x=>/ohne Beleg/.test(x)));
 assert.ok(fall('Anteil fehlt',P=>{const z=mitA(P);delete z.a;delete z.n}).some(x=>/Anteil fehlt/.test(x)));
 assert.ok(fall('erfundener Anteil',P=>{const z=P.k[epd(fenNach(''))].z.find(z=>!z.a);z.a=.5;z.n=1}).some(x=>/ohne Beleg/.test(x)));
 assert.ok(fall('p',P=>{P.k[e].p+=1}).some(x=>/human\.json/.test(x)));
 assert.ok(fall('Art',P=>{P.k[e].z[1].k='f'}).some(x=>/passt nicht zu Abstand/.test(x)));
 assert.ok(fall('illegaler Zug',P=>{P.k[e].z[1].m='Ke2'}).some(x=>/nicht legal/.test(x)));
 assert.ok(fall('Kopf',P=>{P.sf.tiefe=99}).some(x=>/Kopf/.test(x)))});

test('Packen meldet Repertoirezüge ohne gerechnetes Kind, nicht am Halbzug-Ende',()=>{
 // Das Ersatzpaket endet bei Halbzug 3, packe kennt diese Grenze nicht: Lücken hinter Halbzug 3 gehören zum Teilbaum.
 const alt=[];packe('london',D,M,{luecken:alt});assert.ok(alt.every(l=>new Chess(l.e+' 0 1').turn()=='w'));
 const kind=epd(fenNach('d4 d5 Bf4')),N=new Map(M);assert.ok(N.delete(kind));const luecken=[];
 const P=packe('london',D,N,{erzeugt:'2026-12-29',luecken}),d4d5={e:epd(fenNach('d4 d5')),m:'Bf4'};
 assert.ok(!alt.some(l=>l.e==d4d5.e));assert.deepEqual(luecken.filter(l=>l.e==d4d5.e),[d4d5]);assert.equal(P.rep.offen,luecken.length);
 assert.deepEqual(pruefe(P,D),[])});

test('Abweichungen für die Spur bt: Repertoirezug spielbar, ungenau oder Fehler; gleich gut und Gegnerstellungen zählen nicht',()=>{
 const f=s=>epd(fenNach(s)),z=(m,o={})=>({m,k:'b',d:0,t:24,...o});
 const P={v:1,id:'london',seite:'w',k:{[f('')]:{e:[20,24],z:[z('d4',{rep:1}),z('e4',{k:'g',d:5})]},
  [f('d4 d5')]:{e:[20,24],z:[z('c4'),z('Bf4',{k:'u',d:60,t:20,rep:1})]},[f('d4 Nf6')]:{e:[20,24],z:[z('c4'),z('Bf4',{k:'g',d:10,rep:1})]},
  [f('d4')]:{e:[20,24],z:[z('d5'),z('e5',{k:'f',d:200})]}}};
 assert.deepEqual(abweichungen(P),[{e:f('d4 d5'),rep:'Bf4',best:'c4',d:60,t:20,k:'u'}])});
