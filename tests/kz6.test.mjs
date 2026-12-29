// KZ.6 Für Eltern: Sichern je Zugang, Übungszeit, Probeplan bis zum Turnier, Modell und HTML der Seite. Nur „Kind A“, erfundene Stände.
import test from 'node:test';import assert from 'node:assert/strict';
import * as K from '../kinder/ansicht.js';import * as Zu from '../zugang.js';
// Speicher mit key(i) und length wie localStorage
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const T=k8=>({k8});
const LEK={0:[{id:'0-a',titel:T('Der Turm')},{id:'0-b',titel:T('Der Läufer')}],1:[{id:'1-a',titel:T('Schach!')}],2:[{id:'2-a',titel:T('Gedeckt')},{id:'2-b',titel:T('Ungedeckt')}]};
const S={STUFEN:[{id:0,titel:T('Die Figuren'),themen:['turm','laeufer']},{id:1,titel:T('Schach'),themen:['schach']},{id:2,titel:T('Nichts verschenken'),themen:['gedeckt','ungedeckt']}],
 lektionen:s=>(LEK[s]||[]).map(x=>({...x,stufe:s,thema:'x',ziel:x.titel,schritte:[]}))};
const HEUTE='2027-03-10';
const stand=(o={})=>({v:1,einstieg:'ja',pruefung:null,stufe:0,fertig:{},...o});
const textKnoten=h=>h.replace(/<[^>]*>/g,'\n').split('\n').map(x=>x.trim()).filter(Boolean);

test('KZ.6 Sichern: der Code eines Kinderzugangs nimmt alle seine Schlüssel mit und stellt sie bytegleich wieder her',()=>{
 const a=speicher({'sc-kinder@zk1':'{"v":1,"einstieg":"nein","fertig":{"0-a":"2027-03-01"}}','sc-kinder-karten@zk1':'{"v":3,"karten":{},"log":[]}','sc-geraet@zk1':'aus','sc-einst@zk1':'{"r":1,"n":"Ä ö ü ß ♞"}','Sc_Gross.x@zk1':'1',
  'sc-kinder@zk2':'fremd','sc-einst':'erster'});
 const code=Zu.exportieren(a,'zk1');assert.match(code,/^[A-Za-z0-9+/=]+$/);
 const b=speicher({'sc-kinder@zk3':'alt','sc-alt@zk3':'weg','sc-einst':'bleibt'});
 assert.equal(Zu.importieren(b,'zk3',code),5);
 for(const k of['sc-kinder','sc-kinder-karten','sc-geraet','sc-einst','Sc_Gross.x'])assert.equal(b.getItem(k+'@zk3'),a.getItem(k+'@zk1'),k);
 assert.equal(b.getItem('sc-alt@zk3'),null,'der alte Stand wird ganz ersetzt');assert.equal(b.getItem('sc-einst'),'bleibt','der erste Zugang bleibt unberührt');
 assert.ok(![...b.m.keys()].some(k=>k.endsWith('@zk2')),'fremde Zugänge kommen nicht mit');
});

test('KZ.6 Sichern: ein kaputter oder fremder Code ändert nichts; der erste Zugang nimmt seinen Code unter Fortschritt mit',()=>{
 const b=speicher({'sc-kinder@zk3':'alt'}),vorher=JSON.stringify([...b.m]);
 const fremd=Buffer.from(JSON.stringify({S:1,lz:{}})).toString('base64'),boese=Buffer.from(JSON.stringify({v:1,art:'sc-zugang',daten:{'sc-x':{}}})).toString('base64'),
  schl=Buffer.from(JSON.stringify({v:1,art:'sc-zugang',daten:{'x@y':'1'}})).toString('base64');
 for(const c of['', 'nicht base64 ✓', fremd, boese, schl])assert.throws(()=>Zu.importieren(b,'zk3',c),/kein gültiger Code/);
 assert.equal(JSON.stringify([...b.m]),vorher);
 assert.throws(()=>Zu.exportieren(b,Zu.ERSTER),/Fortschritt/);assert.throws(()=>Zu.importieren(b,Zu.ERSTER,'x'),/Fortschritt/);
});

