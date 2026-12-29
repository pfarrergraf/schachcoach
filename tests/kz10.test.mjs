// KZ.10 Kleinigkeiten aus der dritten Browserprüfung (kinder/lauf.js): Schlusssatz ohne Punkt nach „?“, im kleinen Spiel nur ein
// zurückhaltender Knopf, Zähler mit der Zug-Zahl in eigener Zeile; dazu die Warnsätze von G.warnung in der Satzliste.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as L from '../kinder/lauf.js';import * as G from '../kinder/gegner.js';import {tx,STAND} from '../kinder/ansicht.js';import * as Zu from '../zugang.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));

test('KZ.10 (a) Schlusssatz: nach „?“ und „!“ kein Punkt, sonst genau einer; über alle Ziele aller Stufen und Gruppen',()=>{
 assert.equal(L.gelerntSatz('Du fragst nach jedem Zug: Was will er?'),'Heute hast du gelernt: Du fragst nach jedem Zug: Was will er?');
 assert.equal(L.gelerntSatz('Du nimmst die Figur, die mehr wert ist.'),'Heute hast du gelernt: Du nimmst die Figur, die mehr wert ist.');
 assert.equal(L.gelerntSatz('Du passt auf! '),'Heute hast du gelernt: Du passt auf!');assert.equal(L.gelerntSatz('Du zählst'),'Heute hast du gelernt: Du zählst.');
 const St=fs.readdirSync(new URL('../kinder/stufen/',import.meta.url)).map(f=>json('kinder/stufen/'+f));let n=0,frage=0;
 for(const d of St)for(const l of d.l||[])for(const g of ['k5','k8','k11','k14']){const z=tx(l.ziel,g);if(!z)continue;const s=L.gelerntSatz(z);n++;if(/\?$/.test(s))frage++;
  assert.ok(!/[?!.]\.$/.test(s)&&/[.?!]$/.test(s),l.id+' '+g+': '+s)}
 assert.ok(n>100&&frage>=1,'Ziele: '+n+', mit Frage: '+frage)});

test('KZ.10 (b) kleines Spiel: nur „Spiel beenden“, kein Hauptknopf, kein „Später weiter“; führt zum Ergebnis',async()=>{
 let acts=[],zug=null;const say=[];
 const B={set(){},arrows(){},hint(){},draw(){},can:null};
 const c={B,say:t=>say.push(t),ask(){},pause:async()=>{},alive(){},tab(){},start:(t,fn)=>fn(),input:()=>new Promise(r=>{zug=r}),choose:async l=>l.find(x=>x[2])?.[1]??l[0][1],
  acts:l=>{const k=l.filter(Boolean);if(k.length)acts.push(k);if(k[0]?.[0]===L.KNOPF.beenden)setTimeout(k[0][1],0)}};
 const S={STUFEN:[{id:0,titel:{k8:'Probe'},themen:['wert']}],lektionen:s=>s===0?[{id:'t-10',stufe:0,thema:'wert',titel:{k8:'Probe'},ziel:{k8:'Du zählst.'},
  schritte:[{art:'spiel',fen:'1n2k3/1p6/8/3r4/8/8/8/3QK3 w - - 0 1',seite:'w',text:{k8:'Gewinne möglichst viel Wert.'},ziel:'mehr',grenze:6,zuege:[]}]}]:[]};
 const st=new Map([[Zu.sk(STAND),JSON.stringify({v:1,einstieg:'nein',pruefung:null,stufe:0,fertig:{}})]]);await L.lektion({app:()=>c,S,gruppe:'k8',st:{getItem:k=>st.get(k)??null,setItem:(k,v)=>st.set(k,v)},rate:()=>1,jetzt:()=>Date.UTC(2026,11,29,9),rng:()=>0,seite(){}});
 assert.equal(acts.length,1);assert.deepEqual(acts[0].map(x=>x[0]),['Spiel beenden']);assert.equal(acts[0][0][2],undefined,'kein Hauptknopf');
 assert.ok(say.includes(L.SSATZ.nichts),'Ergebnis: '+say.join(' | '));assert.ok(say.at(-1).startsWith(L.SATZ.gelernt))});

