import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Bg from '../begleiter.js';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const R=lies('repertoire.json'),D=lies('begleiter.json'),W=lies('begleiter-wert.json'),NOT=lies('tools/begleiter-notizen.json');
const BW=Bm.baum(R,'weiss'),P=Bm.positionen(BW),G=Bg.begleiter(BW,D),K=Bg.KONST;
const fenNach=s=>{const c=new Chess;for(const x of s.split(' '))c.move(x);return c.fen()};
const nach=(fen,san)=>{const c=new Chess(fen);c.move(san);return c.fen()};
// Einträge mit x: Vorgänger sind Kanten ohne Ziel aus Gegnerknoten der Region (Halbzug < BIS), die zu dieser EPD führen
const xVorg=new Map;for(const id of G.region){const nd=BW.K[id],p=P.get(id);if(!nd.g||p.ply>=K.BIS)continue;
 for(const k of nd.g)if(!k.n){const c=new Chess(p.fen),m=c.move(k.m),E=Bg.epd(c.fen());if(!xVorg.has(E))xVorg.set(E,[]);xVorg.get(E).push({q:id,san:m.san,a:k.a||0})}}
for(const v of xVorg.values())v.sort((x,y)=>P.get(x.q).ply-P.get(y.q).ply||P.get(x.q).pfad.join(' ').localeCompare(P.get(y.q).pfad.join(' ')));
const fenK=k=>k+' 0 1',pfad=(k,r)=>r.x?P.get(xVorg.get(k)[0].q).pfad.join(' ')+' '+xVorg.get(k)[0].san:P.get(r.id).pfad.join(' ');
const wertVon=(w,san)=>w.l.find(x=>x[0]==san)||w.c?.find(x=>x[0]==san)||(w.z?.[0]==san?w.z:null);
// Kandidaten eines Eintrags mit x (unabhängig vom Werkzeug nachgebaut): Baumzug der Geschwisterstellungen nach Anteil, dann Baumzug und
// ok-Züge der Elternstellung, soweit legal
function kandidaten(k){const o=[];for(const {q} of xVorg.get(k)){
  const g=BW.K[q].g.filter(x=>x.n&&BW.K[x.n].e).sort((a,b)=>(b.a||0)-(a.a||0)).map(x=>[BW.K[x.n].e.m,'geschwister']);
  const el=Object.values(BW.K).filter(n=>n.e?.n==q).flatMap(n=>[n.e.m,...(n.e.ok||[])].map(m=>[m,'eltern']));
  for(const [m,qu] of [...g,...el]){let s=null;try{s=new Chess(fenK(k)).move(m).san}catch{}if(s&&!o.some(c=>c[0]==s))o.push([s,qu])}}
 return o}

test('Bausteine: von Hand geprüfte Stellungen',()=>{
 const f=fenNach('d4 d5 Bf4 c5 e3');
 assert.deepEqual(Bg.bausteine(f,'Qb6'),[{t:'a',f:'b6',z:'b2'}],'…Db6 greift b2 an, d4 ist gedeckt');
 assert.deepEqual(Bg.bausteine(f,'cxd4'),[{t:'o',l:'c'}],'…cxd4 öffnet die c-Linie');
 assert.ok(Bg.bausteine(f,'e6').some(b=>b.t=='f'&&b.f=='f8'),'…e6 gibt den Läufer f8 frei');
 assert.ok(Bg.bausteine(f,'a6',['b5']).some(b=>b.t=='v'&&b.z=='b5'),'…a6 bereitet …b5 vor');
 assert.ok(!Bg.bausteine(f,'a6').some(b=>b.t=='v'),'ohne Kandidat kein …b5');
 const g=fenNach('d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2');
 assert.ok(Bg.bausteine(g,'Nh5').some(b=>b.t=='a'&&b.f=='h5'&&b.z=='f4'),'…Sh5 greift den Läufer f4 an');
 assert.ok(Bg.bausteine(g,'Be7').some(b=>b.t=='v'&&b.z=='O-O'),'…Le7 bereitet die Rochade vor');
 // Gegenproben: falsche Bausteine stimmen nicht
 assert.equal(Bg.pruefe(f,'Qb6',{t:'a',f:'b6',z:'d4'}),false,'d4 liegt hinter dem eigenen Bauern c5');
 assert.equal(Bg.pruefe(f,'Qb6',{t:'o',l:'b'}),false);assert.equal(Bg.pruefe(f,'e6',{t:'f',f:'c8'}),false);
 assert.equal(Bg.pruefe(f,'Qb6',{t:'a',f:'b6',z:'b2'}),true);
 assert.deepEqual(Bg.bausteine(f,'Nh6'),[],'…Sh6 greift nichts an und gibt nichts frei');assert.deepEqual(Bg.bausteine(f,'Qxh1'),[],'illegaler Zug');
 // Bauer gegen Bauer bei gleicher Deckung ist kein Angriff
 assert.ok(!Bg.bausteine(fenNach('d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2'),'cxd4').some(b=>b.t=='a'&&b.z=='c3'));
 assert.equal(Bg.nullzug(fenNach('e4 e5 Qh5 Nc6 Qxf7')),null,'im Schach kein Freizug');
 assert.equal(Bg.nullzug(fenNach('d4 d5')).split(' ')[1],'b')});

