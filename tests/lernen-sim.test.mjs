// Simulation: 30 Tage Training mit 15-Minuten-Einheiten auf den echten Daten. Der „Schüler“ vergisst nach dem Modell
// (Behalten R=1/(1+t/9s) mit je Karte zufällig ±40 % abweichender wahrer Stabilität) und braucht streuende Zeiten.
import test from 'node:test';import assert from 'node:assert/strict';
import {kat,LESSONS,Ln,rng,T0} from './lernen-daten.mjs';
const DAY=Ln.DAY;
export function simuliere({tage=30,minuten=15,pause=[],fokus=null,seed=7,verbose=!!process.env.SIMV}={}){const r=rng(seed),s=Ln.neuerStand();s.r=1500;const wahr={},rows=[];
 const lg=()=>Math.exp((r()+r()+r()-1.5)*.5);
 for(let d=0;d<tage;d++){const jetzt=T0+d*DAY;if(pause.includes(d)){rows.push({d,min:0,pause:true});continue}
  const heute=Ln.tag(jetzt),pl=Ln.plane(s,kat,{minuten,jetzt,fokus,rng:r}),se=Ln.sitzung(s,kat,pl,{jetzt:()=>jetzt});let sek=0,faellig=0,neu=0,fehl=0,fz=0;
  for(let it;(it=se.weiter());){const e=(it.typ=='lektion'?it.sek:Ln.dauer(s,it.typ))*lg();
   if(it.typ=='blitz'){const ru=Ln.blitzRunde(s,kat,{rng:r}),ant=ru.aufgaben.map(k=>({id:k.id,ok:r()<.88,sek:2+r()*7}));Ln.blitzErgebnis(s,ru,ant,{jetzt});{const z=ant.reduce((a,x)=>a+Math.min(x.sek,ru.limit),0)+20;sek+=z;se.zugabe(z)}continue}
   if(it.typ=='lektion'){const ks=kat.lek.get(it.lektion),bad=ks.filter(()=>r()<.12).map(k=>k.id);Ln.lektionFertig(s,kat,it.lektion,{fehler:bad,sek:e,jetzt});sek+=e;se.zugabe(e);neu++;continue}
   const c=s.karten[it.id];let p;if(c?.s){const t=Math.max(0,heute-c.l),w=wahr[it.id]??=lg()**1.2;p=Ln.behalten(t,c.s*w)*.98}else p=it.typ=='taktik'?.8:it.typ=='sicher'?(kat.karten.get(it.id).urteil=='falle'?.75:.88):.8;
   const ok=r()<p,tipp=!ok?false:r()<.05,a=se.antwort(it,{ok,tipp,sek:e}),g=a;sek+=e;if(it.art=='faellig')faellig++;fz+=it.art=='faellig'?1:0;
   if(!ok){fehl++;if(a.sofort){sek+=e*.6;se.zugabe(e*.6)}}}
  const offen=Object.entries(s.karten).filter(([id,c])=>!c.fertig&&c.f<=heute&&c.f<1e8).length;
  rows.push({d,min:sek/60,plan:pl.minuten,faellig,neu,offen,neuErlaubt:pl.neuErlaubt,karten:Object.keys(s.karten).length,rest:pl.faellig.zurueck});
  if(verbose)console.log(d,rows.at(-1).min.toFixed(1),pl.minuten,'fällig',faellig,'neu',neu,'offen',offen,pl.neuErlaubt?'':'kein Neues')}
 return{rows,s}}
test('Simulation 30 Tage, 15 Minuten: Last bleibt in der Zeit, Rückstand wächst nicht',()=>{const {rows,s}=simuliere({verbose:false});
 const t=rows.filter(x=>!x.pause),pl=t.map(x=>x.plan),mx=Math.max(...t.map(x=>x.min)),av=t.reduce((a,x)=>a+x.min,0)/t.length;
 console.log(`Sim 15 Min: Schnitt ${av.toFixed(1)} Min/Tag, Maximum ${mx.toFixed(1)}, Karten nach 30 Tagen ${rows.at(-1).karten}, offen am Ende ${rows.at(-1).offen}, Lektionen ${Object.keys(s.lek).length}, Tage ohne Neues ${t.filter(x=>!x.neuErlaubt).length}`);
 assert.ok(pl.every(x=>x<=15),'Plan nie über 15 Minuten');assert.ok(mx<=17.5,'Maximum '+mx);assert.ok(av<=15&&av>=11,'Einheit wird gefüllt, Schnitt '+av);
 const lek=Object.keys(s.lek).length;assert.ok(lek>=8,'es wird auch Neues gelernt: '+lek);
 assert.ok(rows.at(-1).offen<=20,'Rückstand '+rows.at(-1).offen);
 const q=Ln.behaltensquote(s);assert.ok(q.quote>.8,'Behaltensquote '+q.quote)});
// Der teuerste Tag streut mit der Zufallsfolge, die schon an der Größe von book.json hängt (Seeds 1 bis 20: 15,4 bis 18,2 Min).
// Ebenso der Rückstand am Ende (alte book.json: 0 bis 30 Karten). Darum über zehn Seeds: Plan und Fälliges nach der Pause je Seed streng,
// Tageslast und Rückstand als Median und Obergrenze (Grenzen = alte Streuung plus Rand).
test('Simulation: Pause von fünf Tagen führt zu keinem Berg, Neues pausiert',()=>{const mx=[],of=[],md=a=>[...a].sort((x,y)=>x-y)[5];
 for(let seed=1;seed<=10;seed++){const {rows}=simuliere({tage:30,pause:[12,13,14,15,16],seed}),t=rows.filter(x=>!x.pause);mx.push(Math.max(...t.map(x=>x.min)));
  assert.ok(Math.max(...t.map(x=>x.plan))<=15,'Plan, Seed '+seed);assert.ok(rows[17].offen>rows[11].offen,'nach der Pause liegt Fälliges bereit, Seed '+seed);of.push(rows.at(-1).offen)}
 console.log(`Sim mit Pause, 10 Seeds: Tageslast Median ${md(mx).toFixed(1)}, Maximum ${Math.max(...mx).toFixed(1)} Min; offen am Ende Median ${md(of)}, Maximum ${Math.max(...of)}`);
 assert.ok(md(mx)<=17,'Median '+md(mx));assert.ok(Math.max(...mx)<=18.5,'Maximum '+Math.max(...mx));assert.ok(md(of)<=5,'Rückstand wird abgebaut, Median '+md(of));assert.ok(Math.max(...of)<=40,'Rückstand höchstens '+Math.max(...of))});
test('Simulation mit Repertoire-Fokus und 5 Minuten: Plan hält die Zeit',()=>{const {rows}=simuliere({tage:20,minuten:5,fokus:Ln.FOKUS_BENJAMIN,seed:3}),mx=Math.max(...rows.map(x=>x.min));console.log(`Sim 5 Min mit Fokus: Maximum ${mx.toFixed(1)} Min`);assert.ok(mx<=7.5,'Maximum '+mx)});
