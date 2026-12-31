// SG.2: tools/stimme.mjs sammelt jede Blase aus festen Daten zusätzlich ganz (ein Clip), ohne einen schon gesammelten Clip zu verschieben oder zu ändern
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {TEXTE,GANZ,VOR,OFFEN} from '../tools/stimme.mjs';import {hash,norm,segments,sprechfassung} from '../voice.js';import {de} from '../explain.js';
import {PATH as LESSONS} from '../lessons.js';import {Chess} from '../chess.js';import {texte as kursTexte} from '../kurse.js';import {baum,zuege} from '../baum.js';
import {deText} from '../coachpartie-lauf.js';import {FEST as CO} from '../coachpartie.js';
const H=new Set(Object.values(TEXTE).flatMap(Object.keys)),has=k=>H.has(hash(k)),json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const ein=t=>{const k=segments(t,has);assert.ok(k,'stumm: '+t);assert.equal(k.length,1,'nicht ganz: '+t)};
const paket=t=>Object.keys(TEXTE).find(p=>hash(norm(t)) in TEXTE[p]);

test('SG.2: segments() nimmt die wenigsten Clips, ein langer Clip vorn lässt keinen Satz ohne Clip zurück (gedachter Index)',()=>{
 const idx=L=>{const H=new Set(L.map(norm));return k=>H.has(k)},has=idx(['Springer nach d6','Matt!','Sd6#. Ersticktes Matt.','Ersticktes Matt. Dein Springer sperrt den König ein.','Spielst du:','Bauer schlägt b5']);
 const at=[];assert.deepEqual(segments('Spielst du: cxb5. Sd6#. Ersticktes Matt. Dein Springer sperrt den König ein.',has,at),['Spielst du:','Bauer schlägt b5','Springer nach d6','Matt!','Ersticktes Matt. Dein Springer sperrt den König ein.'].map(norm),'gierig fehlte „Dein Springer …“ allein');
 assert.deepEqual(at,[0,12,18,18,24]);
 assert.deepEqual(segments('Sd6#. Ersticktes Matt.',idx(['Sd6#. Ersticktes Matt.','Springer nach d6','Matt!','Ersticktes Matt.'])).length,1,'die ganze Blase vor Zug, „Matt!“ und Satz')});

test('SG.2: Lektion – Titel und Idee (auch als Wiederholung), Zug mit Erklärung als ein Clip im Paket der Lektion',()=>{
 const L=LESSONS.find(L=>L.line.some(x=>x&&typeof x=='object'&&!Array.isArray(x)&&x.t)),ti=L.title.replace(/\.$/,'')+'. '+L.idea;
 for(const t of [ti,'Wiederholung. '+ti])ein(t);
 const c=new Chess;let n=0;for(const x of L.line){const m=c.move(typeof x=='string'?x:Array.isArray(x)?x[0]:x.m);
  if(x&&typeof x=='object'&&!Array.isArray(x)&&x.t){const t=`${de(m.san)}. ${x.t}`;ein(t);assert.equal(paket(t),L.id);n++}}
 assert.ok(n>0)});

test('SG.2: Meisterkurs – ein Schritt aus mehreren Sätzen ist ein Clip im Paket seines Kurses',()=>{
 const sprueche=json('kurse/merksprueche.json'),F=fs.readdirSync(new URL('../kurse/',import.meta.url)).filter(f=>/^[enm]-[a-z0-9-]+\.json$/.test(f)&&!f.endsWith('.wert.json')).sort();
 let n=0;for(const f of F.slice(0,3)){const C=json('kurse/'+f);for(const t of kursTexte(C,{sprueche}).filter(t=>/[.!?]\s+\S/.test(t)).slice(0,5)){ein(t);assert.ok(hash(norm(t)) in (TEXTE['kurs-'+C.id]||{}),C.id+': '+t);n++}}
 assert.ok(n>5)});

test('SG.2: Coach-Partie im Baum – „Der Gegner spielt …“ und der Name der Eröffnung ganz',()=>{
 const R=json('repertoire.json'),B=baum(R,'schwarz'),[san]=zuege(B.K[B.wurzel])[0];
 ein(sprechfassung(deText(CO.lageZug.replace('{zug}',san),de)));
 assert.ok(GANZ['Coach-Partie im Baum'].clips>0)});

test('SG.2: jede Quelle bringt Clips; vorher Gesammeltes bleibt in Paket und Wortlaut',()=>{
 for(const q of ['Lektion','Meisterkurse','Coach-Partie im Baum','Unterschied','Repertoire'])assert.ok(GANZ[q]?.clips>0,q);
 let n=0;for(const[p,o]of Object.entries(VOR))for(const[k,t]of Object.entries(o)){n++;if(OFFEN.has(k))assert.ok(k in TEXTE[p],p+' '+k);else assert.equal(TEXTE[p]?.[k],t,p+' '+k)}
 assert.ok(n>20000);
 const neu=Object.values(TEXTE).flatMap(Object.keys).filter(k=>!Object.values(VOR).some(o=>k in o));
 assert.equal(new Set(neu).size,Object.values(GANZ).reduce((a,g)=>a+g.clips,0),'GANZ zählt jeden neuen Schlüssel einmal')});