test('begleiter.json: unter 150 kB, Schlüssel = EPD eigener Stellungen der Region bis Halbzug 16',()=>{
 assert.ok(fs.statSync(new URL('../begleiter.json',import.meta.url)).size<K.GROESSE_MAX);
 assert.equal(D.aufbau,'london-c5');const keys=Object.keys(D.e);assert.ok(keys.length>=80,'zu wenige Einträge: '+keys.length);
 let nx=0;for(const k of keys){const id=G.idx.get(k),r=D.e[k];
  if(r.x){nx++;assert.equal(r.x,1);assert.equal(id,undefined,'x, aber im Baum: '+k);assert.equal(r.id,undefined);assert.equal(k.split(' ')[1],'w');
   assert.ok(['geschwister','eltern','stockfish'].includes(r.q),'Quelle fehlt: '+k);const v=xVorg.get(k);assert.ok(v,'x ohne Kante ohne Ziel: '+k);
   for(const {q} of v)assert.ok(r.ply==P.get(q).ply+1&&r.ply<=K.BIS);assert.ok(v.some(o=>o.a>=K.ANTEIL_MIN),'x ohne Gegnerzug ab 5 %: '+k);continue}
  assert.equal(r.q,undefined);assert.ok(id!=null&&G.region.has(id),'nicht in der Region: '+k);
  assert.equal(k.split(' ')[1],'w');assert.equal(r.id,id);assert.ok(r.ply<=K.BIS&&r.ply==P.get(id).ply);assert.equal(Bg.epd(P.get(id).fen),k)}
 // jede eigene Stellung der Region hat einen Eintrag
 for(const id of G.region){const p=P.get(id);if(BW.K[id].e&&p.ply<=K.BIS)assert.ok(D.e[Bg.epd(p.fen)],'ohne Eintrag: '+p.pfad.join(' '))}
 assert.ok(nx>=50,'zu wenige Einträge mit x: '+nx)});

test('Jeder Gegnerzug ab 5 % führt zu einem Eintrag (im Baum oder x); Deckung je Gegnerentscheidung mindestens 90 %',()=>{
 let n=0,o=0;for(const id of G.region){const nd=BW.K[id],p=P.get(id);if(!nd.g||p.ply>=K.BIS)continue;
  for(const k of nd.g)if((k.a||0)>=K.ANTEIL_MIN){n++;if(!k.n)o++;assert.ok(D.e[Bg.epd(nach(p.fen,k.m))],p.pfad.join(' ')+' '+k.m)}}
 assert.ok(n>=100&&o>=50,n+' '+o);assert.ok(D.deckung.zuege>=K.DECKUNG_MIN&&D.deckung.zuege<=1,'Deckung je Entscheidung: '+D.deckung.zuege);
 assert.ok(D.deckung.partien>0&&D.deckung.partien<=D.deckung.zuege)});