test('KZ.6 Übungszeit: ein Ablauf zählt vom Start bis zur Rückkehr, höchstens 30 Minuten, nach dem Tag auf dem Gerät',()=>{
 const t=new Date(2027,2,10,18,0).getTime();let s=stand();
 s=K.zeitDazu(s,t,t+7*60e3);s=K.zeitDazu(s,t+3600e3,t+3600e3+3e3);s=K.zeitDazu(s,t+7200e3,t+7200e3+5*3600e3);
 assert.deepEqual(s.zeit,{'2027-03-10':7*60+30*60},'unter fünf Sekunden zählt nicht, ein langer Ablauf höchstens 30 Minuten');
 const spaet=new Date(2027,2,10,23,50).getTime();assert.deepEqual(Object.keys(K.zeitDazu(stand(),spaet,spaet+60e3).zeit),['2027-03-10'],'abends kein Sprung auf den nächsten Tag');
 let v=stand();for(let i=0;i<70;i++){const d=new Date(2027,0,1+i,12).getTime();v=K.zeitDazu(v,d,d+60e3)}
 assert.equal(Object.keys(v.zeit).length,60);assert.equal(Object.keys(v.zeit)[0],'2027-01-11');
 const m=K.minutenJeTag({zeit:{'2027-03-10':900,'2027-03-08':89,'2027-03-01':600}},HEUTE);
 assert.deepEqual(m.map(x=>x.tag),['2027-03-04','2027-03-05','2027-03-06','2027-03-07','2027-03-08','2027-03-09','2027-03-10']);
 assert.deepEqual(m.map(x=>x.min),[0,0,0,0,1,0,15]);assert.ok(K.elternHtml(K.elternDaten({stand:stand({zeit:{[HEUTE]:20}}),S,gruppe:'k8',heute:HEUTE})).includes('weniger als eine Minute'),'kurz geübt ist nicht „nicht geübt“');assert.equal(m.at(-1).wt,'Mi');
});

test('KZ.6 Probeplan in der Form der Schnittstelle: vier Termine, ein freier Tag je Woche, letzte Woche ruhiger, am Tag davor nur Leichtes',()=>{
 for(const[tage,min]of[[14,10],[30,15],[61,20],[92,15]]){const turnier=new Date(2027,2,10+tage);const t=`${turnier.getFullYear()}-${String(turnier.getMonth()+1).padStart(2,'0')}-${String(turnier.getDate()).padStart(2,'0')}`;
  const p=K.probePlan({heute:HEUTE,turnier:t,minuten:min,stand:stand()});
  assert.equal(p.length,tage,`${tage} Tage`);assert.equal(p[0].tag,HEUTE);
  for(const x of p){assert.match(x.tag,/^\d{4}-\d\d-\d\d$/);assert.ok(Array.isArray(x.bausteine));
   for(const b of x.bausteine){assert.ok(K.TYP[b.typ],b.typ);assert.ok(b.minuten>0);assert.ok('thema'in b)}
   assert.ok(x.bausteine.reduce((a,b)=>a+b.minuten,0)<=min,'nie mehr als die Minuten je Tag')}
  for(let i=0;i+7<=p.length;i+=7)assert.ok(p.slice(i,i+7).some(x=>!x.bausteine.length||x===p.at(-1)),'jede Woche ein freier Tag (in der letzten zählt der leichte Tag davor)');
  assert.deepEqual(p.at(-1).bausteine.map(b=>b.typ),['leicht']);
  const summe=x=>x.bausteine.reduce((a,b)=>a+b.minuten,0),letzte=p.slice(-7,-1).filter(x=>x.bausteine.length),davor=p.slice(0,-7).filter(x=>x.bausteine.length);
  if(davor.length)assert.ok(Math.max(...letzte.map(summe))<=Math.max(...davor.map(summe)),'letzte Woche nicht länger');
  if(tage>=30)assert.ok(p.some(x=>x.bausteine.some(b=>b.typ==='partie')),'Partien mit Uhr')}
});

test('KZ.6 Plan: kinder/turnier.js plan(), solange es fehlt der Probeplan',async()=>{
 const P=await K.turnierPlan();assert.equal(typeof P,'function');
 const p=P({heute:HEUTE,turnier:'2027-04-10',minuten:15,stand:stand()});assert.ok(Array.isArray(p)&&p.length>0&&p.every(x=>x.tag&&Array.isArray(x.bausteine)));
});

