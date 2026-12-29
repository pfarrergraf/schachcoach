// ZG.4: Abdeckung der Zeigen-Schicht (zeigen.js) über alle festen Texte mit ihrer Stellung.
// texte(): je Übungsform die Texte, wie die App sie über say() zeigt: {form, quelle, text, fen, seite, letzter, ziel}
//  fen = Stellung, auf die sich der Text bezieht; letzter = Zug, der dort schon auf dem Brett steht (SAN), sonst fehlt er;
//  ziel = gesuchter Zug eines Tipps (SAN), wie ihn die App an say() gibt.
// messen(T): je Satz, ob er ein Feld oder einen Zug nennt und ob das Brett etwas zeigt; offene Stellen (genannter Zug,
//  Beziehung oder Umschreibung ohne Bild) als Wendungen gezählt; Verstöße (Zug nicht regelgerecht, Pfeil stimmt nicht).
// Aufruf: node tools/zeigen-abdeckung.mjs [--schreiben]  (--schreiben ersetzt den Abschnitt „Abdeckung“ in docs/zeigen.md); --ohne: ZG.10, siehe unten
import fs from 'node:fs';
import {Chess} from '../chess.js';import {schritte,marken,saetze,beziehung,verdeckt} from '../zeigen.js';
import {de} from '../explain.js';import {LESSONS} from '../lessons.js';import * as Kt from '../kette.js';
import * as Bm from '../baum.js';import * as Bg from '../begleiter.js';import * as Bs from '../blickschule.js';import * as Wl from '../widerlegung.js';

const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const zug=(fen,s)=>{try{return new Chess(fen).move(s)}catch{return null}};
const FORMEN=['Lektion','Warum','Kofferpacken','Repertoire','Musterkarten','Begleiter','Blickschule','Widerlegung'];