test('Zug, Linie und Vorgänger: spielbar, aus dem Baum, ueblich wie im Modul',()=>{
 for(const [k,r] of Object.entries(D.e)){const fen=fenK(k),c=new Chess(fen);
  assert.equal(r.zug,r.linie[0]);assert.ok(r.linie.length%2==1&&r.linie.length<=2*K.LINIE_EIGENE-1,k);
  for(const s of r.linie)assert.equal(c.move(s).san,s,'Linie nicht spielbar: '+r.linie.join(' '));
  if(r.x){// Zug: erster Kandidat höchstens MAX_VERLUST hinter dem besten (Tiefe 20), sonst der beste; Linie = Anfang der Hauptvariante
   const w=W[k],pf=pfad(k,r),best=w.l[0][1],ka=kandidaten(k);assert.ok(w.t>=K.TIEFE_AUSSERHALB,'zu flach: '+pf);
   const verl=s=>{const v=wertVon(w,s);assert.ok(v,'Kandidat ohne Wert: '+pf+' '+s);return best-v[1]};
   const i=ka.findIndex(([s])=>verl(s)<=K.MAX_VERLUST);
   if(i<0)assert.deepEqual([r.zug,r.q],[w.l[0][0],'stockfish'],pf);else assert.deepEqual([r.zug,r.q],ka[i],pf);
   const pv=wertVon(w,r.zug)[2];assert.deepEqual(r.linie,pv.slice(0,r.linie.length),'Linie ≠ Hauptvariante: '+pf);assert.ok(r.linie.length>=pv.length-1);
   assert.deepEqual(Object.keys(r.k).sort(),[...new Set(xVorg.get(k).map(o=>o.san))].sort(),pf);
   for(const {q,san} of xVorg.get(k)){const u=Bg.ueblich(BW.K[q]);assert.deepEqual(r.k[san].u,u?[u.m,u.a]:null);
    for(const b of r.k[san].er)assert.ok(Bg.pruefe(P.get(q).fen,san,b),JSON.stringify(b))}
   assert.ok(r.gegnerplan&&r.plaene.length<=K.PLAENE_MAX);continue}
  // eigener Zug: Baumzug oder der bessere Zug aus begleiter-wert.json, höchstens MAX_VERLUST schlechter als der beste
  const w=W[k].b||W[k],bz=new Chess(fen).move(BW.K[r.id].e.m).san,cz=(w.l.find(x=>x[0]==r.zug)||(r.zug==bz?w.z:null))?.[1];
  assert.ok(cz!=null,'Zug ohne Wert: '+k);assert.ok(w.l[0][1]-cz<=K.MAX_VERLUST,'Zug zu schwach: '+P.get(r.id).pfad.join(' ')+' '+r.zug);
  assert.ok(Object.keys(r.k).length>=1,'ohne Vorgänger: '+k);
  for(const [san,x] of Object.entries(r.k)){
   const q=[...Object.entries(BW.K)].find(([qid,n])=>(n.g||[]).some(e=>e.n==r.id&&new Chess(P.get(qid).fen).move(e.m).san==san))
    ||(xVorg.get(k)||[]).filter(o=>o.san==san).map(o=>[o.q,BW.K[o.q]])[0];
   assert.ok(q,'kein Vorgänger mit '+san+' für '+k);const u=Bg.ueblich(q[1]);assert.deepEqual(x.u,u?[u.m,u.a]:null);
   assert.equal(Bg.epd(nach(P.get(q[0]).fen,san)),k);for(const b of x.er)assert.ok(Bg.pruefe(P.get(q[0]).fen,san,b),JSON.stringify(b))}
  assert.ok(r.gegnerplan&&r.plaene.length<=K.PLAENE_MAX)}});