test('KZ.6 Modell: was sitzt, was als Nächstes kommt, Hilfe am Brett zur Stufe, Wiederholungen, Warnung',()=>{
 const s=stand({stufe:0,fertig:{'0-a':'2027-03-01','0-b':'2027-03-02'},pruefung:{z:{},ergebnis:{stufe:0,kann:['turm','laeufer'],ueben:[],satz:''}},partie:{staerke:2,farbe:'w',warnen:false},
  zeit:{'2027-03-10':600},turnier:{datum:'2027-04-10',minuten:15}});
 const karten={karten:{'k|0-a|1':{typ:'kind'},'k|0-b|2':{typ:'kind'},'x':{typ:'zug'}}};
 const m=K.elternDaten({stand:s,S,gruppe:'k8',karten,heute:HEUTE,plan:K.probePlan({heute:HEUTE,turnier:'2027-04-10',minuten:15})});
 assert.deepEqual(m.sitzt,[{id:0,titel:'Die Figuren',gesamt:2,fertig:['Der Turm','Der Läufer']}]);
 assert.deepEqual(m.pruefung,['Der Turm','Der Läufer']);assert.equal(m.naechster.art,'lektion');assert.equal(m.naechster.titel,'Schach');
 assert.deepEqual(m.hilfe.slice(0,2),K.HILFE[1],'Hilfe zur Stufe, die als Nächstes kommt');assert.equal(m.wdh,2);assert.equal(m.warnen,false);
 assert.equal(m.turnier.rest,31);assert.equal(m.turnier.min,'2027-03-24');assert.equal(m.turnier.max,'2027-06-10');
 assert.equal(K.elternDaten({stand:stand(),S,gruppe:'k8',heute:HEUTE}).warnen,true,'Warnung an, solange nichts gespeichert ist');
 const vorbei=K.elternDaten({stand:stand({turnier:{datum:'2027-03-01',minuten:10}}),S,gruppe:'k8',heute:HEUTE,plan:[{tag:'x',bausteine:[]}]});assert.equal(vorbei.turnier.plan,null);
});

test('KZ.6 Seite: alle Teile da, keine Zahl ohne Erklärung, kein Name des Kindes, Schalter und Sichern',()=>{
 const s=stand({stufe:2,fertig:{'0-a':'x','0-b':'x','1-a':'x'},zeit:{'2027-03-09':720,'2027-03-10':300},turnier:{datum:'2027-04-10',minuten:20}});
 const m=K.elternDaten({stand:s,S,gruppe:'k8',karten:{karten:{a:{typ:'kind'}}},heute:HEUTE,plan:K.probePlan({heute:HEUTE,turnier:'2027-04-10',minuten:20})}),h=K.elternHtml(m);
 for(const t of['Für Eltern','Was schon sitzt','Was als Nächstes kommt','Am echten Brett helfen','Übungszeit','Turnier','Warnung in der Partie','Sichern und mitnehmen','Zugänge verwalten','Die nächsten sieben Tage'])assert.ok(h.includes(t),t);
 assert.ok(h.includes('2 von 2 Lektionen abgeschlossen'));assert.ok(h.includes('1 von 1 Lektion abgeschlossen'));assert.ok(h.includes('Zusammen 17 Minuten'));assert.ok(h.includes('1 Aufgabe brauchte'));
 assert.ok(h.includes('Bis zum Turnier am 10.4. sind es 31 Tage'));assert.ok(h.includes('role="switch" aria-checked="true"'));assert.ok(h.includes('data-ke="export"')&&h.includes('data-ke="import"'));
 const nackt=textKnoten(h).filter(x=>/^[\d\s.,:%/–-]+$/.test(x));assert.deepEqual(nackt,[],'keine Zahl ohne Erklärung');
 assert.ok(!/Kind A/.test(h));
 const leer=K.elternHtml(K.elternDaten({stand:stand({einstieg:null}),S,gruppe:'k8',heute:HEUTE}));
 assert.ok(leer.includes('Noch ist keine Lektion abgeschlossen'));assert.ok(leer.includes('noch nicht angefangen'));assert.ok(leer.includes('Noch kein Turnier eingetragen'));assert.ok(!leer.includes('Die nächsten sieben Tage'));
 assert.deepEqual(textKnoten(leer).filter(x=>/^[\d\s.,:%/–-]+$/.test(x)),[]);
});
