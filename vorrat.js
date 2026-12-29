// Vorrat (docs/vision-2500/PLAN.md, Abschnitt 22): je System ein tief vorausgerechneter Baum, damit Coach-Partie,
// Fallen-Runde, Vertiefung und „Zeig mir“ sofort antworten. Reines Modul: kein DOM, kein Speicher, keine Engine.
// Die Daten erzeugt tools/vorrat.mjs auf dem PC (Stockfish, feste Tiefe). Beschreibung: docs/vorrat.md.
//
// Paket (vorrat/<system>.json):
//   {v, id, name, seite:'w'|'b', erzeugt, sf:{tiefe, schluessel, multi}, k:{<epd>: Knoten}, rep:{n, pruef, offen}, kurz?}
//   rep = Prüfsumme der Repertoirezüge an den eigenen Stellungen des Pakets (Wächter, tools/vorrat.mjs), offen = Repertoirezüge ohne gerechnetes Kind
//   kurz? = {p, zuege}: Gegnerzüge unter der Erreichenswahrscheinlichkeit p stehen ohne Teilbaum da (Größe, docs/vorrat.md)
// Knoten:  {n?: Name der Eröffnung, e:[cp, tiefe], p?: Partien an der Stellung (human.json), z:[Zug]}
//          e = Bewertung der Stellung aus Sicht der eigenen Seite (`seite`), Matt = ±(10000-10n) wie in book.json.
// Zug:     {m: SAN, k: Art, d: Abstand zum besten Zug (cp, aus Sicht des Ziehenden, nie negativ), t: Tiefe,
//           a?: Anteil, n?: Partien (beides nur mit Beleg aus human.json, 1200 bis 1499), f?: Folge nach dem Zug (SAN,
//           beginnt mit der Antwort; fehlt, wenn der Baum nach dem Zug weitergeht: dann gilt weg()), r?: Grund (ein Satz), fa?: Name der Falle (traps.json), rep?: 1 = Zug des Repertoires}
//          Art k: 'b' bester, 'g' gleich gut, 's' spielbar, 'u' ungenau, 'f' Fehler (Schwellen in K, gilt für beide Seiten).
// Im Baum weiter geht es nach jedem Zug des Gegners mit Anteil oder Art 'b' bzw. Falle, nach eigenen Zügen nur mit dem
// Repertoirezug (ohne ihn mit dem besten, folgezug()); alle anderen eigenen Züge stehen nur mit Abstand, Folge und Grund da.
import {Chess} from './chess.js';
export const V=1;

// Schwellen an einer Stelle (docs/vorrat.md)
export const K={
 GLEICH_CP:15,    // Abstand darunter: gleich gut (kein Grund für mehr Tiefe, TASKS.md VR.2)
 SPIELBAR_CP:50,  // wie warum.js
 FEHLER_CP:150,   // wie repertoire.json (sf.fehler)
 ANTEIL_MIN:.02,  // Gegnerzüge ab diesem Anteil (human.json)
 MATT_CP:9000,    // ab diesem Betrag ist ein Wert ein Matt
};
export const ARTEN={b:'bester Zug',g:'gleich gut',s:'spielbar',u:'ungenau',f:'Fehler'};

export const epd=fen=>String(fen).trim().split(/\s+/).slice(0,4).join(' ');
export const art=d=>d<=0?'b':d<K.GLEICH_CP?'g':d<K.SPIELBAR_CP?'s':d<K.FEHLER_CP?'u':'f';

const cache=new Map;
// Paket laden (einmal je Sitzung). holen: fetch-artige Funktion (Tests geben eine eigene mit).
export function lade(id,{holen=globalThis.fetch,basis='vorrat/'}={}){
 if(!/^[a-z0-9-]+$/.test(id))return Promise.reject(Error('Ungültige Paketkennung: '+id));
 if(!cache.has(id))cache.set(id,Promise.resolve(holen(basis+id+'.json')).then(r=>{if(r&&r.ok===false)throw Error('Vorrat '+id+': '+r.status);return typeof r?.json=='function'?r.json():r})
  .then(p=>{if(!p||p.v!==V||!p.k)throw Error('Vorrat '+id+': falsches Format');return p}).catch(x=>{cache.delete(id);throw x}));
 return cache.get(id)}
