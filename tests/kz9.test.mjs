// KZ.9 Lektion abrunden (kinder/lauf.js): Aufgabenkasten räumt mit der Antwort, Lob nur einmal, Rückmeldung im kleinen Spiel,
// Hinweis nach dem ersten Fehlversuch. Gespielte Bühne wie in kz4.test.mjs; hier zählt auch das Leeren des Kastens (ask('')).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as L from '../kinder/lauf.js';import * as K from '../kinder/ansicht.js';import * as Zu from '../zugang.js';
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
class Stop extends Error{}
const T=k8=>({k8}),F='4k3/8/8/8/8/8/8/R3K3 w - - 0 1',STAND=JSON.stringify({v:1,einstieg:'nein',pruefung:null,stufe:0,fertig:{}});
const lekt=schritte=>({id:'t-9',stufe:0,thema:'wert',titel:T('Probe'),ziel:T('Du zählst Werte.'),schritte});
function buehne(schritte,zuege){const S={STUFEN:[{id:0,titel:T('Probe'),themen:['wert']}],lektionen:s=>s===0?[lekt(schritte)]:[]};
 const log={ask:[],askKl:[],say:[],kl:[],fens:[],arrows:[],hints:[],acts:[]};let knoepfe=[],zug=null;const st=speicher({[Zu.sk(K.STAND)]:STAND});
 const B={el:{addEventListener:(t,f)=>{B.tip=f},removeEventListener:()=>{B.tip=null}},set(fen){B.fen=fen;log.fens.push(fen)},arrows:l=>log.arrows.push(l),hint:l=>log.hints.push(l),at:e=>e.sq,draw(){},can:null};
 const druecke=t=>{const k=knoepfe.find(x=>x[0]===t);assert.ok(k,'Knopf fehlt: '+t+' in '+knoepfe.map(x=>x[0]));k[1]()};
 const kind=()=>{const w=zuege.shift();assert.ok(w!==undefined,'keine Antwort mehr vorgesehen: '+log.ask.at(-1));
  if(w==='fertig')return druecke(L.KNOPF.beenden);if(w.san)return zug({m:{san:w.san}});
  if(w.felder){for(const sq of w.felder)B.tip({sq,preventDefault(){}});return druecke(L.KNOPF.pruefen)}return knoepfe[w.wahl][1]()};
 const c={B,say:(t,k)=>{log.say.push(t);log.kl.push(k)},ask:(t,k,v)=>{log.askKl.push(k||'');log.ask.push(String(t).replace(/\u00a0/g,' '))},pause:async()=>{},alive:()=>{},tab:()=>{},start:(t,fn)=>fn(),
  acts:l=>{knoepfe=l.filter(Boolean);log.acts.push(knoepfe.map(x=>x[0]));if(knoepfe.some(x=>x[0]===L.KNOPF.spaeter||x[0]===L.KNOPF.beenden))setTimeout(kind,0)},
  input:()=>new Promise(r=>{zug=r}),choose:async l=>l.find(x=>x[2])?.[1]??l[0][1]};
 return{h:{app:()=>c,S,gruppe:'k8',st,rate:()=>1,jetzt:()=>Date.UTC(2026,11,29,9),rng:()=>0,seite:()=>{}},log}}
const SPIEL='1n2k3/1p6/8/3r4/8/8/8/3QK3 w - - 0 1';

test('KZ.9 (a) der Aufgabenkasten verschwindet mit der richtigen Antwort; im kleinen Spiel steht dort dessen Ziel, nicht die alte Frage',async()=>{
 const b=buehne([{art:'allein',fen:F,seite:'w',text:T('Zieh den Turm nach d1.'),ziel:['Rd1']},
  {art:'zusammen',fen:F,seite:'w',text:T('Zieh den Turm nach a4.'),ziel:['Ra4']},
  {art:'spiel',fen:SPIEL,seite:'w',text:T('Gewinne möglichst viel Wert.'),ziel:'mehr',grenze:6,zuege:['Nc6']}],[{san:'Rd1'},{san:'Ra4'},{san:'Ke2'},'fertig']);
 await L.lektion(b.h);const a=b.log.ask;
 const i=a.indexOf('Zieh den Turm nach d1.');assert.equal(a[i+1],'','nach der Antwort ist der Kasten leer');
 const j=a.indexOf('Zieh den Turm nach a4.');assert.ok(a.slice(j+1).includes(''),'auch nach „zusammen“');
 const sp=a.filter(t=>t.startsWith('Gewinne möglichst viel Wert.'));assert.ok(sp.length>=2,'Ziel im Kasten, mit dem Zählerstand');
 assert.equal(sp[0],'Gewinne möglichst viel Wert.\nGeholt: 0 · Verloren: 0\nNoch 6 Züge');
 assert.ok(!a.slice(a.indexOf(sp[0])).some(t=>/Turm nach/.test(t)),'keine alte Frage im Spiel');
 assert.equal(a.at(-1),'','bis zur Auswertung kein alter Satz im Kasten');assert.ok(b.log.say.at(-1).startsWith(L.SATZ.gelernt))});

