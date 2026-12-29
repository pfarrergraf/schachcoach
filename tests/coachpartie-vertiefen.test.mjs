// CO.9 Fallen-Runde vertiefen. Pflichtfall aus der Browserprüfung: Folge „London 6: Nicht im Autopilot spielen“ -> „Selbst üben“,
// Variante 1 (Springer nach b4): dxe5, Sf3, Lf4, Ld2, Sc3, Sd4, Tb1, bis zur Pointe Sdb5 und a3; Fehler h3 statt Sd4.
// Werte für h3 aus tests/coachpartie-faelle.mjs (Fall autopilot-h3), sonst keine Rechnung.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {fallenLauf,KNOPF,zeigeGanz} from '../coachpartie-lauf.js';
import {de} from '../explain.js';import {FOLGEN} from '../folgen.js';import {LESSONS} from '../lessons.js';import {WERTE} from './coachpartie-faelle.mjs';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),mensch=lade('human.json');
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const rechne=(f,{alle=false}={})=>{const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt: '+f);return r};
const falle=Co.falleAusFolge(FOLGEN.find(f=>f.id=='zeig-london-autopilot'),baum),V=Co.varianten(falle,{baum,mensch}),v1=V[0];
const eigene=v=>v.linie.filter((_,i)=>i%2==0);

// Runde Zug für Zug mit den Zügen der Linie; statt[san] = andere Züge vorher (h3 vor Sd4). -> {lagen:{nr: [Sätze]}, A:{SAN: Antwort}, s}
async function durch(q,statt={}){const s=Co.runde(Co.falleStart(falle,v1),q,{rng:()=>0}),lagen={},A={},F={};
 for(let i=0;i<80;i++){const x=await s.schritt();if(x.art=='ende'||x.art=='aus')break;if(x.art!='du')continue;lagen[x.nr]=x.lage;const z=v1.linie[s.hist.length];
  for(const t of x.lage)assert.ok(!Co.enthaelt(t,x.soll),'Lage verrät den Zug: '+t);
  for(const w of statt[z]||[]){const r=await s.antworte(w);A[w]=r;F[w]={drohung:s.offen.drohung,mehr:await s.mehr(r.urteil)}}
  A[z]=await s.antworte(z)}
 return{lagen,A,F,s}}

test('CO.9 (c): die Variante geht bis zur Pointe der Folge weiter (…Da3 Sdb5 …Da5 a3), auch hinter dem Baum',async()=>{
 assert.equal(v1.zug,'Nb4');assert.deepEqual(v1.linie.slice(11),['Nb4','Nd4','c5','Rb1','Qa3','Ndb5','Qa5','a3']);
 const {A,s}=await durch({baum,mensch,rechne:()=>{throw new Error('hier darf nicht gerechnet werden')}});
 assert.equal(A.Ndb5.urteil.quelle,'linie');assert.equal(A.a3.aktion,'weiter');
 assert.equal(s.ende,'falle');assert.equal(s.hist.at(-1).san,'a3');assert.equal(s.abschluss().bestanden,true);
 // die Lektion Englund-Gambit führt ihre Linie selbst bis Tb3; die anderen Fallen bleiben spielbar (tests/coachpartie-falle.test.mjs)
 assert.equal(Co.falleAusLektion(LESSONS.find(l=>l.id=='englund')).pfad.at(-1),'Rb3')});

test('CO.9 (a): jeder richtige eigene Zug mit Grund – aus der Folge, sonst was der Zug auf dem Brett tut',async()=>{
 const {A}=await durch({baum,mensch});
 for(const z of eigene(v1).slice(1))assert.ok(A[z].urteil.gruende.length,'ohne Grund: '+z+' '+A[z].urteil.satz);
 assert.equal(A.Nd4.urteil.satz,Co.FEST.haupt+' Der Springer deckt c2.');
 assert.equal(A.Bd2.urteil.satz,Co.FEST.haupt+' Bd2 greift die Dame auf b4 an.');
 assert.equal(A.Nf3.urteil.satz,Co.FEST.haupt+' Nf3 deckt den Bauern auf e5.');
 assert.equal(A.Ndb5.urteil.satz,Co.FEST.linie+' Der Springer greift die Dame an. Und auf c7 droht die Gabel.');
 assert.deepEqual(A.Nc3.urteil.gruende.map(g=>g.art),['notiz'])});

test('CO.9 (b): nach jedem Gegnerzug ein Satz zur Absicht oder Drohung, ohne den eigenen Zug und ohne die Falle anzukündigen',async()=>{
 const {lagen}=await durch({baum,mensch});
 for(const [nr,l] of Object.entries(lagen))if(+nr>1)assert.ok(l.length>=2&&l[l.indexOf(l.find(t=>t.startsWith('Der Gegner spielt')))+1],'ohne Absicht in Zug '+nr+': '+l.join(' | '));
 assert.ok(lagen[7].includes('Jeder dritte Gegner auf deiner Stufe spielt so weiter. Er will auf c2 einschlagen.'),lagen[7].join(' | '));
 assert.ok(lagen[3].includes('Nc6 droht …Nxe5.'),lagen[3].join(' | '));
 assert.ok(lagen[6].includes('Qxb2 droht …Qxa1.'),lagen[6].join(' | '));
 assert.ok(lagen[8].includes('Er verjagt den Springer.'),'die Notiz bleibt ohne ihre Frage');
 for(const l of Object.values(lagen))for(const t of l)assert.ok(!/Falle|\?$|wichtigste Moment|Musst du/.test(t)||t==Co.FEST.lageFehler,'kündigt an: '+t);
 assert.equal(Co.ohneAnkuendigung('Schwarz will den Bauern zurück und stellt dabei eine Falle.'),null);
 const vor=fen('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3');
 assert.equal(Co.drohung(fen('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3 Nb4')),'Nxc2+');assert.equal(Co.gegnerSatz(vor,'Nb4'),'Nb4 droht …Nxc2+.');
 assert.equal(Co.drohung(fen('d4')),null,'nichts hängt, kein Matt')});

test('CO.9 (b): nach dem Bestehen sagt der Coach, worin die Falle bestand',async()=>{
 assert.deepEqual([falle.war.san,falle.war.text],['Bc3','Der Läufer greift die Dame an. Das sieht stark aus. Doch der Läufer ist gefesselt, und dein Turm hängt.']);
 const a=(await durch({baum,mensch})).s.abschluss();
 assert.deepEqual(a.saetze.slice(-3),['Die Falle war Bc3.',falle.war.text,Co.FEST.bestanden]);
 const L=Co.falleAusLektion(LESSONS.find(l=>l.id=='englund'));assert.equal(L.war.san,'Bc3');assert.match(L.war.text,/gefesselt/)});

test('CO.9 (d, e): h3 statt Sd4 – Folge mit Satz je Zug, was h3 übersehen hat, im Abschluss ein Satz mit Zug, Folge und richtigem Zug',async()=>{
 const {A,F,s}=await durch({baum,mensch,rechne},{Nd4:['h3']});
 assert.equal(A.h3.aktion,'nochmal');assert.equal(A.h3.urteil.stufe,'fehler');assert.equal(F.h3.drohung,'…Nxc2+');
 const x=Co.mehrSaetze(F.h3.mehr,F.h3.drohung);
 assert.deepEqual(x.schritte.map(t=>t.san),['Nxc2+','Qxc2','Qxc2']);
 assert.equal(x.schritte[0].satz,'Nxc2+ gibt Schach, schlägt den Bauern auf c2 und greift den Turm auf a1 an.');
 assert.ok(x.saetze.includes('h3 übersieht die Drohung …Nxc2+.'),x.saetze.join(' | '));
 const a=s.abschluss();assert.equal(a.bestanden,true);
 assert.equal(a.saetze[0],'Zug 7, h3: Schwarz gewinnt die Dame und einen Bauern für einen Springer; richtig war Nd4.')});

test('Abschluss: je Abweichung ein Satz, auch ohne Grund und bei spielbaren Zügen',()=>{
 assert.equal(Co.abwSatz({nr:4,zug:'a3',stufe:'ungenau',bester:'Bb5',haupt:null,was:null}),'Zug 4: a3 war ungenau, richtig war Bb5.');
 assert.equal(Co.abwSatz({nr:3,zug:'c4',stufe:'spielbar',bester:'Bf4',haupt:'Bf4'}),'Zug 3: c4 geht auch, besser ist Bf4.');
 assert.equal(Co.abwSatz({nr:2,zug:'Bf4',stufe:'fehler',bester:'dxe5',haupt:'dxe5',was:'Schwarz gewinnt einen Läufer.'}),'Zug 2, Bf4: Schwarz gewinnt einen Läufer; richtig war dxe5.')});

// Schein-Kontext wie tests/coachpartie-fallenlauf.test.mjs; say liefert eine Blase mit scrollIntoView (CO.9 f)
function schein(zuege,knoepfe){const log=[],Q=[...zuege],K=[...knoepfe];
 const ctx={log,talk:{innerHTML:''},B:{can:null,set(f,o={}){log.push({art:'set',fen:f,last:o.last?.san??null})}},
  say:(t,c='',v=t)=>{const p={t,scrollIntoView(o){log.push({art:'scroll',t,o})}};log.push({art:'say',t,c,v});return p},
  ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,acts:()=>{},
  input:()=>{const z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr');log.push({art:'input',z});return Promise.resolve({m:{san:z}})},
  choose:async l=>{const k=K.shift();const x=l.find(y=>y[0]==k);if(!x)throw new Error(`Knopf „${k}“ fehlt: `+l.map(y=>y[0]).join(', '));log.push({art:'choose',k});return x[1]}};
 return ctx}

test('CO.9 im Ablauf: Folge auf dem Brett mit Sätzen, „übersieht“, bei Wiederholung kurz, neuester Satz ganz sichtbar',async()=>{
 const z=eigene(v1),i=z.indexOf('Nd4'),W=Co.KNOPF_FALLE.nochmal;
 const ctx=schein([...z.slice(0,i),'h3',...z.slice(i),...z],[KNOPF.zurueck,W,KNOPF.fertig]);
 const e=await fallenLauf(ctx,falle,{baum,mensch,rechne},{rng:()=>0,varianten:[v1]});
 assert.deepEqual(e.alle.map(a=>a.bestanden),[true,true]);
 const L=ctx.log,S=L.filter(x=>x.art=='say').map(x=>x.t);
 for(const t of S)assert.ok(!/(^|[\s.(…])[NBRQ][a-h1-8]?x?[a-h][1-8]/.test(t),'englische Notation: '+t);
 // die Folge: jeder Zug des Gegners auf dem Brett, dann sein Satz; danach was h3 übersehen hat, dann zurück
 const k=L.findIndex(x=>x.art=='say'&&x.t.startsWith('Sxc2+ gibt Schach'));assert.ok(k>0,S.join('\n'));
 assert.equal(L.slice(0,k).filter(x=>x.art=='set').at(-1).last,'Nxc2+');
 const u=L.findIndex(x=>x.art=='say'&&x.t=='h3 übersieht die Drohung …Sxc2+.');assert.ok(u>k,S.join('\n'));
 assert.ok(L.findIndex(x=>x.art=='choose'&&x.k==KNOPF.zurueck)>u);
 assert.ok(S.includes('Zug 7, h3: Schwarz gewinnt die Dame und einen Bauern für einen Springer; richtig war Sd4.'),S.join('\n'));
 assert.ok(S.includes('Die Falle war Lc3.'));
 // Gründe guter Züge nur beim ersten Mal; in der zweiten Runde nur der Kopf
 assert.equal(S.filter(t=>t.includes('Der Springer deckt c2.')).length,1);
 assert.ok(S.filter(t=>t==Co.FEST.haupt).length>=5,'zweite Runde kurz');
 // nach jeder Blase und nach jedem Knopf wird die neueste Blase ganz ins Bild gerollt
 L.forEach((x,j)=>{if(x.art=='say'||x.art=='choose'){const y=L[j+1];assert.equal(y?.art,'scroll',JSON.stringify(x));assert.deepEqual(y.o,{block:'nearest'})}});
 assert.doesNotThrow(()=>{zeigeGanz(null);zeigeGanz({})})});
