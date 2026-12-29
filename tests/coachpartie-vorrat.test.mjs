// Vorrat (Spur vr, vorrat.js) als erste Quelle der Coach-Partie: Werte und Gegnerzüge aus den Paketen, Rechnung nur für Unbekanntes.
// Echtes Paket vorrat/london.json (Pflichtfall 1.d4 e5) und kleine Schein-Pakete für die Grenzfälle.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {mitVorrat} from '../coachpartie-lauf.js';
import {WERTE} from './coachpartie-faelle.mjs';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),L=lade('vorrat/london.json');
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const rechne=(f,{alle=false}={})=>{const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt: '+f);return r};
const V=Co.vorratQuellen([L]);

test('Vorrat: Pakete je System, ohne System nach Farbe; ohne Paket keine Quellen',()=>{
 assert.deepEqual(Co.vorratIds({system:'london'}),['london']);assert.deepEqual(Co.vorratIds({system:'slav'}),['slaw']);
 assert.deepEqual(Co.vorratIds({system:'ital'}),['ital']);assert.deepEqual(Co.vorratIds({system:'bdrachen'}),[]);assert.deepEqual(Co.vorratIds({farbe:'schwarz'}),['caro','slaw']);
 assert.deepEqual(Co.vorratIds({farbe:'weiss'}),['london']);assert.deepEqual(Co.vorratIds(),[]);
 assert.deepEqual(Co.vorratIds({farbe:'weiss',pfad:['d4','e5']}),['london']);assert.deepEqual(Co.vorratIds({farbe:'weiss',pfad:['e4','e5']}),['ital']);assert.deepEqual(Co.vorratIds({farbe:'weiss',pfad:['c4']}),[]);
 assert.deepEqual(Co.vorratIds({farbe:'schwarz',pfad:['e4','c6']}),['caro']);assert.deepEqual(Co.vorratIds({farbe:'schwarz',pfad:['e4','c5']}),[]);
 assert.deepEqual(Co.vorratIds({farbe:'schwarz',pfad:['d4','d5']}),['slaw']);
 for(const id of new Set(Object.values(Co.VORRAT_DES_SYSTEMS)))assert.ok(fs.existsSync(new URL('../vorrat/'+id+'.json',import.meta.url)),id);
 assert.deepEqual(Co.vorratQuellen([]),{});assert.deepEqual(Co.vorratQuellen([null]),{})});

test('Vorrat: Werte aus Sicht des Ziehenden, nach Abstand sortiert, Folge als Zeile',()=>{
 const w=V.wert(fen('d4 e5'));assert.equal(w[0].pv[0],'dxe5');assert.equal(w[0].cp,148);
 for(let i=1;i<w.length;i++)assert.ok(w[i].cp<=w[i-1].cp);
 const e3=w.find(x=>x.pv[0]=='e3');assert.equal(e3.cp,148-134);assert.deepEqual(e3.pv.slice(0,3),['e3','exd4','exd4']);
 // Schwarz am Zug: Wert umgedreht (Paket aus Sicht von Weiß)
 const s=V.wert(fen('d4'));assert.equal(s[0].pv[0],'Nf6');assert.equal(s[0].cp,-15);
 assert.equal(V.wert(fen('e4 e5')),null)});

test('Pflichtfall 1.d4 e5 mit Vorrat: dxe5 bester, e3 ungenau, c4 Fehler ohne Rechnung; Lf4 rechnet nur die Stellung danach',async()=>{
 const f=fen('d4 e5'),q={...V,rechne:nie};
 const a=await Co.urteilKurz(f,'dxe5',q);assert.equal(a.stufe,'bester');assert.equal(a.quelle,'wert');
 const b=await Co.urteilKurz(f,'e3',q);assert.equal(b.stufe,'ungenau');assert.equal(b.rang,3);assert.equal(b.abstand,134);
 // fünftbester Zug: Wert aus dem Rest des Vorrats, keine Rechnung
 const c=await Co.urteilKurz(f,'c4',q);assert.equal(c.stufe,'fehler');assert.equal(c.rang,null);assert.equal(c.abstand,151);
 // Lf4 kennt der Vorrat nicht: nur die Stellung danach wird gerechnet, Autopilot und Grund wie ohne Vorrat
 const gerechnet=[];const r=await Co.urteilKurz(f,'Bf4',{baum,...V,rechne:(x,o)=>{gerechnet.push(epd(x));return rechne(x,o)}});
 assert.deepEqual(gerechnet,[epd(fen('d4 e5 Bf4'))]);assert.equal(r.stufe,'fehler');assert.equal(r.autopilot?.zug,'Bf4');
 assert.ok(r.satz.includes('Bf4 ist ein Fehler. Richtig ist dxe5.'),r.satz)});

test('Vorrat: Gegnerzüge mit Anteil zuerst, eigene Stellung nie, ohne Beleg der beste Zug erst nach Baum und Büchern',async()=>{
 const k=Co.gegnerKandidaten(fen('d4'),V);assert.ok(k.length>=5);assert.ok(k.every(x=>x.quelle=='vorrat'));
 assert.ok(k.some(x=>x.san=='d5'&&x.anteil>.5));
 const g=await Co.gegnerZug(fen('d4'),V,{rng:()=>0});assert.equal(g.quelle,'vorrat');
 assert.equal(V.vorrat(fen('d4 e5')),null,'eigene Stellung');
 // Schein-Paket: Gegnerstellung ohne Anteile -> Baum/Bücher vor dem besten Zug des Vorrats
 const f=fen('d4 d5 Bf4'),P={v:1,id:'t',seite:'w',k:{[epd(f)]:{e:[20,20],z:[{m:'c5',k:'b',d:0,t:20,f:'e3'},{m:'Nf6',k:'g',d:5,t:20,f:'e3'}]}}},Q=Co.vorratQuellen([P]);
 assert.equal(Q.vorrat(f),null);assert.deepEqual(Q.vorrat(f,{bester:true}),[{m:'c5',a:null}]);
 const ohne=Co.gegnerKandidaten(f,Q);assert.deepEqual(ohne.map(x=>[x.san,x.quelle]),[['c5','vorrat']]);
 const buch=Co.gegnerKandidaten(f,{...Q,buch:{[epd(f)]:{e6:[10]}}});assert.deepEqual(buch.map(x=>[x.san,x.quelle]),[['e6','buch']])});

test('Vorrat: kaputte Folge im Paket -> Rechnung wie ohne Vorrat',async()=>{
 const f=fen('d4 e5'),P={v:1,id:'t',seite:'w',k:{[epd(f)]:{e:[100,20],z:[{m:'dxe5',k:'b',d:0,t:20,f:'Ke2'}]}}};
 const r=await Co.urteilKurz(f,'dxe5',{...Co.vorratQuellen([P]),rechne});assert.equal(r.quelle,'rechnung')});

test('mitVorrat: lädt die Pakete zum Start, fehlende Pakete lassen die Quellen wie sie sind',async()=>{
 const geladen=[],q={rechne:nie};
 const a=await mitVorrat(q,{system:'london'},async id=>{geladen.push(id);return L});
 assert.deepEqual(geladen,['london']);assert.equal(typeof a.wert,'function');assert.equal(a.rechne,nie);
 const b=await mitVorrat(q,{farbe:'schwarz'},async id=>{geladen.push(id);throw new Error('offline')});
 assert.deepEqual(geladen,['london','caro','slaw']);assert.deepEqual(b,q);
 const c=await mitVorrat(q,{system:'bdrachen'},async()=>{throw new Error('nie')});assert.deepEqual(c,q)});

test('Folge (urteilMehr) mit Vorrat: gerechnet nur, was der Vorrat nicht kennt (alle=true oder Stellung ohne Knoten)',async()=>{
 const f=fen('d4 e5'),z=[];const q={...V,rechne:(x,o={})=>{z.push([epd(x),!!o.alle]);return rechne(x,o)}};
 const k=await Co.urteilKurz(f,'c4',q);assert.equal(k.stufe,'fehler');assert.equal(z.length,0);
 const m=await Co.urteilMehr(k,q);for(const [e,alle] of z)assert.ok(alle||!L.k[e],'gerechnet, obwohl im Vorrat: '+e);assert.ok(m.satz.length);
 // Gegenprobe: eine Stellung des Vorrats geht ohne Rechnung an widerlegung.js
 const r=[];await Co.urteilMehr(await Co.urteilKurz(f,'e3',V),{...V,rechne:(x,o={})=>{r.push([epd(x),!!o.alle]);return rechne(x,o)}});
 for(const [e,alle] of r)assert.ok(alle||!L.k[e],'gerechnet, obwohl im Vorrat: '+e)});

// Pflichtfall der Browserprüfung (CO.9) mit dem Vorrat als erster Quelle, wie in der App (mitVorrat: Falle mit Weiß -> london)
test('London 6 mit Vorrat: dieselben Abzweigungen, Variante 1 bestanden ohne Rechnung, h3 bleibt Fehler mit …Sxc2+',async()=>{
 const {FOLGEN}=await import('../folgen.js'),mensch=lade('human.json');
 const falle=Co.falleAusFolge(FOLGEN.find(x=>x.id=='zeig-london-autopilot'),baum),ohne=Co.varianten(falle,{baum,mensch}),mit=Co.varianten(falle,{baum,mensch,...V});
 assert.deepEqual(mit.map(v=>v.zug),ohne.map(v=>v.zug));for(const z of ['Bb4','Nb4','Qa3'])assert.ok(mit.some(v=>v.zug==z),z);
 const v1=mit[0];assert.equal(v1.zug,'Nb4');
 const spiele=async(q,statt={})=>{const s=Co.runde(Co.falleStart(falle,v1),q,{rng:()=>0}),A={};
  for(let i=0;i<80;i++){const x=await s.schritt();if(x.art=='ende'||x.art=='aus')break;if(x.art!='du')continue;const z=v1.linie[s.hist.length];
   for(const w of statt[z]||[])A[w]={r:await s.antworte(w),drohung:s.offen.drohung};A[z]=await s.antworte(z)}return{s,A}};
 const a=await spiele({baum,mensch,...V,rechne:nie});assert.equal(a.s.ende,'falle');assert.equal(a.s.hist.at(-1).san,'a3');assert.equal(a.s.abschluss().bestanden,true);
 const b=await spiele({baum,mensch,...V,rechne},{Nd4:['h3']});assert.equal(b.A.h3.r.urteil.stufe,'fehler');assert.equal(b.A.h3.drohung,'…Nxc2+')});

test('CO.7 spielbar mit Vorrat (1.d4 d5 2.Sc3): der Satz vor der Wahl nennt den besseren Zug nur einmal (im Abstand)',async()=>{
 const u=await Co.urteil(fen('d4 d5'),'Nc3',{baum,...V,rechne:nie,system:'london'});
 assert.equal(u.stufe,'spielbar');assert.equal(u.bester,'c4');assert.equal(u.haupt,'Bf4');
 assert.ok(u.gruende.some(g=>g.art=='abstand'),JSON.stringify(u.gruende));
 const s=Co.satz(u);assert.equal(s.split('c4').length-1,1,s);assert.ok(/um 0,\d Bauern/.test(s),s);
 assert.ok(s.startsWith(Co.FEST.rangWeiter+' Dein Repertoire spielt hier Bf4. Stockfish zieht c4 vor'),s);assert.ok(s.endsWith(Co.FEST.gehtAuch),s)});
