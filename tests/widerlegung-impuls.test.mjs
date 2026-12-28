// WL.8: Denkimpuls, Folgeentscheidung, Wiedererkennung (docs/vision-2500/PLAN.md, Abschnitt 16.2). Werte aus
// tests/widerlegung-rang.mjs (tools/widerlegung.mjs --rang) und widerlegung-wert.json (bwerte), die Tests rechnen nichts neu.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import * as Wl from '../widerlegung.js';import {RANG} from './widerlegung-rang.mjs';
import {SCHRITTE} from '../blickschule.js';import {REGEL} from '../faustregeln.js';

const echt=(werte,aendern=null)=>fen=>{const k=Wl.epd(fen),L=werte[k];if(!L)return null;
 const z=L.map(([cp,depth,...pv])=>({cp,depth,pv}));return aendern?aendern(k,z):z};
const r=echt(RANG.werte);
const zaehlend=f=>{let n=0;const g=(...a)=>{n++;return f(...a)};g.n=()=>n;return g};
const D=JSON.parse(fs.readFileSync(new URL('../widerlegung-wert.json',import.meta.url),'utf8'));
const becht=c=>echt(c.bwerte);

test('Denkimpuls der Planstellung: nennt den angegriffenen Turm, nicht Sxe3, nach zwei Aufrufen',async()=>{
 const g=zaehlend(r),I=await Wl.denkimpuls(RANG.fen,g);
 assert.equal(g.n(),2);assert.ok(I.fertig);assert.equal(I.tiefe,18);
 assert.deepEqual([I.lage.t,I.lage.z],['angriff','d8']);assert.equal(I.best.san,'Nxe3');
 assert.equal(I.satz,'Dein Turm auf d8 ist angegriffen. Musst du ihn wegziehen, oder hast du eine eigene Drohung?');
 for(const x of ['Nxe3','Sxe3','e3'])assert.ok(!I.satz.includes(x),x);
 assert.deepEqual(Wl.verraet(I.fen,I.w,I.satz),[]);
 // verraet findet den Zug in jeder Schreibweise
 for(const s of ['Spiel Nxe3.','Spiel Sxe3.','Zieh nach e3.'])assert.deepEqual(Wl.verraet(I.fen,I.w,s),['Nxe3'],s)});

test('Denkimpuls: ein Satz je Lage, Dame mit „sie“, ohne Platzhalter',()=>{
 const fen='4k3/8/8/8/8/8/3QR3/4K3 w - - 0 1';
 assert.equal(Wl.impulsSatz(fen,{t:'angriff',z:'d2'}),'Deine Dame auf d2 ist angegriffen. Musst du sie wegziehen, oder hast du eine eigene Drohung?');
 assert.equal(Wl.impulsSatz(fen,{t:'angriff',z:'e2'}),'Dein Turm auf e2 ist angegriffen. Musst du ihn wegziehen, oder hast du eine eigene Drohung?');
 const T={schach:'impulsSchach',matt:'impulsMatt',umwandlung:'impulsUmwandlung',drohung:'impulsDrohung',ruhig:'impulsRuhig'};
 for(const [t,k] of Object.entries(T))assert.equal(Wl.impulsSatz(fen,{t}),Wl.FEST[k]);
 assert.equal(Wl.impulsSatz(fen,{t:'chance',art:'matt'}),Wl.FEST.impulsChanceMatt);assert.equal(Wl.impulsSatz(fen,{t:'chance',art:'material'}),Wl.FEST.impulsChance);
 for(const k of Object.keys(Wl.FEST).filter(k=>k.startsWith('impuls')))assert.ok(!/\{\w+\}/.test(Wl.FEST[k])||k=='impulsAngriff',k)});

test('Denkimpuls an den 40 Stellungen aus WL.2: nie die Lösung, Lage wie in der Begründung des besten Zugs',async()=>{
 const lage={};
 for(const c of D.faelle){const g=zaehlend(becht(c)),I=await Wl.denkimpuls(c.fen,g);assert.ok(g.n()<=2,c.id);assert.ok(I.fertig,c.id);
  lage[I.lage.t]=(lage[I.lage.t]||0)+1;
  assert.deepEqual(Wl.verraet(c.fen,I.w,I.satz),[],c.id+': '+I.satz);assert.ok(!/\{\w+\}/.test(I.satz),c.id);
  for(const x of [c.loesung,Wl.zug(c.fen,c.loesung).to])assert.ok(!I.satz.includes(x),c.id+': '+x);
  if(I.best.uci==Wl.uci(Wl.zug(c.fen,c.loesung))){const B=await Wl.begruendungKurz(c.fen,c.loesung,becht(c));assert.equal(I.lage.t,B.lage.t,c.id)}}
 const DOK=fs.readFileSync(new URL('../docs/widerlegung.md',import.meta.url),'utf8');
 const z=Object.entries(lage).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([t,n])=>'`'+t+'` '+n).join(', ');
 assert.ok(DOK.includes('Lage des Denkimpulses in den 40 Stellungen: '+z+'.'),'Datenlage veraltet: '+z)});

