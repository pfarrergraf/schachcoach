// GG.7: Üben im Kursfilm (kurse-lauf.js: ctx.ueben in spiele, goeringUebung) mit dem Baum aus kapitel/goering-stand.js, ohne Engine und ohne DOM.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {Chess} from '../chess.js';import {epd} from '../kurse.js';
import * as Gs from '../kapitel/goering-stand.js';import {spiele,baumUebung as goeringUebung,baumStand as goeringStand,SAETZE} from '../kurse-lauf.js';

const lies=n=>JSON.parse(fs.readFileSync(new URL('../'+n,import.meta.url),'utf8'));
const K=lies('kurse/e-goering.json'),G=Gs.baue(Gs.auspacken(lies('kapitel/goering-plan.json')),K);
const zufall=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;
const w=()=>new Promise(r=>setImmediate(r));
const richtig=U=>{const e=epd(U.fen);return U.leit.get(e)||G.N[e].z[0].san};
const falsch=U=>{const e=epd(U.fen),k=G.N[e],gut=new Set([...(k?.gesund||[]).map(g=>g.san),k?.z?.[0]?.san,U.leit.get(e)]);return new Chess(U.fen).moves().find(m=>!gut.has(m)&&m!='O-O')};

// Gedachte Oberfläche: spieler(U, n) liefert den n-ten eigenen Zug (null = nie); bei „Welches Muster?“ drückt muster(richtige Kennung) einen Knopf
function ctxU(U,stand,{spieler=richtig,muster=k=>Gs.MUSTER[k],urteil=()=>20,aktion}={}){const o={ges:[],kn:[],sets:[],pfeile:[],gebucht:[],zeilen:[],n:0};let fen=U.fen;
 o.ctx={B:{set(f){fen=f;o.sets.push(f)},arrows(a){o.pfeile.push(a)},hint(){},can:null},say:(t,c)=>{o.ges.push({t,c});aktion?.(o,t)},acts:l=>(o.kn=l.filter(Boolean),o.art=l.art),line:t=>o.zeilen.push(t),tick(){},alive(){},
  talk:{replaceChildren(){}},hush(){},wert(){},stand:()=>stand,tag:1,urteil:(f,s)=>urteil(f,s),buche:e=>o.gebucht.push(e),
  input:()=>{const s=spieler(U,o.n++);if(s==null)return new Promise(()=>{});return w().then(()=>({m:new Chess(fen).move(s)}))}};
 o.druck=t=>o.kn.find(k=>k[0]==t)[1]();
 o.aktion=(o,t)=>{if(t==Gs.SATZ.welches)setImmediate(()=>{o.frageArt=o.art;o.frageZeile=o.zeilen.at(-1);const e=epd(U.fen),soll=U.leit.get(e)||G.N[e].z[0].san,k=Gs.muster(soll);o.gefragt=k;o.druck(muster(k))})};
 if(!aktion)aktion=o.aktion;return o}
const texte=o=>o.ges.map(g=>g.t);
const neu=(p,stand,o={})=>Gs.uebung(G,stand,p,{tag:1,rng:zufall(o.s),kapitel:o.kapitel});

test('Göring-Übung: alles richtig – Ast gebucht, ohne Tipp, Ende gesagt',async()=>{const stand={},U=neu(G.punkte[1],stand),o=ctxU(U,stand);
 const r=await goeringUebung(o.ctx,Gs,G,U,{warte:w});
 assert.equal(r.abbruch,false);assert.ok(['fertig','baum'].includes(r.ende));assert.equal(U.tipp,false);
 assert.ok(r.ergebnis.aeste.length>=1,'mindestens ein Ast');assert.equal(r.ergebnis.falle?.ok??true,true);assert.ok(r.ergebnis.aeste.every(a=>a.ok));
 assert.deepEqual(o.gebucht,[r.ergebnis]);assert.ok(Object.keys(stand.kap.goering.a).length>=1);
 assert.ok(texte(o).includes(Gs.SATZ.los));assert.ok(texte(o).some(t=>t.includes(Gs.SATZ.ende)));assert.equal(o.kn.length,0,'am Ende keine Knöpfe');
 assert.equal(epd(o.sets.at(-1)),epd(U.fen),'das Brett zeigt die Schlussstellung')});

