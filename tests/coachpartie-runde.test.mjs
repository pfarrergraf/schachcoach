// CO.2 Teil 2: die Runde der Coach-Partie als reiner Zustand (coachpartie.js runde, gegnerZug, lage). Keine Rechnung im Test:
// Züge im Baum brauchen keine, sonst Werte aus tests/coachpartie-faelle.mjs oder von Hand.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {de} from '../explain.js';
import {WERTE} from './coachpartie-faelle.mjs';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),mensch=lade('human.json'),buch=lade('book.json');
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const uci=(f,san)=>{const m=new Chess(f).move(san);return m.from+m.to+(m.promotion||'')};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const rechne=(f,{alle=false}={})=>{const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt: '+f);return r};
const zufall=(n=1)=>()=>((n=(n*9301+49297)%233280)/233280);
// Spielt die Runde mit dem Zug des Repertoires, solange es einen gibt -> Schritte
async function spiele(s,max=60){const S=[];for(let i=0;i<max;i++){const x=await s.schritt();S.push(x);
 if(x.art=='ende'||x.art=='aus')break;if(x.art=='du'){if(!x.soll){s.beende();break}const r=await s.antworte(x.soll);assert.equal(r.aktion,'weiter',JSON.stringify(r.urteil.satz))}}return S}

test('System: im Italienischen ist 1.e4 der Zug des Repertoires, 1.d4 nur gleich gut',async()=>{
 const a=await Co.urteilKurz(fen(''),'e4',{baum,rechne:nie,system:'ital'});
 assert.equal(a.stufe,'bester');assert.equal(a.quelle,'baum');assert.equal(a.haupt,'e4');assert.equal(a.satz,Co.FEST.haupt);
 const b=await Co.urteilKurz(fen(''),'d4',{baum,rechne:nie,system:'ital'});assert.equal(b.stufe,'gleich');assert.equal(b.haupt,'e4');
 // ohne System bleibt es beim Hauptzug des Baums
 assert.equal((await Co.urteilKurz(fen(''),'d4',{baum,rechne:nie})).stufe,'bester');
 assert.equal(Co.eigenZug(baum.weiss,baum.weiss.K[baum.weiss.wurzel],'ital').m,'e4');
 assert.equal(Co.eigenZug(baum.weiss,baum.weiss.K[baum.weiss.wurzel],'london').m,'d4')});

test('Gegnerzug im Baum: nach Anteil, im gewählten System, ohne Linien, die du noch nicht kennst',()=>{
 const k=Co.gegnerKandidaten(fen('d4'),{baum,mensch},{farbe:'weiss'});
 assert.ok(k.length>2);assert.ok(k.every(x=>x.quelle=='baum'));assert.ok(k.some(x=>x.san=='d5'&&x.anteil>.3));
 const c=Co.gegnerKandidaten(fen(''),{baum},{farbe:'schwarz',system:'caro'});assert.deepEqual(c.map(x=>x.san),['e4']);
 const s=Co.gegnerKandidaten(fen(''),{baum},{farbe:'schwarz',system:'slav'});assert.deepEqual(s.map(x=>x.san),['d4']);
 const B=baum.weiss,lu=[...Bm.positionen(B).values()].find(p=>B.K[p.id].lu&&p.eltern!=null&&!B.K[p.eltern].e);
 if(lu){const f=Bm.positionen(B).get(lu.eltern).fen,san=lu.pfad.at(-1);
  assert.ok(!Co.gegnerKandidaten(f,{baum},{farbe:'weiss'}).some(x=>x.san==san),'Lücke '+san);
  assert.ok(Co.gegnerKandidaten(f,{baum},{farbe:'weiss',luecken:true}).some(x=>x.san==san))}});

test('Gegnerzug außerhalb des Baums: human.json, dann book.json, dann die Rechnung',async()=>{
 const f=fen('e4 e5 Nf3');// im schwarzen Baum folgt auf 1.e4 c6, nicht e5
 assert.equal(Co.gegnerKandidaten(f,{baum},{farbe:'schwarz'}).length,0);
 const m=Co.gegnerKandidaten(fen('e4 e5'),{baum,mensch},{farbe:'schwarz'});
 assert.ok(m.length&&m.every(x=>x.quelle=='mensch'&&x.anteil>=Co.K.MENSCH_MIN));assert.ok(m.some(x=>x.san=='Nf3'));
 const b=Co.gegnerKandidaten(fen('e4 e5'),{baum,buch},{farbe:'schwarz'}),best=Math.max(...Object.values(buch[epd(fen('e4 e5'))]).map(x=>x[0]));
 assert.ok(b.length&&b.every(x=>x.quelle=='buch'&&buch[epd(fen('e4 e5'))][x.san][0]>=best-Co.K.BUCH_CP));
 let gefragt=0;const g=await Co.gegnerZug(f,{spiele:x=>{gefragt++;return uci(x,'Nc6')}},{farbe:'schwarz'});
 assert.equal(gefragt,1);assert.equal(g.san,'Nc6');assert.equal(g.quelle,'rechnung');
 assert.equal(await Co.gegnerZug(f,{},{farbe:'schwarz'}),null);
 // die Quelle des Vorrats (Spur vr) geht allem vor
 const v=await Co.gegnerZug(fen('d4'),{baum,vorrat:()=>[{m:'f5',a:.9}]},{farbe:'weiss'});assert.equal(v.san,'f5');assert.equal(v.quelle,'vorrat')});

test('Ungesehenes zuerst; sind alle gesehen, wieder nach Anteil',async()=>{
 const f=fen('d4'),k=Co.gegnerKandidaten(f,{baum},{farbe:'weiss'}),haeufig=k.reduce((a,b)=>b.anteil>a.anteil?b:a).san;
 const alle=new Set(k.map(x=>Co.schluessel(f,x.san)));
 const g1=await Co.gegnerZug(f,{baum},{farbe:'weiss',rng:()=>0,gesehen:new Set([Co.schluessel(f,k[0].san)])});
 assert.notEqual(g1.san,k[0].san);assert.equal(g1.neu,true);
 const g2=await Co.gegnerZug(f,{baum},{farbe:'weiss',rng:()=>.5,gesehen:alle});assert.equal(g2.neu,false);
 // seltene Züge (unter K.SELTEN) kommen nicht vorgezogen, nur weil sie ungesehen sind
 const oft=new Set(k.filter(x=>x.anteil>=Co.K.SELTEN).map(x=>Co.schluessel(f,x.san)));
 for(const r of [0,.3,.7,.99]){const g=await Co.gegnerZug(f,{baum},{farbe:'weiss',rng:()=>r,gesehen:oft});assert.equal(g.neu,false,g.san)}
 assert.ok(haeufig)});

test('Jede Runde anders: die zweite Runde mit der gesehen-Menge der ersten geht einen anderen Weg',async()=>{
 const q={baum,mensch,rechne:nie},a=Co.runde({system:'london'},q,{rng:zufall(7),ende:6});await spiele(a);
 const b=Co.runde({system:'london'},q,{rng:zufall(7),ende:6,gesehen:new Set(a.abschluss().gesehen)});await spiele(b);
 const ga=a.hist.filter(h=>h.wer=='gegner').map(h=>h.san),gb=b.hist.filter(h=>h.wer=='gegner').map(h=>h.san);
 assert.ok(ga.length&&gb.length);assert.notDeepEqual(gb,ga);assert.notEqual(gb[0],ga[0],'erster Gegnerzug '+ga[0]);
 for(const x of b.abschluss().gesehen)assert.ok(!a.abschluss().gesehen.includes(x),x)});

test('Runde ab Zug 1 im Repertoire: ohne Rechnung, Ende nach dem gewählten Zug, Abschluss ohne Abweichung',async()=>{
 const s=Co.runde({system:'london'},{baum,mensch,rechne:nie},{rng:()=>0,ende:5}),S=await spiele(s);
 assert.equal(s.farbe,'weiss');const e=S.at(-1);assert.equal(e.art,'ende');assert.equal(e.grund,'zug');assert.equal(e.text,Co.FEST.endeZug);
 assert.equal(s.zuege.length,5);assert.equal(s.hist[0].san,'d4');
 const a=s.abschluss();assert.equal(a.abweichungen.length,0);assert.equal(a.karten.length,0);
 assert.equal(a.satz,Co.FEST.treu+' '+Co.FEST.nochEine);assert.equal(await s.schritt().then(x=>x.art),'aus');
 // Ende 12 bis 15 per Zufall
 assert.equal(Co.runde({system:'london'},{baum},{rng:()=>0}).endeZug,12);assert.equal(Co.runde({system:'london'},{baum},{rng:()=>.999}).endeZug,15)});

test('Caro-Kann als Schwarz: der Gegner beginnt mit 1.e4, du antwortest c6',async()=>{
 const s=Co.runde({system:'caro'},{baum,mensch,rechne:nie},{rng:zufall(3),ende:4});assert.equal(s.farbe,'schwarz');
 const g=await s.schritt();assert.equal(g.art,'gegner');assert.equal(g.san,'e4');assert.equal(g.quelle,'baum');
 const d=await s.schritt();assert.equal(d.art,'du');assert.equal(d.soll,'c6');assert.ok(d.lage.includes('Der Gegner spielt e4.'),d.lage.join(' '))});

test('Wo man steht: Name, letzter Gegnerzug, was er ändert, nie der erwartete Zug',async()=>{
 for(const [sys,n] of [['london',1],['london',5],['caro',2],['caro',9],['ital',4],['slav',6]]){
  const s=Co.runde({system:sys},{baum,mensch,rechne:nie},{rng:zufall(n),ende:10,mehr:true});
  for(let i=0;i<40;i++){const x=await s.schritt();if(x.art!='du'&&x.art!='gegner')break;if(x.art=='gegner')continue;
   // der Satz zum Gegnerzug darf denselben SAN tragen (Zurückschlagen: …cxd5 cxd5), die übrigen nicht
   if(!x.soll)break;const zs=s.hist.length?Co.FEST.lageZug.replace('{zug}',s.hist.at(-1).san):null,t=x.lage.filter(y=>y!=zs).join(' '),w=new Set(t.split(/[\s.,;:!?()…]+/).map(y=>y.replace(/[+#]/g,'')));
   for(const z of [x.soll,de(x.soll)])assert.ok(!w.has(z.replace(/[+#]/g,'')),`${sys}: „${t}“ nennt ${z}`);
   if(zs)assert.ok(x.lage.includes(zs),x.lage.join(' '));
   await s.antworte(x.soll)}}
 // Hinweis eines Gegnerfehlers nennt die Strafe: entfällt, statt dessen die Frage
 const l=Co.lage({zug:'Bc5',kante:{k:'f',h:'Hier kannst du ihn bestrafen: Lxf7+.'},soll:'Bxf7+'});
 assert.deepEqual(l,['Der Gegner spielt Bc5.',Co.FEST.lageFehler]);
 assert.deepEqual(Co.lage({kante:{k:'t',h:'Jetzt droht Sg4.'},soll:'Nf3'}),['Jetzt droht Sg4.']);
 assert.deepEqual(Co.lage({kante:{k:'t',h:'Jetzt spielst du Sf3.'},soll:'Nf3'}),[]);
 assert.deepEqual(Co.lage({name:'Caro-Kann',nameNeu:true,imBaum:false,warImBaum:true}),['Eröffnung: Caro-Kann.',Co.FEST.lageAussen])});

test('Fehler: zurücknehmen, noch einmal; nach dem zweiten Fehlversuch zeigt der Coach den Zug (Pflichtfall 1.d4 e5 Lf4)',async()=>{
 const s=Co.runde({system:'london',pfad:['d4','e5']},{baum,rechne},{rng:()=>0,ende:12}),d=await s.schritt();
 assert.equal(d.art,'du');assert.equal(d.soll,'dxe5');
 const r1=await s.antworte('Bf4');assert.equal(r1.aktion,'nochmal');assert.equal(r1.urteil.stufe,'fehler');assert.equal(s.fen,d.fen);
 // urteilMehr erst beim Zeigen der Folge; dann nur die Folge und was neu ist, nie der Satz der Kurzfassung
 const m=await s.mehr(r1.urteil),x=Co.mehrSaetze(m);assert.equal(x.schritte[0].san,'exf4');
 for(const t of x.saetze){assert.ok(!r1.urteil.satz.includes(t),t);assert.notEqual(t,r1.urteil.satz)}
 const r2=await s.antworte('Bf4');assert.equal(r2.aktion,'zeigen');assert.equal(r2.zug,'dxe5');assert.equal(r2.versuch,2);
 assert.equal(s.hist.at(-1).san,'dxe5');assert.equal(s.offen,null);
 const a=s.abschluss();assert.equal(a.abweichungen.length,1);assert.equal(a.abweichungen[0].nr,2);assert.equal(a.abweichungen[0].stufe,'fehler');
 assert.ok(a.abweichungen[0].gezeigt);assert.deepEqual(a.karten.map(k=>k.id),['z|'+epd(fen('d4 e5'))+'|dxe5']);
 assert.ok(a.merken.includes('Schwarz gewinnt einen Läufer.'),JSON.stringify(a.merken));
 // CO.9 (e): je Abweichung ein Satz mit Zug, was geschah (die Folge aus s.mehr), was richtig war
 assert.equal(a.satz,'Zug 2, Bf4: Schwarz gewinnt einen Läufer; richtig war dxe5. '+Co.FEST.karten+' '+Co.FEST.nochEine)});

test('Fehler, dann richtig: kein Zeigen, die Stelle kommt trotzdem als Karte',async()=>{
 const s=Co.runde({system:'london',pfad:['d4','e5']},{baum,rechne},{rng:()=>0});await s.schritt();
 assert.equal((await s.antworte('Bf4')).aktion,'nochmal');const r=await s.antworte('dxe5');assert.equal(r.aktion,'weiter');
 assert.equal(s.zuege[0].gezeigt,false);assert.equal(s.abschluss().karten.length,1)});

// 1.d4 d5: der Zug des Repertoires ist am besten, c4 zweitbeste mit 20 Hundertsteln Abstand -> spielbar
const wahlFall=()=>{const f=fen('d4 d5'),h=Co.eigenZug(baum.weiss,Co.knoten(baum,f).n,'london').m;
 const L={[epd(f)]:[{cp:30,pv:[uci(f,h)]},{cp:10,pv:['c2c4','e7e6']},{cp:0,pv:['e2e3','g8f6']}]};
 return{f,h,q:{baum,mensch,wert:x=>L[epd(x)]??null}}};
for(const w of ['meine','haupt'])test(`Spielbar: Wahl „${Co.WAHL[w]}“`,async()=>{
 const {h,q}=wahlFall(),s=Co.runde({system:'london',pfad:['d4','d5']},q,{rng:()=>0});await s.schritt();
 const r=await s.antworte('c4');assert.equal(r.aktion,'wahl');assert.equal(r.urteil.stufe,'spielbar');assert.equal(r.urteil.rang,2);
 await assert.rejects(s.antworte('c4'));await assert.rejects(s.schritt());
 const z=s.waehle(w);assert.equal(z.zug,w=='meine'?'c4':h);assert.equal(s.hist.at(-1).san,z.zug);
 const g=await s.schritt();assert.equal(g.art,'gegner');assert.ok(['baum','mensch'].includes(g.quelle),g.quelle);
 const a=s.abschluss();assert.equal(a.abweichungen.length,1);assert.equal(a.abweichungen[0].wahl,w);assert.equal(a.karten.length,0);
 assert.equal(a.abweichungen[0].stufe,'spielbar')});

test('Ende bei entschiedener Stellung und bei Matt',async()=>{
 const f=fen('e4 e5 Nf3 Qh4'),L={[epd(f)]:[{cp:900,pv:['f3h4']},{cp:0,pv:['d2d3']}]};
 const s=Co.runde({farbe:'weiss',fen:f},{wert:x=>L[epd(x)]??null},{rng:()=>0});await s.schritt();
 assert.equal((await s.antworte('Nxh4')).aktion,'weiter');const e=await s.schritt();assert.equal(e.grund,'entschieden');assert.equal(e.text,Co.FEST.endeEntschieden);
 const g=fen('f3 e5 g4'),M={[epd(g)]:[{cp:1e4,pv:['d8h4']},{cp:0,pv:['d7d5']}]};
 const t=Co.runde({farbe:'schwarz',pfad:['f3','e5','g4']},{wert:x=>M[epd(x)]??null},{rng:()=>0});await t.schritt();
 await t.antworte('Qh4#');assert.equal((await t.schritt()).grund,'matt')});

test('Ende auf Wunsch und ohne Gegnerzug; Fehlbedienung wirft',async()=>{
 const s=Co.runde({system:'london'},{baum},{rng:()=>0});await assert.rejects(s.antworte('d4'));assert.throws(()=>s.waehle('meine'));
 await s.schritt();assert.equal(s.beende().grund,'wunsch');assert.equal(s.ende,'wunsch');assert.equal((await s.schritt()).art,'aus');
 const t=Co.runde({farbe:'schwarz',pfad:['e4','e5','Nf3','Nc6','Bb5','a6']},{},{rng:()=>0});assert.equal((await t.schritt()).grund,'offen');
 assert.throws(()=>Co.runde({},{baum}))});

test('Feste Sätze der Runde ohne Platzhalter nennen keine Person',()=>{
 for(const t of Object.values(Co.FEST))assert.ok(!/\b(Magnus|Carlsen|Kasparov|Fischer)\b/.test(t),t)});

test('Spielbar außerhalb des Baums: keine Wahl, weiter',async()=>{
 const f=fen('a3 a6'),L={[epd(f)]:[{cp:20,pv:['e2e4']},{cp:5,pv:['d2d4']},{cp:0,pv:['g1f3']}]};
 const s=Co.runde({farbe:'weiss',fen:f},{baum,wert:x=>L[epd(x)]??null},{rng:()=>0});assert.equal((await s.schritt()).art,'du');
 const r=await s.antworte('d4');assert.equal(r.urteil.stufe,'spielbar');assert.equal(r.urteil.haupt,null);
 assert.equal(r.aktion,'weiter');assert.equal(r.zug,'d4');assert.equal(s.hist.at(-1).san,'d4');assert.equal(s.offen,null);assert.throws(()=>s.waehle('haupt'))});

test('Was der Gegnerzug ändert: Hinweise des Baums und Begleiter, ohne den erwarteten Zug',async()=>{
 const B=baum.weiss,P=Bm.positionen(B),p=[...P.values()].find(x=>{const n=B.K[x.id];return n.e&&n.u&&x.pfad.length&&!Co.enthaelt(n.u,Co.eigenZug(B,n).m)});
 assert.ok(p,'Knoten mit Übergang');const soll=Co.eigenZug(B,B.K[p.id]).m;let sans=null;
 const begleite=(farbe,h)=>{sans=h;return[{t:'Er will Sg4 spielen.'},{t:'Jetzt spielst du '+de(soll)+'.'},'Er will Sg4 spielen.']};
 const s=Co.runde({farbe:'weiss',pfad:p.pfad},{baum,begleite,rechne:nie},{rng:()=>0}),d=await s.schritt();
 assert.equal(d.art,'du');assert.equal(d.soll,soll);assert.deepEqual(sans,p.pfad);
 assert.ok(d.lage.includes(B.K[p.id].u),d.lage.join(' | '));
 assert.equal(d.lage.filter(t=>t=='Er will Sg4 spielen.').length,1);assert.ok(!d.lage.some(t=>t.startsWith('Jetzt spielst du')),d.lage.join(' | '));
 // der Hinweis zum Gegnerfehler kommt nicht doppelt: lageFehler steht dafür
 assert.deepEqual(Co.lage({zug:'Bc5',kante:{k:'f',h:'Fehler.'},zusatz:['Plan.','Plan.','Jetzt Lxf7+.'],soll:'Bxf7+'}),['Der Gegner spielt Bc5.',Co.FEST.lageFehler,'Plan.'])});

test('Fallen-Notizen des Baums erst nach dem Zug; Begleiter schweigt ab bloßer Stellung',async()=>{
 let n=0;for(const f of ['weiss','schwarz']){const B=baum[f],P=Bm.positionen(B);
  for(const [id,k] of Object.entries(B.K)){if(!k.e||!k.no?.f||P.get(id).pfad.length>12)continue;const soll=Co.eigenZug(B,k).m;
   const s=Co.runde({farbe:f,pfad:P.get(id).pfad},{baum,rechne:nie},{rng:()=>0}),d=await s.schritt();if(d.art!='du'||d.soll!=soll)continue;
   assert.ok(!d.lage.includes(k.no.f),'vor dem Zug: '+k.no.f);const r=await s.antworte(soll);assert.equal(r.aktion,'weiter');
   assert.ok(r.hinweise.includes(k.no.f),'nach dem Zug: '+k.no.f);n++}}
 assert.ok(n>=3,'Knoten mit Falle: '+n);
 let gefragt=0;const s=Co.runde({farbe:'weiss',fen:fen('d4 d5')},{baum,rechne:nie,begleite:()=>{gefragt++;return['x']}},{rng:()=>0});
 const d=await s.schritt();assert.equal(d.art,'du');assert.equal(gefragt,0);assert.ok(!d.lage.includes('x'))});

test('Abschluss ohne Abweichung: „im Repertoire geblieben“ nur, wenn jedes Urteil aus dem Baum kam (CO.8)',async()=>{
 const f=fen('a3 a6'),L={[epd(f)]:[{cp:20,pv:['e2e4']},{cp:5,pv:['d2d4']},{cp:0,pv:['g1f3']}]};
 const s=Co.runde({farbe:'weiss',fen:f},{baum,wert:x=>L[epd(x)]??null},{rng:()=>0});assert.equal((await s.schritt()).art,'du');
 const r=await s.antworte('e4');assert.equal(r.urteil.stufe,'bester');assert.equal(r.urteil.quelle,'wert');s.beende();
 const a=s.abschluss();assert.equal(a.abweichungen.length,0);assert.equal(a.saetze[0],Co.FEST.treuAussen);
 assert.ok(!a.satz.includes(Co.FEST.treu))});

test('Abschluss mit unbeurteiltem Zug (Rechnung offen): eigener Satz statt „keinen schwächeren Zug gespielt“ (ST.4)',async()=>{
 const s=Co.runde({farbe:'weiss',fen:fen('a3 a6')},{baum,wert:()=>null},{rng:()=>0});assert.equal((await s.schritt()).art,'du');
 const r=await s.antworte('e4');assert.equal(r.urteil.stufe,null);assert.equal(r.urteil.fertig,false);s.beende();
 const a=s.abschluss();assert.equal(a.abweichungen.length,0);assert.equal(a.saetze[0],Co.FEST.treuOffen);
 assert.ok(!a.satz.includes(Co.FEST.treuAussen)&&!a.satz.includes(Co.FEST.treu))});

test('Dreimal dieselbe Stellung beendet die Runde als Remis (CO.7)',async()=>{
 const f=fen('a3 a6'),mein=['Nf3','Ng1','Nf3','Ng1','Nf3'],sein=['Nf6','Ng8','Nf6','Ng8','Nf6'];let i=0,j=0;
 const wert=x=>{const z=mein[i];return z?[{cp:0,pv:[uci(x,z)]}]:null};
 const s=Co.runde({farbe:'weiss',fen:f},{baum,wert,spiele:x=>uci(x,sein[j++])},{rng:()=>0,ende:40});let e=null;
 for(let k=0;k<30&&!e;k++){const x=await s.schritt();if(x.art=='ende')e=x;else if(x.art=='du'){const r=await s.antworte(mein[i]);assert.equal(r.aktion,'weiter');i++}}
 assert.ok(e,'keine Ende');assert.equal(e.grund,'remis');assert.equal(e.text,Co.FEST.endeRemis);assert.equal(i,4,'Ende nach dem vierten eigenen Zug und …Sg8')});
