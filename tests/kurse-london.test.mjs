// Pilot-Hauptfilm e-london (Spur kb, TASKS.md Abschnitt KB): Eigenschaften des Kurses, keine Hashes fremder Dateien.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const K=lies('kurse/e-london.json'),W=lies('kurse/e-london.wert.json'),buch=lies('book.json');
const P=Ku.bilder(K),fragen=P.filter(b=>b.frage),haupt=P.filter(b=>b.haupt);
const partie=K.quellen.find(q=>q.art=='partie');

test('e-london: Prüfung mit Werten und Buch ohne Fehler',()=>{assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),[])});

test('e-london: Hauptfilm endet im Matt, die Partie läuft bis zum letzten Zug von Weiß',()=>{
 assert.ok(new Chess(haupt.at(-1).fen).isCheckmate());
 // Drohung gehört zum Hauptfilm: ein Matt, das Weiß setzt, vor dem Matt der besten Verteidigung
 assert.ok(haupt.slice(0,-1).some(b=>b.zug?.color=='w'&&new Chess(b.fen).isCheckmate()),'Drohung nicht im Hauptfilm');
 // Partie mit Zugumstellung: nach dem Buch (14 Halbzüge) dieselbe Stellung, danach dieselben Züge bis zur Aufgabe
 const g=new Chess();for(const z of partie.zuege.split(' '))g.move(z);const zz=g.history();
 const film=new Chess();for(const z of zz.slice(0,14))film.move(z);
 const nachBuch=haupt.find(b=>b.zug&&b.h.length==14);assert.equal(Ku.epd(nachBuch.fen),Ku.epd(film.fen()));
 const gespielt=haupt.filter(b=>b.zug&&b.hk=='M').map(b=>b.zug.san);assert.deepEqual(gespielt,zz.slice(14));
 assert.equal(partie.ergebnis,'1-0');assert.equal(zz.at(-1),'Qf7')});

test('e-london: Kern für 1400 mit 6 bis 12 Haltepunkten, mindestens vier Karten, jede Frage nennt die Lage',()=>{
 const kern=fragen.filter(b=>b.haupt);assert.ok(kern.length>=6&&kern.length<=12,`${kern.length} Fragen im Hauptfilm`);
 assert.ok(fragen.filter(b=>b.frage.karte).length>=4);
 for(const b of fragen){const q=b.frage.q;assert.ok(q.split(/\s+/).length>=8,q);assert.doesNotMatch(q,/^(Was spielst du( jetzt)?\?)$/);
  assert.equal(b.frage.seite,'w');
  for(const[s,w]of Object.entries(b.frage.w||{})){const [t,fo]=[].concat(w);assert.ok(t&&fo,`Fehlzug ${s} ohne Widerlegung`)}}});

test('e-london: Sprechtext ohne Notation',()=>{
 const T=Ku.texte(K,{sprueche:{}});assert.ok(T.length>30);
 for(const t of T){assert.doesNotMatch(t,/\b[KQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]\b|\bO-O\b|\b\d+\.\s?[a-hKQRBNO]/,t)}});

test('e-london: Stufen-Zahlen im Text stammen aus kurse/stufen.json',()=>{
 const S=lies('kurse/stufen.json'),T=Ku.texte(K,{sprueche:{}}).join(' ');
 const nachLaeufer=S.k['rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq -']['1400'];
 assert.equal(nachLaeufer[0],1020);assert.ok(T.includes('1020 Mal'));
 assert.equal(Math.round(nachLaeufer[1].find(z=>z[0]=='g6')[1]*100),28);assert.equal(Math.round(nachLaeufer[1].find(z=>z[0]=='d5')[1]*100),24);
 const nachE3=S.k['rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR b KQkq -']['1400'];
 assert.equal(nachE3[0],737);assert.ok(T.includes('737 Mal'));assert.equal(Math.round(nachE3[1].find(z=>z[0]=='c5')[1]*100),8);
 const nachBuch=S.k['r2qkb1r/pp3ppp/2n1pn2/3p1b2/3P1B2/2P2N2/PP1N1PPP/R2QKB1R w KQkq -'];
 assert.equal(['1400','1600','1800','2000'].reduce((s,k)=>s+(nachBuch[k]?.[0]||0),0),18);assert.ok(T.includes('nur 18 Mal'));
 for(const b of P.filter(b=>b.stat))assert.ok(S.k[b.stat],b.stat)});

test('e-london: mit allen richtigen Antworten läuft der Film bis zum Ende',async()=>{
 let fen=null;const zuege=fragen.map(b=>b.frage.m.replace(/[!?]+$/,''));
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},frage(){},stelle(){}};
 const r=await spiele(ctx,K,{warte:()=>new Promise(r=>setImmediate(r))});
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst&&f.geloest))});