export const vergiss=id=>id?cache.delete(id):cache.clear();
// BE.34: fertige Folgen (vorrat/<id>-folgen.json, tools/vorrat.mjs folgen) je Eröffnung der Liste „Zeig mir“ (Gruppe in lessons.js),
// angezeigt nach Art: Fallen (Falle aus traps.json, beide Seiten), Vorteil verwerten (Fehler des Gegners), häufige Fehler (eigene)
export const FOLGEN_VON={'Londoner System (Weiß)':'london','Caro-Kann (Schwarz)':'caro','Slawisch (Schwarz)':'slaw','Italienisch und Evans-Gambit (Weiß)':'ital','Übergänge (Schwarz)':'ander'};
export const FOLGEN_ART=[['falle','Fallen'],['verwerten','Vorteil verwerten'],['fehler','Häufige Fehler']];
export const folgenNachArt=l=>FOLGEN_ART.map(([a,t])=>[t,l.filter(f=>f.art==a)]).filter(x=>x[1].length);

const amZug=e=>e.split(' ')[1];
// Stellung abfragen (FEN oder EPD) -> {epd, am, eigen, n, e, p, z} oder null
export function stellung(P,fen){const k=epd(fen),x=P?.k?.[k];if(!x)return null;const am=amZug(k);return{...x,epd:k,am,eigen:am==P.seite,z:x.z||[]}}
export const name=(P,fen)=>P?.k?.[epd(fen)]?.n||null;

// Zug in SAN (auch UCI wie 'e2e4' oder 'e7e8q') -> SAN, null wenn nicht legal
export function san(fen,zug){try{const c=new Chess(fen.split(' ').length<6?epd(fen)+' 0 1':fen);
 const u=/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(zug)?{from:zug.slice(0,2),to:zug.slice(2,4),promotion:zug[4]}:String(zug).replace(/[?!]+$/,'');
 return c.move(u)?.san||null}catch{return null}}

// Zug einordnen -> {m, k, art (Wort), d, t, a?, n?, f:[SAN], r?, fa?} oder null (unbekannt: dann rechnet der Browser)
export function einordnen(P,fen,zug){const S=stellung(P,fen);if(!S)return null;const m=san(fen,zug);if(!m)return null;
 const z=S.z.find(x=>x.m==m);if(!z)return null;return{...z,art:ARTEN[z.k]||z.k,f:z.f?folge(z.f):weg(P,fen,m)}}
export const folge=f=>Array.isArray(f)?f:f?String(f).split(' ').filter(Boolean):[];
// Folge eines Zugs, der im Baum weitergeht (dort fehlt `f`): je Stellung der beste Zug, höchstens max Halbzüge
const zieh=(c,m)=>{try{return c.move(m)}catch{return null}};
export function weg(P,fen,m,max=8){const c=new Chess(epd(fen)+' 0 1'),f=[];if(!zieh(c,m))return f;
 while(f.length<max){const b=folgezug(P,c.fen());if(!b||!zieh(c,b.m))break;f.push(b.m)}return f}
// Zug, mit dem der Baum weitergeht: eigene Stellung der Repertoirezug (sonst der beste), Gegner die beste Verteidigung
export function folgezug(P,fen){const S=stellung(P,fen);if(!S)return null;return(S.eigen&&S.z.find(z=>z.rep))||bester(P,fen)}

// Bester Zug der Stellung (erster mit Art 'b', sonst kleinster Abstand)
export function bester(P,fen){const S=stellung(P,fen);if(!S||!S.z.length)return null;return S.z.find(z=>z.k=='b')||[...S.z].sort((a,b)=>a.d-b.d)[0]}

// Gegnerzug nach Häufigkeit ziehen. Gewicht = Partien (sonst Anteil); ohne Beleg der beste Zug.
// zufall: Funktion -> [0,1) (Tests geben eine feste mit). Optionen: min (Mindestanteil), ohneFehler (nur Züge unter FEHLER_CP).
export function ziehe(P,fen,zufall=Math.random,{min=K.ANTEIL_MIN,ohneFehler=false}={}){const S=stellung(P,fen);if(!S)return null;
 const L=S.z.filter(z=>(z.a||0)>=min&&(z.n||z.a)&&!(ohneFehler&&z.d>=K.FEHLER_CP));
 if(!L.length)return bester(P,fen);const w=L.map(z=>z.n||z.a),sum=w.reduce((a,b)=>a+b,0);let r=zufall()*sum;
 for(let i=0;i<L.length;i++){r-=w[i];if(r<0)return L[i]}return L[L.length-1]}

// Züge, nach denen der Baum weitergeht (siehe Kopf), mit der Folgestellung
export function weiter(P,fen){const S=stellung(P,fen);if(!S)return[];const c=new Chess(epd(fen)+' 0 1');
 const fz=folgezug(P,fen);
 return S.z.filter(z=>S.eigen?z===fz:(z.a||z.k=='b'||z.fa)).map(z=>{const d=new Chess(c.fen());return zieh(d,z.m)?{...z,fen:epd(d.fen())}:null}).filter(x=>x&&P.k[x.fen])}