test('KZ.9 (c) Lob nur einmal: „Richtig gewählt: …“ ohne „Richtig.“ davor; nach einem Fehlversuch ohne Lob',()=>{
 assert.equal(L.mitLob('Richtig gewählt: Der Turm zählt 5.'),'Richtig gewählt: Der Turm zählt 5.');
 assert.equal(L.mitLob('Der Turm zählt 5.'),'Richtig. Der Turm zählt 5.');assert.equal(L.mitLob(''),L.SATZ.richtig);
 assert.equal(L.mitLob('Richtig ist: der Turm.'),'Richtig. Richtig ist: der Turm.','„Richtig ist“ ist kein Lob');
 assert.equal(L.ohneLob('Richtig gewählt: der Turm zählt 5.'),'Der Turm zählt 5.');assert.equal(L.ohneLob('Gut gesehen: Der Turm war ungedeckt.'),'Der Turm war ungedeckt.')});

test('KZ.9 (c) über alle Texte: kein doppeltes Lob nach „Richtig.“ und kein Lob nach einem Fehlversuch',()=>{const w=[];
 const walk=o=>{if(Array.isArray(o))return o.forEach(walk);if(o&&typeof o=='object')for(const[k,v]of Object.entries(o)){if(k==='warum')for(const t of typeof v=='string'?[v]:Object.values(v))w.push(t);else walk(v)}};
 for(const f of fs.readdirSync(new URL('../kinder/stufen/',import.meta.url)))if(/^\d+\.json$/.test(f))walk(JSON.parse(fs.readFileSync(new URL('../kinder/stufen/'+f,import.meta.url),'utf8')));
 walk(JSON.parse(fs.readFileSync(new URL('../kinder/pruefung.json',import.meta.url),'utf8')));
 assert.ok(w.length>100,'alle Erklärungen gelesen: '+w.length);const zwei=/^(Richtig|Genau|Gut|Stark|Prima|Super|Toll|Klasse|Schön)\b[^.:!]*[.:!]\s+(Richtig|Genau|Gut|Stark|Prima|Super|Toll|Klasse|Schön)\b(?! ist)/;
 for(const t of w){assert.ok(!zwei.test(L.mitLob(t)),'doppeltes Lob: '+t);assert.ok(!L.LOB.test(L.ohneLob(t)),'Lob nach Fehlversuch: '+t)}});

test('KZ.9 (c) Lektion „Was ist eine Figur wert?“: „zusammen“ richtig → nur „Richtig gewählt: …“',async()=>{
 const S2=JSON.parse(fs.readFileSync(new URL('../kinder/stufen/2.json',import.meta.url),'utf8')),s=S2.l.find(x=>x.id==='wert-1').schritte.find(x=>x.art==='zusammen');
 const b=buehne([s],[{san:s.ziel[0]}]);await L.lektion(b.h);assert.ok(b.log.say.includes(s.warum.k8));assert.ok(!b.log.say.some(t=>t.startsWith('Richtig. Richtig')))});

