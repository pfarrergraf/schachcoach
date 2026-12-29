// KG.5: Trainingsplan bis zum Turnier (kinder/turnier.js, plan). Vier Termine (zwei Wochen bis drei Monate), erfundene Stände.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import * as S from '../kinder/stufen.js';
import {plan,AUFGABEN_THEMEN,REGELN} from '../kinder/turnier.js';
import {TYP} from '../kinder/ansicht.js';

const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const ms=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)},plus=(s,n)=>new Date(ms(s)+n*864e5).toISOString().slice(0,10);
const HEUTE='2027-03-10',TERMINE=[[14,10],[30,15],[61,20],[92,15]];
const REG=S.STUFEN.find(s=>s.id==6).themen,LERN=S.STUFEN.filter(s=>s.id<6),ALLE=LERN.flatMap(s=>s.themen);
const summe=x=>x.bausteine.reduce((a,b)=>a+b.minuten,0),typen=x=>x.bausteine.map(b=>b.typ);
const STAENDE={
 leer:()=>undefined,
 kz6:()=>({v:1,einstieg:'ja',pruefung:null,stufe:0,fertig:{}}),
 stufe2:()=>({v:1,einstieg:'ja',stufe:2,pruefung:{ergebnis:{stufe:2,kann:['turm','schach','matt1'],ueben:['gedeckt']}},fertig:{'wert-1':'2027-03-01'},zeit:{'2027-03-09':700}}),
 stufe4:()=>({v:1,einstieg:'ja',stufe:4,fertig:{'gabel-1':'2027-03-02','uhr-1':'2027-03-05'},zeit:{'2027-03-10':300}})};

// Was das Kind am Tag i schon kann (Anfang des Tages): vorher gelernt oder in einer früheren Lektion dran
function gelerntBis(p,i,st){const s0=st?.stufe??0,fertig=Object.keys(st?.fertig||{}).map(id=>id.replace(/-\d+$/,''));
 return new Set([...LERN.filter(s=>s.id<s0).flatMap(s=>s.themen),...(st?.pruefung?.ergebnis?.kann||[]),...fertig,
  ...p.slice(0,i).flatMap(x=>x.bausteine.filter(b=>b.typ=='lektion').map(b=>b.thema))])}

function pruefe(p,{tage,min,st,name}){const n=`${name}, ${tage} Tage, ${min} min`;
 assert.equal(p.length,tage,n);assert.equal(p[0].tag,HEUTE,n);assert.equal(p.at(-1).tag,plus(HEUTE,tage-1),n);
 p.forEach((x,i)=>{assert.equal(x.tag,plus(HEUTE,i),n+' fortlaufend');assert.ok(summe(x)<=min,`${n} ${x.tag}: nie mehr als die Minuten je Tag`);
  const kann=gelerntBis(p,i,st);
  for(const b of x.bausteine){assert.ok(TYP[b.typ],`${n} typ ${b.typ}`);assert.ok(Number.isInteger(b.minuten)&&b.minuten>0,n);assert.ok('thema'in b,n);
   if(b.typ=='lektion')assert.ok(ALLE.includes(b.thema),n+' '+b.thema);
   if(b.typ=='regeln')assert.ok(REG.includes(b.thema),n+' '+b.thema);
   if(b.typ=='aufgaben'){assert.ok(AUFGABEN_THEMEN.includes(b.thema),n+' '+b.thema);assert.ok(kann.has(b.thema),`${n} ${x.tag}: Rätsel ${b.thema} erst nach der Lektion`)}
   if(b.typ=='partie')assert.equal(b.thema,'uhr',n);
   if(b.typ=='wiederholung')assert.equal(b.thema,null,n)}
  assert.equal(new Set(x.bausteine.map(b=>b.typ+b.thema)).size,x.bausteine.length,n+' kein Baustein doppelt')});
 for(let i=0;i+7<=p.length;i++)assert.equal(p.slice(i,i+7).filter(x=>!x.bausteine.length).length,1,`${n}: in je sieben Tagen ab ${p[i].tag} genau ein freier Tag`);
 assert.deepEqual(typen(p.at(-1)),['leicht'],n+': am Tag davor nur Leichtes');assert.ok(summe(p.at(-1))<=10,n);
 const letzte=p.slice(-7,-1).filter(x=>x.bausteine.length),davor=p.slice(0,-7).filter(x=>x.bausteine.length),schnitt=a=>a.reduce((s,x)=>s+summe(x),0)/a.length;
 assert.ok(!letzte.some(x=>typen(x).includes('lektion')),n+': letzte Woche nichts Neues');
 if(davor.length)assert.ok(schnitt(letzte)<schnitt(davor),`${n}: letzte Woche ruhiger (${schnitt(letzte)} gegen ${schnitt(davor)})`);
 // Turnierwissen je Lektion: ein Baustein von fünf Minuten je Lektion der Stufe 6
 const reg=p.flatMap((x,i)=>x.bausteine.filter(b=>b.typ=='regeln').flatMap(b=>{assert.equal(b.minuten%5,0,n);return Array(b.minuten/5).fill({t:b.thema,i})}));
 const offen=REGELN.filter(L=>!st?.fertig?.[L.id]).map(L=>L.thema);
 assert.deepEqual(reg.map(r=>r.t),offen,n+': jede offene Lektion Turnierwissen genau einmal, in der Reihenfolge von REGELN');
 if(tage>=14)assert.ok(reg.every(r=>r.i<tage-7),n+': Turnierwissen vor der letzten Woche');
 const partie=p.findIndex(x=>typen(x).includes('partie'));
 if(tage>=14)assert.ok(partie>=0,n+': Partien mit Uhr');
 const uhr=reg.find(r=>r.t=='uhr');if(uhr&&partie>=0)assert.ok(uhr.i<partie,n+': erst die Uhr, dann die Partie mit Uhr');
 const lek=p.flatMap(x=>x.bausteine.filter(b=>b.typ=='lektion').map(b=>b.thema)),reihe=lek.map(t=>ALLE.indexOf(t));
 assert.ok(reihe.every((r,i)=>!i||r>reihe[i-1]),n+': Lektionen in der Reihenfolge der Stufen');
 assert.ok(lek.every(t=>S.stufeVon(t)>=(st?.stufe??0)),n+': keine Lektion unter der Stufe des Kindes');
 const fertig=Object.keys(st?.fertig||{}).map(id=>id.replace(/-\d+$/,''));assert.ok(!lek.some(t=>fertig.includes(t)),n+': nichts Fertiges neu')}