test('Eintrag über das Modul: Zugumstellung, Lücke, Drohung nur ab 150 cp',()=>{
 const e=Bg.eintrag(G,'d4 Nf6 Bf4 c5 e3 d5'.split(' ')),f=Bg.eintrag(G,'d4 d5 Bf4 c5 e3 Nf6'.split(' '));
 assert.equal(e.epd,f.epd);assert.equal(e.gespielt,'d5');assert.equal(f.gespielt,'Nf6');assert.notDeepEqual(e.ueblich,f.ueblich);
 const l=Bg.eintrag(G,'d4 d5 Bf4 c5 e3 Qb6'.split(' '));assert.ok(l.luecke);assert.ok(l.erkennen.some(b=>b.t=='a'&&b.z=='b2'));
 assert.ok(l.droht&&l.droht.z[0]=='Qxb2'&&l.droht.cp>=K.DROHUNG_MIN&&l.droht.tiefe>=K.TIEFE_DROHUNG);
 for(const [k,r] of Object.entries(D.e))if(r.droht){assert.ok(r.droht.cp>=K.DROHUNG_MIN&&r.droht.tiefe>=K.TIEFE_DROHUNG);const c=new Chess(Bg.nullzug(fenK(k)));for(const s of r.droht.z)c.move(s)}});

test('Notizen: jede Gruppe wird gebraucht, kurze Sätze, Lektionen existieren',()=>{
 const lek=fs.readdirSync(new URL('../lessons/',import.meta.url)).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(new URL('../lessons/'+f,import.meta.url),'utf8')).join('\n');
 const genutzt=new Set(Object.values(D.e).map(r=>JSON.stringify([r.gegnerplan,r.plaene])));
 for(const g of NOT.gruppen){assert.ok(genutzt.has(JSON.stringify([g.gegnerplan,g.plaene.slice(0,K.PLAENE_MAX)])),'Gruppe ungenutzt: '+g.id);
  for(const t of [g.gegnerplan,...g.plaene.map(p=>p.t)]){const saetze=t.replace(/\.\.\./g,'').split(/[.!?](?:\s|$)/).filter(s=>s.trim());assert.ok(saetze.length>=1&&saetze.length<=3,'ein bis drei kurze Sätze: '+t)};
  for(const p of g.plaene)if(p.l)assert.ok(lek.includes(`id:"${p.l}"`),'Lektion fehlt: '+p.l)}});

test('Lücke …Db6 (LB.4): jeder lu-Eintrag mit Tiefe 20 geprüft, eigener Zug höchstens 25 cp schlechter',()=>{
 let n=0;for(const [k,r] of Object.entries(D.e)){assert.equal(!!r.lu,!r.x&&!!BW.K[r.id].lu,'lu wie im Baum: '+k);if(!r.lu)continue;n++;
  assert.ok(r.k.Qb6,'Lücke ohne …Db6 davor: '+k);const w=W[k].b||W[k],pf=P.get(r.id).pfad.join(' ');
  assert.ok(w.t>=K.TIEFE_LUECKE,'zu flach: '+pf);const bz=new Chess(P.get(r.id).fen).move(BW.K[r.id].e.m).san;
  const cz=(w.l.find(x=>x[0]==r.zug)||(r.zug==bz?w.z:null))?.[1];assert.ok(cz!=null&&w.l[0][1]-cz<=K.MAX_VERLUST,'Zug zu schwach: '+pf+' '+r.zug)}
 assert.ok(n>=9,'zu wenige Lücken: '+n)});

