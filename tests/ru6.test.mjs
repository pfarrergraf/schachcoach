// RU.6 Hörbar: Jeder Satz der Schicht RU.1 bis RU.5 (mit RU.10) ist ein fester Satz oder „Zug, dann fester Rest“ bzw. „fester Satz: Zug.“
// und wird gesprochen (kein stummes drittes Argument). Die Bausteine für tools/stimme.mjs liefert unterschied.js RU6_SAETZE(D, R).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ln from '../lernen.js';import * as Bm from '../baum.js';import * as Ur from '../unterschied.js';
import {de} from '../explain.js';import {segments,sentences,norm} from '../voice.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const R=lies('repertoire.json'),D=lies('unterschied.json'),BW=Bm.baum(R,'weiss'),BS=Bm.baum(R,'schwarz');
const PFLICHT='d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 Qe7';
// einmal über das ganze Repertoire (etwa eine halbe Minute)
const LISTE=Ur.RU6_SAETZE(D,R),FEST=new Set(LISTE.map(norm));
// Zugansagen wie in tools/stimme.mjs (Paket zuege)
const ZUEGE=new Set;for(const n of ['Springer','Läufer','Turm','Dame','König','Bauer'])for(const a of 'abcdefgh')for(let r=1;r<9;r++)for(const v of ['nach','schlägt'])ZUEGE.add(norm(`${n} ${v} ${a}${r}`));
for(const t of ['Kurze Rochade','Lange Rochade','Schach!','Matt!','und wird Dame','und wird Turm','und wird Läufer','und wird Springer'])ZUEGE.add(norm(t));
const da=k=>FEST.has(k)||ZUEGE.has(k);

test('Vorlagen: ein Zug steht nur am Satzanfang (Zug, dann fester Rest) oder allein nach dem Doppelpunkt, höchstens einer je Satz',()=>{
 for(const [name,T] of Object.entries({SATZ:Ur.SATZ,KARTE:Ur.KARTE,UEBUNG:Ur.UEBUNG,ZW:Ur.ZW}))for(const [k,t] of Object.entries(T))for(const s of sentences(t)){
  const z=s.match(/\{(zug|soll)\}/g)||[];assert.ok(z.length<=1,`${name}.${k}: ${s}`);if(z.length)assert.ok(s.startsWith(z[0]),`${name}.${k}: Zug mitten im Satz: ${s}`)}
 assert.ok(!('folge' in Ur.SATZ),'„Es folgt …“ mit mehreren Zügen in einem Satz gibt es nicht mehr; die Folge zeigt das Brett')});

test('Satzliste RU6_SAETZE: eindeutig, kurz genug, nennt keine Person; jede Vorlage und jeder Text ist zerlegbar',()=>{
 assert.equal(new Set(LISTE).size,LISTE.length);assert.ok(LISTE.length>=1000,'Bausteine aus den Daten: '+LISTE.length);
 for(const t of LISTE){assert.ok(t.length<=300,t);assert.doesNotMatch(t,/Benjamin/)}
 for(const t of ['Gesucht war:','Hier spielst du:','Ähnliche Stellung, dort spielst du:','war sein letzter Zug.','lässt du damit zu.','kostet hier 9,9 Bauern.','kostet hier 0,3 Bauern.',
  Ur.ZW.keine,Ur.ZW.offen,Ur.ZW.neu,Bm.ZW_OHNE,Ur.KARTE.frage,Ur.UEBUNG.tipp,'Das Muster:'])assert.ok(segments(t,k=>FEST.has(k)),'fehlt: '+t);
 const T=[Ur.SATZ,Ur.KARTE,Ur.UEBUNG,Ur.ZW].flatMap(Object.values).filter(t=>!/\{(?!zug\}|soll\})/.test(t));
 for(const zug of ['Nf3','exd5','O-O','e8=Q+','Bxf7#'])for(const t of T)assert.ok(segments(de(t.replace(/\{(zug|soll)\}/g,zug)),da),t+' mit '+zug)});

// Attrappe der Oberfläche mit echtem de(): say/ask mit allen Argumenten; das Brett merkt die Stellung für die Eingabe
function attrappe({zuege=[],wahl=()=>null,ru=D,urteile,acts}={}){const rufe=[],Br={fen:null,can:null,set(f){this.fen=f},hint(){},arrows(){}};let i=0;
 const ctx={B:Br,ru,urteile,de,pause:async()=>{},alive(){},bar(){},line(){},save(){},stand:Ln.neuerStand(),kat:{nach:{zug:[]},karten:new Map},
  say:(...a)=>rufe.push(['say',...a]),ask:(...a)=>rufe.push(['ask',...a]),acts:acts||(()=>{}),hint(){},
  talk:{innerHTML:'',querySelectorAll:()=>[],querySelector:()=>null,lastElementChild:null},
  choose:async l=>{const w=wahl(l);return w==null?l.at(-1)[1]:w},
  input:async()=>{const z=zuege[Math.min(i++,zuege.length-1)],m=typeof z=='function'?z(Br.fen):z;return{m:typeof m=='string'?new Chess(Br.fen).move(m):m}}};
 return{ctx,rufe}}
// Jeder Satz hat Ton (drittes Argument nicht null) und lässt sich aus Bausteinen der Liste und Zugansagen zusammensetzen
function hoerbar(rufe,wo){let n=0;for(const [art,t,,...r] of rufe){if(!t)continue;n++;const v=r.length?r[0]:t;
  assert.notEqual(v,null,`${wo}: stumm (${art}): ${t}`);assert.ok(segments(v,da),`${wo}: ohne Ton (${art}): ${v}`)}return n}
