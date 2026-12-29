// RU.7 Ton-Lücken: Coach-Texte, die die App zeigt, aber nicht spricht.
// Drei Arten: (1) stumm – say()/ask() mit stummem dritten Argument (null, '', false) oder einem Ausdruck, der stumm werden kann;
// (2) nur innerHTML – Fließtext (ganzer Satz) direkt ins DOM, ohne say(); (3) ohne Sprechform – der Text wird gesprochen, lässt sich
// aber nicht aus festen Sätzen (tools/stimme.mjs TEXTE) und Zugansagen zusammensetzen (voice.js segments() liefert null).
// (1) und (2) liest das Werkzeug aus dem Quelltext (Aufrufe mit ihren Argumenten, Bildschirm aus der umgebenden Funktion);
// (3) prüft feste Texte im Quelltext (Zeichenketten, Vorlagen mit Zug vorn) und die Texte aus den Daten (zeigen-abdeckung texte()).
// Aufruf: node tools/ton-luecken.mjs [--schreiben]  (--schreiben ersetzt in docs/ton-luecken.md die Abschnitte „stand“ und „bekannt“,
// die Liste der bekannten Lücken; npm run check meldet neue als Hinweis)
import fs from 'node:fs';import {segments,sentences,norm,hash} from '../voice.js';

// Dateien mit Coach-Texten (say, ask, innerHTML); board.js fehlt mit Absicht: dessen say() ist die Ansage für Bildschirmleser (aria-live)
export const DATEIEN=['app.js','baum.js','kette.js','coachpartie-lauf.js','vertiefung-lauf.js','kapitel.js','varianten.js','folgen.js'];
const lies=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');

// Quelltext in Abschnitte zerlegen: Zeichenketten, Vorlagen und Kommentare überspringen, Klammern zählen
function ende(src,i){const q=src[i];// i steht auf ' " oder `; liefert Index nach dem schließenden Zeichen
 for(let j=i+1;j<src.length;j++){const c=src[j];if(c=='\\'){j++;continue}if(c==q)return j+1;
  if(q=='`'&&c=='$'&&src[j+1]=='{'){let d=1;j+=2;for(;j<src.length&&d;j++){const e=src[j];if(e=='\''||e=='"'||e=='`'){j=ende(src,j)-1;continue}if(e=='{')d++;else if(e=='}')d--}j--}}
 return src.length}
// Argumente ab der öffnenden Klammer bei i; {args, bis}
export function argumente(src,i){const args=[];let d=0,a=i+1;
 for(let j=i;j<src.length;j++){const c=src[j];
  if(c=='\''||c=='"'||c=='`'){j=ende(src,j)-1;continue}
  if(c=='/'&&src[j+1]=='/'){j=src.indexOf('\n',j);if(j<0)break;continue}
  if(c=='('||c=='['||c=='{')d++;
  else if(c==')'||c==']'||c=='}'){d--;if(!d){args.push(src.slice(a,j).trim());return{args:args.filter((x,k)=>x||k<args.length-1),bis:j+1}}}
  else if(c==','&&d==1){args.push(src.slice(a,j).trim());a=j+1}}
 return{args,bis:src.length}}