test('Folgeentscheidung der Planstellung: bei Txd8 gegen Sxf1, das Brett spielt Sxd8, höchstens zwei',async()=>{
 const U=await Wl.ueberblick(RANG.fen,r,{gespielt:'Nxe3'}),E=await Wl.entscheidungen(U.folge,r);
 assert.ok(E.fertig);assert.ok(E.e.length>=1&&E.e.length<=Wl.K.ENTSCHEIDUNG_MAX);
 const e=E.e[0];
 assert.equal(e.i,2);assert.equal(e.fen,U.folge.schritte[2].fen);assert.equal(e.vorher.san,'Nxd8');assert.equal(e.erwartet.san,'Rxd8');
 assert.equal(e.nicht.san,'Nxf1');assert.equal(e.frage,'Nach Nxd8 bist du wieder am Zug.');
 const P=U.pointen.find(p=>p.i==2);assert.equal(e.grund,P.satz);assert.equal(e.fehler,P.fehler);
 assert.deepEqual(e.widerlegung.schritte.map(s=>s.san),P.widerlegung.schritte.map(s=>s.san));
 assert.deepEqual(e.auch,Wl.gleichGut(e.w,e.erwartet.uci));
 // dieselben Stellen wie die Pointen, in derselben Reihenfolge
 assert.deepEqual(E.e.map(x=>x.i),U.pointen.slice(0,Wl.K.ENTSCHEIDUNG_MAX).map(p=>p.i));
 // die Pointen selbst bleiben ohne w
 assert.ok(U.pointen.every(p=>!('w' in p)));
 // Grenze: mit ENTSCHEIDUNG_MAX = 1 nur die erste
 const alt=Wl.K.ENTSCHEIDUNG_MAX;Wl.K.ENTSCHEIDUNG_MAX=1;try{assert.deepEqual((await Wl.entscheidungen(U.folge,r)).e.map(x=>x.i),[2])}finally{Wl.K.ENTSCHEIDUNG_MAX=alt}});

test('Antwort an der Folgeentscheidung: richtig, gleich gut, verlockend, sonst Urteil mit „Besser ist …“',async()=>{
 const U=await Wl.ueberblick(RANG.fen,r),e=(await Wl.entscheidungen(U.folge,r)).e[0];
 const a=Wl.entscheide(e,'h8d8');assert.equal(a.t,'richtig');assert.equal(a.satz,'Rxd8 ist genau. '+e.grund);
 // Nxf1 verliert bei Tiefe 18 rund 9 Punkte Gewinnaussicht: Urteil „geht“ (wl-q3), aber an der Pointe trotzdem verlockend
 const v=Wl.entscheide(e,'Nxf1');assert.equal(v.t,'verlockend');assert.equal(v.urteil.t,'geht');assert.equal(v.satz,'Nxf1 geht, aber es gab mehr. '+e.grund);assert.equal(v.widerlegung,e.widerlegung);
 const f=Wl.entscheide(e,'Kb8');assert.equal(f.t,'fehler');assert.equal(f.satz,'Kb8 ist ein Fehler. Besser ist Rxd8.');assert.equal(f.urteil.t,'fehler');
 assert.throws(()=>Wl.entscheide(e,'Ke2'));
 // ein gleich guter Zug gilt als richtig
 const k=Wl.epd(e.fen),r2=echt(RANG.werte,(kk,z)=>kk!=k?z:z.map(l=>l.pv[0]=='e3f1'?{...l,cp:z[0].cp-Wl.K.GLEICH_GUT_CP}:l));
 const U2=await Wl.ueberblick(RANG.fen,r2),e2=(await Wl.entscheidungen(U2.folge,r2)).e.find(x=>x.i==2);
 if(e2){assert.ok(e2.auch.includes('Nxf1'));const g=Wl.entscheide(e2,'Nxf1');assert.equal(g.t,'gleich');assert.equal(g.satz,'Nxf1 ist genau. Rxd8 ist gleich gut.')}
 else assert.ok(!U2.pointen.some(p=>p.i==2),'ohne verlockenden Zug keine Pointe')});