test('KZ.9 (d) kleines Spiel: nach jedem Schlag, was gewonnen oder verloren ist; Zähler im Kasten; Ergebnis; besserer Zug auf dem Brett',async()=>{
 const b=buehne([{art:'spiel',fen:SPIEL,seite:'w',text:T('Gewinne möglichst viel Wert.'),ziel:'mehr',grenze:6,zuege:['Nc6','bxc6']}],[{san:'Qxd5'},{san:'Qxc6'},'fertig']);
 await L.lektion(b.h);const s=b.log.say;
 assert.ok(s.includes('Turm, das sind 5.')&&s.includes('Springer, das sind 3.'));assert.ok(s.includes('Er hat deine Dame geschlagen. Das sind 9.'),'Verlust ebenso ehrlich');
 assert.ok(b.log.ask.includes('Gewinne möglichst viel Wert.\nGeholt: 5 · Verloren: 0\nNoch 5 Züge'),'sichtbar mitgezählt');
 assert.ok(b.log.ask.includes('Gewinne möglichst viel Wert.\nGeholt: 8 · Verloren: 9\nNoch 4 Züge'));
 assert.ok(s.includes('Du hast 8 Punkte geholt: einen Turm und einen Springer. Verloren hast du 9 Punkte: eine Dame.'),s.join(' | '));
 assert.ok(s.includes(L.SSATZ.besser),'die Dame zu behalten war deutlich besser');
 assert.ok(b.log.arrows.some(a=>a.length===1&&a[0][0]==='d5'&&a[0][1]!=='c6'),'Pfeil: die Dame zieht woanders hin '+JSON.stringify(b.log.arrows.at(-1)));
 const kl=b.log.askKl.filter((_,i)=>b.log.ask[i].includes('Geholt:'));assert.equal(kl[0],'','das Ziel wird zu Beginn gezeigt');assert.ok(kl.length>1&&kl.slice(1).every(k=>k==='stat'),'danach ändert sich nur der Zähler, keine neue Vorführung');
 assert.ok(b.log.acts.some(k=>k.length===1&&k[0]===L.KNOPF.beenden),'im Spiel nur „Spiel beenden“')});

test('KZ.9 (d) verpasster Schlag: der bessere Zug als Pfeil; ohne Schlag ein ehrlicher Satz',async()=>{
 const b=buehne([{art:'spiel',fen:SPIEL,seite:'w',text:T('Gewinne möglichst viel Wert.'),ziel:'mehr',grenze:1,zuege:[]}],[{san:'Ke2'}]);
 await L.lektion(b.h);assert.ok(b.log.say.some(t=>t.startsWith(L.SSATZ.nichts)),b.log.say.join(' | '));assert.ok(b.log.say.includes(L.SSATZ.besser));
 assert.ok(b.log.arrows.some(a=>a.length===1&&a[0][0]==='d1'&&a[0][1]==='d5'),'Pfeil Dame nach d5');
 const h=buehne([{art:'spiel',fen:SPIEL,seite:'w',text:T('Verlier nichts.'),ziel:'halten',grenze:1,zuege:[]}],[{san:'Qxd5'}]);
 await L.lektion(h.h);assert.ok(h.log.say.join(' ').includes('Du hast 5 Punkte geholt: einen Turm. '+L.SSATZ.heil));
 assert.ok(!h.log.say.includes(L.SSATZ.besser),'kein besserer Zug, wenn das Beste gespielt wurde')});

test('KZ.9 (d) Werte und Aufzählung',()=>{assert.equal(L.figurenListe(['p','r','p']),'einen Turm und zwei Bauern');assert.equal(L.figurenListe(['q','n','b']),'eine Dame, einen Läufer und einen Springer');
 assert.equal(L.spielErgebnis(['p'],[],'mehr'),'Du hast 1 Punkt geholt: einen Bauern.');assert.equal(L.spielStand([],[],1),'Geholt:\u00a00\u00a0·\u00a0Verloren:\u00a00\nNoch\u00a01\u00a0Zug');
 assert.equal(L.spielStand(['q'],[],0),'Geholt:\u00a09\u00a0·\u00a0Verloren:\u00a00');
 for(const t of[...Object.values(L.SSATZ.holt),...Object.values(L.SSATZ.weg),L.SSATZ.nichts,L.SSATZ.heil,L.SSATZ.besser])assert.ok(t.split(/\s+/).length<=12,'k8 kurz: '+t)});