test('SG.3: Vertiefung – Abstand, Material am Ende und Fehler des Gegners ohne Schnitt im Satz (gegen die Sammlung)',async()=>{
 const Vt=await import('../vertiefung.js'),{bauern}=await import('../widerlegung.js'),{blase}=await import('../tools/ton-ganz.mjs');
 for(const cp of [10,50,340,999])ein(Vt.FEST.abstand.replace('{cp}',bauern(cp)));
 for(const[fen,s]of [['4k3/pppp4/8/8/8/8/PP2N3/4K3 b - - 0 1','w'],['4k3/pppp4/8/8/8/8/PP6/4K3 b - - 0 1','w'],['4k3/8/8/8/8/8/PPP5/R3K3 b - - 0 1','w'],['4k3/8/8/8/8/8/1B6/4K3 b - - 0 1','w'],['3qk3/8/8/8/8/8/8/1R2K3 b - - 0 1','b']])
  ein(Vt.ergebnis(fen,s).satz);
 for(const f of [{zug:'Qxb2',anteil:0.99,k:'u'},{zug:'Bxf2+',anteil:0.06,k:'f'},{zug:'Nxe5',anteil:0.3,k:'f'}]){const v=sprechfassung(de(Vt.satzFehler(f,'w'))),r=blase(v,has);
  assert.match(v,/ Das ist (ein Fehler|ungenau)\.$/);
  // zwei ganze Teile am Doppelpunkt (KAI 31.12.: eigens gezählt); mit Schach: Zugansage und „Schach!“ an derselben Stelle, der einzige Schnitt im Satz (Rest, den SG.3 hinnimmt)
  assert.equal(r.art,/[+#]/.test(f.zug)?'stuecke':'doppelpunkt',v);if(r.art=='stuecke')assert.equal(new Set(r.at).size,r.at.length-1,v)}});

test('SG.3: Coach-Partie – Sätze mit zwei Zügen oder einer Zahl gesprochen als ganze Sätze, jeder Zug für sich (gegen die Sammlung)',async()=>{
 const Co=await import('../coachpartie.js'),{blase}=await import('../tools/ton-ganz.mjs'),{bauern}=await import('../widerlegung.js');
 const v={zug:'Qa5',best:'exf6',haupt:'Nf3',z:'Bxf7+',nr:'12',was:'Weiß gewinnt einen Bauern',anders:'Nc6',antwort:'d4',plan:'c3',platz:'2',n:'3',p:'9',
  name:'Der vergiftete Bauer: Blackburne-Falle'},CP={klein:[0,30,40],ohneGrund:[41,250,999],kKostet:[41,999,1500],kRep:[5,30,999,2000],kLinie:[5,1310],planMehr:[10,100],systemMehr:[10,100]};
 for(const k of Object.keys(Co.SPRICH)){for(const m of Co.FEST[k].matchAll(/\{(\w+)\}/g))assert.ok(m[1]=='cp'||m[1] in v,k+': Probe ohne {'+m[1]+'}');
  if(Co.FEST[k].includes('{cp}'))assert.ok(CP[k]&&Co.SPRICH_WERTE[k],k+': Zahl ohne Werte');
  for(const n of ['platz','n','p'])if(Co.FEST[k].includes('{'+n+'}'))assert.ok(Co.SPRICH_WERTE[k]?.includes(v[n]),k+': Werte ohne '+v[n])}
 for(const k of Object.keys(Co.SPRICH))for(const cp of CP[k]||[null]){
  const t=deText(Co.fuell(Co.FEST[k],{...v,cp:cp==null?'':bauern(cp)}),de),w=sprechfassung(Co.sprich(t)),r=blase(w,has);
  assert.notEqual(w,t,'umgeformt: '+t);assert.ok(r.art=='saetze'||/[+#]/.test(w)&&r.art=='stuecke'&&new Set(r.at).size==r.at.length-1,`${k}: ${w} (${r.art})`)}
 // so in der Runde: Urteil, Abstand und Abschluss, mit „Schwarz …“-Zügen
 for(const t of ['Du hast die zweitbeste Möglichkeit gewählt. Stockfish zieht d5 vor, um 0,3 Bauern; der Unterschied ist klein. Dein Zug geht auch.',
  'Zug 6: …Da5 war ungenau, richtig war …exf6.','g6 ist ungenau. Besser ist e5. Dein Repertoire spielt hier c6. Weiß gewinnt einen Bauern.'])
  assert.equal(blase(sprechfassung(Co.sprich(t)),has).art,'saetze',Co.sprich(t));
 assert.equal(Co.sprich('Der Gegner spielt g6. Das ist der beste Zug.'),'Der Gegner spielt g6. Das ist der beste Zug.','im Baum ganz gesammelt: bleibt')});

test('SG.3: Gründe der Engine – jeder Satz von coachpartie.js grundSaetze ist gesammelt; umgeformt spricht nur ganze Sätze, im Baum Gesammeltes bleibt',async()=>{
 const Co=await import('../coachpartie.js'),{blase}=await import('../tools/ton-ganz.mjs'),ganz=t=>has(norm(String(t)));
 for(const t of Co.grundSaetze())assert.ok(hash(norm(t)) in TEXTE.co,t);
 for(const t of ['Ld6 greift den Bauern auf h2 an und ist die beste Verteidigung.','dxe4 schlägt den Bauern auf e4 und greift den Springer auf f3 an.',
  'Das erlaubt Schwarz: Txb8 schlägt den Läufer auf b8.','Deine Antwort: c5. c5 greift den Bauern auf d4 an und bereitet Sc6 vor.','Sxh7 schlägt den Bauern auf h7, fesselt den Springer auf f6 an die Dame und gibt Schach.']){
  const w=Co.grundSprich(t,ganz);assert.notEqual(w,t,t);assert.ok(['saetze','doppelpunkt','umgeformt'].includes(blase(w,has,t).art),w)}
 // im Baum ganz gesammelt (tools/stimme.mjs gegnerSatz „Lg7 greift den Bauern auf d4 an.“): bleibt
 const G=Object.values(TEXTE.co).filter(t=>/^\S+ (greift|schlägt|deckt) [^.]+\.$/.test(t));assert.ok(G.length>5,'Gründe im Baum');
 for(const t of G)assert.equal(Co.grundSprich(t,ganz),t,t)});