test('KG.5 Form und Regeln: vier Termine, vier Stände',()=>{
 for(const[tage,min]of TERMINE)for(const[name,f]of Object.entries(STAENDE)){const st=f();
  pruefe(plan({heute:HEUTE,turnier:plus(HEUTE,tage),minuten:min,stand:st}),{tage,min,st,name})}});

test('KG.5 Rätselthemen sind genau die von kinder/aufgaben.json',()=>{
 assert.deepEqual([...AUFGABEN_THEMEN].sort(),Object.keys(lies('kinder/aufgaben.json').themen).sort())});

test('KG.5 Grenzfälle: vorbei oder kaputt -> [], wenige Tage, fremde Minuten, fest und über die Zeitumstellung',()=>{
 for(const t of[HEUTE,plus(HEUTE,-3),'','2027-13-40',undefined])assert.deepEqual(plan({heute:HEUTE,turnier:t,minuten:15}),[],String(t));
 assert.deepEqual(plan(),[]);assert.deepEqual(plan({heute:'gestern',turnier:'2027-04-01'}),[]);
 for(const tage of[1,2,3,6,8,13]){const p=plan({heute:HEUTE,turnier:plus(HEUTE,tage),minuten:20,stand:STAENDE.kz6()});
  assert.equal(p.length,tage);assert.deepEqual(typen(p.at(-1)),['leicht']);assert.ok(p.every(x=>summe(x)<=20&&x.bausteine.every(b=>TYP[b.typ]&&b.minuten>0)))}
 const p=plan({heute:HEUTE,turnier:plus(HEUTE,30),minuten:12});assert.ok(p.every(x=>summe(x)<=15));
 assert.deepEqual(p,plan({heute:HEUTE,turnier:plus(HEUTE,30),minuten:15}),'unbekannte Minuten gelten als 15');
 const a=plan({heute:'2027-03-20',turnier:'2027-04-10',minuten:15,stand:STAENDE.stufe2()});
 assert.deepEqual(a,plan({heute:'2027-03-20',turnier:'2027-04-10',minuten:15,stand:STAENDE.stufe2()}),'dieselbe Eingabe, derselbe Plan');
 assert.deepEqual(a.slice(7,10).map(x=>x.tag),['2027-03-27','2027-03-28','2027-03-29'],'die Zeitumstellung verschluckt keinen Tag')});

test('KG.5 Übt das Kind wie geplant (eine Lektion je Baustein), bleibt der Plan für die übrigen Tage derselbe',()=>{
 for(const[tage,min]of TERMINE){let st={v:1,stufe:1,fertig:{},zeit:{}},heute=HEUTE,p=plan({heute,turnier:plus(HEUTE,tage),minuten:min,stand:st});
 for(let i=0;i<tage-1;i++){const x=p[0],f={...st.fertig};
  for(const b of x.bausteine){if(b.typ=='lektion')f[b.thema+'-1']=heute;
   if(b.typ=='regeln')for(let k=0;k<b.minuten/5;k++)f[REGELN.find(L=>L.thema==b.thema&&!f[L.id]).id]=heute}
  st={...st,fertig:f,zeit:x.bausteine.length?{...st.zeit,[heute]:summe(x)*60}:st.zeit};heute=plus(heute,1);
  const q=plan({heute,turnier:plus(HEUTE,tage),minuten:min,stand:st});assert.deepEqual(q,p.slice(1),`${tage} Tage, ${min} min, Tag ${heute}`);p=q}}});