export async function texte(){const T=[],add=(form,quelle,text,fen,seite,letzter,ziel)=>{if(text&&fen)T.push({form,quelle,text,fen,seite,...(letzter?{letzter}:{}),...(ziel?{ziel}:{})})};
 // Lektion: wie lesson()/userMove() in app.js – Titel und Idee zur Grundstellung, Frage und Tipp vor dem eigenen Zug,
 // Erklärung t, Gegnerkommentar und Hinweise nach dem Zug (er steht auf dem Brett), Schluss nach der Runde
 for(const L of LESSONS){const c0=new Chess;add('Lektion',L.id+' idee',L.title.replace(/\.$/,'')+'. '+L.idea,c0.fen(),L.side);
  for(const [pi,P] of [{line:L.line,at:0,end:L.end},...[].concat(L.alt||[])].entries()){const c=new Chess;for(const x of L.line.slice(0,P.at))c.move(M(x));
   if(P.intro)add('Lektion',L.id+' intro'+pi,P.intro,c.fen(),L.side);
   let lm=c.history().at(-1);for(const [i,x] of P.line.entries()){const f0=c.fen(),q=L.id+' '+pi+'.'+i,vor=lm,m=c.move(M(x));lm=m.san;
    if(Array.isArray(x)&&x[1])add('Lektion',q+' antwort',`${de(m.san)}. ${x[1]}`,c.fen(),L.side,m.san);
    if(typeof x!='object'||Array.isArray(x))continue;
    add('Lektion',q+' q',x.q,f0,L.side,vor);add('Lektion',q+' h',x.h,f0,L.side,vor,M(x));add('Lektion',q+' t',`${de(m.san)}. ${x.t||'Richtig.'}`,c.fen(),L.side,m.san);
    for(const [s,t] of Object.entries(x.ok||{})){const a=zug(f0,s);if(a)add('Lektion',q+' ok '+s,t,a.after,L.side,a.san)}
    for(const [s,w] of Object.entries(x.w||{})){const a=zug(f0,s);if(a)add('Lektion',q+' w '+s,[].concat(w)[0],a.after,L.side,a.san)}}
   if(P.end)add('Lektion',L.id+' ende'+pi,P.end,c.fen(),L.side)}}
 // Warum (warum.json): warum und nicht vor dem Zug, plan nach Zug und Antwort (übersetzt wie in app.js: de())
 for(const [k,e] of Object.entries(J('warum.json').e)){const [,ep,s]=k.split('|'),fen=ep+' 0 1',seite=ep.split(' ')[1],a=zug(fen,s);if(!a)continue;
  add('Warum',k+' warum',de(e.warum),fen,seite);for(const n of e.nicht||[])add('Warum',k+' nicht '+n.m,de(n.s),fen,seite);
  if(e.plan?.s){const b=e.plan.f?.[0]&&zug(a.after,e.plan.f[0]);add('Warum',k+' plan',de(e.plan.s),b?b.after:a.after,seite,b?.san)}}
 // Kofferpacken (linien.json): Warum-Fragen nach dem eigenen Zug n (Frage, Antworten, Erklärung). Die Frage nennt ihren Zug mit
 // Nummer („Warum spielst du 5.Sbd2“, „Du spielst 8…e5“); Stellung ist die vor dem ersten so genannten Zug der Linie, sonst nach Zug n
 const idx=Kt.index(J('linien.json'));for(const S of idx.daten.systeme)for(const Li of S.linien){const a=Kt.auf(idx,Li.id);
  for(const [n,f] of Object.entries(Li.f||{})){const p=Kt.eigenPly(a,+n);if(p>=a.zuege.length)continue;const q=Li.id+' '+n;
   const g=/(\d+)\.(\s?(?:\.\.\.?|…))?\s?([KDTLSa-h0O][^\s,.;:!?]*)/.exec((f.q||'').replace(/(\d+)…/g,'$1....')),ply=g?2*(+g[1]-1)+(g[2]?1:0):-1;
   const da=ply>=0&&ply<=p&&de(a.zuege[ply])==g[3].replace(/[+#]$/,'')+(a.zuege[ply].match(/[+#]$/)?.[0]||''),fen=da?a.fen[ply]:a.fen[p+1],l=da?(ply?a.zuege[ply-1]:undefined):a.zuege[p];
   add('Kofferpacken',q+' q',f.q,fen,a.seite,l);(f.o||[]).forEach((o,i)=>add('Kofferpacken',q+' o'+i,o,fen,a.seite,l));add('Kofferpacken',q+' w',f.w,fen,a.seite,l)}}
 // Repertoire (repertoire.json): Notizen je Stellung (Fehler an der Kante, Falle, Übergang, Plan), Musterkarten
 const R=J('repertoire.json');for(const farbe of ['weiss','schwarz']){const B=Bm.baum(R,farbe),P=Bm.positionen(B);
  for(const [id,n] of Object.entries(B.K)){const p=P.get(id);if(!p)continue;const l=p.pfad.at(-1);
   for(const h of Bm.hinweise(B,id,{plan:true}))if(h.art!='umstellung')add('Repertoire',farbe+' '+id+' '+h.art,h.text,p.fen,B.seite,l);
   for(const k of [...(n.g||[]),...(n.a||[])])if(k.h&&k.k=='f'){const a=zug(p.fen,k.m);if(a)add('Repertoire',farbe+' '+id+' fehler '+k.m,k.h,a.after,B.seite,a.san)}}
  for(const m of B.muster){const k=Bm.musterKarte(B,m);add('Musterkarten',m.id,m.x,k.fen,B.seite,m.pfad.split(' ').filter(Boolean).at(-1))}
  // Begleiter (begleiter.json, nur der Baum der Datei): Gegnerplan und Pläne zur Stellung (die Drohung ist kein fester Text)
  if(farbe=='weiss')for(const [ep,e] of Object.entries(J('begleiter.json').e)){const fen=ep+' 0 1';
   for(const [i,t] of [e.gegnerplan,...(e.plaene||[]).map(x=>x.t)].entries())add('Begleiter',ep+' '+i,t,fen,B.seite)}}
 // Blickschule: alle Sätze der geführten Folge je Bild (Stellung und Zug des Bilds)
 const bw=J('blickschule-wert.json').w;for(const a of J('blickschule.json').a){if(!bw[a.id])continue;const G=Bs.folge(a,bw[a.id]),ich=new Chess(G.bilder[1].fen).turn();
  for(const [i,b] of G.bilder.entries())for(const [j,s] of b.saetze.entries())add('Blickschule',a.id+' '+i+'.'+j,s.t,b.fen,ich,b.zug&&i?Bs.zug(G.bilder[i-1].fen,b.zug)?.san:undefined)}
 // Widerlegung: Beispielstellungen (widerlegung-wert.json) – feste Sätze je Schritt, Ergebnis, Schluss
 for(const c of J('widerlegung-wert.json').faelle){const W=await Wl.widerlegung(c.fen,c.falsch,async f=>c.werte[Wl.epd(f)]?.map(([cp,depth,...pv])=>({cp,depth,pv}))??null),seite=c.fen.split(' ')[1];
  add('Widerlegung',c.falsch+' partie',de(Wl.FEST.partie.replace('{zug}',c.falsch)),c.fen,seite);
  for(const [i,s] of W.schritte.entries())add('Widerlegung',c.falsch+' '+i,de(s.satz),s.fen,seite);
  const ende=W.schritte.length?zug(W.schritte.at(-1).fen,W.schritte.at(-1).san)?.after:W.start;if(W.ergebnis?.satz)add('Widerlegung',c.falsch+' ergebnis',de(W.ergebnis.satz),ende,seite);
  add('Widerlegung',c.falsch+' fehler',de(W.fehler),c.fen,seite)}
 return T}

// Satz nennt ein Feld oder einen Zug (Notation, Feldname, Figur mit Feld)
const NENNT=/(?<![\p{L}\d])[a-h][1-8](?![\p{L}\d])|(?<![\p{L}\d])[0O]-[0O]/u;
const abstrakt=s=>s.replace(/(?<![\p{L}\d])(?:\d+\.\s?(?:\.\.\.?|…)?\s?|\.\.\.|…)?(?:[KQRBNDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8])(?:=[QRBNDTLS])?[+#]?[!?]*(?![\p{L}\d])/gu,'ZUG')
 .replace(/(?<![\p{L}\d])[0O]-[0O](?:-[0O])?[+#]?/g,'ZUG').replace(/(?<![\p{L}\d])[a-h][1-8](?![\p{L}\d])/gu,'□').replace(/\d+(,\d+)?/g,'N').replace(/\s+/g,' ').trim();
// Teilsatz um eine Stelle: zwischen Satzzeichen
function teilsatz(text,a,b){let s=a,e=b;while(s>0&&!/[,;:.!?()–—]/.test(text[s-1]))s--;while(e<text.length&&!/[,;:!?()–—]/.test(text[e])&&!(text[e]=='.'&&/\s|$/.test(text[e+1]??'')))e++;return text.slice(s,e).trim()}

export function pruefen(t){const sch=schritte(t.text,t.fen,{seite:t.seite,letzter:t.letzter,ziel:t.ziel}),F=[];
 for(const R of sch){for(const z of R.zuege){const m=zug(z.fenVor,z.san);if(!m||m.after!=z.fenNach)F.push(`${t.form} ${t.quelle}: Zug ${z.san} nicht regelgerecht`)}
  for(const p of R.pfeile){const pos=p.z?R.zuege[p.z-1].fenNach:R.fen,c=new Chess(pos),f=c.get(p.von);
   // unabhängig von zeigen.js: Angriffslinie über chess.js (attackers), Fesselung über beziehung()
   const ok=!!f&&(p.art=='fesselt'?beziehung(pos,p.von,p.nach,p.art):c.attackers(p.nach,f.color).includes(p.von)&&(p.art=='greift'?c.get(p.nach)?.color&&c.get(p.nach).color!=f.color:p.art=='deckt'?!c.get(p.nach)||c.get(p.nach).color==f.color:true));
   if(!ok)F.push(`${t.form} ${t.quelle}: Pfeil ${p.von}-${p.nach} (${p.art}) stimmt nicht – „${R.text}“`)}}
 return{sch,F}}

export function messen(T){const je={},offen=new Map,verstoesse=[];let alle=0;
 const zaehl=(art,text,a,b,beispiel)=>{const k=art+': '+abstrakt(teilsatz(text,a,b));const o=offen.get(k)||offen.set(k,{n:0,bsp:beispiel}).get(k);o.n++};
 for(const t of T){const {sch,F}=pruefen(t);verstoesse.push(...F);const s=je[t.form]??={saetze:0,nennen:0,zeigen:0,voll:0};
  for(const R of sch){alle++;s.saetze++;if(!NENNT.test(R.text))continue;s.nennen++;
   const zeigt=R.felder.length||R.figuren.length||R.pfeile.length||R.zuege.length;if(zeigt)s.zeigen++;
   // offen: genannter Zug ohne Zug und ohne „steht schon“, Beziehung ohne Pfeil, Umschreibung ohne Zug
   const K=marken(R.text,R.von),bei=(L,k)=>L.some(x=>x.at&&x.at[0]<=k.a&&x.at[1]>=k.b);let voll=true;
   for(const k of K){if(k.t=='zug'&&!bei(R.zuege,k)&&!R.felder.some(x=>x.letzter&&x.at[0]==k.a)&&!R.figuren.some(x=>x.at[0]==k.a)){voll=false;zaehl('Zug',t.text,k.a,k.b,R.text)}
    else if(k.t=='rel'&&!R.pfeile.some(p=>p.at&&p.at[0]==k.a)&&!R.verneint.some(v=>v[0]==k.a)){voll=false;zaehl('Beziehung',t.text,k.a,k.b,R.text)}
    else if(k.t=='verb'&&!R.zuege.some(z=>z.at[0]==k.a)){voll=false;zaehl('Umschreibung',t.text,k.a,k.b,R.text)}}
   if(voll)s.voll++}}
 const sum=Object.values(je).reduce((a,s)=>({saetze:a.saetze+s.saetze,nennen:a.nennen+s.nennen,zeigen:a.zeigen+s.zeigen,voll:a.voll+s.voll}),{saetze:0,nennen:0,zeigen:0,voll:0});
 return{texte:T.length,saetze:alle,je,sum,anteil:sum.nennen?sum.zeigen/sum.nennen:1,vollAnteil:sum.nennen?sum.voll/sum.nennen:1,
  offen:[...offen].map(([k,o])=>({wendung:k,n:o.n,bsp:o.bsp})).sort((a,b)=>b.n-a.n||a.wendung.localeCompare(b.wendung)),verstoesse}}

// ZG.10 Kein Text ohne Brett: Texte, die ein Feld, einen Zug oder eine bestimmte Figur nennen („den Turm“, „deinen e-Bauern“,
// „Sein König“) und auf dem Brett nichts zeigen – wie zgText() in app.js: keine Marke, kein Pfeil, kein Zug in schritte().
// Unbestimmte Figuren („gewinnt einen Springer“, „etwa 3 Bauern schlechter“, „eine Figur“) und Wörter wie „Damentausch“ zählen nicht.
const FIGUR=/(?<![\p{L}\d])(?:(?:der|die|das|den|dem|des|dein|deine|deinen|deinem|deiner|deines|sein|seine|seinen|seinem|seiner|seines|ihr|ihre|ihren|ihrem|ihres)\s+(?:(?:weiß|schwarz|eigen|gegnerisch|letzt|ander|beid|zweit)\p{L}*\s+)?(?:Königs?|Damen?|Turms?|Türmen?|Läufer[sn]?|Springer[sn]?|Bauer[ns]?)|[a-h]-Bauer[ns]?)(?![\p{L}\d])/iu;
const ZUGNAME=/(?<![\p{L}\d])(?:[KDTLSQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8])/u;
export const nenntBrett=s=>NENNT.test(s)||ZUGNAME.test(s)||FIGUR.test(s);
// Bewusst nicht gezeigt (docs/zeigen.md): die Materialbilanz am Ende der vorgeführten Widerlegung („Schwarz gewinnt die Dame.“) –
// die Figur ist dann schon geschlagen. Fragen vor dem eigenen Zug sind keine Ausnahme: verdeckt() nimmt die Antwort aus dem Bild.
// Ebenso die Frage einer Lektion, die nur Figuren nennt, von denen jede Farbe mindestens zwei hat („Wohin mit dem Läufer?“): welche
// gemeint ist, sagt erst der Zug. Eine Marke müsste raten oder die Antwort verraten – derselbe Grund, aus dem Fragen nie ziel bekommen.
const ART=[[/^Kön/,'k'],[/^Dam/,'q'],[/^T[uü]rm/,'r'],[/^Läuf/,'b'],[/^Spring/,'n'],[/^Bauer/,'p']];
const doppelt=t=>{const F=[...t.text.matchAll(new RegExp(FIGUR.source,'giu'))];if(!F.length||NENNT.test(t.text)||ZUGNAME.test(t.text))return false;
 const B=new Chess(t.fen).board().flat().filter(Boolean);
 return F.every(([w])=>{if(/[a-h]-Bauer/i.test(w))return false;const typ=ART.find(([r])=>r.test(w.split(/\s+/).at(-1)))?.[1];
  return['w','b'].every(c=>B.filter(f=>f.type==typ&&f.color==c).length>=2)})};
// Antworten einer Mehrfachwahl im Kofferpacken (o0, o1, …) sind Knöpfe, keine Ausgabe über say(): die App zeigt keine davon am
// Brett (choose() → acts()). Vor der Wahl verriete ein Bild die richtige oder malte eine falsche Behauptung; danach zeigt es w.
export function ausnahme(t){
 if(t.form=='Widerlegung'&&/ ergebnis$/.test(t.quelle))return'Materialbilanz nach der Folge';
 if(t.form=='Kofferpacken'&&/ o\d+$/.test(t.quelle))return'Antwortknopf der Mehrfachwahl';
 if(t.form=='Lektion'&&/ q$/.test(t.quelle)&&doppelt(t))return'Frage nennt eine von zwei gleichen Figuren';
 return null}
// Frage und Tipp einer Lektion stehen, während das Brett auf den eigenen Zug wartet: die App zeigt sie verdeckt (zeigen.js)
const wartet=t=>t.form=='Lektion'&&/ [qh]$/.test(t.quelle);
export const zeigtEtwas=t=>{const s=schritte(t.text,t.fen,{seite:t.seite,letzter:t.letzter,ziel:t.ziel});return(wartet(t)?verdeckt(s,t.fen,t.seite):s).some(R=>R.felder.length||R.figuren.length||R.pfeile.length||R.zuege.length)};
// je Text, der etwas nennt und nichts zeigt: {form, quelle, text, grund?}; grund = Ausnahme, sonst offen
export function ohne(T){const o=[];for(const t of T){if(!nenntBrett(t.text)||zeigtEtwas(t))continue;const g=ausnahme(t);o.push({form:t.form,quelle:t.quelle,text:t.text,...(g?{grund:g}:{})})}return o}
// Liste der bekannten offenen Fälle (tools/zeigen-ohne.json, {Form: [Text, …]}); neu() liefert die offenen, die dort fehlen
export const OHNE_DATEI=new URL('./zeigen-ohne.json',import.meta.url);
export const liste=O=>{const L={};for(const f of FORMEN)L[f]=[];for(const x of O)if(!x.grund)(L[x.form]??=[]).push(x.text);for(const f in L)L[f]=[...new Set(L[f])].sort();return L};
export const neu=(O,L)=>O.filter(x=>!x.grund&&!(L[x.form]||[]).includes(x.text));
// Abschnitt „Stand“ in docs/zeigen.md
export function ohneBericht(O,{bsp=3}={}){const z=[],n=f=>O.filter(x=>x.form==f),zl=f=>n(f).filter(x=>!x.grund).length,au=f=>n(f).filter(x=>x.grund).length;
 z.push(`Stand ${new Date().toISOString().slice(0,10)}, \`node tools/zeigen-abdeckung.mjs --ohne\`: ${O.filter(x=>!x.grund).length} offene Texte, ${O.filter(x=>x.grund).length} bewusst nicht gezeigt.`,'',
  '| Übungsform | offen | bewusst nicht gezeigt | Beispiele (offen) |','|---|--:|--:|---|');
 for(const f of FORMEN)z.push(`| ${f} | ${zl(f)} | ${au(f)} | ${n(f).filter(x=>!x.grund).slice(0,bsp).map(x=>'„'+x.text.replace(/\|/g,'\\|')+'“').join(' ')||'–'} |`);
 return z.join('\n')}

const pz=x=>(100*x).toFixed(1).replace('.',',')+' %';
export function bericht(E,{top=25}={}){const z=[];
 z.push(`Stand ${new Date().toISOString().slice(0,10)}, \`node tools/zeigen-abdeckung.mjs\`: ${E.texte} Texte, ${E.saetze} Sätze.`,'',
  `- **Sätze mit Feld oder Zug, die etwas zeigen: ${pz(E.anteil)}** (${E.sum.zeigen} von ${E.sum.nennen}; Ziel ≥ 90 %).`,
  `- Vollständig gezeigt (jeder genannte Zug gespielt oder als „steht schon“ markiert, jede Beziehung als Pfeil, jede Umschreibung als Zug): ${pz(E.vollAnteil)} (${E.sum.voll} von ${E.sum.nennen}).`,
  `- Verstöße (Zug nicht regelgerecht, Pfeil stimmt nicht am Brett): ${E.verstoesse.length}.`,'',
  '| Übungsform | Sätze | mit Feld/Zug | zeigen etwas | vollständig |','|---|--:|--:|--:|--:|');
 for(const f of FORMEN){const s=E.je[f];if(s)z.push(`| ${f} | ${s.saetze} | ${s.nennen} | ${s.nennen?pz(s.zeigen/s.nennen):'–'} | ${s.nennen?pz(s.voll/s.nennen):'–'} |`)}
 z.push('',`Häufigste nicht aufgelöste Wendungen (□ = Feld, ZUG = Zug, N = Zahl; Teilsatz um die Stelle):`,'','| n | Wendung | Beispiel |','|--:|---|---|');
 for(const o of E.offen.slice(0,top))z.push(`| ${o.n} | ${o.wendung.replace(/\|/g,'\\|')} | ${o.bsp.replace(/\|/g,'\\|')} |`);
 return z.join('\n')}

// Abschnitt zwischen <!-- name:anfang --> und <!-- name:ende --> in docs/zeigen.md ersetzen (fehlt er: mit Überschrift anhängen)
function abschnitt(name,titel,B){const p=new URL('../docs/zeigen.md',import.meta.url),alt=fs.existsSync(p)?fs.readFileSync(p,'utf8'):'# Zeigen: jede Erklärung auch auf dem Brett\n';
 const a=`<!-- ${name}:anfang -->`,e=`<!-- ${name}:ende -->`,neu=`${a}\n${B}\n${e}`;
 fs.writeFileSync(p,alt.includes(a)?alt.slice(0,alt.indexOf(a))+neu+alt.slice(alt.indexOf(e)+e.length):alt.trimEnd()+`\n\n## ${titel}\n\n`+neu+'\n')}

// Aufruf: node tools/zeigen-abdeckung.mjs [--ohne] [--schreiben]
//  --ohne: Liste ZG.10 (offene Texte je Übungsform, neue gegenüber tools/zeigen-ohne.json); mit --schreiben Stand in docs/zeigen.md
//  und tools/zeigen-ohne.json neu schreiben
if(import.meta.url==`file://${process.argv[1]}`){const T=await texte(),schreib=process.argv.includes('--schreiben');
 if(process.argv.includes('--ohne')){const O=ohne(T),B=ohneBericht(O),L=fs.existsSync(OHNE_DATEI)?JSON.parse(fs.readFileSync(OHNE_DATEI,'utf8')):{},N=neu(O,L);
  if(schreib){abschnitt('ohne','Kein Text ohne Brett (ZG.10)',B);fs.writeFileSync(OHNE_DATEI,JSON.stringify(liste(O),null,1)+'\n')}
  console.log(B);for(const x of O.filter(x=>!x.grund))console.log('OFFEN',x.form,x.quelle,'–',x.text);for(const x of N)console.log('NEU',x.form,x.quelle,'–',x.text)}
 else{const E=messen(T),B=bericht(E);if(schreib)abschnitt('abdeckung','Abdeckung (ZG.4)',B);
  console.log(B);for(const v of E.verstoesse.slice(0,20))console.log('VERSTOSS',v);process.exitCode=E.verstoesse.length?1:0}}
