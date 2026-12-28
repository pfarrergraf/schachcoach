// FR.4: docs/faustregeln.md bleibt gleich mit faustregeln.js (KATALOG, K, FEST, Reihenfolgen), mit den Beispielstellungen
// aus tools/faustregeln.mjs und mit der echten Ausgabe der zitierten Fälle aus faustregeln-wert.json. Rechnet nichts neu.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import * as F from '../faustregeln.js';import {anwendungRechne,ANW_FAELLE,BEISPIELE} from '../tools/faustregeln.mjs';

const DOK=fs.readFileSync(new URL('../docs/faustregeln.md',import.meta.url),'utf8');
const D=JSON.parse(fs.readFileSync(new URL('../faustregeln-wert.json',import.meta.url),'utf8')).anwendung;
const abschnitt=(kopf,ebene='## ')=>{const i=DOK.indexOf('\n'+ebene+kopf+'\n');assert.ok(i>=0,'Abschnitt fehlt: '+kopf);
 const r=DOK.slice(i+1),j=r.slice(ebene.length).search(new RegExp('\\n#{2,'+(ebene.length-1)+'} '));return j<0?r:r.slice(0,j+ebene.length)};
const zeilen=t=>t.split('\n').filter(l=>/^\| `/.test(l)).map(l=>l.split(' | ').map(x=>x.replace(/^\| |\s*\|$/g,'').trim()))
 .map(([a,...r])=>[a.replace(/`/g,''),...r]);
const sp=s=>s.replace(/[+.()?*|[\]]/g,'\\$&').replace(/ /g,'\\s+');
const anw=id=>{const X=ANW_FAELLE[id];return F.anwendung(X.fen,X.zug,anwendungRechne(D[id].werte))};
const block=t=>'```\n'+t+'\n```';