test('Göring-Übung: „Welches Muster?“ setzt keinen Tipp; falsch geraten nennt nach dem Zug das richtige Muster',async()=>{let gefragt=0;
 for(const[j,p]of G.punkte.entries()){const stand={},U=neu(p,stand,{s:j+3}),o=ctxU(U,stand,{muster:k=>Object.entries(Gs.MUSTER).find(([x])=>x!=k)[1]});
  const r=await goeringUebung(o.ctx,Gs,G,U,{warte:w});assert.equal(U.tipp,false);if(!o.gefragt)continue;gefragt++;
  const T=texte(o),i=T.indexOf(Gs.SATZ.muster_nein);assert.ok(i>0);assert.ok(T.slice(i).includes(Gs.MUSTER[o.gefragt]+'.'),'das richtige Muster nach dem Zug');
  assert.equal(T.filter(t=>t==Gs.SATZ.welches).length,1,'höchstens einmal je Übung');assert.ok(r.ergebnis.aeste.every(a=>a.ok),'die Musterfrage zählt nicht als Fehler')
  // GG.7 Browserprobe: die Frage steht auch in der Zeile (die acht Knöpfe verdecken das Gespräch bei 412×790), danach wieder „Selbst üben“; Knöpfe kompakt (gmu)
  assert.equal(o.frageZeile,Gs.SATZ.welches);assert.ok(o.zeilen.indexOf(Gs.SATZ.welches)<o.zeilen.length-1&&o.zeilen.at(-1)!=Gs.SATZ.welches);assert.match(o.frageArt,/\bgmu\b/)}
 assert.ok(gefragt>=5,'die Frage kommt in mehreren Übungen: '+gefragt)});

test('Göring-Übung: in die Falle getappt – Grund, Widerlegung mit roten Pfeilen, zweiter Versuch richtig, die Falle zählt falsch',async()=>{
 const z=G.fallen.find(z=>z.a=='m'),p=G.punkte.find(p=>Gs.weit(z,p.e)!=null),stand={},U=Gs.uebung(G,stand,p,{tag:1,rng:zufall(),ziel:z.id});let koeder=0,fen=null;
 const o=ctxU(U,stand,{spieler:U=>{if(epd(U.fen)==z.e&&!koeder++){fen=U.fen;return z.o.zug}return richtig(U)}});
 const r=await goeringUebung(o.ctx,Gs,G,U,{warte:w}),T=texte(o);assert.equal(koeder,2,'Köder einmal gespielt, dann richtig');
 assert.ok(T.includes(Gs.SATZ.falle+' '+Gs.SATZ.nochmal));assert.ok(T.includes(z.falle.muster),'Grund: das Muster der Falle');
 assert.ok(o.pfeile.some(a=>a[0]?.[2]=='#d62b1f'),'Widerlegung mit roten Pfeilen');assert.equal(o.sets.at(o.sets.indexOf(fen,o.sets.indexOf(fen)+1)),fen,'zurück auf dieselbe Stelle');
 assert.ok(T.some(t=>t.includes(Gs.SATZ.ende_fehler)));assert.equal(r.ergebnis.falle?.ok??false,false);assert.ok(r.ergebnis.aeste.every(a=>a.ok),'frühere Äste bleiben richtig')});

test('Göring-Übung: zweimal falsch – die App zeigt den Zug mit grünem Pfeil und spielt weiter',async()=>{const stand={},U=neu(G.punkte[1],stand);let ziel=null,fehl=0;
 const o=ctxU(U,stand,{spieler:U=>{if(U.aeste.length&&fehl<2){fehl++;ziel=richtig(U);return falsch(U)}return richtig(U)}});
 const r=await goeringUebung(o.ctx,Gs,G,U,{warte:w});
 assert.ok(texte(o).some(t=>t.includes(Gs.SATZ.zeige)));assert.equal(r.ergebnis.aeste.filter(a=>!a.ok).length,1,'ein Ast falsch');assert.ok(o.pfeile.some(a=>a[0]?.[2]=='#15781b'),'grüner Pfeil für den gezeigten Zug');
 assert.ok(['fertig','baum'].includes(r.ende));assert.ok(ziel)});

test('Göring-Übung: Überspringen bucht nichts',async()=>{const stand={},U=neu(G.punkte[1],stand);
 const o=ctxU(U,stand,{spieler:()=>null});const p=goeringUebung(o.ctx,Gs,G,U,{warte:w});
 for(let i=0;i<50&&!o.kn.some(k=>k[0]==Gs.SATZ.ueberspringen);i++)await w();o.druck(Gs.SATZ.ueberspringen);const r=await p;
 assert.equal(r.abbruch,true);assert.equal(r.ergebnis,null);assert.deepEqual(o.gebucht,[]);assert.deepEqual(Object.keys(stand.kap?.goering?.a||{}),[])});

