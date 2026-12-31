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
import fs from 'node:fs';import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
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
 return(await laufe({saat})).map(x=>({form:FORM_ST4[x.wo.split(':')[0]]||x.wo,quelle:'durchgespielt',t:x.t,v:x.v}))}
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

// Abschnitt zwischen <!-- stand:anfang --> und <!-- stand:ende --> in docs/ton-ganz.md; der Rest der Datei bleibt
export const DOC=new URL('../docs/ton-ganz.md',import.meta.url);
export const ersetze=(txt,name,neu)=>{const a=`<!-- ${name}:anfang -->`,e=`<!-- ${name}:ende -->`,i=txt.indexOf(a),j=txt.indexOf(e);return i<0||j<0?txt.trimEnd()+`\n\n${a}\n${neu}\n${e}\n`:txt.slice(0,i+a.length)+'\n'+neu+'\n'+txt.slice(j)};
// aufgenommene Clips aus Index-Dateien (voice.js-Format {type, packs, clips:{hash:[…]}})
export const aufgenommen=pfade=>{const H=new Set(pfade.flatMap(p=>Object.keys(JSON.parse(fs.readFileSync(p,'utf8')).clips||{})));return k=>H.has(hash(k))};

if(isMainThread&&import.meta.url==`file://${process.argv[1]}`){const t0=Date.now(),a=process.argv.slice(2),ix=a.flatMap((x,i)=>x=='--index'?[a[i+1]]:[]);
 const lauf=blasen(),{TEXTE}=await import('./stimme.mjs'),H=new Set(Object.values(TEXTE).flatMap(Object.keys)),has=k=>H.has(hash(k));
 const {luecken}=await import('./ton-luecken.mjs'),stellen=luecken(has);
 const je=zaehle(await lauf,has,ix.length?aufgenommen(ix):null),B=bericht(je,{rec:ix.length>0,sek:Math.round((Date.now()-t0)/1000),stellen});
 if(a.includes('--schreiben'))fs.writeFileSync(DOC,ersetze(fs.existsSync(DOC)?fs.readFileSync(DOC,'utf8'):'# Ganze Sätze statt Tonstücke (SG)\n','stand',B));
 console.log(B.split('\n').slice(0,2).join('\n'))}
