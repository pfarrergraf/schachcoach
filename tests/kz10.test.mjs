// KZ.10 Kleinigkeiten aus der dritten Browserprüfung (kinder/lauf.js): Schlusssatz ohne Punkt nach „?“, im kleinen Spiel nur ein
// zurückhaltender Knopf, Zähler mit der Zug-Zahl in eigener Zeile; dazu die Warnsätze von G.warnung in der Satzliste.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as L from '../kinder/lauf.js';import * as G from '../kinder/gegner.js';import {tx,STAND} from '../kinder/ansicht.js';import * as Zu from '../zugang.js';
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