// Zug außerhalb des Baums (Weiß am Zug, Stellung nur auf dem Leitweg einer Falle): ctx.urteil entscheidet; ohne Urteil dieselbe Stelle, nichts gezählt
test('Göring-Übung: Zug außerhalb des Baums – ohne Urteil dieselbe Stelle, Verlust 20 ist ein Fehler, Verlust 2 „auch gut“',async()=>{
 const z=G.fallen.find(z=>z.a=='s'&&[...z.pfad,...z.folge].some(x=>x.am=='w'&&!G.N[x.e])),p=G.punkte.find(p=>Gs.weit(z,p.e)!=null);
 const lauf=async(urteil,seed)=>{const stand={},U=Gs.uebung(G,stand,p,{tag:1,rng:zufall(seed),ziel:z.id}),q={fen:null,urteile:0};
  const o=ctxU(U,stand,{urteil:(f,san)=>{q.urteile++;return urteil(q.urteile)},spieler:U=>{const e=epd(U.fen);if(!G.N[e]&&U.leit.has(e)&&!q.fen){q.fen=U.fen;
    return new Chess(U.fen).moves().find(m=>{const c=new Chess(U.fen);c.move(m);return m!=U.leit.get(e)&&!G.N[epd(c.fen())]&&!U.leit.has(epd(c.fen()))})}return richtig(U)}});
  const r=await goeringUebung(o.ctx,Gs,G,U,{warte:w});return{r,U,q,T:texte(o),o}};
 const such=async urteil=>{for(let s=1;s<40;s++){const x=await lauf(urteil,s*123457);if(x.q.fen)return x}assert.fail('Stellung außerhalb des Baums nicht erreicht')};
 const a=await such(()=>null);assert.ok(a.T.includes(Gs.SATZ.ohne_engine));assert.equal(a.U.fehler.size,0);assert.ok(a.o.sets.filter(f=>f==a.q.fen).length>=2,'dieselbe Stelle');
 const b=await such(()=>20);assert.ok(b.T.some(t=>t.includes(Gs.SATZ.nochmal)));assert.equal(b.U.fehler.size,1);
 const c=await such(()=>2);assert.ok(c.T.includes(Gs.SATZ.auch));assert.equal(c.U.fehler.size,0);assert.ok(['fertig','baum'].includes(c.r.ende))});

// Im Film bleibt das Ergebnis stehen, bis „Weiter“ (weiter:true); ohne weiter endet die Übung sofort
test('Göring-Übung: mit weiter:true wartet das Ende auf „Weiter“',async()=>{const stand={},U=neu(G.punkte[1],stand),o=ctxU(U,stand);let fertig=false;
 const p=goeringUebung(o.ctx,Gs,G,U,{warte:ms=>ms>=6e5?new Promise(()=>{}):w(),weiter:true}).then(r=>(fertig=true,r));
 for(let i=0;i<400&&!o.kn.some(k=>k[0]=='Weiter');i++)await w();assert.equal(fertig,false);assert.ok(o.gebucht.length==1,'schon gebucht');o.druck('Weiter');const r=await p;assert.ok(fertig&&!r.abbruch)});

// Film: ctx.ueben nach dem letzten Bild jedes Schritts im Fluss, nicht für übersprungene Schritte
function ctxFilm(zuege,{aktion}={}){const o={ges:[],kn:[],geuebt:[],stellen:[]};let fen=null;
 o.ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say:t=>{o.ges.push(t);aktion?.(o)},acts:l=>o.kn=l.filter(Boolean),bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},stelle:nr=>o.stellen.push(nr),
  ueben:async nr=>{o.geuebt.push({nr,nach:o.stellen.at(-1)});await w()}};o.druck=t=>o.kn.find(k=>k[0]==t)[1]();return o}

test('Kursfilm: ctx.ueben nach jedem Schritt im Fluss, auch nach Frage und Antwort; ohne ctx.ueben unverändert',async()=>{const P=lies('kurse/probe-n.json'),o=ctxFilm(['Ra7','Rh8#']);
 const r=await spiele(o.ctx,P,{warte:w});assert.equal(r.fertig,true);assert.deepEqual(o.geuebt.map(x=>x.nr),[1,2,3,4]);assert.ok(o.geuebt.every(x=>x.nr==x.nach),'erst wenn der Schritt fertig ist');
 const ohne=ctxFilm(['Ra7','Rh8#']);delete ohne.ctx.ueben;assert.equal((await spiele(ohne.ctx,P,{warte:w})).fertig,true)});

