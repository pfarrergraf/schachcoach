// KZ.11 (c) Der große nächste Schritt folgt dem Trainingsplan: die Bausteine von heute der Reihe nach (Lektion, Turnierwissen, Rätsel,
// Partie), danach „Für heute bist du fertig“. Erledigt zählt nur ein reguläres Ende, am nächsten Tag beginnt es neu. Nur erfundene Daten („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as K from '../kinder/ansicht.js';import * as L from '../kinder/lauf.js';import * as KS from '../kinder/stufen.js';import * as T from '../kinder/turnier.js';
import {Chess} from '../chess.js';import * as Zu from '../zugang.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const S=await K.ladeStufen(KS,n=>json(KS.DATEIEN[n])),A=json('kinder/aufgaben.json');
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
const HEUTE='2027-03-01',plus=n=>K.tagVon(new Date(2027,2,1+n)),jetzt=()=>new Date(2027,2,1,9).getTime();
const stand=o=>({...K.lesen(speicher()),einstieg:'ja',pruefung:{ergebnis:{stufe:3,kann:[]}},stufe:3,...o});
const mitStand=o=>speicher({[Zu.sk(K.STAND)]:JSON.stringify(stand(o))});
const tag=(...typen)=>({bausteine:typen.map(t=>Array.isArray(t)?{typ:t[0],thema:t[1],minuten:5}:{typ:t,thema:null,minuten:5}),raetsel:['ungedeckt']});
const n=(st,t,h=HEUTE)=>K.naechster(st,S,'k8',h,t);

test('KZ.11c ohne Plan bleibt der Schritt genau wie bisher',()=>{
 for(const o of [{},{turnier:{datum:plus(20)}},{einstieg:null},{pruefung:{z:{}}}])assert.deepEqual(n(stand(o),null),K.naechster(stand(o),S,'k8',HEUTE));
 const s=n(stand({}),null);assert.equal(s.heute,undefined)});

test('KZ.11c ein Tag der Reihe nach: Turnierwissen, Lektion, Rätsel, danach fertig',()=>{const t=tag(['regeln','uhr'],'lektion',['aufgaben','ungedeckt']);
 let st=stand({turnier:{datum:plus(20)}});const a=n(st,t);
 assert.equal(a.art,'lektion');assert.equal(a.stufe,6);assert.equal(a.id,'uhr-1');assert.equal(a.heute,'regeln');
 st=K.erledigtDazu({...st,fertig:{...st.fertig,'uhr-1':HEUTE}},'regeln',HEUTE);const b=n(st,t);
 assert.equal(b.art,'lektion');assert.equal(b.stufe,3,'die Lektion des Wegs, nicht Turnierwissen');assert.equal(b.heute,'lektion');
 st=K.erledigtDazu({...st,fertig:{...st.fertig,[b.id]:HEUTE}},'lektion',HEUTE);const c=n(st,t);
 assert.equal(c.art,'aufgaben');assert.equal(c.thema,'ungedeckt');assert.equal(c.satz,K.HEUTE.aufgaben);assert.equal(c.titel,'Rätsel');assert.equal(c.unter,'Ungedeckt');
 st=K.erledigtDazu(st,'aufgaben',HEUTE);const d=n(st,t);
 assert.equal(d.heute,'fertig');assert.equal(d.art,'spielen','der Knopf startet nur noch eine Partie nach Lust');assert.equal(d.satz,K.HEUTE.fertig);
 assert.match(d.satz,/^Für heute bist du fertig\./);
 assert.equal(n(st,t,plus(1)).heute,'regeln','am nächsten Tag zählt das Erledigte nicht mehr')});

test('KZ.11c Wiederholen: vor Lektion und Rätsel in diesen enthalten, vor der Partie als Rätselrunde; Partie, freier Tag',()=>{
 assert.equal(n(stand({}),tag('wiederholung','lektion')).art,'lektion');
 assert.equal(n(stand({}),tag('wiederholung',['aufgaben','ungedeckt'])).thema,'ungedeckt');
 const w=n(stand({}),tag('wiederholung',['partie','uhr']));assert.equal(w.art,'aufgaben');assert.equal(w.heute,'wiederholung');assert.equal(w.thema,null);assert.equal(w.satz,K.HEUTE.wiederholung);
 const p=n(K.erledigtDazu(stand({}),'aufgaben',HEUTE),tag('wiederholung',['partie','uhr']));assert.equal(p.art,'spielen');assert.equal(p.heute,'partie');assert.equal(p.satz,K.HEUTE.partie);
 assert.equal(n(K.erledigtDazu(K.erledigtDazu(stand({}),'aufgaben',HEUTE),'partie',HEUTE),tag('wiederholung',['partie','uhr'])).heute,'fertig');
 const l=n(stand({}),tag(['leicht','matt1']));assert.equal(l.art,'aufgaben');assert.equal(l.leicht,true);assert.equal(l.thema,'matt1');assert.equal(l.satz,K.HEUTE.leicht);
 const f=n(stand({}),tag());assert.equal(f.heute,'frei');assert.equal(f.art,'spielen');assert.equal(f.satz,K.HEUTE.frei)});