const sanVon=(fen,zt)=>new Chess(fen).move({from:zt.slice(0,2),to:zt.slice(2,4),promotion:zt[4]}).san;

test('Musterkarten: Kartentext, Frage, Urteil, Verwechslung mit Folge, Zugfolge und „Unterschied zeigen“ werden gesprochen',async()=>{
 const k=Bm.musterKarte(BW,BW.muster.find(m=>m.pfad==PFLICHT)),urteile=async(fen,san)=>({zug:san,cp:-90,best:{cp:60},urteil:{t:'fehler'},widerlegung:null});
 // Karte, auf der ein Zug einer ähnlichen Stellung spielbar ist und hier etwas kostet (Verwechslung)
 let vk=null;for(const B of [BW,BS])for(const m of B.muster){const x=Bm.musterKarte(B,m);if(vk||!x.eigenerZug)continue;
  const v=Ur.musterKette(D,B,x,null).verwandte.find(v=>v.legalHier&&v.dortHier&&v.dortHier.art!='auch'&&v.dortHier.folge);if(v)vk={B,k:x,zug:sanVon(x.fen,Ur.stellungen(B).ix.get(v.id).zt)}}
 assert.ok(vk,'Karte mit Verwechslung');
 let n=0;for(const [B,kk,zug] of [[BW,k,'Ne5'],[BW,k,'O-O'],[BW,k,'e4'],[vk.B,vk.k,vk.zug]]){const A=attrappe({zuege:[zug],urteile,wahl:l=>l.find(x=>x[1]=='u')?.[1]});await Bm.musterLauf(A.ctx,B,{id:kk.id});n+=hoerbar(A.rufe,'Karte '+zug)}
 // Karte ohne eigenen Zug („Das Muster: …“): im heutigen Repertoire keine; kommt eine dazu, wird sie mitgeprüft
 const ohne=[BW,BS].flatMap(B=>B.muster.map(m=>[B,Bm.musterKarte(B,m)])).find(([,k])=>!k.eigenerZug);
 if(ohne){const A=attrappe();await Bm.musterLauf(A.ctx,ohne[0],{id:ohne[1].id});assert.ok(A.rufe.some(x=>x[1]?.startsWith('Das Muster: ')));n+=hoerbar(A.rufe,'Karte ohne Zug')}
 assert.ok(n>=30,'Sätze geprüft: '+n)});

test('Tipp in Stufen, Verwechslung mit Folge und kurzer Unterschied (Sparring, Kofferpacken, Zugkarten) werden gesprochen',async()=>{let geprueft=0;
 for(const B of [BW,BS]){const S=Ur.stellungen(B);let fall=null;
  for(const s of S.liste){const H=Ur.hilfe(D,B,s.fen,s.zug),v=H?.verwandte.find(v=>v.legalHier&&v.dortHier&&v.dortHier.art!='auch'&&v.dortHier.folge&&v.unterschied?.length);if(v){fall={s,H,v};break}}
  assert.ok(fall,'verwechselbare Stellung '+B.farbe);const A=attrappe(),hf=Bm.ruHilfe(A.ctx,Ur,fall.H,{side:B.seite,fen:fall.s.fen});
  for(let i=0;i<3;i++)hf.tipp();const m=new Chess(fall.s.fen).move(sanVon(fall.s.fen,fall.v.zt));assert.ok(await hf.falsch(m));assert.ok(await hf.richtig(Ln.neuerStand(),'x'));
  geprueft+=hoerbar(A.rufe,'Hilfe '+B.farbe)}
 assert.ok(geprueft>=10,'Sätze geprüft: '+geprueft)});

test('Zwillinge: Einleitung, Frage, Antwort, Unterschied, Wechsel, Abschluss und die Kopfzeilen der Auswahl werden gesprochen',async()=>{
 const P=Ur.zwKandidaten(D,BW,{n:2});assert.ok(P.length>=2);let n=0;
 for(const p of P){const G=Ur.zwGruppe(BW,p.schluessel),falsch=fen=>{const x=G.find(g=>Ur.epd(g.fen)==Ur.epd(fen)),y=G.find(g=>g!==x);try{return new Chess(fen).move(y.zug)}catch{return new Chess(fen).moves({verbose:true}).find(z=>z.san!=x.zug)}};
  for(const zuege of [[falsch,fen=>G.find(g=>Ur.epd(g.fen)==Ur.epd(fen)).zug],[fen=>G.find(g=>Ur.epd(g.fen)==Ur.epd(fen)).zug]]){
   const A=attrappe({zuege});A.ctx.stand=Ln.neuerStand();await Bm.zwillingLauf(A.ctx,BW,p.schluessel,{rng:()=>0.3});n+=hoerbar(A.rufe,'Zwilling')}}
 const W=attrappe({acts:l=>l?.find(x=>x[0]=='Zurück')?.[1]()});assert.equal(await Bm.zwillinge(W.ctx,BW),null);n+=hoerbar(W.rufe,'Auswahl');
 assert.ok(W.rufe.some(x=>[Ur.ZW.offen,Ur.ZW.neu,Ur.ZW.keine].includes(x[1])),'Kopfzeile gesagt');
 const O=attrappe({ru:null});assert.equal(await Bm.zwillinge(O.ctx,BW),null);assert.deepEqual(O.rufe.map(x=>x[1]),[Bm.ZW_OHNE]);n+=hoerbar(O.rufe,'ohne Daten');
 assert.ok(n>=20,'Sätze geprüft: '+n)});