test('KZ.10 (c) Zähler: Zug-Zahl in eigener Zeile, innerhalb der Zeile kein Umbruch, kein Trennpunkt am Zeilenende',()=>{
 const z=L.spielStand(['r'],['p'],4);assert.equal(z,'Geholt: 5 · Verloren: 1\nNoch 4 Züge');
 for(const t of [z,L.spielStand([],[],1),L.spielStand(['q'],[],0)])for(const zeile of t.split('\n')){assert.ok(!/ /.test(zeile),zeile);assert.ok(!/·$/.test(zeile))}});

test('KZ.10 Satzliste enthält alle 16 Warnsätze von G.warnung (k8), wie sie die Partie spricht',async()=>{
 const V=await import('../voice.js'),KS=await import('../kinder/stufen.js');for(const n of [0,1,2,3])KS.laden(n,json(KS.DATEIEN[n]));
 const r=await L.festeSaetze({S:KS,pruefung:json('kinder/pruefung.json')},'k8'),has=new Set(Object.values(r.bereiche).flat().map(V.norm));
 const W=new Set([G.warnText('matt').k8]);
 for(const t of ['n','b','r','q'])for(const grund of ['ungedeckt','unsicher','billiger'])for(const b of [1,3,5])W.add(G.warnText('',t,grund,b).k8);
 const echt=[...W].filter(t=>!/undefined/.test(t));
 // erreichbar: billiger nur mit einem Angreifer, der weniger wert ist als die Figur (Springer/Läufer 3, Turm 5, Dame 9)
 const erreichbar=echt.filter(t=>!/(Eine kleinere Figur|Ein Turm) kann deinen (Springer|Läufer)|Ein Turm kann deinen Turm/.test(t));
 assert.equal(erreichbar.length,16,erreichbar.join(' | '));
 for(const t of erreichbar)assert.ok(V.segments(t,k=>has.has(k)),'fehlt: '+t);
 // eine echte Warnung aus einer Stellung: Dame auf ein Feld, das ein Bauer schlägt
 const w=G.warnung('4k3/8/2p5/8/8/8/8/3QK3 w - - 0 1','d1d5');assert.ok(w&&V.segments(w.text.k8,k=>has.has(k)),JSON.stringify(w))});

// Schäfermatt-Spiel (Antwort kz-warnText, Punkt 3): der echte Schritt schaefermatt-2-spiel aus Stufe 3, gespielt mit festen Zügen des Kindes
const SM=json('kinder/stufen/3.json').l.find(l=>l.id==='schaefermatt-2'),SPIEL=SM.schritte.find(s=>s.art==='spiel');
async function schaefer(kind,seed=1){const say=[],sets=[],pfeile=[],hints=[],liste=[...kind];
 const B={set:(f,o)=>sets.push({fen:f,last:o?.last}),arrows:a=>pfeile.push(a),hint:h=>hints.push(h),draw(){},can:null};
 const c={B,say:t=>say.push(t),ask(){},pause:async()=>{},alive(){},tab(){},start:(t,fn)=>fn(),choose:async l=>l.find(x=>x[2])?.[1]??l[0][1],
  input:()=>liste.length?Promise.resolve({m:{san:liste.shift()}}):new Promise(()=>{}),
  acts:l=>{const k=l.filter(Boolean);if(k[0]?.[0]===L.KNOPF.beenden&&!liste.length)setTimeout(k[0][1],0)}};
 const S={STUFEN:[{id:0,titel:{k8:'Probe'},themen:['schaefermatt']}],lektionen:s=>s===0?[{...SM,stufe:0,schritte:[SPIEL]}]:[]};
 const st=new Map([[Zu.sk(STAND),JSON.stringify({v:1,einstieg:'nein',pruefung:null,stufe:0,fertig:{}})]]);
 await L.lektion({app:()=>c,S,gruppe:'k8',st:{getItem:k=>st.get(k)??null,setItem:(k,v)=>st.set(k,v)},rate:()=>1,jetzt:()=>Date.UTC(2026,11,29,9),rng:G.zufall(seed),seite(){}});
 const weiss=sets.filter(x=>x.last&&x.last.color==='w').map(x=>({fen:x.fen,san:x.last.san}));
 return{say,sets,pfeile,hints,weiss,text:say.join(' ')}}