// Ein Plan-Satz empfiehlt einen Zug, wenn er mit „Mit <Zug>“ beginnt (ohne Bedingung „sobald“) oder einen Schlagzug nennt (vor einem
// „nicht“, das vor dem Zug warnt). Ist dieser Zug in der Stellung des Eintrags legal, liegt er höchstens MAX_VERLUST hinter dem besten.
test('Plan-Sätze: genannte eigene Züge sind höchstens MAX_VERLUST schlechter als der beste',()=>{
 const DE={D:'Q',S:'N',L:'B',T:'R',K:'K'},ZUG='[KDTLS]?[a-h]?[1-8]?x?[a-h][1-8]';let n=0;
 for(const [k,r] of Object.entries(D.e)){const fen=fenK(k),pf=pfad(k,r);
  for(const p of r.plaene){const vor=p.t.split(/\bnicht\b/)[0],z=[];
   const m=!/\bsobald\b/.test(p.t)&&p.t.match(new RegExp('^Mit ('+ZUG+')(?![\\w])'));if(m)z.push(m[1]);
   for(const x of vor.matchAll(new RegExp('(?<![\\w.])('+ZUG+')(?![\\w])','g')))if(x[1].includes('x'))z.push(x[1]);
   for(const t of new Set(z)){let san=null;try{san=new Chess(fen).move(t.replace(/^[KDTLS]/,c=>DE[c])).san}catch{}if(!san)continue;n++;
    const w=[W[k].b,W[k]].find(w=>w&&wertVon(w,san));
    assert.ok(w,'Zug ohne Wert: '+pf+' '+t);const cp=wertVon(w,san)[1];
    assert.ok(w.l[0][1]-cp<=K.MAX_VERLUST,`Plan-Satz nennt ${t}, ${w.l[0][1]-cp} cp hinter ${w.l[0][0]}: ${pf}`)}}}
 assert.ok(n>=5,'zu wenige geprüfte Züge: '+n)});

// LB.5: docs/begleiter.md hält Konstanten, Aufrufe, Felder und feste Sätze gleich mit Modul, Daten und Notizen (beide Richtungen)
test('docs/begleiter.md: Konstanten, Aufrufe, Felder und feste Sätze wie in Modul, Daten und Notizen',()=>{
 const doc=fs.readFileSync(new URL('../docs/begleiter.md',import.meta.url),'utf8');
 const teil=t=>{const i=doc.indexOf('\n## '+t+'\n');assert.ok(i>=0,'Abschnitt fehlt: '+t);const j=doc.indexOf('\n## ',i+1);return doc.slice(i,j<0?doc.length:j)};
 const kd={};for(const m of teil('Konstanten (`KONST` in `begleiter.js`)').matchAll(/^\| `([A-Z_]+)` \| ([^|]+) \|/gm))kd[m[1]]=Number(m[2].trim());
 assert.deepEqual(kd,{...K},'Tabelle der Konstanten');
 const auf=teil('Aufrufe für den Einbau');for(const n of Object.keys(Bg))assert.ok(auf.includes('`'+n),'Aufruf fehlt im Dokument: '+n);
 const fmt=teil('Format von `begleiter.json`'),felder=new Set(['v','aufbau','deckung',...Object.keys(D.deckung),'e']);
 for(const r of Object.values(D.e)){for(const f of Object.keys(r))felder.add(f);if(r.droht)for(const f of Object.keys(r.droht))felder.add(f);
  for(const x of Object.values(r.k)){for(const f of Object.keys(x))felder.add(f);for(const b of x.er)felder.add("t:'"+b.t+"'")}}
 for(const f of felder)assert.ok(fmt.includes('`'+f)||fmt.includes('{'+f),'Feld fehlt im Format: '+f);
 const wf=new Set;for(const w of Object.values(W))for(const f of Object.keys(w))wf.add(f);
 for(const f of wf)assert.ok(teil('Format von `begleiter-wert.json`').includes('| `'+f+'` |'),'Feld fehlt in begleiter-wert.json: '+f);
 const imDoc=teil('Feste Sätze').split(/^### /m).slice(1).map(b=>{const z=b.split('\n');return{id:z[0].replace(/`/g,'').trim(),
  wenn:(b.match(/^wenn: (.*)$/m)?.[1]||'').match(/`[^`]+`/g)?.map(s=>s.slice(1,-1))||[],
  gegnerplan:b.match(/^- gegnerplan: (.*)$/m)?.[1]??null,
  plaene:[...b.matchAll(/^- plan(?: \(`([^`]+)`\))?: (.*)$/gm)].map(m=>m[1]?{t:m[2],l:m[1]}:{t:m[2]})}});
 assert.deepEqual(imDoc,NOT.gruppen.map(g=>({id:g.id,wenn:g.wenn,gegnerplan:g.gegnerplan,plaene:g.plaene.map(p=>p.l?{t:p.t,l:p.l}:{t:p.t})})),'Liste der festen Sätze');
});