test('KZ.9 (f) nach dem ersten Fehlversuch: „Nicht ganz.“ mit Grund und eine eigene Blase mit dem Hinweis des Schritts',async()=>{
 const b=buehne([{art:'allein',fen:F,seite:'w',text:T('Zieh den Turm neben den König.'),ziel:['Rd1'],hilfe:T('Der Turm bleibt unten.')}],[{san:'Ra4'},{san:'Rd1'}]);
 await L.lektion(b.h);const s=b.log.say,i=s.indexOf(L.SATZ.falsch);assert.ok(i>=0,s.join(' | '));assert.equal(s[i+1],'Der Turm bleibt unten.');
 assert.ok(!s.includes(L.SATZ.nochmal),'nicht nur „noch einmal“');
 const f=buehne([{art:'allein',fen:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1',seite:'w',text:T('Tipp die Figur von Weiß an.'),aufgabe:'felder',ziel:['a1'],hilfe:T('Weiß steht unten.'),thema:'ungedeckt'}],[{felder:['e8']},{felder:['a1']}]);
 await L.lektion(f.h);const j=f.log.say.findIndex(t=>t.startsWith(L.SATZ.falsch+' '));assert.ok(j>=0&&/e8/.test(f.log.say[j]),'Grund vom Brett: '+f.log.say.join(' | '));assert.equal(f.log.say[j+1],'Weiß steht unten.');
 const o=buehne([{art:'allein',fen:F,seite:'w',text:T('Zieh den Turm nach d1.'),ziel:['Rd1']}],[{san:'Ra4'},{san:'Rd1'}]);
 await L.lektion(o.h);assert.ok(o.log.say.includes(L.SATZ.nochmal),'ohne Hinweis bleibt es bei „noch einmal“')});

test('KZ.9 (f) auch bei „zusammen“: nach einem Fehlversuch der Hinweis des Schritts als eigene Blase',async()=>{
 const b=buehne([{art:'zusammen',fen:F,seite:'w',text:T('Zieh den Turm nach a4.'),ziel:['Ra4'],hilfe:T('Der Turm bleibt auf der a-Linie.')}],[{san:'Rb1'},{san:'Ra4'}]);
 await L.lektion(b.h);const s=b.log.say,i=s.indexOf(L.SATZ.falsch);assert.ok(i>=0,s.join(' | '));assert.equal(s[i+1],'Der Turm bleibt auf der a-Linie.');assert.ok(!s.includes(L.SATZ.nochmal))});

test('KZ.9 (d) auf den letzten Zug antwortet der Gegner noch; nach „Spiel beenden“ nicht',async()=>{
 const F2='4k3/8/2p5/3n4/8/8/3Q4/4K3 w - - 0 1';
 const b=buehne([{art:'spiel',fen:F2,seite:'w',text:T('Schlag nichts, was gedeckt ist.'),ziel:'mehr',grenze:1,zuege:['cxd5']}],[{san:'Qxd5'}]);
 await L.lektion(b.h);assert.ok(b.log.say.includes(L.SSATZ.weg.q),'der Bauer schlägt zurück');
 assert.ok(b.log.say.includes('Du hast 3 Punkte geholt: einen Springer. Verloren hast du 9 Punkte: eine Dame.'),b.log.say.join(' | '));
 const n=buehne([{art:'spiel',fen:F2,seite:'w',text:T('Schlag nichts, was gedeckt ist.'),ziel:'mehr',grenze:6,zuege:['Ke7']}],[{san:'Qd3'},'fertig']);
 await L.lektion(n.h);assert.equal(n.log.fens.filter(f=>f.startsWith('8/4k3/')).length>=1,true,'Antwort auf den ersten Zug');
 assert.ok(!n.log.say.some(t=>/^Er hat/.test(t)));assert.ok(n.log.say.includes(L.SSATZ.nichts))});

// ---------- (e) höchstens zwei Sätze je Blase (k8), Zeigen Satz für Satz mit der genannten Figur, Werte nebeneinander
const STUFEN=fs.readdirSync(new URL('../kinder/stufen/',import.meta.url)).map(f=>JSON.parse(fs.readFileSync(new URL('../kinder/stufen/'+f,import.meta.url),'utf8')));
const PR=JSON.parse(fs.readFileSync(new URL('../kinder/pruefung.json',import.meta.url),'utf8'));
const texte=o=>o==null?[]:typeof o=='string'?[o]:Object.values(o).filter(x=>typeof x=='string');

test('KZ.9 (e) Sätze: Grenze vor einem Großbuchstaben, nicht bei „1. e4“ und nie beim Doppelpunkt; k8 höchstens zwei je Blase',()=>{
 assert.deepEqual(L.saetze('Ein Bauer zählt 1. Springer und Läufer zählen je 3.'),['Ein Bauer zählt 1.','Springer und Läufer zählen je 3.']);
 assert.deepEqual(L.saetze('Schwarz gegen 1. e4 spielt e5. Gut!'),['Schwarz gegen 1. e4 spielt e5.','Gut!']);
 assert.deepEqual(L.saetze('Richtig ist: Turm. Er zählt „5“. Klar?'),['Richtig ist: Turm.','Er zählt „5“.','Klar?']);
 assert.deepEqual(L.blasen('A eins. B zwei. C drei. D vier. E fünf.','k8'),['A eins. B zwei.','C drei. D vier.','E fünf.']);
 assert.deepEqual(L.blasen('A eins. B zwei. C drei.','k11'),['A eins. B zwei. C drei.'],'ältere Gruppen: eine Blase');
 assert.deepEqual(L.blasen('','k8'),[])});

test('KZ.9 (e) über alle Texte der Stufen und der Prüfung: k8-Blasen höchstens zwei Sätze, zusammen wieder der ganze Text',()=>{let n=0;
 const pruefe=(t,g)=>{const b=L.blasen(t,g);assert.equal(b.join(' '),t.trim().replace(/\s+/g,' '),t);if(g==='k8')for(const x of b)assert.ok(L.saetze(x).length<=2,x);n++};
 for(const d of STUFEN)for(const l of d.l||[])for(const s of l.schritte||[]){for(const k of ['text','hilfe','warum'])for(const g of ['k8','k5','k11','k14'])if(s[k]?.[g])pruefe(s[k][g],g);
  if(s.art==='zeig')for(const g of ['k8','k11']){const z=L.zeigTeile({thema:l.thema,...s},g);assert.equal(z.map(x=>x.text).join(' '),L.saetze(s.text[g]??s.text.k8).join(' '));
   if(g==='k8')for(const x of z)assert.ok(L.saetze(x.text).length<=2,x.text);if(s.zuege?.length)assert.ok(z.every(x=>x.felder===(s.felder||[])||x.felder.join()===(s.felder||[]).join()),'mit Zügen keine eigene Markierung: '+s.id)}}
 for(const a of PR.a||[])for(const k of ['text','hilfe','warum'])for(const t of texte(a[k]))pruefe(t,'k8');
 assert.ok(n>200,'genug Texte geprüft: '+n)});

test('KZ.9 (e) Einstieg „Was ist eine Figur wert?“: je Figur eine Blase mit der Figur markiert, danach alle Werte nebeneinander',async()=>{
 const W=STUFEN.flatMap(d=>d.l||[]).find(l=>l.id==='wert-1'),s0=W.schritte[0];
 const b=buehne([s0],[]);await L.lektion(b.h);const say=b.log.say,i=say.indexOf('Jede Figur hat einen Wert.');
 assert.deepEqual(say.slice(i,i+6),['Jede Figur hat einen Wert.','Ein Bauer zählt 1.','Springer und Läufer zählen je 3.','Ein Turm zählt 5, die Dame sogar 9.',
  'Der König bekommt keine Zahl. Ohne ihn ist die Partie verloren.','Bauer 1 · Springer 3 · Läufer 3 · Turm 5 · Dame 9 · König –']);
 assert.equal(b.log.kl[i+5],'kz-werte');
 const h=b.log.hints.map(x=>x.join());for(const f of ['a2,b2,c2,d2,e2','a2','b2,c2','d2,e2','e1'])assert.ok(h.includes(f),f+' in '+h.join(' | '));
 assert.ok(h.indexOf('a2')<h.indexOf('b2,c2')&&h.indexOf('b2,c2')<h.indexOf('d2,e2')&&h.indexOf('d2,e2')<h.indexOf('e1'),'der Reihe nach');
 assert.equal(L.werte({...s0,thema:'wert'},'k14'),L.werte({...s0,thema:'wert'},'k8'),'auch die ältere Gruppe');
 assert.equal(L.werte({...W.schritte.find(x=>x.art==='zeig'&&x!==s0)||s0,thema:'gedeckt'},'k8'),null,'nur beim Thema wert')});

test('KZ.9 (e) welche Figur: genanntes Feld, Farbe aus dem Satz, sonst die einzige Farbe, sonst die Seite; mit Zügen keine Markierung',()=>{
 const l=STUFEN.flatMap(d=>d.l||[]),zeig=id=>({thema:l.find(x=>x.id===id).thema,...l.find(x=>x.id===id).schritte.find(s=>s.art==='zeig')});
 const m=L.zeigTeile(zeig('mitte-1'),'k8');assert.deepEqual(m.find(x=>/zwei Bauern/.test(x.text)).felder,['d5','e5'],'„Schwarz hat … Bauern“: die schwarzen in der Mitte');
 assert.deepEqual(m.find(x=>/schwarzen Läufer/.test(x.text)).felder,['c8','f8']);
 const u=L.zeigTeile(zeig('ungedeckt-1'),'k8');assert.deepEqual(u.find(x=>/auf f7/.test(x.text)).felder,['f7']);assert.deepEqual(u.at(-1).felder,['b3']);
 const gd=L.zeigTeile(zeig('gedeckt-1'),'k8');assert.deepEqual(gd.find(x=>/auf d6/.test(x.text)).felder,['d6','e5'],'Feld im Satz und der genannte Springer aus den Feldern des Schritts');
 const k=L.zeigTeile(zeig('koenig-1'),'k8');assert.deepEqual(k[0].felder,['d4']);assert.equal(k[1].felder.length,8,'danach wieder die Felder des Schritts');
 const t=L.zeigTeile({art:'zeig',fen:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1',seite:'w',text:T('Der Turm zieht gerade. Er springt nicht. Er fährt weit.')},'k8');
 assert.deepEqual(t.map(x=>x.felder),[['a1'],['a1']],'ohne Felder des Schritts bleibt die Markierung davor');
 const z=L.zeigTeile({art:'zeig',fen:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1',seite:'w',text:T('Der Turm zieht nach a5.'),zuege:['Ra5']},'k8');assert.deepEqual(z[0].felder,[])});

test('KZ.9 (e) Rückmeldung: lange Erklärung bei k8 in Blasen zu höchstens zwei Sätzen, bei k11 in einer',()=>{
 const a={art:'wahl',fen:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1',seite:'w',wahl:[T('Ja'),T('Nein')],ziel:1,warum:{k8:'Eins ist so. Zwei ist so. Drei ist so.',k11:'Eins ist so. Zwei ist so. Drei ist so.'}};
 const log=[],c={B:{set(){},arrows(){},hint(){}},say:t=>log.push(t),ask(){}};
 L.rueckmeldung(c,a,{ok:true,eingabe:1},'k8');assert.deepEqual(log,['Richtig. Eins ist so.','Zwei ist so. Drei ist so.']);
 log.length=0;L.rueckmeldung(c,a,{ok:true,eingabe:1},'k11');assert.deepEqual(log,['Richtig. Eins ist so. Zwei ist so. Drei ist so.'])});

// Satzliste für die Vertonung: unabhängig vom Sammler die echten Abläufe spielen (je Aufgabe Fehlversuche ohne grund(), dann richtig bzw.
// gezeigt) und jeden gesprochenen Text mit voice.js segments() gegen die Liste prüfen
test('KZ.9 Satzliste: jeder feste Text, den Lektionen (Stufen 0–3) und Prüfung sprechen, setzt sich aus der Liste zusammen',async()=>{
 const V=await import('../voice.js'),St=await import('../kinder/stufen.js'),P=await import('../kinder/pruefung.js'),{Chess}=await import('../chess.js');
 for(const n of [0,1,2,3,4,5])St.laden(n,JSON.parse(fs.readFileSync(new URL('../'+St.DATEIEN[n],import.meta.url),'utf8')));
 const r=await L.festeSaetze({S:St,pruefung:PR},'k8'),alle=Object.values(r.bereiche).flat(),has=new Set(alle.map(V.norm));
 assert.deepEqual(Object.keys(r.bereiche),['oberflaeche','pruefung','partie','raetsel','stufe0','stufe1','stufe2','stufe3']);
 assert.equal(has.size,alle.length,'keine Dublette');assert.ok(alle.length>800,'Zahl: '+alle.length);
 assert.ok(alle.every(s=>V.sentences(s).length===1),'ein Clip je Stück, geschnitten wie voice.js');
 const fehlt=new Set,pruefe=t=>{if(t&&!V.segments(t,k=>has.has(k)))fehlt.add(t)};
 // falsche Antwort ohne grund(): ein Zug außerhalb der Lösung, keine Felder, beim Wählen eine Antwort, zu der grund() nichts sagt
 const falsch=a=>{if(a.art==='zug'){const o=x=>x.replace(/[+#?!]/g,''),m=new Chess(a.fen).moves({verbose:true}).find(m=>!a.ziel.map(o).includes(o(m.san))&&!m.promotion);return m?{san:m.san}:null}
  if(a.art==='felder')return{felder:[]};const i=a.wahl.findIndex((_,i)=>i!==a.ziel&&!L.grund(a,i,'k8'));return i<0?null:{wahl:i}};
 const recht=a=>a.art==='zug'?{san:a.ziel[0]}:a.art==='felder'?{felder:a.ziel}:{wahl:a.ziel};
 let lektionen=0;
 for(const n of [0,1,2,3])for(const lk of St.lektionen(n,'k8')){lektionen++;const zuege=[],nach=[];
  for(const s of lk.schritte){const a={...s,art:L.eingabeArt(s)};if(s.art==='spiel'){zuege.push('fertig');continue}if(s.art==='zeig'||s.ziel==null)continue;
   const f=falsch(a);if(s.art==='zusammen'){if(f)zuege.push(f);zuege.push(recht(a))}else if(f){zuege.push(f,f,f);nach.push(recht(a))}else zuege.push(recht(a))}
  zuege.push(...nach);
  const S={STUFEN:[{id:n,titel:T('Probe'),themen:[lk.thema]}],lektionen:s=>s===n?[lk]:[]},log=[];let knoepfe=[],zug=null;
  const st=speicher({[Zu.sk(K.STAND)]:JSON.stringify({v:1,einstieg:'ja',pruefung:null,stufe:n,fertig:{}})});
  const B={el:{addEventListener:(t,f)=>{B.tip=f},removeEventListener:()=>{B.tip=null}},set(){},arrows(){},hint(){},at:e=>e.sq,draw(){},can:null};
  const druecke=t=>knoepfe.find(x=>x[0]===t)[1]();
  const kind=()=>{const w=zuege.shift();assert.ok(w!==undefined,lk.id+': keine Antwort mehr vorgesehen');if(w==='fertig')return druecke(L.KNOPF.beenden);if(w.san)return zug({m:{san:w.san}});
   if(w.felder){for(const sq of w.felder)B.tip({sq,preventDefault(){}});return druecke(L.KNOPF.pruefen)}return knoepfe[w.wahl][1]()};
  const c={B,say:(t,k,v)=>{if(v!==null)log.push(t)},ask:(t,_,v)=>{if(v===undefined)log.push(t);else if(v)log.push(v)},pause:async()=>{},alive:()=>{},tab:()=>{},start:(t,fn)=>fn(),
   acts:l=>{knoepfe=l.filter(Boolean);if(knoepfe.some(x=>x[0]===L.KNOPF.spaeter||x[0]===L.KNOPF.beenden))setTimeout(kind,0)},input:()=>new Promise(r=>{zug=r}),choose:async l=>l.find(x=>x[2])?.[1]??l[0][1]};
  await L.lektion({app:()=>c,S,gruppe:'k8',st,rate:()=>1,jetzt:()=>Date.UTC(2026,11,29,9),rng:()=>0,seite:()=>{}});
  assert.equal(zuege.length,0,lk.id+': alle Antworten verbraucht');log.forEach(pruefe)}
 assert.ok(lektionen>=30,'Lektionen: '+lektionen);
 // Prüfung: Frage, Tipp und Rückmeldung (richtig und falsch ohne grund())
 P.laden(PR);for(const x of PR.a){const a=P.aufgabe(x.id),out=[];const c={B:{set(){},arrows(){},hint(){},draw(){}},say:t=>out.push(t),ask:t=>out.push(t)};
  out.push(K.tx(a.text,'k8'),K.tx(a.hilfe,'k8'));L.rueckmeldung(c,a,{ok:true},'k8');const f=falsch(a);
  if(f)L.rueckmeldung(c,a,{ok:false,eingabe:f.san??f.felder??f.wahl},'k8');out.forEach(pruefe)}
 // Startseite für jede Lektion und Schlusssätze der Prüfung ohne Themenliste
 for(const s of St.STUFEN.slice(0,4))pruefe('Wir starten mit: '+K.tx(s.titel,'k8')+'.');
 assert.deepEqual([...fehlt].slice(0,8),[],fehlt.size+' Texte ohne Clips')});