test('Kursfilm: Einstieg per Link und „Vor“ lösen keine Übung für übersprungene Schritte aus',async()=>{const P=lies('kurse/probe-n.json');
 const a=ctxFilm(['Rh8#']);await spiele(a.ctx,P,{ab:3,warte:w});assert.deepEqual(a.geuebt.map(x=>x.nr),[3,4]);
 let vor=false;const b=ctxFilm(['Ra7','Rh8#'],{aktion:o=>{if(!vor&&o.stellen.at(-1)==1){vor=true;setImmediate(()=>o.druck('Vor'))}}});await spiele(b.ctx,P,{warte:w});
 assert.ok(!b.geuebt.some(x=>x.nr==1),'Schritt 1 mit Vor übersprungen');assert.ok(b.geuebt.some(x=>x.nr==4))});

test('Kursfilm e-goering: jeder Übungspunkt liegt hinter einem Schritt des Films',()=>{
 for(const p of G.punkte)assert.ok(Number.isInteger(p.nach),'nach '+p.teil);assert.equal(new Set(G.punkte.map(p=>p.nach)).size,G.punkte.length,'je Schritt höchstens ein Punkt')});

test('Göring-Stand: neu, in Arbeit, sitzt je Ast und Falle; Nächstes und was zum Meistern fehlt',async()=>{
 const leer=Gs.bericht(G,{},1);assert.deepEqual(leer.aeste,{sitzt:0,arbeit:0,neu:G.aeste.length,von:G.aeste.length});assert.equal(leer.gemeistert,false);
 assert.equal(leer.fehlt,`Zum Meistern fehlen noch ${G.aeste.length} von ${G.aeste.length} Ästen und ${G.P.fallen.length} von ${G.P.fallen.length} Fallen.`);
 assert.match(leer.naechstes,/^Als Nächstes: (der Ast 4\.c3|die Falle „)/);assert.equal(leer.liste.length,G.aeste.length);assert.equal(leer.fallen.length,G.P.fallen.length);
 assert.equal(Gs.folge('e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5 d5'),'4.c3 dxc3 5.Sxc3 Lb4 6.Lc4 Lxc3+ 7.bxc3 Sf6 8.e5 d5');
 assert.equal(Gs.folge('e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3',7),'4…dxc3');
 // eine richtige Übung: gebuchte Äste stehen „in Arbeit“ und vorn in der Liste, die Zahl der neuen sinkt
 const stand={},U=neu(G.punkte[1],stand),o=ctxU(U,stand);const r=await goeringUebung(o.ctx,Gs,G,U,{warte:w}),B=Gs.bericht(G,stand,1),n=new Set(r.ergebnis.aeste.map(a=>a.id)).size;
 assert.equal(B.aeste.arbeit,n);assert.equal(B.aeste.neu,G.aeste.length-n);assert.ok(B.liste.slice(0,n).every(x=>x.stand==1));assert.ok(B.liste.slice(n).every(x=>x.stand==0));
 // alles sitzt: gemeistert, nichts fällig am selben Tag
 const voll={kap:{goering:{f:{},s:{},a:{}}}},st=voll.kap.goering;for(const a of G.aeste)st.a[a.id]={n:3,ok:3,r:3,tage:[1,2,3],t:99};
 for(const f of G.P.fallen){const a=G.fallen.find(z=>z.falle.id==f.id).a;st.f[f.id]={[a]:{n:3,ok:3,r:3,w:f.orte.map(o=>o.weg),z:1,t:99}}}
 const M=Gs.bericht(G,voll,3);assert.equal(M.gemeistert,true);assert.equal(M.naechstes,'Heute ist nichts fällig.');assert.match(M.fehlt,/^Gemeistert/);assert.equal(M.aeste.sitzt,G.aeste.length);
 // Karte: Zahlen, Nächstes, Fallen und Äste aufklappbar, Text maskiert
 const h=goeringStand(B,Gs.STAND);assert.ok(h.startsWith('<div class="gst"'));assert.ok(h.includes(B.fehlt)&&h.includes(B.naechstes.replace(/"/g,'&quot;')));
 assert.equal((h.match(/<li>/g)||[]).length,G.aeste.length+G.P.fallen.length);assert.equal((h.match(/<details>/g)||[]).length,2);assert.ok(h.includes('in Arbeit</em>'));
 assert.ok(!goeringStand({...B,naechstes:'<b>'},Gs.STAND).includes('<p><b></p>'))});
