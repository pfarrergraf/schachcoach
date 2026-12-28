// WL.2: 40 falsche erste Züge aus Lichess-Aufgaben, Widerlegung mit nativem Stockfish gerechnet (tools/widerlegung.mjs,
// eingefroren in widerlegung-wert.json). Der Test rechnet nichts: er baut jede Folge aus den gespeicherten Werten neu auf,
// prüft sie mit pruefeFolge und zusätzlich mit eigenen Prädikaten, die nur chess.js nutzen, weil pruefeFolge dieselben
// Funktionen wie die Erzeugung verwendet.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import {Chess} from '../chess.js';import * as Wl from '../widerlegung.js';import {AUSWAHL,falscherZug} from '../tools/widerlegung.mjs';

const D=JSON.parse(fs.readFileSync(new URL('../widerlegung-wert.json',import.meta.url),'utf8')),F=D.faelle;
const echt=c=>fen=>{const L=c.werte[Wl.epd(fen)];return L?L.map(([cp,depth,...pv])=>({cp,depth,pv})):null};
const wert=c=>fen=>{const L=echt(c)(fen);return L?Wl.lies(fen,L):null};
const zug=(fen,m)=>{try{return new Chess(fen).move(/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m)?{from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]}:m)}catch{return null}};
const WERT={p:1,n:3,b:3,r:5,q:9,k:0};
const material=(fen,f)=>{let n=0;for(const z of new Chess(fen).board().flat())if(z&&z.color==f)n+=WERT[z.type];return n};
const stueck=(fen,f,t)=>new Chess(fen).board().flat().filter(z=>z&&z.color==f&&z.type==t).length;
const MATT=9000;
// Auf den ersten Blick gewinnend (PLAN 15.1 nach wl-q2), nur mit chess.js nachgebaut: (a) Schlagzug, dessen Figur mehr wert
// ist als die schlagende oder mehr angegriffen als gedeckt; (b) Schach mit Schlag oder mit Angriff der ziehenden Figur auf
// eine zweite Figur (kein Bauer), die mehr wert ist oder ungedeckt; (c) zwei Halbzüge Material (Gegner antwortet mit dem
// besten Zug fürs Material) gewinnen etwas, und höchstens zwei Züge gewinnen mehr
const KW={...WERT,k:100};
const blick=fen=>{const c=new Chess(fen),me=c.turn(),op=me=='w'?'b':'w';
 const bil=x=>{let n=0;for(const z of x.board().flat())if(z)n+=(z.color==me?1:-1)*WERT[z.type];return n},b0=bil(c),fl={};
 for(const m of c.moves({verbose:true})){c.move(m);const r=c.moves({verbose:true});
  fl[m.lan]=!r.length?(c.isCheckmate()?100:bil(c)-b0):Math.min(...r.map(x=>{c.move(x);const g=bil(c)-b0;c.undo();return g}));c.undo()}
 return m=>{if(m.captured&&(KW[m.captured]>KW[m.piece]||c.attackers(m.to,me).length>c.attackers(m.to,op).length))return true;
  if(/[+#]/.test(m.san)){if(m.captured)return true;const d=new Chess(fen);d.move(m.san);
   for(const z of d.board().flat())if(z&&z.color==op&&'nbrq'.includes(z.type)&&d.attackers(z.square,me).includes(m.to)&&
    (KW[z.type]>KW[m.promotion||m.piece]||!d.attackers(z.square,op).length))return true}
  const g=fl[m.lan];return g>0&&Object.values(fl).filter(x=>x>g).length<3}};
const R={};for(const c of F)R[c.id]=await Wl.widerlegung(c.fen,c.falsch,echt(c));
// WL.4: Begründung der Lösung an denselben Stellungen, der falsche Zug als früher gespielt; eigene Werte in bwerte
const becht=c=>fen=>{const L=c.bwerte[Wl.epd(fen)];return L?L.map(([cp,depth,...pv])=>({cp,depth,pv})):null};
const bwert=c=>fen=>{const L=becht(c)(fen);return L?Wl.lies(fen,L):null};
const RB={};for(const c of F)RB[c.id]=await Wl.begruendung(c.fen,c.loesung,becht(c),{frueher:c.falsch});

test('40 Fälle, gemischte Themen, feste Auswahl',()=>{
 assert.equal(F.length,40);assert.equal(new Set(F.map(c=>c.id)).size,40);
 assert.deepEqual(D.kopf.auswahl,AUSWAHL,'Auswahlregel im Werkzeug und in den Daten gleich');
 for(const t of AUSWAHL.THEMEN)assert.equal(F.filter(c=>c.thema==t).length,AUSWAHL.JE,t);
 for(const c of F){assert.ok(c.themen.includes(c.thema),c.id);assert.ok(c.rating>=AUSWAHL.RATING[0]&&c.rating<=AUSWAHL.RATING[1],c.id)}});

test('Falscher Zug nach der Regel: nicht die Lösung, mindestens 150 schlechter, zweitbester oder Schlagzug',()=>{
 for(const c of F){const legal=new Chess(c.fen).moves({verbose:true}),u=zug(c.fen,c.falsch),l=zug(c.fen,c.loesung);
  assert.ok(u&&l,c.id);assert.equal(c.wahl.length,legal.length,c.id+': Rechnung über alle legalen Züge');
  const f=c.wahl.find(x=>x[2]==u.from+u.to+(u.promotion||''));assert.ok(f,c.id);
  assert.notEqual(u.san,l.san,c.id);assert.ok(c.wahl[0][0]-f[0]>=150,c.id+': Abstand '+(c.wahl[0][0]-f[0]));assert.ok(f[0]<MATT,c.id);
  assert.ok(f===c.wahl[1]||u.captured,c.id+': naheliegend');
  assert.equal(falscherZug(c.fen,c.wahl,l.from+l.to+(l.promotion||'')),f[2],c.id);
  for(const x of c.wahl)assert.ok(x[1]>=18,c.id+': Tiefe der Aufgabenstellung')}});

test('Jede gespeicherte Zeile: Tiefe >= 18, Züge legal',()=>{
 for(const c of F)for(const [k,L] of Object.entries(c.werte))for(const [cp,t,...pv] of L){
  assert.ok(t>=18,c.id+' '+k+': Tiefe '+t);assert.equal(typeof cp,'number');
  const g=new Chess(k+' 0 1');for(const m of pv)assert.ok(zug(g.fen(),m)&&g.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]}),c.id+' '+k+' '+m)}});