test('KG.5 Aufholen ohne Druck: ausgefallene Tage kürzen nur neue Lektionen am Ende, der erste Tag ist leicht',()=>{
 for(const[tage,min]of TERMINE){const turnier=plus(HEUTE,tage);
  const dran={v:1,stufe:2,fertig:{'wert-1':'2027-03-01','gedeckt-1':'2027-03-03','ungedeckt-1':'2027-03-05','tausch-1':'2027-03-08'},zeit:{'2027-03-08':600,'2027-03-09':600}};
  const zurueck={v:1,stufe:2,fertig:{'wert-1':'2027-03-01'},zeit:{'2027-03-01':600}};
  const A=plan({heute:HEUTE,turnier,minuten:min,stand:dran}),B=plan({heute:HEUTE,turnier,minuten:min,stand:zurueck}),n=`${tage} Tage`;
  pruefe(B,{tage,min,st:zurueck,name:'zurück'});
  assert.deepEqual(B.filter(x=>!x.bausteine.length).map(x=>x.tag),A.filter(x=>!x.bausteine.length).map(x=>x.tag),n+': freie Tage bleiben');
  const erster=B.find(x=>x.bausteine.length);
  assert.ok(summe(erster)<=Math.min(10,summe(A.find(x=>x.bausteine.length))),n+': Wiedereinstieg nicht länger als sonst');
  assert.ok(!typen(erster).includes('lektion'),n+': Wiedereinstieg ohne Neues');
  const zahl=(P,t)=>P.flatMap(x=>x.bausteine).filter(b=>b.typ==t).length;
  const reg=P=>P.flatMap(x=>x.bausteine).filter(b=>b.typ=='regeln').reduce((a,b)=>a+b.minuten/5,0);
  assert.equal(reg(B),reg(A),n+': Turnierwissen bleibt');
  assert.ok(zahl(B,'partie')>=zahl(A,'partie')-1,n+': Partien bleiben');
  assert.ok(B.filter(x=>x.bausteine.length&&x!==B.at(-1)).every(x=>typen(x).some(t=>t=='wiederholung'||t=='regeln'||t=='partie'||t=='aufgaben')),n+': jeder Übungstag festigt etwas');
  const C=plan({heute:HEUTE,turnier,minuten:min,stand:{...zurueck,zeit:{...zurueck.zeit,[HEUTE]:300}}});
  assert.deepEqual(C[0],B[0],n+': der Wiedereinstieg bleibt den ganzen Tag, auch nach dem Üben');
  const lek=B.flatMap(x=>x.bausteine.filter(b=>b.typ=='lektion').map(b=>b.thema)),offen=LERN.filter(s=>s.id>=2).flatMap(s=>s.themen).filter(t=>t!='wert');
  assert.deepEqual(lek,offen.slice(0,lek.length),n+': gekürzt wird hinten')}});

test('KG.5 Mit geladenen Stufen plant er je Lektion, Rätsel erst nach der letzten Lektion des Themas',()=>{
 for(const n of[0,1,2,3,4,5])S.laden(n,lies(S.DATEIEN[n]));
 const st={v:1,stufe:2,fertig:{'wert-1':'2027-03-01'}},p=plan({heute:HEUTE,turnier:plus(HEUTE,92),minuten:15,stand:st});
 const lek=p.flatMap(x=>x.bausteine.filter(b=>b.typ=='lektion').map(b=>b.thema));
 const erwartet=[2,3,4,5].flatMap(n=>S.lektionen(n).filter(l=>!st.fertig[l.id]).map(l=>l.thema));
 assert.deepEqual(lek,erwartet,'jede offene Lektion einmal, in der Reihenfolge der App');
 assert.equal(lek.filter(t=>t=='wert').length,1);assert.equal(lek.filter(t=>t=='gedeckt').length,2);
 const zweite=p.findLastIndex(x=>x.bausteine.some(b=>b.typ=='lektion'&&b.thema=='ungedeckt')),erste=p.findIndex(x=>x.bausteine.some(b=>b.typ=='aufgaben'&&b.thema=='ungedeckt'));
 assert.ok(erste>zweite,'Rätsel „ungedeckt“ erst nach beiden Lektionen')});