test('KZ.11c noch kein Rätselthema: Rätsel, Wiederholen und Leichtes fallen weg; alles gelernt: Lektion fällt weg',()=>{
 const t={...tag('wiederholung',['aufgaben','ungedeckt'],['partie','uhr'],'leicht'),raetsel:[]};assert.equal(n(stand({}),t).heute,'partie');
 const alle=Object.fromEntries(S.STUFEN.flatMap(s=>S.lektionen(s.id,'k8')).map(l=>[l.id,HEUTE]));
 assert.equal(n(stand({fertig:alle}),tag('lektion',['regeln','uhr'])).heute,'fertig')});

test('KZ.11c mit dem echten Plan: der Knopf zeigt den ersten Baustein von heute',()=>{
 const st=stand({turnier:{datum:plus(20),minuten:15}}),P=T.plan({heute:HEUTE,turnier:plus(20),minuten:15,stand:st}),t=K.tagAus(P,HEUTE,L.raetselThemen(st,S,'k8'));
 assert.ok(t,'heute steht im Plan');assert.equal(K.tagAus(P,plus(40)),null);
 const s=n(st,t),b=t.bausteine.find(x=>x.typ!=='wiederholung')||t.bausteine[0];
 if(!t.bausteine.length)assert.equal(s.heute,'frei');else assert.equal(s.heute,b.typ)});

// Bühne wie tests/kz11b.test.mjs (Rätsel) und tests/kz11.test.mjs (Lektion)
const LOES=new Map;const lerne=(fen,zuege)=>{const C=new Chess(fen);zuege.split(' ').forEach((u,i)=>{const f=C.fen(),m=C.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(i%2)LOES.set(f,m.san)})};
for(const l of Object.values(A.themen))for(const[,fen,z]of l)lerne(fen,z);
function buehne({st,abbruch=false}){const log={say:[],ask:[],start:null,tab:null,seite:null};let knoepfe=[],zug=null,antworten=[];
 const B={el:{addEventListener:(t,f)=>{B.tip=f},removeEventListener:()=>{B.tip=null}},set(fen){B.fen=fen},arrows(){},hint(){},at:e=>e.sq,draw(){},can:null};
 const druecke=t=>knoepfe.find(x=>x[0]===t)[1]();
 const kind=()=>{if(abbruch)return druecke(L.KNOPF.spaeter);const soll=LOES.get(B.fen);if(soll)return zug({m:{san:soll}});const w=antworten.shift();assert.ok(w!==undefined,'keine Antwort mehr: '+log.ask.at(-1));
  if(w.san)return zug({m:{san:w.san}});if(w.felder){for(const sq of w.felder)B.tip({sq,preventDefault(){}});return druecke(L.KNOPF.pruefen)}return knoepfe[w.wahl][1]()};
 const c={B,say:t=>log.say.push(t),ask:t=>t&&log.ask.push(t),pause:async()=>{},alive:()=>{},tab:t=>{log.tab=t},start:(t,fn)=>{log.start=t;return fn()},
  acts:l=>{knoepfe=l.filter(Boolean);if(knoepfe.some(x=>x[0]===L.KNOPF.spaeter))setTimeout(kind,0)},input:()=>new Promise(r=>{zug=r}),
  choose:async l=>{const t=l.map(x=>x[0]);if(t.includes(L.KNOPF.weiter))return 1;return l.find(x=>x[2])?.[1]??l[0][1]}};
 return{log,h:{app:()=>c,S,gruppe:'k8',st,rate:()=>1,jetzt,rng:()=>0,aufgaben:A,seite:(f,satz)=>{log.seite=f;log.satz=satz}},antworten:l=>{antworten=l}}}
const antwort=s=>{const a=L.eingabeArt(s);return a==='zug'?{san:s.ziel[0]}:a==='felder'?{felder:s.ziel}:{wahl:s.ziel}};

test('KZ.11c der Knopf startet genau die gezeigte Lektion Turnierwissen; am Ende zählt sie als Baustein',async()=>{
 const st=mitStand({stufe:2,pruefung:{ergebnis:{stufe:2}}}),t=tag(['regeln','beruehrt'],'lektion'),s=n(K.lesen(st),t);assert.equal(s.id,'beruehrt-1');
 assert.notEqual(K.naechster(K.lesen(st),S,'k8',HEUTE).id,'beruehrt-1','ohne Knopf wäre es eine andere Lektion');
 const b=buehne({st}),Lk=S.lektionen(6,'k8').find(x=>x.id===s.id);b.antworten(Lk.schritte.filter(x=>x.art!=='zeig').map(antwort));
 await L.lektion({...b.h,schritt:s});
 assert.equal(b.log.start,K.tx(Lk.titel,'k8'));assert.equal(K.lesen(st).fertig['beruehrt-1'],HEUTE);assert.deepEqual(K.lesen(st).erledigt,{tag:HEUTE,l:['regeln']});
 assert.equal(n(K.lesen(st),t).heute,'lektion')});