test('Folge aus den gespeicherten Werten: wie bei der Erzeugung, vollständig, pruefeFolge leer',()=>{
 for(const c of F){const W=R[c.id];
  assert.equal(W.ende,c.ende,c.id);assert.equal(W.schritte.length,c.schritte,c.id);assert.ok(W.fertig,c.id+': Werte fehlen');
  assert.ok(W.schritte.length>=1&&W.schritte.length<=Wl.K.FOLGE_MAX,c.id);
  assert.deepEqual(Wl.pruefeFolge(W,wert(c)),[],c.id)}});

test('Erzwungen-Angaben gegen die gespeicherten Werte (eigene Prädikate)',()=>{
 for(const c of F){const W=R[c.id];W.schritte.forEach((s,i)=>{if(s.seite!='v')return;const wo=c.id+' '+(i+1)+' '+s.san+': ';
  const legal=new Chess(s.fen).moves({verbose:true}),L=c.werte[Wl.epd(s.fen)]||[],zeile=m=>L.find(l=>l[2]==m.from+m.to+(m.promotion||''));
  const ich=zeile(zug(s.fen,s.uci)),andere=legal.filter(m=>m.san!=s.san).map(zeile);
  if(s.e.t=='einziger')return assert.equal(legal.length,1,wo);
  if(s.e.t=='beste')return;
  assert.ok(legal.length>1,wo);assert.ok(andere.every(Boolean)&&ich,wo+'Zeile für jeden legalen Zug');
  if(s.e.t=='verlust'){const ab=Math.min(...andere.map(l=>ich[0]-l[0]));assert.ok(ab>=150,wo+ab);assert.equal(s.e.cp,ab,wo);assert.ok(ich[0]>-MATT,wo);return}
  if(s.e.t=='verlustMatt'){assert.ok(andere.every(l=>l[0]<=-MATT),wo);assert.ok(ich[0]>-MATT,wo);return}
  assert.equal(s.e.t,'drohung',wo);const n=W.schritte[i+1];assert.ok(n,wo+'Folge geht weiter');
  const ref=n.uci;for(const l of andere)assert.equal(l[3],ref,wo+'Antwort nach '+l[2]);
  for(const m of legal)assert.ok(zug(m.after,ref),wo+ref+' legal nach '+m.san);
  const d=zug(s.nach,ref);assert.equal(d.san,s.e.z,wo);assert.ok(d.captured||d.promotion||/[+#]/.test(d.san),wo+'Drohung schlägt, gibt Schach oder wandelt um')})}});

test('Ergebnis stimmt mit dem Material auf dem Brett überein (eigene Zählung)',()=>{
 for(const c of F){const W=R[c.id],a=W.angreifer,v=a=='w'?'b':'w',s0=W.start,s1=W.schritte.at(-1).nach,e=W.ergebnis,g=new Chess(s1);
  const n=material(s1,a)-material(s0,a)-(material(s1,v)-material(s0,v));
  if(g.isCheckmate()&&g.turn()==v){assert.equal(e.art,'matt',c.id);continue}
  assert.notEqual(e.art,'matt',c.id);assert.equal(e.n,n,c.id);
  if(e.art=='nichts'){assert.ok(n<=0||material(s1,v)>=material(s0,v),c.id+': '+n);continue}
  assert.ok(n>0,c.id+': '+e.satz);
  const T={dame:'q',turm:'r',qualitaet:'r',bauern:'p'}[e.art];
  if(T)assert.ok(stueck(s1,v,T)<stueck(s0,v,T),c.id+': '+e.satz);
  if(e.art=='figur')assert.ok(stueck(s1,v,'n')+stueck(s1,v,'b')<stueck(s0,v,'n')+stueck(s0,v,'b'),c.id+': '+e.satz);
  if(e.art=='umwandlung')assert.ok(W.schritte.some(s=>s.seite=='a'&&s.umw),c.id)}});

test('Jede Figur, die ein Satz auf einem Feld nennt, steht vor oder nach dem Zug dort',()=>{
 const NAME={Bauern:'p',Springer:'n',Läufer:'b',Turm:'r',Dame:'q',König:'k'},RE=/(?:den|die|dem|der) (Bauern|Springer|Läufer|Turm|Dame|König) auf ([a-h][1-8])/g;let n=0;
 for(const c of F)for(const s of R[c.id].schritte)for(const [,t,f] of s.satz.matchAll(RE)){n++;
  const vor=new Chess(s.fen).get(f),nach=new Chess(s.nach).get(f);
  assert.ok(vor?.type==NAME[t]||nach?.type==NAME[t],c.id+' '+s.satz)}
 assert.ok(n>=20,'zu wenige Nennungen geprüft: '+n)});

test('Begründung an den 40 Stellungen: wie bei der Erzeugung, vollständig, pruefeBegruendung leer',()=>{
 for(const c of F){const B=RB[c.id],k=c.begruendung;
  assert.ok(B.fertig,c.id+': Werte fehlen');assert.equal(B.zug,c.loesung,c.id);
  assert.deepEqual({stufe:B.stufe,lage:B.lage.t,gleich:B.gleich?.z.length??0,folge:B.folge?.schritte.length??0,verlockend:B.verlockend.map(v=>v.san)},k,c.id);
  assert.deepEqual(Wl.pruefeBegruendung(B,bwert(c)),[],c.id)}});

test('Begründung: eigene Prädikate gegen Brett und gespeicherte Werte',()=>{
 for(const c of F){const B=RB[c.id],wo=c.id+': ',L=c.bwerte[Wl.epd(c.fen)],legal=new Chess(c.fen).moves({verbose:true});
  const u=m=>m.from+m.to+(m.promotion||''),cp=m=>L.find(l=>l[2]==u(m))?.[0],best=L[0][0],ich=cp(zug(c.fen,c.loesung));
  assert.equal(L.length,legal.length,wo+'alle Züge vor dem Zug gerechnet');
  // der Satz nennt immer den gespielten Zug und keinen anderen Zug am Anfang
  assert.ok(B.satz.startsWith(c.loesung+' '),wo+B.satz);assert.ok(B.text.includes(B.satz),wo);
  // gleich gut: genau die anderen Züge höchstens 50 cp hinter dem besten (ohne Matt), mit Namen
  if(Math.abs(best)<MATT){const g=legal.filter(m=>m.san!=c.loesung&&best-cp(m)<=50).map(m=>m.san).sort();
   assert.deepEqual([...(B.gleich?.z||[])].sort(),g,wo+'gleich gut')}
  // einziger Zug: zweitbester mindestens 150 schlechter oder Matt gegen kein Matt; dann Folge ab dem gespielten Zug
  const zweit=L[1]?.[0],ein=legal.length==1||L[0][2]==u(zug(c.fen,c.loesung))&&(best>=MATT&&!(zweit>=MATT)||best<MATT&&best-zweit>=150);
  assert.equal(!!B.folge,ein,wo+'Folge nur beim einzigen Zug');
  if(B.folge){assert.equal(B.folge.schritte[0].san,c.loesung,wo);assert.ok(B.folge.schritte.length<=5,wo)}
  // verlockend: auf den ersten Blick gewinnend (blick) oder der frühere Zug; mindestens 150 schlechter (bzw. kein Matt, wo
  // die Lösung matt setzt). Umgekehrt fehlt keiner: neben dem früheren Zug stehen so viele da, wie es gibt, höchstens zwei
  const nah=blick(c.fen),verliert=m=>{const x=cp(m);return best>=MATT?x<MATT:best-x>=150};
  for(const v of B.verlockend){const m=zug(c.fen,v.san);assert.notEqual(v.san,c.loesung,wo);
   assert.ok(nah(m)||v.san==c.falsch,wo+v.san+' ohne ersten Blick');
   assert.ok(verliert(m),wo+v.san+' '+cp(m));assert.equal(v.widerlegung.falsch,v.san,wo)}
  const kand=legal.filter(m=>m.san!=c.loesung&&m.san!=c.falsch&&nah(m)&&verliert(m));
  assert.equal(B.verlockend.filter(v=>!v.frueher).length,Math.min(kand.length,2),wo+'Auswahl: '+kand.map(m=>m.san));
  // der falsche Zug aus WL.2 verliert mindestens 150 und steht darum immer als früher gespielt da
  const f=B.verlockend.find(v=>v.san==c.falsch);assert.ok(f?.frueher,wo+'früher gespielter Zug fehlt');
  assert.ok(B.verlockend.length<=3,wo);assert.ok(B.verlockend.filter(v=>v.frueher).length==1,wo);
  // Lage: Drohzug nach einem Nullzug legal; Angriff schlägt eine eigene Figur, die weniger gedeckt oder mehr wert ist
  const n=c.fen.split(' ');n[1]=n[1]=='w'?'b':'w';n[3]='-';const N=n.join(' '),wn=c.bwerte[Wl.epd(N)];
  if(new Chess(c.fen).inCheck())assert.equal(B.lage.t,'schach',wo);
  else{assert.ok(wn,wo+'Nullzug gerechnet');const d=zug(N,wn[0][2]);
   if(['angriff','matt','umwandlung','drohung'].includes(B.lage.t)){assert.equal(d.san,B.lage.d,wo);
    if(B.lage.t=='angriff'){const g=new Chess(N);assert.ok(d.captured&&d.to==B.lage.z,wo);
     assert.ok(WERT[d.captured]>WERT[d.piece]||g.attackers(d.to,d.color).length>g.attackers(d.to,d.color=='w'?'b':'w').length,wo+'hängt nicht')}
    if(B.lage.t=='matt')assert.ok(d.san.endsWith('#'),wo);if(B.lage.t=='drohung')assert.ok(d.san.endsWith('+'),wo)}
   else assert.ok(['chance','ruhig'].includes(B.lage.t),wo+B.lage.t)}}});
