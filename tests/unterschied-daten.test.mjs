// RU.2: Gründe je Stellung (unterschied.json) gegen Brett und eingefrorene Engine-Werte (unterschied-wert.json). Rechnet nichts neu.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as U from '../unterschied.js';import * as Wl from '../widerlegung.js';
import {de} from '../explain.js';import {NAMEN} from '../warum.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const R=lies('repertoire.json'),D=lies('unterschied.json'),W=lies('unterschied-wert.json').w,BEGL=lies('begleiter.json');
const G=U.GRUND,norm=s=>String(s).replace(/[+#!?]/g,''),BAEUME=['weiss','schwarz'].map(f=>Bm.baum(R,f));
const nach=(fen,zt)=>Wl.zug(fen,zt);
const wert=fen=>{const x=W[U.epd(fen)];assert.ok(x,'kein Wert: '+fen);assert.ok(x[1]>=G.TIEFE||x[1]==0&&new Chess(fen).isGameOver(),'Tiefe '+x[1]+' in '+fen);return x};
const satzOk=(t,wo)=>{assert.equal(typeof t,'string',wo);assert.ok(t.length<=G.SATZ_MAX,wo+': über '+G.SATZ_MAX+' Zeichen: '+t);assert.doesNotMatch(t,NAMEN,wo+': Person: '+t);
 assert.doesNotMatch(t,/\{\w+\}|undefined|null/,wo+': Platzhalter: '+t)};

test('RU.2 jede Stellung mit eigenem Zug hat einen Eintrag, der zum Baum passt',()=>{
 for(const B of BAEUME){const S=U.stellungen(B),E=D[B.farbe];assert.equal(Object.keys(E).length,S.liste.length,B.farbe);
  for(const a of S.liste){const e=E[U.epd(a.fen)];assert.ok(e,a.id);assert.equal(e.z,a.zt,a.id+': eigener Zug');
   const v=U.verwandte(B,a.id);assert.deepEqual((e.r||[]).map(r=>r[0]),v.map(x=>S.ix.get(x.id).zt),a.id+': Verwandte')}}});

test('RU.2 Merkmal: Baustein stimmt am Brett, verrät den Zug nicht, vorhandene Texte (Karte, Notiz, begleiter.json) unverändert',()=>{let n=0;
 for(const B of BAEUME){const S=U.stellungen(B);
  for(const a of S.liste){const e=D[B.farbe][U.epd(a.fen)];if(!e.m)continue;n++;const k=U.kontext(B,a.id);
   assert.ok(U.PRUEF_M[e.m.t]?.(k,e.m),a.id+': Merkmal stimmt nicht: '+JSON.stringify(e.m));
   // vorhandene Texte: genau ein Satz der Quelle, unverändert
   if(e.m.t=='begleiter')assert.ok(U.saetze(BEGL.e[U.epd(a.fen)]?.gegnerplan).includes(e.m.text),a.id);
   if(e.m.t=='text'){const q=e.m.q=='notiz'?[B.K[a.id].no?.p]:B.muster.filter(c=>Bm.finde(B,c.pfad.split(' '))==a.id).flatMap(c=>[c.x,c.f]);
    assert.ok(q.flatMap(U.saetze).includes(e.m.text),a.id+': Text nicht aus der Quelle: '+e.m.text)}
   const t=U.merkmalSatz(k,e.m);satzOk(t,a.id+' Merkmal');
   for(const x of[t,de(t)])for(const verboten of[norm(a.zug),de(norm(a.zug)),a.zt.slice(2,4)])assert.ok(!x.includes(verboten),a.id+': Merkmal verrät '+verboten+': '+t)}}
 assert.ok(n>=2300,'zu wenige Merkmale: '+n)});

test('RU.2 jetzt: jeder Baustein stimmt am Brett, höchstens zwei Sätze',()=>{let n=0;
 for(const B of BAEUME){const S=U.stellungen(B);
  for(const a of S.liste){const e=D[B.farbe][U.epd(a.fen)];if(!e.j)continue;n++;const k=U.kontext(B,a.id);assert.ok(e.j.length<=G.JETZT_MAX,a.id);
   for(const b of e.j){assert.ok(U.pruefeJ(k,b),a.id+': Baustein stimmt nicht: '+JSON.stringify(b));satzOk(U.jetztSatz(k,b),a.id+' jetzt')}}}
 assert.ok(n>=2200,'zu wenige jetzt: '+n)});

// Folge: jeder Zug spielbar und der beste Zug der eingefrorenen Werte an seiner Stellung
function folgeOk(fen,zt,f,wo){const m=nach(fen,zt),L=f.split(' ');assert.ok(L.length<=Wl.K.FOLGE_MAX,wo+': Folge zu lang');const c=new Chess(m.after);
 for(const u of L){const x=wert(c.fen());assert.equal(x[2],u,wo+': nicht der beste Zug der Werte');assert.ok(c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),wo+': nicht spielbar')}
 assert.ok(U.folgeSan(fen,zt,L)?.length==L.length,wo)}
// Grund g für den fremden Zug zt in Stellung s (vorbereitet) gegen die Werte
// `ok` steht in der SAN der Stellung s: der Zug wird so verglichen, wie er dort heißt
function grundOk(s,zt,g,wo){const m=nach(s.fen,zt),vr=wert(nach(s.fen,s.zt).after),vz=wert(m.after),cp=vz[0]-vr[0];
 if(cp<G.AUCH_CP||s.ok.includes(norm(m.san)))return assert.equal(g,'a',wo+': geht auch ('+cp+' cp)');
 assert.ok(Array.isArray(g)&&g[0]==cp,wo+': Verlust '+JSON.stringify(g)+' statt '+cp);if(g[1])folgeOk(s.fen,zt,g[1],wo)}

test('RU.2 dortHier und hierDort: Verlust aus den Werten (Tiefe ≥ 18), „geht auch“ unter 30 cp oder in ok, jede Folge spielbar',()=>{const z={a:0,k:0,f:0,n:0};
 for(const B of BAEUME){const S=U.stellungen(B);
  for(const a of S.liste){const e=D[B.farbe][U.epd(a.fen)],v=U.verwandte(B,a.id);
   (e.r||[]).forEach(([zt,x,y],i)=>{const d=S.ix.get(v[i].id),wo=a.id+'→'+v[i].id;
    // die schnelle Legalitätsprüfung in verwandte() stimmt mit chess.js überein
    assert.equal(v[i].legalHier,!!nach(a.fen,d.zt),wo+': legalHier');assert.equal(v[i].legalDort,!!nach(d.fen,a.zt),wo+': legalDort');
    if(v[i].legalHier){grundOk(a,d.zt,x,wo+' dortHier');z[x=='a'?'a':'k']++;if(x[1])z.f++}else assert.equal(x,null,wo);
    if(v[i].legalDort){grundOk(d,a.zt,y,wo+' hierDort');z[y=='a'?'a':'k']++;if(y[1])z.f++}
    else{z.n++;assert.equal(y[0],'n',wo);assert.ok(!nach(d.fen,a.zt),wo+': Zug ist dort doch spielbar');assert.ok(U.pruefeNicht(d.fen,a.zt,new Chess(a.fen).get(a.zt.slice(0,2)).type,y[1]),wo+': Grund stimmt nicht')}})}}
 assert.ok(z.a>500&&z.k>500&&z.f>300&&z.n>100,JSON.stringify(z))});

test('RU.2 Folgen: widerlegung.js baut aus den eingefrorenen Werten dieselben Folgen (Stichprobe)',async()=>{
 const rechne=fen=>{const x=W[U.epd(fen)];return x&&x[1]>0?[{cp:x[0],depth:x[1],pv:x.slice(2)}]:[]},P=[];
 for(const B of BAEUME){const S=U.stellungen(B);for(const a of S.liste)for(const [zt,x] of D[B.farbe][U.epd(a.fen)].r||[])if(x?.[1])P.push([a.fen,zt,x[1]])}
 const probe=P.filter((_,i)=>i%Math.max(1,Math.floor(P.length/60))==0);assert.ok(probe.length>=40);
 for(const [fen,zt,f] of probe){const m=nach(fen,zt),F=await Wl.folge(m.after,rechne,{w0:Wl.lies(m.after,rechne(m.after))});
  assert.equal(F.schritte.map(s=>s.uci).join(' '),f,fen+' '+zt);for(const s of F.schritte)satzOk(s.satz,'Folge')}});

test('RU.2 gruende(): alle Sätze über den ganzen Baum kurz, ohne Person, ohne Platzhalter',()=>{let n=0;
 for(const B of BAEUME){const S=U.stellungen(B);
  for(const a of S.liste){const g=U.gruende(D,B,a.id);assert.ok(g,a.id);
   for(const t of[g.merkmal,...g.jetzt].filter(Boolean)){satzOk(t,a.id);n++}
   for(const v of g.verwandte)for(const h of[v.dortHier,v.hierDort].filter(Boolean)){assert.ok(h.saetze.length>=1);for(const t of h.saetze){satzOk(t,a.id+'→'+v.id);n++}}}}
 assert.ok(n>15000,'zu wenige Sätze: '+n)});

test('RU.2 gruende(): Pflichtfall Springer e5 und f4',()=>{const B=BAEUME[0],id=Bm.finde(B,'d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 Qe7'.split(' ')),g=U.gruende(D,B,id);
 assert.ok(g.merkmal&&!/e5|Ne5|Se5/.test(g.merkmal),g.merkmal);assert.ok(g.jetzt.length>=1);
 assert.ok(g.verwandte.some(v=>v.dortHier),'mindestens eine Verwandte mit Grund hier');
 // passt die Datei nicht zur Stellung, gibt es keine Gründe (nichts wird geraten)
 assert.equal(U.gruende({weiss:{}},B,id),null)});

test('RU.2 Größe: unterschied.json bleibt klein genug für die App',()=>{assert.ok(fs.statSync(new URL('../unterschied.json',import.meta.url)).size<1.2e6)});
