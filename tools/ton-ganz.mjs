// SG.1 Ganze Sätze statt Tonstücke: je Übungsform jede angezeigte Blase, wie die Stimme sie spricht (voice.js segments).
// Arten: ganz = ein Clip für die ganze Blase; Sätze (Stücke an Satzgrenzen) = mehrere Clips, geschnitten nur an Satzenden (. ! ?); Doppelpunkt = wie Sätze, aber
// mindestens ein Schnitt genau am Doppelpunkt („Gesucht war: | exf4.“, zwei ganze Teile; KAI 31.12. zu sg-q1: getrennt ausweisen); umgeformt = gesprochen nur ganze
// Sätze, aber ein angezeigter Satz ist dafür geteilt (coachpartie.js sprich); Stücke (im Satz) = mindestens ein
// Schnitt mitten im Satz (auch am Semikolon, vor einem Zug); stumm = soll sprechen, aber kein Clip passt;
// bewusst stumm = die Übung gibt keine Stimme mit (say(t, c, null)).
// Quellen: durchgespielt mit festem Zufall (Coach-Partie, Sparring, Vertiefung aus tests/st4-lauf.mjs; Meisterkurse über kurse-lauf.js
// spiele() mit gedachtem Lernenden) oder aus den Daten (Texte wie tools/zeigen-abdeckung.mjs texte(), Folgen, Kapitel, Vorrat-Folgen).
// Die Läufe gehen in Worker, während der Hauptfaden die Satzliste aus tools/stimme.mjs lädt (das dauert am längsten).
// Satzliste = alles, was tools/stimme.mjs sammelt (als wäre es aufgenommen). Mit --index <index.json> (mehrfach möglich) zusätzlich gegen
// die wirklich aufgenommenen Clips: Blasen, die nur deshalb schlechter klingen, stehen getrennt (Arbeit des Integrators, kein Fehler im Code).
// Aufruf: node tools/ton-ganz.mjs [--schreiben] [--index <pfad>]…   (--schreiben ersetzt in docs/ton-ganz.md den Abschnitt „stand“)
// SG.3: node tools/ton-ganz.mjs --vorlagen [--schreiben]   (Satzvorlagen mit Zug nach Häufigkeit, Abschnitt „vorlagen“)
//       node tools/ton-ganz.mjs --blasen <datei> · --vergleich <vorher> <nachher>   (Gegenprobe Blase für Blase)
// SG.4: node tools/ton-ganz.mjs --groesse [--index <pfad>]… [--schreiben]   (Größe gegen die Grenzen, Abschnitt „groesse“; mit Index geeicht)
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {segments,sentences,norm,hash} from '../voice.js';