test('Schäfermatt-Spiel: Schritt hat die Antworten Lc4, dann Dh5 bzw. Df3',()=>{
 assert.deepEqual(SPIEL.zuege,['Bc4',['Qh5','Qf3']]);assert.equal(SPIEL.ziel,'halten');assert.equal(SPIEL.seite,'b')});

test('Schäfermatt-Spiel ohne Abwehr: Weiß setzt sofort matt, kein „nichts verloren“, ruhig gezeigt, womit f7 zu schützen war',async()=>{
 const r=await schaefer(['e5','Nc6','Nf6','a6']);
 assert.deepEqual(r.weiss.map(x=>x.san),['Bc4','Qh5','Qxf7#']);
 assert.ok(r.text.includes(L.SSATZ.matt),r.text);assert.ok(!r.text.includes(L.SSATZ.heil),r.text);assert.ok(!r.text.includes(L.SSATZ.besser));
 assert.ok(r.text.includes(L.SSATZ.schuetzen),r.text);assert.ok(r.hints.some(h=>h.join()==='f7'),'Mattfeld markiert');
 // der Pfeil: in der Stellung vor dem Fehler ein Zug, nach dem es kein Matt in einem Zug gibt, und er deckt f7
 const vor=r.weiss[1].fen,[[von,nach]]=r.pfeile.filter(x=>x.length).at(-1),C=new Chess(vor);const m=C.move({from:von,to:nach});
 assert.ok(m&&m.piece!=='k',von+nach);assert.ok(!C.moves().some(x=>x.endsWith('#')),m.san);assert.ok(C.attackers('f7','b').includes(nach),m.san);
 assert.ok(r.say.at(-1).startsWith(L.SATZ.gelernt))});

test('Schäfermatt-Spiel mit Abwehr: kein Matt, „Matt verhindert“, Weiß stellt die Dame danach nicht ein (mehrere Zufallsfolgen)',async()=>{
 for(const seed of [1,2,3,4,5,6,7,8,9,10,11,12]){const r=await schaefer(['e5','Nc6','g6','Nf6','Bg7','d6'],seed);
  assert.deepEqual(r.weiss.slice(0,2).map(x=>x.san),['Bc4','Qh5']);assert.ok(!r.text.includes(L.SSATZ.matt),seed+': '+r.text);
  assert.ok(r.text.includes(L.SSATZ.abgewehrt),seed+': '+r.text);assert.ok(!r.text.includes('deine Dame geschlagen'));
  for(const w of r.weiss){const C=new Chess(w.fen);assert.ok(!C.isCheckmate(),seed);
   assert.ok(!G.einschaetzen(w.fen).some(x=>x.gewinn>=9&&x.netto>=5),seed+': Dame hängt nach '+w.san+' '+w.fen)}}});

test('Schäfermatt-Spiel: steht schon ein Springer auf f6, kommt die Dame nach f3 statt h5 (Dh5 wäre verschenkt)',async()=>{
 const r=await schaefer(['e5','Nf6']);assert.deepEqual(r.weiss.slice(0,2).map(x=>x.san),['Bc4','Qf3'])});

test('drohtMatt und mattAbwehr',()=>{
 const f='r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3';
 // Schwarz am Zug: Weiß droht Matt auf f7; nach Qe7 nicht mehr; im Schach gibt es keine Drohung
 assert.equal(L.drohtMatt(f)?.san,'Qxf7#');const C=new Chess(f);C.move('Qe7');assert.equal(L.drohtMatt(C.fen().replace(' w ',' b ')),null);
 assert.equal(L.drohtMatt('4k3/8/8/8/8/8/8/R3K2q w - - 0 1'),null);
 const a=L.mattAbwehr(f,'f7');assert.ok(a&&a.deckt&&a.netto>=0&&a.figur!=='k',JSON.stringify(a));C.load(f);C.move(a.san);assert.ok(!C.moves().some(x=>x.endsWith('#')))});