test('Katalog: jede Regel in der Reihenfolge des Moduls mit Titel, Regel, Bedingungen, Art, Prüfung, Verweis und Begründung',()=>{
 const K=abschnitt('Katalog (`KATALOG`)'),ids=[...K.matchAll(/^### `([\w-]+)`$/gm)].map(m=>m[1]);
 assert.deepEqual(ids,F.KATALOG.map(r=>r.id));
 for(const r of F.KATALOG){const t=abschnitt('`'+r.id+'`','### '),z=t.split('\n');
  const feld=n=>{const l=z.filter(x=>x.startsWith('- '+n+': '));assert.equal(l.length,1,r.id+': '+n);return l[0].slice(n.length+4)};
  assert.equal(feld('Titel'),r.titel,r.id);assert.equal(feld('Regel'),r.regel,r.id);
  assert.equal(feld('Gilt, wenn'),r.gilt,r.id);assert.equal(feld('Gilt nicht, wenn'),r.nicht,r.id);
  assert.equal(feld('Art'),'`'+r.art+'` · Prüfung: `'+r.pruefung+'` · Kontrolle vor: '+r.vor,r.id);
  assert.equal(feld('Weiterüben'),r.verweis?'`'+r.verweis.art+':'+r.verweis.id+'`':'keiner',r.id);
  assert.ok(feld('Erkennung').length>20,r.id);
  const bsp=Object.entries(BEISPIELE).filter(([,b])=>b.regel==r.id),liste=g=>bsp.filter(([,b])=>b.gilt==g).map(([k])=>'`'+k+'`').join(', ');
  assert.equal(feld('Beispiele'),'gilt '+liste(true)+'; gilt nicht '+liste(false),r.id);
  const begr=z.filter(l=>l&&!l.startsWith('- ')&&!l.startsWith('#')).join(' ');assert.ok(begr.length>150,'Begründung fehlt: '+r.id)}});

test('Konstanten: jede aus K mit ihrem Wert und ihrer Bedeutung, keine andere',()=>{
 const z=zeilen(abschnitt('Konstanten (`K`)'));
 assert.deepEqual(z.map(r=>r[0]),Object.keys(F.K));
 for(const [k,v,warum] of z){assert.equal(v,String(F.K[k]),k);assert.ok(warum?.length>40,'Bedeutung fehlt: '+k)}});

test('Feste Sätze: jeder aus FEST wörtlich und in derselben Reihenfolge, kein anderer',()=>{
 const L=abschnitt('Feste Sätze (`FEST`)').split('\n').filter(l=>l.startsWith('- `')).map(l=>l.match(/^- `(\w+)`: (.*)$/));
 assert.ok(L.every(Boolean),'Zeile nicht im Format „- `schlüssel`: Satz“');
 assert.deepEqual(L.map(m=>m[1]),Object.keys(F.FEST));
 for(const [,k,s] of L)assert.equal(s,F.FEST[k],k)});

test('Prüfung: jede Regel mit ihren Gründen, jeder Grund steht in FEST, jeder Grund aus FEST kommt vor',()=>{
 const z=zeilen(abschnitt('Prüfung (`pruefe`)'));
 assert.deepEqual(z.map(r=>r[0]),F.KATALOG.map(r=>r.id));
 const alle=z.flatMap(r=>r[2].replace(/`/g,'').split(',').map(s=>s.trim()));
 for(const g of alle)assert.ok(g in F.FEST,g);
 // jeder Satz, den pruefe() als Grund liefern kann (alles nach `vorsprungBleibt` außer offen)
 const keys=Object.keys(F.FEST),gruende=keys.slice(keys.indexOf('vorsprungBleibt')).filter(k=>k!='offen');
 assert.deepEqual([...alle].sort(),[...gruende].sort())});

test('Rechenweg nennt die Reihenfolge der Erkennung und die Endspiel-Regeln wie im Modul',()=>{
 const t=abschnitt('Rechenweg einer Anwendung');
 assert.match(t,new RegExp(sp(F.ZUG_REGELN.map(x=>'`'+x+'`').join(', ')+'.')));
 assert.match(t,new RegExp(sp(F.END_REGELN.map(x=>'`'+x+'`').join(', ')+'.')))});

test('KPK: Tabelle der Gründe stimmt mit kpk() und den Übungen, Beispiel ist die echte Ausgabe',()=>{
 const z=abschnitt('König und Bauer gegen König (`kpk`)').split('\n').filter(l=>/^\| (gewinn|remis) /.test(l))
  .map(l=>l.split(' | ').map(x=>x.replace(/^\| |\s*\|$|`/g,'').trim()));
 assert.equal(z.length,6);
 const soll={gewinn:{quadrat:'quadrat',schluesselfelder:'schluesselfelder',opposition:'opposition'},remis:{randbauer:'randbauer',opposition:'halten',quadrat:'quadrat'}};
 for(const [e,g,,u] of z)assert.equal(soll[e][g],u,e+' '+g);
 const k=F.kpk('k7/8/2K5/8/1P6/8/8/8 w - - 0 1');
 assert.match(DOK,new RegExp(sp("`kpk('k7/8/2K5/8/1P6/8/8/8 w - - 0 1')` ergibt `{ergebnis: '"+k.ergebnis+"', bauer: '"+k.bauer+"', grund: '"+k.grund+"', endspiel: '"+k.endspiel+"'}`")))});

test('Beispiele im Dokument sind die echte Ausgabe der eingefrorenen Fälle',async()=>{
 const P=await anw('pflicht');assert.ok(P.vorrang&&P.fertig);
 assert.ok(DOK.includes(block(P.text)),'Pflichtfall text veraltet:\n'+P.text);assert.equal(P.text,P.kontrolle);
 assert.ok(DOK.includes(block(P.saetze.join('\n'))),'Pflichtfall saetze veraltet:\n'+P.saetze.join('\n'));
 assert.match(DOK,new RegExp(sp('`vorrang.verlust.folge` ist\n'+P.vorrang.verlust.folge.join(' ')+' (Turm und Bauer)')));
 assert.equal(P.vorrang.verlust.art,'turm');assert.equal(P.vorrang.schritte[0].san,'Qg4+');
 for(const id of ['tl1','ft3','kpk3','tm1']){const A=await anw(id);assert.ok(!A.vorrang&&A.fertig,id);
  assert.equal(A.regel.id,BEISPIELE[id].regel,id);assert.equal(A.pruefung.gilt,BEISPIELE[id].gilt,id);
  assert.ok(DOK.includes(block(A.text)),id+' veraltet:\n'+A.text);
  assert.ok(DOK.includes(BEISPIELE[id].fen),id+': Stellung fehlt')}});
