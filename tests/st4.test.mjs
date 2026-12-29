// ST.4: Was der Coach in Coach-Runde, Sparring und Vertiefung sagt, setzt sich aus den Bausteinen von tools/stimme.mjs zusammen (voice.js
// segments; Satzliste wie tools/ton-luecken.mjs). Stumm bleiben nur Statistik und Wiederholungen dessen, was im selben Lauf schon gesprochen ist.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {segments,norm,hash,sentences,sprechfassung} from '../voice.js';import {satzliste} from '../tools/ton-luecken.mjs';import {laufe} from './st4-lauf.mjs';
import * as Co from '../coachpartie.js';import {de} from '../explain.js';import {deText} from '../coachpartie-lauf.js';import {namenDe} from '../vertiefung.js';
const S=await satzliste(),{TEXTE,OFFEN}=await import('../tools/stimme.mjs');
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));

test('ST.4: „Mögliche Fortsetzung:“ mit mehr als vier Halbzügen fällt gesprochen weg, auch mit „6…“ für Schwarz',()=>{
 assert.equal(sprechfassung('Hier kannst du ihn bestrafen: Sxe5. Mögliche Fortsetzung: 6…Sxe5 Dxd5 Sc6 c3 Sf6.'),'Hier kannst du ihn bestrafen: Sxe5.');
 const kurz='Hier kannst du ihn bestrafen: Sc3. Mögliche Fortsetzung: Sc3 Se7 d4.';assert.equal(sprechfassung(kurz),kurz);
 const H=new Set(['Mögliche Fortsetzung','Springer schlägt e5','Dame schlägt d5'].map(norm));assert.ok(segments('Mögliche Fortsetzung: 6…Sxe5 Dxd5.',k=>H.has(k)))});
test('ST.4: ein Feld als letztes Wort nach einem Komma ist ein Bauernzug, wenn davor weder Zug noch Feld steht',()=>{
 const H=new Set(['ist so gut wie der Zug deines Repertoires','Bauer nach c6','Bauer nach e5','die Felder','und','e4','d5','f7'].map(norm)),has=k=>H.has(k);
 assert.deepEqual(segments('e5 ist so gut wie der Zug deines Repertoires, c6.',has),[norm('Bauer nach e5'),norm('ist so gut wie der Zug deines Repertoires'),norm('Bauer nach c6')]);
 // Aufzählung von Feldern bleibt Feld
 assert.deepEqual(segments('Die Felder e4, d5.',has),[norm('die Felder'),norm('e4'),norm('d5')]);
 assert.deepEqual(segments('Die Felder e4, d5 und f7.',has),[norm('die Felder'),norm('e4'),norm('d5'),'und',norm('f7')])});

// Stumm erlaubt: Statistik (Klasse stat, „N von M Zügen richtig“), die Aufgabenzeile von „Was wäre, wenn …“ (FEST.wennZieh spricht davor),
// „Dein Zug? (Zug N)“ nach dem ersten gesprochenen „Dein Zug?“ und jeder Satz, dessen Sprechfassung im selben Lauf schon gesprochen ist
function stummOk(L,i){const x=L[i],vor=L.slice(0,i).filter(y=>y.wo==x.wo&&y.v),satz=new Set(vor.flatMap(y=>[y.v,...sentences(y.v)]));
 if(x.c=='stat'||/^\d+ von \d+ Zügen richtig/.test(x.t)||x.t=='Was wäre, wenn …?')return true;
 if(/^Dein Zug/.test(x.t))return satz.has('Dein Zug?');
 const w=sprechfassung(deText(x.t,de));return satz.has(w)||sentences(w).every(s=>satz.has(s))}