test('Antwort nahe Matt: der verlockende Zug bleibt verlockend, ein anderer gewinnender Zug heißt nicht „genau“',()=>{
 // Weiß setzt mit Rc8# matt; Rxa5 (+15) liegt nach der Gewinnaussicht keine 5 Punkte dahinter, h3 (+15) ebenso
 const fen='1n4k1/5ppp/8/p7/8/8/5PPP/R1R3K1 w - - 0 1',w=Wl.lies(fen,[{cp:9990,pv:['Rc8#']},{cp:1500,pv:['Rxa5']},{cp:1500,pv:['h3']},{cp:1480,pv:['g3']}]);
 assert.equal(Wl.urteilVon(w,'a1a5').t,'genau');
 const E={fen,erwartet:{san:'Rc8#',uci:'c1c8'},auch:Wl.gleichGut(w,'c1c8'),nicht:{san:'Rxa5',uci:'a1a5'},grund:'Hier ist Rc8# richtig, nicht Rxa5.',widerlegung:null,w};
 assert.deepEqual(E.auch,[]);
 const v=Wl.entscheide(E,'Rxa5');assert.equal(v.t,'verlockend');assert.equal(v.satz,'Rxa5 geht, aber es gab mehr. '+E.grund);
 const h=Wl.entscheide(E,'h3');assert.equal(h.t,'geht');assert.equal(h.satz,'h3 geht, aber es gab mehr. Besser ist Rc8#.');
 assert.equal(Wl.entscheide(E,'Rc8#').t,'richtig')});

test('Wiedererkennung der Planstellung: ein Merksatz zur Lage, Verweis als Kennung',async()=>{
 const I=await Wl.denkimpuls(RANG.fen,r),M=Wl.wiedererkennung(I,{pointe:true});
 assert.deepEqual(M,{id:'gegenTausch',satz:'Wird eine Figur angegriffen, prüfe zuerst den Gegenangriff. Rechne bis zum Ende des Schlagabtauschs.',verweis:{art:'blick',id:'kontrolle'}});
 assert.equal(Wl.wiedererkennung(I).id,'gegen');assert.deepEqual(Wl.verraet(I.fen,I.w,M.satz),[]);
 // eine Faustregel zählt nur in ruhiger Lage ohne Motiv, Satz und Kennung aus dem Katalog
 assert.equal(Wl.wiedererkennung(I,{faustregel:REGEL['turm-linie']}).id,'gegen');
 const ruhig={...I,lage:{t:'ruhig'},w:{t:18,z:[{san:'h4',uci:'h2h4',cp:0,pv:['h2h4']}]},fen:'k2r3r/p5pp/Pp3p2/1P1n4/4p3/R1P1P3/6PP/5RK1 w - - 0 1'};
 assert.equal(Wl.wiedererkennung(ruhig).id,'kann');
 assert.deepEqual(Wl.wiedererkennung(ruhig,{faustregel:REGEL['turm-linie']}),{id:'faustregel',satz:REGEL['turm-linie'].regel,verweis:{art:'faustregel',id:'turm-linie'}});
 assert.equal(Wl.wiedererkennung({lage:null}),null)});

test('Merksätze: jeder aus FEST, jeder Verweis zeigt auf eine Frage der Blickschule, ein Motiv der Aufgaben oder eine Faustregel',()=>{
 const themen=new Set(JSON.parse(fs.readFileSync(new URL('../puzzles.json',import.meta.url),'utf8')).flatMap(p=>p[4].split(' ')));
 const blick=new Set(SCHRITTE.map(s=>s.id));
 assert.deepEqual(Object.values(Wl.MERK).map(m=>m.satz).sort(),Object.keys(Wl.FEST).filter(k=>k.startsWith('merk')).sort());
 for(const [id,m] of Object.entries(Wl.MERK)){const v=m.verweis;
  assert.ok(v.art=='blick'?blick.has(v.id):v.art=='motiv'?themen.has(v.id):v.id in REGEL,id+': '+v.art+' '+v.id)}});

test('Wiedererkennung an den 40 Stellungen: genau ein Merksatz, nie mit dem Lösungszug',async()=>{
 const n={};
 for(const c of D.faelle){const I=await Wl.denkimpuls(c.fen,becht(c)),M=Wl.wiedererkennung(I);assert.ok(M&&M.id in Wl.MERK,c.id);
  assert.equal(M.satz,Wl.FEST[Wl.MERK[M.id].satz]);assert.deepEqual(Wl.verraet(c.fen,I.w,M.satz),[],c.id);n[M.id]=(n[M.id]||0)+1}
 const DOK=fs.readFileSync(new URL('../docs/widerlegung.md',import.meta.url),'utf8');
 const z=Object.entries(n).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([t,k])=>'`'+t+'` '+k).join(', ');
 assert.ok(DOK.includes('Merksatz ohne Pointe in den 40 Stellungen: '+z+'.'),'Datenlage veraltet: '+z)});

test('Bestehende Aufrufe bleiben unverändert: Begründung, Urteil und Überblick ohne neue Felder',async()=>{
 const B=await Wl.begruendung(RANG.fen,'Nxe3',r),R=await Wl.urteil(RANG.fen,'Rd6',r),U=await Wl.ueberblick(RANG.fen,r);
 for(const k of ['denkimpuls','impuls','entscheidungen','merksatz','wiedererkennung'])assert.ok(!(k in B)&&!(k in R)&&!(k in U),k)});