test('KZ.11c Rätsel des Tages: Thema noch nicht gelernt → alle gelernten; ganze Runde zählt, Abbruch nicht; Leichtes bleibt leicht',async()=>{
 let st=mitStand({}),b=buehne({st});await L.aufgaben({...b.h,thema:'gabel'});
 assert.equal(b.log.start,'Rätsel','kein ruhiger Satz, sondern gelernte Themen');assert.ok(b.log.ask.includes(L.RSATZ.auftrag.ungedeckt));
 assert.deepEqual(K.lesen(st).erledigt,{tag:HEUTE,l:['aufgaben']});
 st=mitStand({});b=buehne({st,abbruch:true});await L.aufgaben({...b.h,thema:'ungedeckt'});assert.equal(K.lesen(st).erledigt,undefined,'Abbruch zählt nicht');
 st=mitStand({raetsel:{stufe:4,gesehen:[]}});b=buehne({st});await L.aufgaben({...b.h,leicht:true});
 assert.equal(K.lesen(st).raetsel.stufe,4,'die Schwierigkeit bleibt');
 const ids=new Set(A.themen.ungedeckt.filter(x=>x[3]===1).map(x=>x[0]));assert.ok(K.lesen(st).raetsel.gesehen.every(id=>ids.has(id)),'nur Schwierigkeit 1')});

test('KZ.11c Elternseite nennt den Baustein von heute; feste Sätze enthalten den Tagesplan',async()=>{
 const m=K.elternDaten({stand:stand({}),S,gruppe:'k8',heute:HEUTE,tag:tag('wiederholung',['aufgaben','ungedeckt'])});
 assert.match(K.elternHtml(m),/Heute steht im Trainingsplan als Nächstes: Rätsel \(Ungedeckt\)\./);
 const f=K.elternDaten({stand:K.erledigtDazu(stand({}),'aufgaben',HEUTE),S,gruppe:'k8',heute:HEUTE,tag:tag(['aufgaben','ungedeckt'])});
 assert.match(K.elternHtml(f),/alles aus dem Trainingsplan geschafft/);assert.notEqual(f.hilfe[0],K.HILFE[6][0],'fertig heißt nicht: den ganzen Weg geschafft');
 const r=await L.festeSaetze({S,pruefung:json('kinder/pruefung.json')},'k8',[]);
 for(const s of ['Für heute bist du fertig.','Heute löst du Rätsel.','Heute ist ein freier Tag.','Heute spielst du eine Partie.'])assert.ok(r.bereiche.oberflaeche.includes(s),s)});

// Der Plan von heute wird bei jedem Zeichnen neu gerechnet; was heute fertig wurde, darf seine Form nicht ändern (K.vorHeute: Stand vom Morgen)
function tagLauf(st,{frieren=false,vor=K.vorHeute}={}){const tg=s=>K.tagAus(T.plan({heute:HEUTE,turnier:s.turnier.datum,minuten:15,stand:vor(s,HEUTE)}),HEUTE,L.raetselThemen(s,S,'k8'));
 const t0=tg(st),schritte=[];
 for(let i=0;i<10;i++){const t=frieren?t0:tg(st),s=n(st,t);if(s.heute==='fertig'||s.heute==='frei')return{schritte,ende:s.heute};schritte.push(s.heute);
  st=s.art==='lektion'?K.erledigtDazu({...st,fertig:{...st.fertig,[s.id]:HEUTE}},s.heute,HEUTE):K.erledigtDazu(st,s.art==='spielen'?'partie':'aufgaben',HEUTE)}
 assert.fail('kein Ende')}
test('KZ.11c heute Erledigtes ändert den Plan von heute nicht: letzte Lektion, Partietag vor der Uhr',()=>{
 const alle=S.STUFEN.filter(s=>s.id<6).flatMap(s=>S.lektionen(s.id,'k8')).filter(l=>!l.probe);
 const A=stand({stufe:5,pruefung:{ergebnis:{stufe:5,kann:[]}},turnier:{datum:plus(31),minuten:15},fertig:Object.fromEntries(alle.slice(0,-1).map(l=>[l.id,'2027-02-01']))});
 const B=stand({turnier:{datum:plus(21),minuten:15}});
 for(const st of [A,B]){const live=tagLauf(st,{vor:s=>s}),r=tagLauf(st);
  assert.notDeepEqual(live.schritte,tagLauf(st,{frieren:true}).schritte,'ohne vorHeute ändert sich der Tag (sonst prüft der Fall nichts)');
  assert.deepEqual(r.schritte,tagLauf(st,{frieren:true}).schritte,'derselbe Tag wie am Morgen');assert.equal(r.ende,'fertig')}
 assert.deepEqual(tagLauf(A).schritte,['lektion']);assert.deepEqual(tagLauf(B).schritte,['regeln','lektion']);
 assert.equal(K.vorHeute(stand({fertig:{a:'2027-02-28',b:HEUTE,c:1}}),HEUTE).fertig.b,undefined);assert.deepEqual(Object.keys(K.vorHeute(stand({fertig:{a:'2027-02-28',b:HEUTE,c:1}}),HEUTE).fertig),['a','c'])});