test('ST.4: zehn Coach-Runden, fünf Sparrings, fünf Vertiefungen – jede gesprochene Meldung setzt sich aus Bausteinen zusammen',async()=>{
 const L=await laufe(),wo=p=>new Set(L.filter(x=>x.wo.startsWith(p)).map(x=>x.wo)).size;
 assert.equal(wo('coach:'),5);assert.equal(wo('sparring:'),5);assert.equal(wo('vertiefung:'),5);
 assert.equal(L.filter(x=>x.wo.startsWith('coach:')&&x.art=='ask'&&x.v=='Dein Zug?').length,10,'zwei Runden je System');
 const fehlt=[...new Set(L.filter(x=>x.v&&!segments(x.v,S.has)).map(x=>x.wo+': '+sentences(x.v).filter(s=>!segments(s,S.has)).join(' | ')))];
 assert.deepEqual(fehlt,[],'ohne Bausteine:\n'+fehlt.join('\n'));
 assert.ok(L.filter(x=>x.v).length>300,'zu wenig gesprochen');
 // Satzmelodie: kein Satz endet mit einem offenen Teil („ist …“), außer vor einem Doppelpunkt (der Zug folgt im nächsten Satz)
 const offenAmEnde=[...new Set(L.filter(x=>x.v).flatMap(x=>x.v.split(/(?<=[.!?:;])\s+/).filter(t=>!/:$/.test(t)).filter(t=>{const k=segments(t,S.has);return k&&OFFEN.has(hash(k.at(-1)))})))];
 assert.deepEqual(offenAmEnde,[],'endet offen:\n'+offenAmEnde.join('\n'));
 const stumm=L.flatMap((x,i)=>x.v===null&&!stummOk(L,i)?[x.wo+': '+x.t]:[]);assert.deepEqual(stumm,[],'stumm ohne Grund:\n'+stumm.join('\n'))});

// Antwort des Integrators (29.12.): die Vorlagen mit {name}, {plan}, {was}, {gegen} mit echten Werten gegen die Satzliste
test('ST.4: Vorlagen der Coach-Runde mit echten Namen, Plänen, Fallen und Zügen',()=>{const ok=t=>segments(deText(t,de),S.has),nicht=L=>L.filter(t=>!ok(t));
 assert.deepEqual(nicht(namenDe(json('repertoire.json')).map(name=>Co.fuell(Co.FEST.lageName,{name}))),[]);
 assert.deepEqual(nicht([...new Set(Object.values(Co.ABWAEGEN).map(a=>a.plan).filter(Boolean))].map(plan=>Co.fuell(Co.FEST.planStark,{plan}))),[]);
 const FA=new Set;for(const f of fs.readdirSync(new URL('../vorrat/',import.meta.url)).filter(f=>/^[a-z]+\.json$/.test(f)))for(const k of Object.values(json('vorrat/'+f).k))for(const z of k.z||[])if(z.fa)FA.add(z.fa);
 assert.ok(FA.size>5);assert.deepEqual(nicht([...FA].map(name=>Co.fuell(Co.FEST.kFalle,{zug:'Sf3',name}))),[]);
 // {gegen}: Züge des Gegners, mit „…“ für Schwarz und „und“ verbunden; {was}: Grund aus Bausteinen (Figur, Feld)
 const G=new Set;for(const e of Object.values(json('warum.json').e)){for(const n of e.nicht||[])if(n.s)G.add(n.s);if(e.warum)G.add(e.warum)}assert.ok(G.size>100);
 assert.deepEqual(nicht([...G].map(w=>Co.fuell(Co.FEST.abwGrund,{nr:7,zug:'Sxe5',was:w.replace(/[.!]+$/,''),best:'Sc3'}))),[],'{was} aus warum.json');
 assert.deepEqual(nicht(['Gegen …e6 und …c5 ist Sf3 dein Zug, hier nicht.','Gegen …d5 ist Lf4 dein Zug; hier spielt dein Repertoire Sf3.',
  Co.fuell(Co.FEST.abwGrund,{nr:7,zug:'Sxe5',was:'Sxe5 schlägt den Bauern auf e5 und greift den Läufer auf c4 an',best:'Sc3'})]),[]);
 // Lektion (app.js userMove): ein anderer guter Zug spricht den ganzen Satz
 assert.ok(ok('Sf3 ist auch ein guter Zug.'));assert.match(fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),/,'',x\.ok\?\.\[m\.san\]\|\|`\$\{de\(m\.san\)\} ist auch ein guter Zug\.`\)/)});

test('ST.4: Teile vor einem Platzhalter tragen „…“ (Satzmelodie), der Schlüssel bleibt',()=>{const T=Object.assign({},...Object.values(TEXTE)),k=t=>hash(norm(t));
 for(const t of ['deckt den Läufer auf','Der Gegner spielt','Stockfish zieht','und greift den Bauern auf']){assert.ok(OFFEN.has(k(t)),t);assert.match(T[k(t)],/ …$/,t)}
 for(const t of ['Dein Zug?','Das ist der Zug deines Repertoires.','f4','0,4'])assert.doesNotMatch(T[k(t)],/…$/,t);
 assert.equal(norm('deckt den Läufer auf …'),norm('deckt den Läufer auf'))});