// Satzanfänge: Textanfang und jede Stelle nach . ! ? … oder Doppelpunkt (auch hinter schließenden Anführungszeichen oder Klammern) und Leerraum.
// SG.3: Der Doppelpunkt zählt als Grenze, weil norm() ihn wie einen Punkt behandelt: „Gesucht war: exf4.“ und „Gesucht war. exf4.“ sind dieselben
// zwei Clips („Gesucht war“, „Bauer schlägt f4“), also derselbe Klang. Ein Zug als eigener ganzer Satz ist die Form, die SG.3 vorsieht.
export function grenzen(v){const g=new Set([0]);for(const m of v.matchAll(/[.!?…:][”“"»)]*\s+/g))g.add(m.index+m[0].length);return g}
// nur die Satzanfänge nach einem Doppelpunkt
export const doppelpunkte=v=>new Set([...v.matchAll(/:[”“"»)]*\s+/g)].map(m=>m.index+m[0].length));
// Art einer Blase mit Sprechtext v (angezeigt t): {art, k (Schlüssel), at (Anfang je Clip)}. Teile einer Zugansage („Läufer nach b5“ + „Schach!“)
// beginnen an derselben Stelle: das ist ein Schnitt im Satz. Umgeformt = die Stimme spricht nur ganze Sätze, aber mehr Clips, als die angezeigte Blase
// Sätze hat (sentences trennt auch am Doppelpunkt): ein angezeigter Satz ist geteilt („Besser ist exf6.“ gesprochen „Besser ist dieser Zug. | exf6.“,
// coachpartie.js sprich) – zwei ganze Teile, kein ganzer Satz
export function blase(v,has,t=v){if(v==null||!String(v).trim())return{art:'bewusst'};const at=[],k=segments(v,has,at);
 if(!k)return{art:'stumm'};if(!k.length)return{art:'bewusst'};if(k.length==1)return{art:'ganz',k,at};
 const g=grenzen(v),d=doppelpunkte(v);if(!at.every((p,i)=>g.has(p)&&(!i||p>at[i-1])))return{art:'stuecke',k,at};
 return{art:t!=null&&v!=t&&k.length>sentences(String(t)).length?'umgeformt':at.some(p=>d.has(p))?'doppelpunkt':'saetze',k,at}}
// Blase in ihre Clips zerlegt, Schnitte als „ | “ (für die häufigsten Fälle); mehrere Clips an einer Stelle (Zug + „Schach!“) als [n Clips]
export const geschnitten=(v,at)=>{const P=[...new Set(at)].sort((a,b)=>a-b);return P.map((p,i)=>{const t=v.slice(p,P[i+1]??v.length).trim(),n=at.filter(q=>q==p).length;return n>1?`${t} [${n} Clips]`:t}).join(' | ')};
// Fall: Züge, Felder und Zahlen gleichgemacht, damit gleiche Muster zusammen zählen
export const fall=t=>t.replace(/(?<![\p{L}\d])(?:\d+\.(?:\.\.|…)?\s?|\.\.\.|…)?(?:[KDTLSQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8]|0-0(?:-0)?)(?:=[DTLSQRBN])?[+#]?[!?]*(?![\p{L}\d])/gu,'‹Zug›')
 .replace(/\d+(?:,\d+)?/g,'‹Zahl›').replace(/\s+/g,' ').trim();
export const ARTEN=['ganz','saetze','doppelpunkt','umgeformt','stuecke','stumm','bewusst'];

// Zählen: B = [{form, t, v}]; has = gesammelt; rec = aufgenommen (optional). -> {form: {n, ganz, saetze, doppelpunkt, umgeformt, stuecke, stumm, bewusst, fehlt,
// faelle:{doppelpunkt, umgeformt, stuecke, stumm}}}; je Fall n, Beispiel und die verschiedenen Blasen (für Doppelpunkt: wie viele Züge wirklich vorkommen)
const RANG={ganz:0,saetze:1,doppelpunkt:2,umgeformt:3,stuecke:4,stumm:5};
export function zaehle(B,has,rec=null){const je={};
 for(const b of B){if(!b.t)continue;const s=je[b.form]??={n:0,...Object.fromEntries(ARTEN.map(a=>[a,0])),fehlt:0,quelle:b.quelle,faelle:{doppelpunkt:new Map,umgeformt:new Map,stuecke:new Map,stumm:new Map}};
  const r=blase(b.v,has,b.t);s.n++;s[r.art]++;
  if(rec&&r.art!='bewusst'){const q=blase(b.v,rec,b.t);if(RANG[q.art]>RANG[r.art])s.fehlt++}
  const merk=(art,schl,bsp)=>{const M=s.faelle[art],x=M.get(schl)||M.set(schl,{n:0,bsp,alle:new Set}).get(schl);x.n++;x.alle.add(bsp)};
  if(r.art=='stuecke'||r.art=='doppelpunkt'||r.art=='umgeformt'){const z=geschnitten(b.v,r.at);merk(r.art,fall(z),z)}
  if(r.art=='stumm'){const s0=sentences(b.v).find(x=>!segments(x,has))||b.v;merk('stumm',fall(s0),s0)}}
 return je}

// ---- Läufe (je in einem Worker) ----
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const FORM_ST4={coach:'Coach-Partie',sparring:'Sparring',vertiefung:'Vertiefung'};
async function st4(saat){const {laufe}=await import('../tests/st4-lauf.mjs');
 return(await laufe({saat})).map(x=>({form:FORM_ST4[x.wo.split(':')[0]]||x.wo,quelle:'durchgespielt',t:x.t,v:x.v,...(x.g?{g:true}:{})}))}
// SG.3: Gründe wie coachpartie-lauf.js grund, aber gegen die Sammlung (die Worker haben sie nicht: sie zu laden dauert so lange wie alle Läufe).
// (d) Jeder Grund in eigener Blase (coachpartie.js grundBlasen); die Teile einer geteilten Blase tragen von = die Blase vorher (für vergleich)
// vor wie coachpartie-lauf.js: was die Blase davor gesprochen hat (nur, wenn auch sie durch grund ging); ändert grund nur die Anzeige (eine Blase), trägt sie auch von
export const mitGrund=(B,has,grundBlasen)=>{let vor='';return B.flatMap(b=>{if(!b.g){vor='';return[b]}const L=grundBlasen(b.t,b.v,t=>has(norm(String(t))),vor);
 vor=L.map(x=>x[1]).filter(Boolean).join(' ');return L.length==1&&L[0][0]===b.t?[{...b,v:L[0][1]}]:L.map(([t,v],teil)=>({...b,t,v,von:b.t,teil}))})};
// Meisterkurse: der Film läuft durch, an jeder Frage zieht ein gedachter Lernender mit festem Zufall (meist richtig, sonst ein bekannter
// Fehler oder irgendein Zug); nach zwei Fehlern kommt der Tipp, nach drei die Lösung – wie in der App
export async function kurse(dateien,saat){const {Chess}=await import('../chess.js'),Ku=await import('../kurse.js'),{spiele}=await import('../kurse-lauf.js'),{zufall}=await import('../tests/st4-lauf.mjs');
 const rng=zufall(saat),o=[],w=()=>Promise.resolve();
 for(const f of dateien){const K=json('kurse/'+f),form=f[0]=='e'?'Meisterkurs Eröffnung':f[0]=='m'?'Meisterkurs Muster':'Meisterkurs Endspiel';
  const F=new Map(Ku.bilder(K).filter(b=>b.frage).map(b=>[b.frage.fen,b.frage]));let fen=null;
  const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say:(t,c='',v=t)=>o.push({form,quelle:'durchgespielt',t,v}),
   acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:w,
   input:()=>{const c=new Chess(fen),q=F.get(fen),alle=c.moves(),r=rng(),wl=Object.keys(q?.w||{}).filter(s=>alle.includes(s.replace(/[!?]+$/,'')));
    const s=q&&r<.7?q.m:wl.length&&r<.85?wl[Math.floor(rng()*wl.length)]:alle[Math.floor(rng()*alle.length)];
    let m;try{m=c.move(String(s).replace(/[!?]+$/,''))}catch{m=c.move(alle[0])}return Promise.resolve({m})}};
  await spiele(ctx,K,{warte:w})}
 return o}
// Feste Daten: jede Blase, wie die App sie zeigt (zeigen-abdeckung texte(); Antwortknöpfe im Kofferpacken sind keine Blasen), Folgen, Kapitel
// Notizen des Repertoires spricht die App so, wie Sparring und Coach-Runde sie sagen (ST.2/ST.4: deText, sprechfassung); in „Baum ansehen“ sind sie Kästen zum Lesen
async function daten(){const {texte}=await import('./zeigen-abdeckung.mjs'),{FOLGEN,texte:fT}=await import('../folgen.js'),{texte:kT,lade:kL}=await import('../kapitel.js'),o=[];
 const {de}=await import('../explain.js'),{deText}=await import('../coachpartie-lauf.js'),{sprechfassung}=await import('../voice.js');
 const d=(form,t,v=t)=>{if(t)o.push({form,quelle:'aus Daten',t,v})};
 for(const t of await texte())if(!(t.form=='Kofferpacken'&&/ o\d+$/.test(t.quelle)))d(t.form,t.text,t.form=='Repertoire'?sprechfassung(deText(t.text,de)):t.text);
 for(const F of FOLGEN)for(const t of fT(F))d('Folgen',t);
 for(const f of fs.readdirSync(new URL('../vorrat/',import.meta.url)).filter(f=>f.endsWith('-folgen.json')).sort())for(const F of json('vorrat/'+f).folgen)for(const t of fT(F))d('Vorrat-Folgen',t);
 for(const id of ['vorstoss','goering']){const{KAPITEL}=await import('../kapitel/'+id+'.js');for(const t of kT(KAPITEL,kL(KAPITEL,json('kapitel/'+id+'.json'))))d('Kapitel',t)}
 return o}
const JOBS={st4:([s])=>st4(s),kurse:([l,s])=>kurse(l,s),daten:()=>daten()};
if(!isMainThread&&workerData?.sg)parentPort.postMessage(await JOBS[workerData.job](workerData.arg));

const worker=(job,arg)=>new Promise((ok,nein)=>{const w=new Worker(new URL(import.meta.url),{workerData:{sg:1,job,arg}});w.once('message',ok);w.once('error',nein);w.once('exit',c=>c&&nein(new Error(job+' endet mit '+c)))});
// alle Läufe gleichzeitig: zwei Saaten für Coach, Sparring und Vertiefung; die Kurse in drei Teilen
export async function blasen({saaten=[7,11],teile=3}={}){const K=fs.readdirSync(new URL('../kurse/',import.meta.url)).filter(f=>/^[enm]-[a-z0-9-]+\.json$/.test(f)&&!f.endsWith('.wert.json')).sort();
 const T=Array.from({length:teile},(_,i)=>K.filter((_,j)=>j%teile==i));
 return(await Promise.all([...saaten.map(s=>worker('st4',[s])),...T.map((l,i)=>worker('kurse',[l,7+i])),worker('daten')])).flat()}

// ---- Bericht ----
const pz=(a,n)=>n?Math.round(100*a/n)+' %':'–',zelle=s=>String(s).replace(/\|/g,'\\|');
export function bericht(je,{rec=false,sek=0,saaten=[7,11],stellen=[]}={}){const z=[],F=Object.keys(je).sort((a,b)=>a.localeCompare(b,'de')),sum={n:0,...Object.fromEntries(ARTEN.map(a=>[a,0])),fehlt:0};
 for(const f of F)for(const k of Object.keys(sum))sum[k]+=je[f][k];
 const red=s=>s.n-s.bewusst;
 z.push(`Stand ${new Date().toISOString().slice(0,10)}, \`node tools/ton-ganz.mjs\` (${sek} s): ${sum.n} Blasen in ${F.length} Übungsformen, davon ${sum.bewusst} bewusst stumm.`,
  `Von den ${red(sum)} gesprochenen: ganz ${pz(sum.ganz,red(sum))}, in Stücken ${pz(sum.saetze+sum.doppelpunkt+sum.umgeformt+sum.stuecke,red(sum))} (davon an Satzgrenzen ${pz(sum.saetze,red(sum))}, zwei ganze Teile am Doppelpunkt ${pz(sum.doppelpunkt,red(sum))}, gesprochen umgeformt ${pz(sum.umgeformt,red(sum))}, im Satz ${pz(sum.stuecke,red(sum))}), stumm ${pz(sum.stumm,red(sum))}.`,'',
  `Gemessen gegen alles, was \`tools/stimme.mjs\` sammelt, als wäre es aufgenommen. ${rec?'Spalte **nur nicht aufgenommen**: Blasen, die gegen die aufgenommenen Clips (`--index`) schlechter abschneiden als gegen die Sammlung – Arbeit des Integrators, kein Fehler im Code.':'Ohne `--index` (die aufgenommenen Clips liegen unter `audio/`, für die Spur gesperrt); der Integrator ruft `node tools/ton-ganz.mjs --index <audio-index> --schreiben` und bekommt die Spalte **nur nicht aufgenommen** dazu.'}`,'',
  '**ganz** = ein Clip für die ganze Blase; **Stücke an Satzgrenzen** = mehrere Clips, nur an Satzenden (. ! ?) geschnitten; **am Doppelpunkt** = ebenso, aber mindestens ein Schnitt genau am Doppelpunkt, beide Teile ganz („Gesucht war: | exf4.“; KAI 31.12.: Übergang, getrennt ausweisen); **umgeformt** = die Stimme spricht nur ganze Sätze, aber ein angezeigter Satz ist dafür geteilt („Besser ist exf6.“ gesprochen „Besser ist dieser Zug. | exf6.“, `coachpartie.js` sprich), zwei ganze Teile, kein ganzer Satz; **Stücke im Satz** = mindestens ein Schnitt mitten im Satz',
  '(Semikolon, vor oder nach einem Zug, einer Zahl, einem Namen, zwischen Zug und „Schach!“); **stumm** = soll sprechen, kein Clip passt; **bewusst stumm** = die Übung gibt keine Stimme mit.',
  `Anteile ohne „bewusst stumm“. Durchgespielt mit festem Zufall (Saaten ${saaten.join(', ')}): Coach-Partie, Sparring, Vertiefung (\`tests/st4-lauf.mjs\`), Meisterkurse (\`kurse-lauf.js\` spiele, gedachter Lernender).`,
  'Aus den Daten: Lektion, Warum, Kofferpacken, Repertoire (in der Sprechfassung wie im Sparring), Musterkarten, Begleiter, Blickschule, Widerlegung (wie `tools/zeigen-abdeckung.mjs`), Folgen, Vorrat-Folgen, Kapitel. Die Kürzung in `app.js` (zgKurz) ist nicht nachgebildet.',
  'Nicht gemessen: die Fragen im Blatt „Coach fragen“ (Warum?, andere Variante; `tests/st4-lauf.mjs` tippt sie nicht, ihre Sätze prüft `tests/sg2.test.mjs` je Vorlage gegen die Sammlung), Unterschiede üben (RU.4 bis RU.6), die Übungen der Meisterkurse („Geht das hier?“, Selbst spielen), die Göring-Übung, der Kinderzugang.','',
  `| Übungsform | Quelle | Blasen | ganz | Stücke an Satzgrenzen | am Doppelpunkt | umgeformt | Stücke im Satz | stumm | bewusst stumm${rec?' | nur nicht aufgenommen':''} |`,`|---|---|--:|--:|--:|--:|--:|--:|--:|--:|${rec?'--:|':''}`);
 const zeile=(f,s)=>`| ${f} | ${s.quelle||''} | ${s.n} | ${['ganz','saetze','doppelpunkt','umgeformt','stuecke','stumm'].map(a=>pz(s[a],red(s))).join(' | ')} | ${s.bewusst}${rec?' | '+s.fehlt:''} |`;
 for(const f of F)z.push(zeile(f,je[f]));z.push(zeile('**alle**',sum));
 z.push('','### Häufigste Fälle je Übungsform','','Am Doppelpunkt, umgeformt und Stücke im Satz mit „ | “ an jedem Schnitt, dazu wie viele verschiedene Blasen der Fall hatte; stumm mit dem ersten Satz, für den kein Clip passt. Züge, Felder und Zahlen gleichgemacht (‹Zug›, ‹Zahl›).');
 for(const f of F){const s=je[f],top=(M,n)=>[...M.values()].sort((a,b)=>b.n-a.n||a.bsp.localeCompare(b.bsp,'de')).slice(0,n);if(!s.doppelpunkt&&!s.umgeformt&&!s.stuecke&&!s.stumm)continue;
  z.push('',`**${f}** – ${s.doppelpunkt} am Doppelpunkt, ${s.umgeformt} umgeformt, ${s.stuecke} Stücke im Satz, ${s.stumm} stumm`,'');
  for(const [a,M] of [['am Doppelpunkt',s.faelle.doppelpunkt],['umgeformt',s.faelle.umgeformt],['im Satz',s.faelle.stuecke],['stumm',s.faelle.stumm]])for(const x of top(M,5))z.push(`- ${a} (${x.n}×${a=='stumm'?'':`, ${x.alle.size} verschieden`}): „${zelle(x.bsp.slice(0,160))}“`)}
 // Bildschirme in app.js lassen sich ohne Browser nicht durchspielen: offene Stellen aus tools/ton-luecken.mjs (je Stelle im Quelltext, nicht je Blase)
 const O=stellen.filter(x=>!x.grund),wo=[...new Set(O.map(x=>x.wo))].sort((a,b)=>a.localeCompare(b,'de')),LA=['stumm','bedingt','text','nein','zusammengesetzt'];
 if(O.length){z.push('','### Bildschirme ohne Lauf (offene Stellen aus `tools/ton-luecken.mjs`)','',`Nur im Browser spielbar (\`app.js\` und Nachbarn): ${O.length} offene Stellen im Quelltext, gezählt je Stelle, nicht je Blase. Einzelheiten in \`docs/ton-luecken.md\`.`,'',
  '| Bildschirm | stumm | bedingt | nur HTML | ohne Sprechform | zusammengesetzt | Beispiel |','|---|--:|--:|--:|--:|--:|---|');
  for(const w of wo){const X=O.filter(x=>x.wo==w);z.push(`| ${w} | ${LA.map(a=>X.filter(x=>x.art==a).length||'–').join(' | ')} | „${zelle(X[0].text.slice(0,90))}“ |`)}}
 return z.join('\n')}

// ---- SG.3: Satzvorlagen mit Zug nach Häufigkeit (KAI 31.12. zu sg-q1: „je mit Zahl der wirklich vorkommenden Züge und geschätzter Größe“) ----
// Vorlage = ein Eintrag aus FEST (coachpartie.js, vertiefung.js, widerlegung.js, warum.js) mit mindestens einem Platz für einen Zug, dazu jeder
// Grund (Teilsatz, klein geschrieben: „schlägt {art} auf {z}“), der als eigener Satz „Das schlägt den Läufer auf g3.“ ganz würde. Gezählt im
// angezeigten Text der Blasen (Satz für Satz; Gründe auch mitten im Satz). Plätze: Zug (gesprochen eine der 768 Zugansagen), Feld (64), Zahl
// (Werte wie tools/stimme.mjs), Wort (Figur, Seite …). Ganze Aufnahmen = Produkt der Plätze; ein Zug zählt mit den Zügen, die die Daten
// kennen (Vorrat, Baum des Repertoires), sonst mit 768 (Antwort der Engine oder Zug des Lernenden: Obergrenze). Größe aus der Länge des
// gesprochenen Satzes (norm, 14 Zeichen/s, 36 kbit/s).
const ZUG='…?(?:[KDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8]|0-0(?:-0)?)(?:=[DTLS])?[+#]?',ZUGNAMEN=new Set(['zug','best','haupt','anders','antwort','plan','falsch','nicht']);
// Wörter aus festen Listen (wie tools/stimme.mjs WERTE): nur diese Wörter passen auf den Platz, sonst schluckt er Nachbartext (Abzug als „greift“)
const AKK=['den Bauern','den Springer','den Läufer','den Turm','die Dame','den König'],FIGD=['dem Bauern','dem Springer','dem Läufer','dem Turm','der Dame','dem König'],
 WORTE={art:AKK.slice(0,5),hinter:AKK,mit:FIGD,dem:FIGD,wer:['Der Bauer','Der Springer','Der Läufer','Der Turm','Die Dame'],seite:['Weiß','Schwarz'],gegner:['Weiß','Schwarz'],ihn:['ihn','sie']};
export function platz(t,i,n){const vor=t.slice(0,i),nach=t.slice(i);
 if(n=='f'||(n=='z'&&/(?:auf|von|Feld) $/.test(vor)))return{art:'feld',re:'[a-h][1-8]',max:64};
 if(n=='z'&&/^\{z\} Zehntel/.test(nach))return{art:'zahl',re:'\\d+',max:null};
 if(ZUGNAMEN.has(n)||n=='z')return{art:'zug',re:ZUG,max:768};
 if(n=='folge')return{art:'zug',re:ZUG+'(?: '+ZUG+')*',max:Infinity}; // Zugfolge: ganz nicht aufnehmbar
 if(n=='cp'||n=='zahl')return{art:'zahl',re:'[+-]?\\d+,\\d',max:201};if(['nr','n','platz','p','g','s'].includes(n))return{art:'zahl',re:'\\d+',max:{nr:40,n:3,platz:3,p:99}[n]??null};
 if(WORTE[n])return{art:'wort',re:WORTE[n].join('|'),max:WORTE[n].length};
 return{art:'wort',re:n=='name'||n=='titel'?'[^;.]+?':'[^.:;,]+?',max:{l:16}[n]??null}}
export function vorlage(datei,k,t){const P=[],re=t.replace(/\{(\w+)\}|[.*+?^${}()|[\]\\]/g,(m,n,i)=>{if(!n)return'\\'+m;const p={n,...platz(t,i,n)};P.push(p);return`(${p.re})`});
 const teil=/^[a-zäöü]/.test(t)&&!/[.!?]$/.test(t);return{datei,k,t,teil,P,re:new RegExp((teil?'(?<![\\p{L}])':'(?<=^|\\s)')+re+(teil?'(?![\\p{L}])':'(?=\\s|$)'),'gu')}}
// alle Vorlagen mit Zug-Platz und alle Gründe; FEST je Datei: {datei: FEST}
// Gleicher Wortlaut in mehreren Dateien (Gründe in warum.js, widerlegung.js, vertiefung.js) = dieselben Clips: eine Zeile, alle Quellen (quellen), alle Formen
export function vorlagenVon(Q){const M=new Map;for(const [d,F] of Object.entries(Q))for(const [k,t] of Object.entries(F)){if(typeof t!='string')continue;const v=vorlage(d,k,t);if(!v.P.some(p=>p.art=='zug')&&!v.teil)continue;
  const x=M.get(t);if(x){x.quellen.push(d+'.'+k);x.formen=[...new Set([...x.formen,...(FORMEN[d]||[])])]}else M.set(t,{...v,quellen:[d+'.'+k],formen:FORMEN[d]||[]})}
 return[...M.values()]}
// zählen: B = Blasen [{form, quelle, t}]; -> je Vorlage {n, formen, F (verschiedene Füllungen), Z (je Platz die verschiedenen Werte, Züge gesprochen), laenge}
// FORMEN: in welchen Übungsformen die Sätze einer Datei stehen (warum.js und widerlegung.js haben gleiche Gründe; jede zählt nur in ihren Formen)
export const FORMEN={'coachpartie.js':['Coach-Partie','Sparring','Vertiefung'],'vertiefung.js':['Vertiefung'],'widerlegung.js':['Widerlegung','Coach-Partie','Vertiefung','Sparring'],'warum.js':['Warum']};
// has (optional): gesammelt; ganz = Treffer in Blasen, die heute schon ein Clip sind (im Baum ganz gesammelt)
export function vorlagen(B,V,has=null){const o=new Map(V.map(v=>[v,{n:0,ganz:0,formen:new Set,F:new Set,Z:v.P.map(()=>new Set),laenge:0}]));
 for(const b of B)if(b.t){let g=null;for(const v of V){if(v.formen?.length&&!v.formen.includes(b.form))continue;for(const m of String(b.t).matchAll(v.re)){const x=o.get(v);x.n++;if(has){g??=blase(b.v,has,b.t).art=='ganz';x.ganz+=g}x.formen.add(b.form);x.F.add(m[0]);x.laenge+=norm(v.teil?'Das '+m[0]+'.':m[0]).length;
  v.P.forEach((p,i)=>x.Z[i].add(p.art=='zug'?norm(m[i+1]):m[i+1]))}}}
 return o}
const KB=36000/8/14; // Byte je gesprochenem Zeichen
const mb=z=>z/1e6<.1?'< 0,1 MB':(z/1e6).toFixed(1).replace('.',',')+' MB',tsd=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
// Bericht: daten = {zug: {Datei.Schlüssel.Platz: Zahl der Züge aus den Daten}, ganz: {Datei.Schlüssel: Zahl der verschiedenen ganzen Sätze aus den Daten}},
// sprich = Schlüssel aus coachpartie.js SPRICH, knopf = Schlüssel, die nur auf Knopfdruck kommen (nie durchgespielt), saaten, grund = Teilsätze aus
// coachpartie.js GRUND (seit SG.3 als „Das …“ gesammelt und in Coach-Partie und Vertiefung so gesprochen: nicht mehr in der Summe)
export function vorlagenBericht(o,{daten={zug:{},ganz:{}},sprich=new Set,knopf=new Set,saaten=[],grenze=5000,grund=new Set}={}){
 const z=[],L=[...o].filter(([v,x])=>x.n||!v.teil||v.P.length).map(([v,x])=>{const id=v.datei+'.'+v.k,Q=v.quellen||[id],Pz=v.P.map((p,i)=>{const d=Q.map(q=>daten.zug[q+'.'+p.n]).find(x=>x!=null);return{...p,gem:x.Z[i].size,max:d??p.max,ausDaten:d!=null}});
  const dg=Q.map(q=>daten.ganz[q]).find(x=>x!=null),offen=dg==null&&Pz.some(p=>p.max==null),bekannt=Pz.reduce((a,p)=>a*Math.max(1,p.max??1),1),ganz=offen?null:dg??bekannt,obergrenze=dg==null&&Pz.some(p=>p.art=='zug'&&!p.ausDaten),
   lang=x.n?x.laenge/x.n:norm(v.teil?'Das '+v.t+'.':v.t).length+Pz.filter(p=>p.art=='zug').length*14;
  return{v,id:Q.join(', '),x,Pz,ganz,offen,bekannt,obergrenze,lang,heute:Q.some(q=>sprich.has(q.replace(/^coachpartie\.js\./,'')))&&Q.some(q=>q.startsWith('coachpartie.js.'))?'umgeformt (sprich)':v.teil&&grund.has(v.t)?'eigener Satz „Das …“ (Coach-Partie, Vertiefung)':v.teil?'im Satz (Grund)':/:\s*\{\w+\}/.test(v.t)?'am Doppelpunkt':'im Satz'}});
 L.sort((a,b)=>b.x.n-a.x.n||(a.ganz??Infinity)-(b.ganz??Infinity)||a.id.localeCompare(b.id));
 const zelle=s=>String(s).replace(/\|/g,'\\|'),pl=p=>`${p.n}: ${p.art}${p.art=='zug'?` ${p.gem} gemessen, ${p.ausDaten?p.max+' aus Daten':p.max==Infinity?'Zugfolge':'bis 768'}`:` ${p.gem} gemessen${p.max!=null?', '+(p.ausDaten?p.max+' aus Daten':'bis '+p.max):', Menge offen'}`}`,gz=n=>n==Infinity?'unbegrenzt':tsd(n);
 z.push(`Stand ${new Date().toISOString().slice(0,10)}, \`node tools/ton-ganz.mjs --vorlagen --schreiben\`: Coach-Partie, Sparring, Vertiefung durchgespielt (Saaten ${saaten.join(', ')}), Widerlegung und Warum aus Daten.`,
  `**Ganze Aufnahmen** = so viele Clips bräuchte die Vorlage, damit jeder angezeigte Satz eine Aufnahme ist: Produkt der Plätze. Ein Zug zählt mit den Zügen, die die Daten kennen („aus Daten“: Vorrat, Baum), sonst mit 768 (Engine oder Lernender: **Obergrenze**, mit ≤ markiert). Gründe als eigener Satz „Das schlägt den Läufer auf g3.“ (Zug davor als eigener Satz). Größe: mittlere Länge des gesprochenen Satzes × Zahl × ${Math.round(KB)} Byte je Zeichen (14 Zeichen/s, 36 kbit/s).`,
  `**davon schon ganz** = Treffer in Blasen, die heute schon ein ganzer Clip sind (aus Daten gesammelt, etwa im Baum). **Vorschlag** (KAI entscheidet): ganz aufnehmen, wenn höchstens ${tsd(grenze)} Clips; sonst so lassen (umgeformt: jeder Zug ein eigener ganzer Satz). **offen** = ein Platz hat keine bekannte Menge (Name, Bewertung in Worten …): keine Zahl, kein Vorschlag, nicht in der Summe. „Nur auf Knopfdruck“ = Blatt „Coach fragen“, nie durchgespielt (Werte aus den Daten, wo endlich).`,'',
  '| Vorlage | Quelle | gemessen | davon schon ganz | verschieden | Plätze | ganze Aufnahmen | Größe ganz | heute gesprochen | Vorschlag |','|---|---|--:|--:|--:|---|--:|--:|---|---|');
 for(const r of L){const gr=r.offen?null:r.ganz*r.lang*KB;
  z.push(`| „${zelle(r.v.t)}“ | \`${r.id}\` | ${r.x.n||(knopf.has(r.v.k)&&r.v.datei=='coachpartie.js'?'nur auf Knopfdruck':0)} | ${r.x.ganz} | ${r.x.F.size} | ${zelle(r.Pz.map(pl).join('; '))} | ${r.offen?(r.bekannt>grenze?'> '+gz(r.bekannt):'offen'):(r.obergrenze?'≤ ':'')+gz(r.ganz)} | ${r.offen?'offen':r.ganz==Infinity?'–':(r.obergrenze?'≤ ':'')+mb(gr)} | ${r.heute} | ${r.v.teil&&grund.has(r.v.t)?'gesammelt (grundSaetze)':r.offen?(r.bekannt>grenze?'so lassen':'Größe offen'):r.ganz<=grenze?'ganz aufnehmen':'so lassen'} |`)}
 const ja=L.filter(r=>!r.offen&&r.ganz<=grenze&&!(r.v.teil&&grund.has(r.v.t))),sum=a=>a.reduce((s,r)=>s+r.ganz,0),gross=a=>a.reduce((s,r)=>s+r.ganz*r.lang*KB,0);
 const off=ja.filter(r=>r.x.n>r.x.ganz);
 z.push('',`Summe „ganz aufnehmen“: ${ja.length} Vorlagen, ${tsd(sum(ja))} Clips, ${mb(gross(ja))} (Obergrenze). Davon gemessen und heute nicht ganz: ${off.length} Vorlagen, ${tsd(sum(off))} Clips, ${mb(gross(off))}.`);
 return{text:z.join('\n'),L}}

// Was die Daten endlich machen: Züge des Gegners mit Anteil und eigene Antworten aus vertiefung.json und allen Paketen des Vorrats (zweite
// Ebene der Vertiefung: Auswahl wie Vt.ebene, ohne den Grund zu rechnen), Namen der Fallen im Vorrat, Züge des Repertoires (Baum). Je Satz der Vertiefung die verschiedenen ganzen Sätze, wie sie dastehen.
export async function vorlagenDaten(){const Vt=await import('../vertiefung.js'),Vr=await import('../vorrat.js'),{baum,zuege}=await import('../baum.js'),{de}=await import('../explain.js'),{Chess}=await import('../chess.js');
 const g={anteil:new Set,fastImmer:new Set,selten:new Set,beste:new Set,frage:new Set,antwort:new Set},Mg=new Set,Ma=new Set,Mb=new Set,SEITE={w:'Weiß',b:'Schwarz'};
 const zweig=(a,seite)=>{const gg=SEITE[seite=='w'?'b':'w'],k=a.anteil>=0.95?'fastImmer':Vt.anteilText(a.anteil)?'anteil':a.beste?(a.anteil==null?'beste':'selten'):null;Mg.add(norm(de(a.zug)));
  if(k)g[k].add(de(Vt.satzAnteil(a,seite)));g.frage.add(gg+' '+norm(de(a.zug)));if(a.antwort){Ma.add(norm(de(a.antwort)));g.antwort.add(norm(de(a.antwort)))}};
 for(const E of Object.values(json('vertiefung.json').e||{}))for(const a of E.antworten||[])zweig(a,E.seite);
 for(const f of fs.readdirSync(new URL('../vorrat/',import.meta.url)).filter(f=>/^[a-z]+\.json$/.test(f))){const P=json('vorrat/'+f);
  for(const k of Object.keys(P.k)){const S=Vr.stellung(P,k+' 0 1');if(!S||S.eigen)continue;const b=Vr.bester(P,k+' 0 1');
   const W=S.z.filter(z=>(z.a||0)>=Vt.K.ANTEIL_MIN).sort((x,y)=>y.a-x.a).slice(0,Vt.K.EBENE_MAX);if(b&&!W.includes(b))W.push(b); // Auswahl wie Vt.ebene
   for(const z of W){const c=new Chess(k+' 0 1');try{c.move(z.m)}catch{continue}const a=Vr.folgezug(P,c.fen());
    zweig({zug:z.m,anteil:z.a,beste:z===b,antwort:a?.m},P.seite)}}}
 const Fa=new Set;for(const f of fs.readdirSync(new URL('../vorrat/',import.meta.url)).filter(f=>/^[a-z]+\.json$/.test(f)))for(const k of Object.values(json('vorrat/'+f).k))for(const z of k.z||[])if(z.fa)Fa.add(z.fa);
 for(const f of ['weiss','schwarz']){const B=baum(json('repertoire.json'),f);for(const n of Object.values(B.K))for(const [m] of zuege(n))Mb.add(norm(de(m)))}
 const zug={'vertiefung.js.anteil.zug':Mg.size,'vertiefung.js.fastImmer.zug':Mg.size,'vertiefung.js.selten.zug':Mg.size,'vertiefung.js.beste.zug':Mg.size,'vertiefung.js.frage.zug':Mg.size,'vertiefung.js.antwort.zug':Ma.size,
  'coachpartie.js.repertoire.haupt':Mb.size,'coachpartie.js.gleichBaum.best':Mb.size,'coachpartie.js.aAntwort.antwort':Mb.size,'coachpartie.js.aAnteil.anders':Mb.size,'coachpartie.js.aStatt.anders':Mb.size,'coachpartie.js.kFalle.name':Fa.size};
 return{zug,ganz:Object.fromEntries(Object.entries(g).map(([k,S])=>['vertiefung.js.'+k,S.size]))}}

// Abschnitt zwischen <!-- stand:anfang --> und <!-- stand:ende --> in docs/ton-ganz.md; der Rest der Datei bleibt
export const DOC=new URL('../docs/ton-ganz.md',import.meta.url);
export const ersetze=(txt,name,neu)=>{const a=`<!-- ${name}:anfang -->`,e=`<!-- ${name}:ende -->`,i=txt.indexOf(a),j=txt.indexOf(e);return i<0||j<0?txt.trimEnd()+`\n\n${a}\n${neu}\n${e}\n`:txt.slice(0,i+a.length)+'\n'+neu+'\n'+txt.slice(j)};
// aufgenommene Clips aus Index-Dateien (voice.js-Format {type, packs, clips:{hash:[…]}})
export const aufgenommen=pfade=>{const H=new Set(pfade.flatMap(p=>Object.keys(JSON.parse(fs.readFileSync(p,'utf8')).clips||{})));return k=>H.has(hash(k))};

// SG.4 Größe: die Sammlung (tools/stimme.mjs, Sprechtext) je Ort gegen die Grenzen. Hauptordner audio/ = alle Pakete außer kurs-*, Kurston audio/kurse/<id>/
// (tools/kurs-ton.mjs). Ohne Index geschätzt: Zeichen ÷ Zeichen je Sekunde × 4 500 B/s (36 kbit/s), ohne die Hülle je M4A-Clip; mit Index geeicht:
// Bytes der aufgenommenen Clips ÷ ihre Zeichen (Hülle eingerechnet). Dateien: tools/pakete.mjs schließt ein Paket ab etwa 1 MB (MAX = 1e6), je Paket
// mindestens eine; dazu ein index.json je Ort und Kurs. Indexeintrag „"<hash>":[p,o,l],“ ≈ 33 B.
export const KBS=4500,MB=1e6,ZPS=[12,14,16],EINTRAG=33,GRENZE={seite:1e9,datei:25*2**20,dateien:20000};
export function groesse(T,{vor={},clips=null}={}){const z=o=>Object.values(o||{}).reduce((s,t)=>s+t.length,0);
 let eich=null;if(clips){let n=0,zei=0,b=0,alle=0;const tx={};for(const o of Object.values(T))Object.assign(tx,o);
  for(const [h,c] of Object.entries(clips)){alle+=c[2];if(h in tx){n++;zei+=tx[h].length;b+=c[2]}}eich={clips:Object.keys(clips).length,n,zeichen:zei,bytes:b,alle,bpz:zei?b/zei:null}}
 const bytes=(zei,zps=14)=>zei/zps*KBS,orte={},pakete=[];
 for(const [p,o] of Object.entries(T)){const k=p.startsWith('kurs-')?'kurs':'haupt',r=orte[k]??={pakete:0,clips:0,zeichen:0,vorClips:0,vorZeichen:0,dateien:1},zei=z(o);
  const b=eich?.bpz?zei*eich.bpz:bytes(zei),teile=Math.max(1,Math.ceil(b/MB));r.pakete++;r.clips+=Object.keys(o).length;r.zeichen+=zei;r.vorClips+=Object.keys(vor[p]||{}).length;r.vorZeichen+=z(vor[p]);
  r.dateien+=teile+(k=='kurs'?1:0);pakete.push({p,clips:Object.keys(o).length,zeichen:zei,mb:b/MB,teile})}
 pakete.sort((a,b)=>b.zeichen-a.zeichen);
 for(const r of Object.values(orte)){r.mb=Object.fromEntries(ZPS.map(s=>[s,bytes(r.zeichen,s)/MB]));r.vorMb=bytes(r.vorZeichen)/MB;if(eich?.bpz)r.geeicht=r.zeichen*eich.bpz/MB}
 orte.haupt&&(orte.haupt.index=orte.haupt.clips*EINTRAG/MB);return{orte,pakete,eich}}
const tz=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' '),de1=x=>{const [g,k]=x.toFixed(1).split('.');return x>=10?tz(Math.round(x)):g+','+k};
export function groesseText(g,{rest=null,vorlagen=null,sek=0}={}){const H=g.orte.haupt||{},K=g.orte.kurs||{},S=k=>(H[k]||0)+(K[k]||0),mb=s=>(H.mb?.[s]||0)+(K.mb?.[s]||0);
 const z=[`Stand ${new Date().toISOString().slice(0,10)}, \`node tools/ton-ganz.mjs --groesse${g.eich?' --index …':''}\` (${sek} s). Gezählt: alles, was \`tools/stimme.mjs\` sammelt (Sprechtext), als wäre es aufgenommen.`,
  g.eich?`Geeicht an ${tz(g.eich.n)} aufgenommenen Clips der Sammlung (${tz(g.eich.clips)} im Index, ${de1(g.eich.alle/MB)} MB): **${de1(g.eich.bpz)} Byte je Zeichen** (entspricht ${de1(KBS/g.eich.bpz)} Zeichen/s bei 36 kbit/s, Hülle je Clip eingerechnet).`
   :'Ohne Index (der Tonordner ist für die Spur gesperrt): Schätzung bei 12, 14 und 16 Zeichen je Sekunde, 36 kbit/s = 4 500 B/s, **ohne** die Hülle je M4A-Clip (Kopf, Moov; Größe offen). Eichen: `node tools/ton-ganz.mjs --groesse --index audio/index.json [--index audio/kurse/<id>/index.json …]` (Bytes der Clips ÷ ihre Zeichen).',
  '','| Ort | Pakete | Clips | Zeichen | MB bei 16 / 14 / 12 Z/s |'+(g.eich?' MB geeicht |':'')+' Dateien (≈, '+(g.eich?'geeicht':'bei 14 Z/s')+') |','|---|--:|--:|--:|--:|'+(g.eich?'--:|':'')+'--:|'];
 const zeile=(n,r,m)=>`| ${n} | ${r.pakete??''} | ${tz(r.clips??0)} | ${tz(r.zeichen??0)} | ${m.map(x=>de1(x)).join(' / ')} |`+(g.eich?` ${r.geeicht!=null?de1(r.geeicht):''} |`:'')+` ${r.dateien!=null?tz(r.dateien):''} |`;
 z.push(zeile('Hauptordner `audio/`',H,[16,14,12].map(s=>H.mb?.[s]||0)),zeile('Kurston `audio/kurse/<id>/`',K,[16,14,12].map(s=>K.mb?.[s]||0)),
  zeile('**Ton zusammen**',{pakete:S('pakete'),clips:S('clips'),zeichen:S('zeichen'),dateien:S('dateien'),geeicht:g.eich?S('geeicht'):null},[16,14,12].map(mb)));
 if(rest)z.push(`| Rest der Seite (\`git ls-files\` ohne \`audio/\`, ohne \`plan.bin\`) |  |  |  | ${de1(rest.bytes/MB)} |`+(g.eich?'  |':'')+` ${tz(rest.dateien)} |`);
 const seite=s=>mb(s)+(rest?rest.bytes/MB:0);
 z.push('',`**Seite gesamt:** ${[16,14,12].map(s=>de1(seite(s))).join(' / ')} MB bei 16 / 14 / 12 Z/s`+(g.eich?`, geeicht ${de1(S('geeicht')+(rest?rest.bytes/MB:0))} MB`:'')+` gegen die Grenze von GitHub Pages (1 GB = 1 000 MB je veröffentlichter Seite).`,
  `Vor SG.2 (Stand \`VOR\` in \`tools/stimme.mjs\`): ${tz(S('vorClips'))} Clips, ${tz(S('vorZeichen'))} Zeichen, ≈ ${de1(S('vorMb'))} MB bei 14 Z/s.`,
  `Index \`audio/index.json\` (im Vorab-Cache des Service Workers, lädt vor dem ersten Satz): ≈ ${de1(H.index||0)} MB (${tz(H.clips||0)} Einträge × ${EINTRAG} B).`);
 if(vorlagen)z.push(`Dazu, falls KAI sie ganz aufnehmen lässt (Abschnitt „Satzvorlagen mit Zug“): ${vorlagen}.`);
 z.push('',`Cloudflare (nur zum Vergleich, kein Umzug): größte Datei ${rest?.groesste?de1(rest.groesste.bytes/2**20)+' MiB (`'+rest.groesste.n+'`)':'?'}, Tonpakete ≈ 1 MB – unter 25 MiB. Dateien ≈ ${tz(S('dateien')+(rest?.dateien||0))} von 20 000; ein Clip je Datei wären ${tz(S('clips'))} allein für den Ton.`,
  '','Größte Pakete (bei 14 Z/s'+(g.eich?', geeicht':'')+'; `preload()` in `voice.js` lädt beim Öffnen einer Lektion, eines Kapitels oder einer Folge alle Teile ihres Pakets):','','| Paket | Clips | Zeichen | ≈ MB | Teile |','|---|--:|--:|--:|--:|',
  ...g.pakete.slice(0,10).map(p=>`| \`${p.p}\` | ${tz(p.clips)} | ${tz(p.zeichen)} | ${de1(p.mb)} | ${p.teile} |`));
 return z.join('\n')}
// Rest der veröffentlichten Seite: was git verfolgt, ohne audio/ und plan.bin (beide für die Spur gesperrt)
export function rest(){const l=execFileSync('git',['ls-files','-z','--','.',':!audio',':!plan.bin'],{cwd:new URL('..',import.meta.url),encoding:'utf8'}).split('\0').filter(Boolean);let bytes=0,dateien=0,groesste=null;
 for(const n of l){let s;try{s=fs.statSync(new URL('../'+n,import.meta.url)).size}catch{continue}bytes+=s;dateien++;if(!groesste||s>groesste.bytes)groesste={n,bytes:s}}return{bytes,dateien,groesste}}

const VORLAGEN_SAATEN=[7,11,13,17,19,23];
// SG.3 Gegenprobe Blase für Blase (vor und nach einer Änderung an der Sprechfassung): node tools/ton-ganz.mjs --blasen <datei> schreibt die durchgespielten
// Blasen (Saaten 7, 11, 13, 17) mit Art und Clips; --vergleich <vorher> <nachher> zählt Wechsel je Art, schlechtere Blasen (Rang wie zaehle) und mehr Clips
// Geteilte Blasen (von, SG.3 d) zählen als eine: die schlechteste Art ihrer Teile, Clips zusammen
const ungeteilt=L=>L.reduce((o,b)=>{const p=o.at(-1);if(b.teil>0){p.n+=b.n;if(RANG[b.art]>RANG[p.art])p.art=b.art}
 else o.push(b.von!=null?{...b,t:b.von}:b);return o},[]);
export function vergleich(A,B){const w={},schlechter=[];let mehr=0;A=ungeteilt(A);B=ungeteilt(B);
 if(A.length!=B.length||A.some((a,i)=>a.t!==B[i].t))throw new Error('andere Blasen: gleiche Saaten und Daten nehmen');
 for(const [i,a] of A.entries()){const b=B[i];if(a.art!=b.art)w[a.form+': '+a.art+' → '+b.art]=(w[a.form+': '+a.art+' → '+b.art]||0)+1;
  if((RANG[b.art]??-1)>(RANG[a.art]??-1))schlechter.push(b);else if(a.art==b.art&&b.n>a.n)mehr++}
 return{wechsel:w,schlechter,mehr}}
if(isMainThread&&import.meta.url==`file://${process.argv[1]}`&&process.argv.includes('--vergleich')){const a=process.argv.slice(2),i=a.indexOf('--vergleich'),L=f=>JSON.parse(fs.readFileSync(f,'utf8'));
 const r=vergleich(L(a[i+1]),L(a[i+2]));console.log(r.wechsel,'\nschlechter',r.schlechter.length,'· gleiche Art mit mehr Clips',r.mehr);for(const b of r.schlechter.slice(0,10))console.log(b.art,'|',b.v)}
else if(isMainThread&&import.meta.url==`file://${process.argv[1]}`&&process.argv.includes('--blasen')){const a=process.argv.slice(2),lauf=blasen({saaten:[7,11,13,17],teile:0});
 const {TEXTE}=await import('./stimme.mjs'),H=new Set(Object.values(TEXTE).flatMap(Object.keys)),has=k=>H.has(hash(k)),{grundBlasen}=await import('../coachpartie.js');
 const B=mitGrund(await lauf,has,grundBlasen).filter(b=>b.quelle=='durchgespielt').map(b=>{const r=blase(b.v,has,b.t);return{form:b.form,t:b.t,v:b.v,art:r.art,n:r.k?.length??0,...(b.von!=null?{von:b.von,teil:b.teil}:{})}});
 fs.writeFileSync(a[a.indexOf('--blasen')+1],JSON.stringify(B));console.log(B.length,'Blasen')}
else if(isMainThread&&import.meta.url==`file://${process.argv[1]}`&&process.argv.includes('--groesse')){const t0=Date.now(),a=process.argv.slice(2),ix=a.flatMap((x,i)=>x=='--index'?[a[i+1]]:[]);
 const {TEXTE,VOR}=await import('./stimme.mjs'),clips=ix.length?Object.assign({},...ix.map(p=>JSON.parse(fs.readFileSync(p,'utf8')).clips||{})):null,doc=fs.readFileSync(DOC,'utf8');
 const v=doc.match(/Davon gemessen und heute nicht ganz: ([^\n]*?)\.\n/)?.[1],text=groesseText(groesse(TEXTE,{vor:VOR,clips}),{rest:rest(),vorlagen:v,sek:Math.round((Date.now()-t0)/1000)});
 if(a.includes('--schreiben'))fs.writeFileSync(DOC,ersetze(doc,'groesse',text));console.log(text.split('\n').filter(l=>/^\*\*Seite|^Geeicht|Ton zusammen/.test(l)).join('\n'))}
else if(isMainThread&&import.meta.url==`file://${process.argv[1]}`&&process.argv.includes('--vorlagen')){const a=process.argv.slice(2),lauf=blasen({saaten:VORLAGEN_SAATEN,teile:0});
 const Q={'coachpartie.js':(await import('../coachpartie.js')).FEST,'vertiefung.js':(await import('../vertiefung.js')).FEST,'widerlegung.js':(await import('../widerlegung.js')).FEST,'warum.js':(await import('../warum.js')).FEST};
 const {SPRICH,GRUND}=await import('../coachpartie.js'),{TEXTE}=await import('./stimme.mjs'),H=new Set(Object.values(TEXTE).flatMap(Object.keys)),has=k=>H.has(hash(k)),daten=await vorlagenDaten(),{grundBlasen}=await import('../coachpartie.js'),B=mitGrund(await lauf,has,grundBlasen).filter(b=>b.quelle=='durchgespielt'||b.form=='Widerlegung'||b.form=='Warum');
 const KNOPF=['kBest','kPlatz','kNicht','kVerlockend','kKostet','kFalle','kRep','kLinie','planMehr','systemMehr','planStark','falleWar','aStatt','aAnteil','aAntwort','kFolge','kDanach','systemWo','autopilotWo'];
 const {text}=vorlagenBericht(vorlagen(B,vorlagenVon(Q),has),{daten,sprich:new Set([...Object.keys(SPRICH),'kFolge','kDanach','systemWo','autopilotWo']),knopf:new Set(KNOPF),saaten:VORLAGEN_SAATEN,grund:new Set(Object.values(GRUND).map(g=>g.t))});
 if(a.includes('--schreiben'))fs.writeFileSync(DOC,ersetze(fs.readFileSync(DOC,'utf8'),'vorlagen',text));console.log(text.split('\n').slice(-1)[0])}
else if(isMainThread&&import.meta.url==`file://${process.argv[1]}`){const t0=Date.now(),a=process.argv.slice(2),ix=a.flatMap((x,i)=>x=='--index'?[a[i+1]]:[]);
 const lauf=blasen(),{TEXTE}=await import('./stimme.mjs'),H=new Set(Object.values(TEXTE).flatMap(Object.keys)),has=k=>H.has(hash(k));
 const {luecken}=await import('./ton-luecken.mjs'),stellen=luecken(has);
 const {grundBlasen}=await import('../coachpartie.js'),je=zaehle(mitGrund(await lauf,has,grundBlasen),has,ix.length?aufgenommen(ix):null),B=bericht(je,{rec:ix.length>0,sek:Math.round((Date.now()-t0)/1000),stellen});
 if(a.includes('--schreiben'))fs.writeFileSync(DOC,ersetze(fs.existsSync(DOC)?fs.readFileSync(DOC,'utf8'):'# Ganze Sätze statt Tonstücke (SG)\n','stand',B));
 console.log(B.split('\n').slice(0,2).join('\n'))}
