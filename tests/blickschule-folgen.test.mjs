// Form Z der Blickschule (BS.3): zwölf Folgen zum Zuschauen. Jeder Satz wird hier unabhängig vom Modul gegen das Brett
// gehalten: der Test baut den erwarteten Text aus dem Baustein und eigenen Wörtern neu und prüft jede Aussage mit chess.js
// oder den Werten aus blickschule-wert.json (nur gelesen, nichts neu gerechnet).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import {Chess} from '../chess.js';import {K,KLASSEN,SCHRITTE,FOLGEN,BAUSTEINE,folge,merkmale,aufgabe} from '../blickschule.js';

const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const A=J('blickschule.json').a,W=J('blickschule-wert.json').w,byId=Object.fromEntries(A.map(a=>[a.id,a]));

// ---------- eigene Hilfen (nicht aus dem Modul)
const U=m=>m.from+m.to+(m.promotion||'');
const ziehe=(fen,u)=>{try{return new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{return null}};
const passen=fen=>{const p=fen.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';return p.join(' ')};
const SAN_DE=s=>s.replace(/^O-O-O/,'0-0-0').replace(/^O-O/,'0-0').replace(/^[NBRQK]/,x=>({N:'S',B:'L',R:'T',Q:'D',K:'K'}[x])).replace(/=([NBRQ])/,(_,x)=>'='+{N:'S',B:'L',R:'T',Q:'D'}[x]);
const WERTIG={p:1,n:3,b:3,r:5,q:9,k:100};
const NOM={p:'Bauer',n:'Springer',b:'Läufer',r:'Turm',q:'Dame',k:'König'},AKK={...NOM,p:'Bauern'};
const akk=(pos,t,f)=>(t=='q'?pos+'e Dame':pos+'en '+AKK[t])+(f?' auf '+f:''),nom=(pos,t,f)=>(t=='q'?pos+'e Dame':pos+' '+NOM[t])+(f?' auf '+f:'');
const und=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' und '+L.at(-1),gross=s=>s[0].toUpperCase()+s.slice(1);
const rang=w=>Object.entries(w.z).sort((a,b)=>b[1][0]-a[1][0]),e=(w,i)=>rang(w)[i]?.[1][0];
const schachOderSchlag=m=>!!m&&(!!m.captured||/[+#]/.test(m.san));
const geschlagenAuf=m=>m.flags.includes('e')?m.to[0]+m.from[1]:m.to;
const feldXY=s=>[s.charCodeAt(0)-97,+s[1]-1],XY=(x,y)=>String.fromCharCode(97+x)+(y+1);
// Fesselung geometrisch: Langschrittler auf von, dazwischen frei, auf auf ein Stein, dazwischen frei, dahinter der König
// oder ein wertvollerer Stein (beide der anderen Farbe)
function fesselung(c,von,auf,hinter){const L=c.get(von),M=c.get(auf),H=c.get(hinter);if(!L||!M||!H||!'rbq'.includes(L.type))return false;
 if(M.color==L.color||H.color!=M.color||!(H.type=='k'||WERTIG[H.type]>WERTIG[M.type]))return false;
 const [x0,y0]=feldXY(von),[x1,y1]=feldXY(auf),[x2,y2]=feldXY(hinter),dx=Math.sign(x1-x0),dy=Math.sign(y1-y0);
 const gerade=dx==0||dy==0,schraeg=Math.abs(x1-x0)==Math.abs(y1-y0);if(!(gerade||schraeg)||(gerade&&L.type=='b')||(schraeg&&L.type=='r'))return false;
 const weg=[];for(let x=x0+dx,y=y0+dy;;x+=dx,y+=dy){if(x<0||x>7||y<0||y>7)return false;const s=XY(x,y);if(s==hinter)break;weg.push(s)}
 return weg.includes(auf)&&weg.filter(s=>c.get(s)).length==1}
// Schritt 4: verlockendster Fehler mit Schach oder Schlagzug als Antwort (kleinster Verlust gegen ref, dann UCI)
const verlockend=(fen,w,ref)=>Object.entries(w.z).filter(([u,v])=>ref-v[0]>=K.FEHLER_CP&&v.length>1&&schachOderSchlag(ziehe(ziehe(fen,u).after,v[1])))
 .sort((a,b)=>(ref-a[1][0])-(ref-b[1][0])||a[0].localeCompare(b[0]))[0]?.[0]??null;
// bester ruhiger Zug (weder Schach noch Schlagzug); -Infinity, wenn es keinen gibt
const ruhigBest=x=>Math.max(...Object.entries(x.w.z).filter(([u])=>!x.liste.includes(u)).map(([,v])=>v[0]));
function besserAlsRuhig(p,x,n){assert.ok(n==1?p.zuege.length==1:p.zuege.length>1);vorig(x,x.bild.saetze[1].b);
 const soll=x.liste.filter(u=>x.w.z[u][0]-ruhigBest(x)>=K.CHANCE_ABSTAND);assert.ok(ruhigBest(x)>-Infinity);
 assert.deepEqual([...p.zuege].sort(),[...soll].sort(),'deutlich besser als jeder ruhige Zug');
 return{zuege:und(p.zuege.map(u=>zugText(x.bild.fen,u,'besser_als_ruhig')))}}
const neuAngegriffen=(vor,nach,er,von,zu,s)=>{const v=vor.attackers(s,er).map(x=>x==von?zu:x);return nach.attackers(s,er).filter(x=>!v.includes(x))};

// ---------- Prüfer je Baustein: (p, ctx) -> [Platzhalterwerte] und Aussagen per assert
// ctx: {a, w, F (Folge), bild, i (Index des Satzes), c (Brett des Bildes), ich, er, vor, nach, m (sein Zug), chance}
const leer=p=>assert.deepEqual(p,{});
const zugText=(fen,u,msg)=>{const x=ziehe(fen,u);assert.ok(x,msg+': '+u+' geht nicht in '+fen);return SAN_DE(x.san)};
const vorig=(x,b)=>{const s=x.bild.saetze[x.i-1];assert.equal(s?.b,b,'vor '+x.bild.saetze[x.i].b+' steht '+b);return s};
const figur=(c,f,farbe)=>{const x=c.get(f);assert.ok(x&&x.color==farbe,f+': kein Stein der Farbe '+farbe);return x.type};
const P={
 start:(p,x)=>{leer(p);assert.equal(x.bild.s,0)},
 zurueck:(p,x)=>{leer(p);assert.equal(x.i,0);assert.equal(x.bild.fen,x.nach.fen())},
 er_spielt:(p,x)=>{assert.equal(x.bild.s,0);assert.equal(x.bild.fen,x.a.fen);assert.equal(p.zug,U(x.m));return{zug:SAN_DE(x.m.san)}},
 er_schlaegt:(p,x)=>{assert.equal(p.dein,geschlagenAuf(x.m));return{dein:akk('dein',figur(x.c,p.dein,x.ich),p.dein)}},
 er_schach:(p,x)=>{leer(p);assert.ok(/[+#]$/.test(x.m.san))},
 greift:(p,x)=>{assert.equal(p.sein,x.m.to);figur(x.c,p.sein,x.er);
  const soll=x.c.board().flat().filter(q=>q&&q.color==x.ich).map(q=>q.square).filter(s=>x.c.attackers(s,x.er).includes(x.m.to)&&!x.vor.attackers(s,x.er).includes(x.m.from)).sort();
  assert.deepEqual([...p.ziele].sort(),soll,'neu angegriffen von '+p.sein);
  return{Sein:gross(nom('sein',x.c.get(p.sein).type,p.sein)),ziele:und(p.ziele.map(f=>akk('dein',figur(x.c,f,x.ich),f)))}},
 offen:(p,x)=>{assert.notEqual(p.sein,x.m.to);assert.equal(x.vor.get(p.sein)?.type,figur(x.c,p.sein,x.er),'nicht gezogen');
  for(const f of p.ziele){figur(x.c,f,x.ich);assert.ok(x.c.attackers(f,x.er).includes(p.sein)&&!x.vor.attackers(f,x.er).includes(p.sein),p.sein+' greift '+f+' neu an')}
  return{sein:nom('sein',x.c.get(p.sein).type,p.sein),ziele:und(p.ziele.map(f=>akk('dein',x.c.get(f).type,f)))}},
 fesselt:(p,x)=>{assert.ok(fesselung(x.c,p.sein,p.dein,p.hinter),'Fesselung '+JSON.stringify(p));
  const v0=p.sein==x.m.to?x.m.from:p.sein;assert.ok(!fesselung(x.vor,v0,p.dein,p.hinter),'Fesselung war schon da');
  const h=x.c.get(p.hinter).type;return{Sein:gross(nom('sein',x.c.get(p.sein).type,p.sein)),dein:akk('dein',x.c.get(p.dein).type,p.dein),hinter:akk('dein',h,h=='k'?null:p.hinter)}},
 ungedeckt:(p,x)=>{const t=figur(x.c,p.sein,x.er);assert.notEqual(t,'k');assert.notEqual(p.sein,x.m.to);
  assert.ok(x.vor.attackers(p.sein,x.er).length>0,'vorher gedeckt');assert.equal(x.c.attackers(p.sein,x.er).length,0,'jetzt ungedeckt');return{Seinen:gross(akk('sein',t,p.sein))}},
 du_greifst:(p,x)=>{assert.equal(vorig(x,'ungedeckt').p.sein,p.sein);assert.ok(x.c.attackers(p.sein,x.ich).length>0);return{ihn:x.c.get(p.sein).type=='q'?'sie':'ihn'}},
 nichts_neu:(p,x)=>{leer(p);for(const q of x.c.board().flat().filter(q=>q&&q.color==x.ich))assert.deepEqual(neuAngegriffen(x.vor,x.c,x.er,x.m.from,x.m.to,q.square),[],q.square+' neu angegriffen');
  for(const l of x.c.board().flat().filter(q=>q&&q.color==x.er&&'rbq'.includes(q.type)))for(const m of x.c.board().flat().filter(q=>q&&q.color==x.ich))for(const h of x.c.board().flat().filter(q=>q&&q.color==x.ich))
   if(fesselung(x.c,l.square,m.square,h.square))assert.ok(fesselung(x.vor,l.square==x.m.to?x.m.from:l.square,m.square,h.square),'neue Fesselung')},
 im_schach:(p,x)=>{leer(p);assert.ok(x.c.isCheck()&&x.c.turn()==x.ich)},
 schach_abwehren:(p,x)=>{leer(p);vorig(x,'im_schach')},
 droht:(p,x)=>{assert.ok(!x.c.isCheck());assert.notEqual(x.a.k,'chance');assert.ok(x.w.fz>=K.DROHT_CP);assert.equal(p.zug,x.w.dz[0]);return{zug:zugText(passen(x.bild.fen),p.zug,'droht')}},
 droht_schlag:(p,x)=>{const m=ziehe(passen(x.bild.fen),vorig(x,'droht').p.zug);assert.ok(m.captured);assert.equal(p.dein,geschlagenAuf(m));return{dein:akk('dein',figur(x.c,p.dein,x.ich),p.dein)}},
 droht_schach:(p,x)=>{leer(p);const d=x.bild.saetze.find(s=>s.b=='droht');assert.ok(ziehe(passen(x.bild.fen),d.p.zug).san.endsWith('+'))},
 droht_matt:(p,x)=>{leer(p);const d=x.bild.saetze.find(s=>s.b=='droht');assert.ok(ziehe(passen(x.bild.fen),d.p.zug).san.endsWith('#'))},
 kosten:(p,x)=>{assert.ok(x.w.fz<K.MATT_CP);assert.equal(p.n,Math.round(x.w.fz/100));assert.ok(p.n>=2);return{n:String(p.n)}},
 kosten_matt:(p,x)=>{leer(p);assert.ok(x.w.fz>=K.MATT_CP)},
 nichts_droht:(p,x)=>{leer(p);assert.ok(!x.c.isCheck());if(x.a.k=='chance')assert.ok(x.w.fz-(e(x.w,0)-e(x.w,1))<K.RUHIG_FREI);else assert.ok(x.w.fz<K.DROHT_CP)},
 liste_keine:(p,x)=>{leer(p);assert.equal(x.liste.length,0)},
 liste_eins:(p,x)=>{assert.deepEqual(p.zuege,x.liste);return{zuege:zugText(x.bild.fen,p.zuege[0],'liste')}},
 liste:(p,x)=>{assert.equal(p.n,x.liste.length);assert.deepEqual([...p.zuege].sort(),[...x.liste].sort());assert.ok(p.n>=2&&p.n<=6);return{n:String(p.n),zuege:und(p.zuege.map(u=>zugText(x.bild.fen,u,'liste')))}},
 liste_viele:(p,x)=>{assert.equal(p.n,x.liste.length);assert.ok(p.n>6);return{n:String(p.n)}},
 chance:(p,x)=>{assert.equal(p.zug,x.best);assert.ok(schachOderSchlag(ziehe(x.bild.fen,p.zug)));assert.ok(e(x.w,0)-e(x.w,1)>=K.CHANCE_ABSTAND);return{zug:zugText(x.bild.fen,p.zug,'chance')}},
 chance_still:(p,x)=>{assert.equal(p.zug,x.best);assert.ok(!schachOderSchlag(ziehe(x.bild.fen,p.zug)));assert.ok(x.w.st>=K.STILL_CP&&e(x.w,0)-e(x.w,1)>=K.CHANCE_ABSTAND);return{zug:zugText(x.bild.fen,p.zug,'still')}},
 vorsprung:(p,x)=>{const d=e(x.w,0)-e(x.w,1);assert.ok(e(x.w,1)>-K.MATT_CP);assert.equal(p.n,Math.round(d/100));assert.ok(p.n>=2);return{n:String(p.n)}},
 vorsprung_matt:(p,x)=>{leer(p);assert.ok(e(x.w,1)<=-K.MATT_CP)},
 still_droht:(p,x)=>{vorig(x,'vorsprung');assert.ok(x.w.st<K.MATT_CP);assert.equal(p.n,Math.round(x.w.st/100));assert.ok(p.n>=2);return{n:String(p.n)}},
 still_matt:(p,x)=>{leer(p);assert.ok(x.w.st>=K.MATT_CP)},
 keine_chance:(p,x)=>{leer(p);assert.ok(x.liste.length>0);const m=ziehe(x.bild.fen,x.best),gap=e(x.w,0)-e(x.w,1);
  assert.ok(gap<K.CHANCE_ABSTAND||!(schachOderSchlag(m)||x.w.st>=K.STILL_CP),'es gibt eine Chance');
  assert.ok(Math.max(...x.liste.map(u=>x.w.z[u][0]))-ruhigBest(x)<K.CHANCE_ABSTAND,'ein Schach oder Schlagzug ist deutlich besser als jeder ruhige Zug')},
 besser_als_ruhig_eins:(p,x)=>besserAlsRuhig(p,x,1),besser_als_ruhig:(p,x)=>besserAlsRuhig(p,x,2),
 angenommen:(p,x)=>{const v=x.w.z[p.zug]?.[0];assert.ok(v!=null&&ziehe(x.bild.fen,p.zug));assert.ok(x.ref-v>=K.FEHLER_CP,'kein Fehler');assert.equal(p.zug,verlockend(x.bild.fen,x.w,x.ref),'Regel für den geprüften Zug');return{zug:zugText(x.bild.fen,p.zug,'angenommen')}},
 antwort:(p,x)=>{const k=x.kand;assert.equal(x.bild.zug,k);assert.equal(x.bild.fen,ziehe(x.nach.fen(),k).after);assert.equal(p.zug,x.w.z[k][1]);
  assert.ok(schachOderSchlag(ziehe(x.bild.fen,p.zug)),'Widerlegung ist Schach oder Schlagzug');return{zug:zugText(x.bild.fen,p.zug,'antwort')}},
 antwort_schlag:(p,x)=>{const m=ziehe(x.bild.fen,vorig(x,'antwort').p.zug);assert.equal(p.dein,geschlagenAuf(m));return{dein:akk('dein',figur(x.c,p.dein,x.ich),p.dein)}},
 antwort_schach:(p,x)=>{leer(p);assert.ok(ziehe(x.bild.fen,x.bild.saetze[0].p.zug).san.endsWith('+'))},
 antwort_matt:(p,x)=>{leer(p);assert.ok(ziehe(x.bild.fen,x.bild.saetze[0].p.zug).san.endsWith('#'))},
 verlust:(p,x)=>{const v=x.w.z[x.kand][0];assert.ok(v>-K.MATT_CP);assert.equal(p.n,Math.round((x.ref-v)/100));assert.ok(p.n>=2);return{n:String(p.n)}},
 verlust_matt:(p,x)=>{leer(p);assert.ok(x.w.z[x.kand][0]<=-K.MATT_CP)},
 besser:(p,x)=>{vorig(x,'zurueck');assert.equal(p.zug,x.best);return{zug:zugText(x.bild.fen,p.zug,'besser')}},
 spiel:(p,x)=>{assert.equal(x.kand,null);assert.equal(verlockend(x.bild.fen,x.w,x.ref),null);assert.equal(p.zug,x.best);return{zug:zugText(x.bild.fen,p.zug,'spiel')}},
 sicher:(p,x)=>{leer(p);const b=x.bild.saetze[x.i-1];assert.ok(['besser','spiel'].includes(b.b));assert.equal(x.w.z[b.p.zug][0],e(x.w,0));
  assert.ok(new Chess(ziehe(x.bild.fen,b.p.zug).after).moves({verbose:true}).some(schachOderSchlag),'er hat gar kein Schach und keinen Schlagzug')},
 sicher_nichts:(p,x)=>{leer(p);const b=x.bild.saetze[x.i-1];assert.ok(['besser','spiel'].includes(b.b));
  assert.ok(!new Chess(ziehe(x.bild.fen,b.p.zug).after).moves({verbose:true}).some(schachOderSchlag),'er hat Schach oder Schlagzug')}
};
SCHRITTE.forEach(s=>P['f'+s.n]=(p,x)=>{leer(p);assert.equal(x.bild.s,s.n);assert.equal(x.i,0)});

// Eine Folge vollständig prüfen
function pruefe(a){const w=W[a.id],F=folge(a,w),vor=new Chess(a.fen),er=vor.turn(),ich=er=='w'?'b':'w',m=new Chess(a.fen).move(a.zug),nach=new Chess(m.after);
 const best=rang(w)[0][0],ref=e(w,a.k=='chance'?1:0),liste=nach.moves({verbose:true}).filter(schachOderSchlag).map(U).sort();
 assert.equal(F.id,a.id);assert.equal(F.k,a.k);
 const s=F.bilder.map(b=>b.s);assert.deepEqual(s.slice(0,5),[0,1,2,3,4]);assert.ok(s.length==5||s.length==7&&s[5]==4&&s[6]==4,'Schritte '+s);
 const kand=F.bilder.length==7?F.bilder[4].saetze.find(x=>x.b=='angenommen').p.zug:null;
 let fen=null,n=0;
 for(const bild of F.bilder){
  // Brett: zug führt vom vorigen Bild hierher; ohne zug bleibt die Stellung, außer beim Zurücknehmen
  if(bild.zug)assert.equal(ziehe(fen,bild.zug)?.after,bild.fen,'Zug '+bild.zug);else if(fen&&bild.fen!=fen)assert.equal(bild.saetze[0].b,'zurueck');
  fen=bild.fen;const c=new Chess(bild.fen);
  for(const [i,st] of bild.saetze.entries()){n++;const T=BAUSTEINE[st.b];assert.ok(T!=null,'Satz ohne Baustein: '+st.t);assert.ok(P[st.b],'kein Prüfer für '+st.b);
   const werte=P[st.b](st.p,{a,w,F,bild,i,c,ich,er,vor,nach,m,best,ref,liste,kand})||{};
   const soll=T.replace(/\{(\w+)\}/g,(_,k)=>{assert.ok(k in werte,st.b+': Platzhalter '+k+' ungeprüft');return werte[k]});
   assert.equal(st.t,soll,a.id+' Bild '+bild.s+' '+st.b)}
  // Pfeile aus den geprüften Sätzen
  const pf=[];for(const st of bild.saetze){const p=st.p;
   if(st.b=='er_spielt')pf.push(p.zug.slice(0,4)+'r');
   if(st.b=='greift')pf.push(...p.ziele.map(f=>p.sein+f+'r'));if(st.b=='offen')pf.push(...p.ziele.map(f=>p.sein+f+'r'));
   if(st.b=='fesselt')pf.push(p.sein+p.hinter+'r');if(st.b=='ungedeckt')pf.push(...c.attackers(p.sein,ich).map(v=>v+p.sein));
   if(st.b=='im_schach'){const k=c.findPiece({type:'k',color:ich})[0];pf.push(...c.attackers(k,er).map(v=>v+k+'r'))}
   if(st.b=='droht')pf.push(p.zug+'r');if(['chance','chance_still','angenommen','besser','spiel'].includes(st.b))pf.push(p.zug);if(st.b=='antwort')pf.push(p.zug+'r')}
  assert.deepEqual([...bild.pfeile].sort(),[...new Set(pf)].sort(),a.id+' Pfeile Bild '+bild.s);
  for(const x of bild.pfeile)assert.match(x,/^[a-h][1-8][a-h][1-8][qrbn]?r?$/)}
 return{F,n}}

test('zwölf Folgen, vier je Klasse, feste ids aus blickschule.json',()=>{
 assert.deepEqual(Object.keys(FOLGEN),KLASSEN);const ids=Object.values(FOLGEN).flat();assert.equal(new Set(ids).size,12);
 for(const k of KLASSEN){assert.equal(FOLGEN[k].length,4);for(const id of FOLGEN[k]){assert.ok(byId[id],id+' fehlt in blickschule.json');assert.equal(byId[id].k,k)}
  // Auswahlregel: alle drei Bänder je Klasse, Schritt 1 mit mindestens einem Feld
  assert.deepEqual([...new Set(FOLGEN[k].map(id=>merkmale(byId[id]).band))].sort(),[1,2,3],k+': Bänder');
  for(const id of FOLGEN[k])assert.ok(aufgabe(byId[id],W[id]).schritte[1].felder.length>0,id+': Schritt 1 ohne Feld')}
 assert.deepEqual(new Set(FOLGEN.chance.map(id=>aufgabe(byId[id],W[id]).schritte[3].chance.art)),new Set(['schach','schlag','drohung']));
 assert.ok(FOLGEN.drohung.some(id=>new Chess(aufgabe(byId[id],W[id]).fen).isCheck()),'drohung einmal im Schach')});

test('jeder Satz der zwölf Folgen aus einem Baustein und gegen das Brett geprüft; Pfeile aus den Sätzen',()=>{
 let n=0;for(const id of Object.values(FOLGEN).flat()){const r=pruefe(byId[id]);n+=r.n;
  assert.ok(r.F.bilder.length==7,id+': Schritt 4 zeigt eine Widerlegung');
  assert.ok(!r.F.bilder.some(b=>b.saetze.some(s=>/_matt$/.test(s.b)&&!['droht_matt','antwort_matt','still_matt'].includes(s.b))),id+': keine Mattwerte statt Zahlen')}
 assert.ok(n>=12*15,'Sätze '+n)});

test('Klassen zeigen ihre Bedingung: drohung mit Drohung, chance mit Chance und ohne Drohung, ruhig ohne beides',()=>{
 for(const id of Object.values(FOLGEN).flat()){const a=byId[id],F=folge(a,W[id]),b=s=>F.bilder.find(x=>x.s==s).saetze.map(x=>x.b);
  if(a.k=='drohung')assert.ok(b(2).includes('droht')||b(2).includes('im_schach'),id);
  if(a.k=='chance')assert.ok(b(2).includes('nichts_droht')&&(b(3).includes('chance')||b(3).includes('chance_still')),id);
  if(a.k=='ruhig')assert.ok(b(2).includes('nichts_droht')&&!b(3).includes('chance')&&!b(3).includes('chance_still'),id)}});

test('alle 90 Aufgaben ergeben eine Folge, deren Sätze die Prüfung bestehen',()=>{let n=0;for(const a of A){pruefe(a);n++}assert.equal(n,A.length)});

test('jeder Baustein hat einen Prüfer, jeder Platzhalter einen Wert; Bausteine bis auf Mattfälle in Gebrauch',()=>{
 for(const b of Object.keys(BAUSTEINE))assert.ok(P[b],'kein Prüfer für '+b);
 const benutzt=new Set(A.flatMap(a=>folge(a,W[a.id]).bilder.flatMap(x=>x.saetze.map(s=>s.b))));
 const frei=Object.keys(BAUSTEINE).filter(b=>!benutzt.has(b));assert.ok(frei.every(b=>/matt|liste_viele|schach_abwehren|im_schach|_eins$/.test(b)),'nie benutzt: '+frei)});