// umgebende Funktion: letzte Definition vor der Stelle auf Zeilenanfang (function x, const x=, export function x, x(){ in Objekten)
const DEF=/^(?:export\s+)?(?:async\s+)?function\s*\*?\s*([\w$]+)|^(?:export\s+)?(?:const|let)\s+([\w$]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[\w$]+)\s*=>|^ ?(?:async\s+)?([\w$]+)\s*\([^)]*\)\s*\{/;
const KEIN=new Set(['if','for','while','switch','catch','with','return','function']);
function funktionen(src){const L=[];let pos=0;for(const z of src.split('\n')){const m=z.match(DEF),n=m&&(m[1]||m[2]||m[3]);if(n&&!KEIN.has(n))L.push([pos,n]);pos+=z.length+1}return L}
const funkt=(F,i)=>{let n='(oben)';for(const [p,f] of F){if(p>i)break;n=f}return n};
const zeile=(src,i)=>src.slice(0,i).split('\n').length;

// say( / ask( / .say( / .ask( mit Argumenten; innerHTML-Zuweisungen mit ihrem Ausdruck (bis Zeilenende bzw. Anweisungsende)
export function aufrufe(datei,src=lies(datei)){const F=funktionen(src),A=[];
 for(const m of src.matchAll(/(?<![\w$])(?:[\w$]+\.)?(say|ask)\s*\(/g)){const vor=src.slice(Math.max(0,m.index-9),m.index);
  if(/function\s*$|const\s*$|let\s*$/.test(vor))continue;const {args}=argumente(src,m.index+m[0].length-1);
  A.push({datei,zeile:zeile(src,m.index),fn:m[1],funktion:funkt(F,m.index),args})}
 for(const m of src.matchAll(/\.innerHTML\s*\+?=/g)){let j=m.index+m[0].length,d=0;
  for(;j<src.length;j++){const c=src[j];if(c=='\''||c=='"'||c=='`'){j=ende(src,j)-1;continue}if('([{'.includes(c))d++;else if(')]}'.includes(c)){if(!d)break;d--}else if((c==';'||c==','||c=='\n')&&!d)break}
  A.push({datei,zeile:zeile(src,m.index),fn:'innerHTML',funktion:funkt(F,m.index),args:[src.slice(m.index+m[0].length,j).trim()]})}
 return A.sort((a,b)=>a.zeile-b.zeile)}

// Wie spricht ein Aufruf? stumm | bedingt | fest | vorlage | daten ; innerHTML: text | leer
const STUMM=/^(?:null|''|""|``|false|0|undefined)$/;
const literal=s=>/^(['"])(?:\\.|(?!\1).)*\1$/.test(s)?s.slice(1,-1).replace(/\\(.)/g,'$1'):null;
// Fließtext in HTML: sichtbarer Text ohne Tags, ganze Sätze (mindestens vier Wörter und ein Satzzeichen)
export const fliesstext=s=>{const t=s.replace(/\$\{[^}]*\}/g,' X ').replace(/<[^>]*>/g,' ').replace(/&\w+;/g,' ').replace(/\\n/g,' ');
 return(t.match(/[A-ZÄÖÜ][^<>`'"{}]*?[a-zäöüß][^<>`'"{}]*?[.!?](?=\s|$)/g)||[]).map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>x.split(' ').length>=4)};
// Überschriften (h1 bis h6, auch mit Tags darin) sind kein Fließtext
export const ohneKopf=s=>s.replace(/<h([1-6])\b[^>]*>[\s\S]*?<\/h\1>/g,' ');
export function art(a){
 if(a.fn=='innerHTML'){const st=[...a.args[0].matchAll(/(['"`])((?:\\.|(?!\1)[\s\S])*)\1/g)].flatMap(m=>fliesstext(ohneKopf(m[2])));return st.length?{art:'text',text:st[0],n:st.length}:{art:'leer'}}
 const [t,,v]=a.args;if(!t||STUMM.test(t))return{art:'leer'};
 if(a.args.length>=3&&STUMM.test(v))return{art:'stumm',text:t};
 if(a.args.length>=3&&/(?:\?|&&|\|\|)[^,]*(?:null|''|false)|(?:null|''|false)\s*:/.test(v))return{art:'bedingt',text:t,v};
 const q=a.args.length>=3?v:t,l=literal(q);
 if(l!=null)return{art:'fest',text:l};
 if(/^`/.test(q))return{art:'vorlage',text:q.slice(1,-1)};
 return{art:'daten',text:q}}

// Bildschirm bzw. Übungsform je Funktion (umgebende Funktion im Quelltext, von Hand zugeordnet); sonst „Datei · Funktion“
const ZU=(bs,...fn)=>Object.fromEntries(fn.map(f=>[f,bs]));
export const BILDSCHIRM={
 ...ZU('App allgemein','start','say','ask','line','acts','zgEigen','zgAusf','zgTempo','tab','sheet','leer','timerStart'),
 ...ZU('Lektion','lesson','userMove','threat','rechnend'),
 ...ZU('Erklärung nach dem Zug','folgeZeig','pointeZeig','entscheidZeig','widerlegt','faustSag','faustFolge','urteilWege','rangZeig','wegeZeig','beurteilt','partieZeig','richtigZeig','ideeZeig','tippMitImpuls','merkSag','urteilErklaer'),
 ...ZU('Taktik','puzzle','erklaere','mistake','ursacheFragen'),
 ...ZU('Partie gegen den Coach','game','judge','punish','urteil','antwortZeig'),
 ...ZU('Ernstfall','ernstGame'),...ZU('Chance verwerten','verwerten','chance'),...ZU('Endspiel','ending'),...ZU('Matt in Zügen','matt'),
 ...ZU('Auswertung eigener Partien','review','liText','ladeMeine','schnell','ladeKp'),
 ...ZU('Sicher oder Falle?','tue','paarFrage','kontrast','weg','sicherKarte'),
 ...ZU('Blickschule','bsNetz','bsZuschauen','bsUrteil','bsGefuehrt','bsKontrolle','bsFrei'),
 ...ZU('Deine Fehler','bfNaechste','bfStart'),...ZU('Nachbesprechung','nbStart'),...ZU('Prüfung','pruefung'),
 ...ZU('Heute / Training','ueb','stepItem','train'),...ZU('Zugkarten','zugKarte'),...ZU('Widerlegung','widerlege'),...ZU('Musterblitz','musterblitz'),
 ...ZU('Mein Repertoire','baumStart','baumWahl','baumAnsehen'),...ZU('Sparring','baumSparring','sparListeHTML'),
 ...ZU('Repertoire-Hilfe (Sparring, Kofferpacken, Zugkarten)','ruHilfe'),...ZU('Ähnliche Stellungen','zwillingWahl','zwillingLauf','zwillinge'),
 ...ZU('Musterkarten','musterLauf'),...ZU('Kofferpacken','koffer','zugListeHTML','kettenWahl','kettenLauf','zugSpielen','fehlerRunde','warumFrage','kette.js:pruefen'),
 ...ZU('Kapitel','kapSchritt')};
const DATEI_BS={'coachpartie-lauf.js':'Coach-Partie','vertiefung-lauf.js':'Vertiefung','kapitel.js':'Kapitel','varianten.js':'Nebenvarianten (Lektion)','folgen.js':'Folgen'};
export const bild=a=>BILDSCHIRM[a.datei+':'+a.funktion]||DATEI_BS[a.datei]||BILDSCHIRM[a.funktion]||`${a.datei.replace('.js','')} · ${a.funktion}`;
// wer schließen darf: ru in baum.js, kette.js und an den Repertoire-Stellen in app.js; sonst wiring an den Integrator bzw. die Spur der Datei
const RU_APP=new Set(['baumStart','koffer','zugKarte']);
export const zustaendig=a=>a.datei=='baum.js'||a.datei=='kette.js'||a.datei=='app.js'&&RU_APP.has(a.funktion)?'ru':['app.js','coachpartie-lauf.js','vertiefung-lauf.js'].includes(a.datei)?'andere Spur':'Integrator';

// Platzhalter ${…} einer Vorlage ersetzen (verschachtelt): Zug -> Beispielzug, sonst § (Daten oder Zahl)
const BSP_ZUG='Sf3';
export function fuellen(q,zug=BSP_ZUG){let o='';for(let i=0;i<q.length;i++){if(q[i]=='$'&&q[i+1]=='{'){let d=1,j=i+2;for(;j<q.length&&d;j++){const c=q[j];if(c=='\''||c=='"'||c=='`'){j=ende(q,j)-1;continue}if(c=='{')d++;else if(c=='}')d--}
  const ex=q.slice(i+2,j-1);o+=/\bde\(|\bsan\b|\bsoll\b|\bzug\b|\bm\.san\b/i.test(ex)&&!/\.(?:join|map)\(/.test(ex)?zug:'§';i=j-1}else if(q[i]=='\\'){o+=q[i+1];i++}else o+=q[i]}return o}
// Zeichenketten und Vorlagen in einem Ausdruck (etwa a?'x':`y ${z}`); Vorlagen gefüllt
export const stuecke=q=>[...q.matchAll(/(['"`])((?:\\.|(?!\1)[\s\S])*)\1/g)].map(m=>m[1]=='`'?fuellen(m[2]):m[2].replace(/\\(.)/g,'$1')).filter(t=>/\p{L}{2}/u.test(t)&&/[.!?:]$|\s/.test(t.trim()));

// Sprechform eines Textes: 'ja' | 'zusammengesetzt' (Satz mit Daten oder Zahl im Satz) | 'nein' (feste Teile fehlen in der Satzliste)
// has(k): Satz k (voice.js norm) ist ein fester Satz oder eine Zugansage
// Satz je Wert fest: eine Zahl im Satz zählt als gesprochen, wenn der Satz für jede Zahl von 1 bis 20 vertont ist (saetze.js alle(); die
// längste Linie in linien.json hat 20 Züge)
export const ZAHLEN=Array.from({length:20},(_,i)=>i+1);
export function sprechform(t,has){let z=false,lauf=[];const pruef=()=>{const ok=!lauf.length||segments(lauf.join(' '),has);lauf=[];return ok};
 for(const s of sentences(t)){if(/^[^§]*§[^§]*$/.test(s)&&ZAHLEN.every(n=>has(norm(s.replace('§',n))))){lauf.push(s.replace('§','7'));continue}
  const r=s.replace(/^§[.!?:]?$/,'');if(r.includes('§')||!r){if(r)z=true;if(!pruef())return'nein';continue}lauf.push(r)}
 if(!pruef())return'nein';return z?'zusammengesetzt':'ja'}

// Gründe, warum eine Stelle bewusst stumm bleibt (wie ausnahme() in tools/zeigen-abdeckung.mjs); null = offen
// einzelne Stellen, die bewusst Anzeige bleiben: [Datei, Funktion, Art, Text, Grund]
export const STELLEN=[
 ['baum.js','baumWahl','text',/Stellungen, bis Zug/,'Bericht mit Zahlen (Stellungen, Tiefe, Fallen, Übergänge, letztes Sparring): bleibt Anzeige im Kopf'],
 ['kette.js','fehlerRunde','text',/Zug X bis X/,'Kopf mit Zugnummern; die Aufgabenzeile spricht „Noch einmal ab Zug …“ und den Satz dazu (ask, drittes Argument)'],
 ['kette.js','kettenWahl','text',/^(?:Ohne Anzeige und ohne Tipp|Ich zeige dir einen Block)/,'Auswahlmenü: Beschreibung des Modus wie ein Knopftext; gesprochen wird die Übung selbst'],
 ['kette.js','pruefen','text',/Ohne Anzeige/,'Kopf der Prüfung; die Aufgabenzeile spricht denselben Inhalt (ask, drittes Argument)']];
export function grund(x){const t=x.text||'';
 for(const [d,f,a,re,g] of STELLEN)if(x.datei==d&&x.funktion==f&&x.art==a&&re.test(t))return g;
 if(x.funktion=='baumSparring'&&x.fn=='say')return'BE.3: im Sparring spricht nur der Begleiter (tests/be.test.mjs); Buchende über die Aufgabenzeile';
 if(x.funktion=='start')return'Fehlermeldung der App';
 if(/\$\{[^}]*(?:\.length\b|\bn\b|\bsek\b|\bzeit\b|\.r\b|\bd\b|\.zuege\b|\.treffer\b|\.tiefe\b|\.laenge\b|\.richtig\b|\bDate\b|toFixed|\bround\b|\brt\b|\.nr\b|\.ziel\b|\.limit\b|\.sek\b)/.test(t)||/\d/.test(t.replace(/\$\{[^}]*\}/g,'')))return'Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs';
 if(x.klasse=='stat')return'Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl)';
 return null}
const VORSCHLAG={
 stumm:x=>x.sprechbar=='ja'?'feste Sätze: drittes Argument weglassen, Satz in saetze.js FEST':x.sprechbar=='zusammengesetzt'?'in „fester Satz: Zug.“ bzw. „Zug, dann fester Rest“ umformen':'Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen',
 bedingt:x=>'stummer Zweig: '+VORSCHLAG.stumm(x),
 text:()=>'Fließtext nur im DOM: Satz zusätzlich über say() bzw. ask() sagen oder als Überschrift lassen',
 nein:()=>'fehlende feste Teile in saetze.js FEST (bzw. Datenliste für tools/stimme.mjs) aufnehmen',
 zusammengesetzt:()=>'Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen'};

// Lücken im Quelltext: [{wo, datei, funktion, zeile, art, text, grund?, vorschlag, zustaendig, schluessel}]
// art: stumm | bedingt | text (nur innerHTML) | nein (fester Text ohne Sprechform) | zusammengesetzt (Vorlage mit Daten im Satz)
export function luecken(has,{dateien=DATEIEN,quelle=lies}={}){const L=[];
 for(const d of dateien)for(const a of aufrufe(d,quelle(d))){const x=art(a),klasse=literal(a.args[1]||'')||'';let e=null;
  if(x.art=='stumm'||x.art=='bedingt'){const S=stuecke(x.text),f=S.map(t=>has?sprechform(t,has):'?');e={art:x.art,sprechbar:!S.length?'daten':!has?'?':f.includes('nein')?'nein':f.includes('zusammengesetzt')?'zusammengesetzt':'ja'}}
  else if(x.art=='text')e={art:'text'};
  else if(has&&(x.art=='fest'||x.art=='vorlage')){const f=sprechform(x.art=='fest'?x.text:fuellen(x.text),has);if(f!='ja')e={art:f}}
  if(!e)continue;const y={wo:bild(a),datei:d,funktion:a.funktion,fn:a.fn,zeile:a.zeile,...e,text:x.text.replace(/\s+/g,' ').slice(0,200),klasse};
  const g=grund(y);if(g)y.grund=g;y.vorschlag=(VORSCHLAG[y.art]||(()=>''))(y);y.zustaendig=zustaendig(a);y.schluessel=schluessel(y);delete y.klasse;L.push(y)}
 return L}
// stabiler Schlüssel ohne Zeilennummer (app.js ändern viele Spuren): Datei, Funktion, Art, Anfang des Textes
export const schluessel=y=>`${y.datei}|${y.funktion}|${y.art}|${norm(y.text.replace(/\$\{[^}]*\}/g,' ')).slice(0,60)}`;
// statische Lücken (ohne Satzliste, schnell): für npm run check
export const STATISCH=['stumm','bedingt','text'];
export const neu=(L,bekannt)=>{const B=new Set(bekannt);return L.filter(x=>STATISCH.includes(x.art)&&!x.grund&&!B.has(x.schluessel))};

// Satzliste: alle festen Sätze aus tools/stimme.mjs, dazu die RU-Sätze, die stimme.mjs erst nach dem wiring (RU.6) liest, und Zugansagen
export async function satzliste(){const {TEXTE}=await import('./stimme.mjs'),H=new Set(Object.values(TEXTE).flatMap(Object.keys));
 const Ur=await import('../unterschied.js'),J=f=>JSON.parse(lies(f)),ru=new Set;
 for(const t of Ur.RU6_SAETZE(J('unterschied.json'),J('repertoire.json'))){const k=hash(norm(t));if(!H.has(k))ru.add(k)}
 return{has:k=>H.has(hash(k))||ru.has(hash(k)),hasOhneRu:k=>H.has(hash(k)),ru:ru.size}}

// Texte aus den Daten (zeigen-abdeckung texte(): Lektion, Warum, Kofferpacken, Repertoire, Musterkarten, Begleiter, Blickschule,
// Widerlegung): je Text die Sprechform. Kofferpacken nennt Züge mit Nummer („5.Sbd2“) mitten im Satz – die Stimme kann das nicht.
export const DATEN_GRUND={
 Repertoire:'Notizen aus repertoire.json (Fehler an der Kante, Falle, Übergang, Plan): im Sparring bewusst stumm (BE.3), in „Baum ansehen“ Kästen zum Lesen. Gut zwei Drittel nennen Züge mitten im Satz („Lf4 vor e3. Danach e3, Sf3, c3“), die übrigen Zahlen („1,5 Bauerneinheiten“) oder Namen; eine Satzliste allein hilft nicht. Vorschlag: beim Erzeugen von repertoire.json Sätze ohne Zug und Zahl in der Mitte („fester Satz: Zug.“) bilden, dann als Datenliste in tools/stimme.mjs wie RU6_SAETZE',
 Widerlegung:'Sätze rechnet widerlegung.js aus der Engine (Material, Bauernwert mit Zahl, Zug mitten im Satz); vertont sind nur die festen Teile aus FEST. Vorschlag: Vorlagen als „fester Satz: Zug.“ (widerlegung.js, Integrator)'};
export async function datenLuecken(has){const {texte}=await import('./zeigen-abdeckung.mjs'),T=await texte(),je={};
 for(const t of T){if(t.form=='Kofferpacken'&&/ o\d+$/.test(t.quelle))continue;// Antworten stehen auf Knöpfen
  const s=je[t.form]??={texte:0,nein:0,bsp:[]};s.texte++;if(segments(t.text,has))continue;s.nein++;if(s.bsp.length<3)s.bsp.push(t.text.replace(/\s+/g,' ').slice(0,140))}
 return je}

const zelle=s=>String(s).replace(/\|/g,'\\|');
export function bericht(L,D,{ru=0}={}){const z=[],offen=L.filter(x=>!x.grund),arten=['stumm','bedingt','text','nein','zusammengesetzt'];
 const bs=[...new Set(L.map(x=>x.wo))].sort((a,b)=>a.localeCompare(b,'de'));
 z.push(`Stand ${new Date().toISOString().slice(0,10)}, \`node tools/ton-luecken.mjs\`: ${L.length} Stellen im Quelltext, davon ${offen.length} offen und ${L.length-offen.length} mit Grund.`,
  `Sprechform geprüft gegen die Satzliste aus \`tools/stimme.mjs\` (dazu ${ru} RU-Sätze, die erst nach dem wiring RU.6 vertont werden) und die Zugansagen.`,'',
  'Spalten: **stumm** = drittes Argument von `say`/`ask` stumm; **bedingt** = stumm in einem Zweig; **nur HTML** = Fließtext nur über `innerHTML`;',
  '**ohne Sprechform** = gesprochen, aber feste Teile fehlen in der Satzliste; **zusammengesetzt** = Daten oder Zahl mitten im Satz. Zahl in Klammern: davon mit Grund.','',
  '| Bildschirm / Übungsform | stumm | bedingt | nur HTML | ohne Sprechform | zusammengesetzt | Beispiel (offen) |','|---|--:|--:|--:|--:|--:|---|');
 for(const b of bs){const X=L.filter(x=>x.wo==b),n=a=>{const Y=X.filter(x=>x.art==a),g=Y.filter(x=>x.grund).length;return Y.length?Y.length+(g?` (${g})`:''):'–'},o=X.find(x=>!x.grund);
  z.push(`| ${b} | ${arten.map(n).join(' | ')} | ${o?'„'+zelle(o.text.slice(0,90))+'“':'–'} |`)}
 z.push('','### Texte aus den Daten','','Je Übungsform: Texte aus den Daten (wie `tools/zeigen-abdeckung.mjs` sie sammelt), die sich nicht aus festen Sätzen und Zugansagen zusammensetzen lassen.','',
  '| Übungsform | Texte | ohne Sprechform | Beispiele | Grund und Vorschlag |','|---|--:|--:|---|---|');
 for(const [f,s] of Object.entries(D))z.push(`| ${f} | ${s.texte} | ${s.nein} | ${s.bsp.map(t=>'„'+zelle(t)+'“').join(' ')||'–'} | ${s.nein?zelle(DATEN_GRUND[f]||'offen'):'–'} |`);
 z.push('','### Offene Stellen','','| Bildschirm | Stelle | Art | Text | Vorschlag | zuständig |','|---|---|---|---|---|---|');
 for(const x of offen)z.push(`| ${x.wo} | \`${x.datei}:${x.zeile}\` ${x.funktion} | ${x.art} | ${zelle(x.text.slice(0,120))} | ${zelle(x.vorschlag)} | ${x.zustaendig} |`);
 z.push('','### Bewusst stumm (mit Grund)','','| Bildschirm | Stelle | Art | Text | Grund |','|---|---|---|---|---|');
 for(const x of L.filter(x=>x.grund))z.push(`| ${x.wo} | \`${x.datei}:${x.zeile}\` ${x.funktion} | ${x.art} | ${zelle(x.text.slice(0,100))} | ${zelle(x.grund)} |`);
 return z.join('\n')}

// Abschnitt zwischen <!-- name:anfang --> und <!-- name:ende --> in docs/ton-luecken.md
export const DOC=new URL('../docs/ton-luecken.md',import.meta.url);
export function abschnitt(txt,name){const a=`<!-- ${name}:anfang -->`,e=`<!-- ${name}:ende -->`,i=txt.indexOf(a),j=txt.indexOf(e);return i<0||j<0?null:txt.slice(i+a.length,j).trim()}
const ersetze=(txt,name,neu)=>{const a=`<!-- ${name}:anfang -->`,e=`<!-- ${name}:ende -->`,i=txt.indexOf(a),j=txt.indexOf(e);return i<0||j<0?txt.trimEnd()+`\n\n${a}\n${neu}\n${e}\n`:txt.slice(0,i+a.length)+'\n'+neu+'\n'+txt.slice(j)};
// bekannte offene Stellen (Schlüssel) aus dem Abschnitt „bekannt“ der Doku (JSON-Liste in einem Codeblock)
export function bekannt(txt=fs.existsSync(DOC)?fs.readFileSync(DOC,'utf8'):''){const b=abschnitt(txt,'bekannt');if(!b)return[];try{return JSON.parse(b.replace(/^```json\n|\n```$/g,''))}catch{return[]}}

if(import.meta.url==`file://${process.argv[1]}`){const S=await satzliste(),L=luecken(S.has),D=await datenLuecken(S.has),B=bericht(L,D,{ru:S.ru});
 if(process.argv.includes('--schreiben')){let t=fs.existsSync(DOC)?fs.readFileSync(DOC,'utf8'):'# Ton-Lücken\n';t=ersetze(t,'stand',B);
  t=ersetze(t,'bekannt','```json\n'+JSON.stringify([...new Set(L.filter(x=>STATISCH.includes(x.art)&&!x.grund).map(x=>x.schluessel))].sort(),null,0).replace(/","/g,'",\n"')+'\n```');fs.writeFileSync(DOC,t)}
 console.log(B.split('\n').slice(0,2).join('\n'));for(const x of neu(L,bekannt()))console.log('NEU',x.wo,`${x.datei}:${x.zeile}`,x.art,'–',x.text.slice(0,100))}
