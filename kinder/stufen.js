// Lernweg für Kinder und Einsteiger (docs/vision-2500/PLAN.md, Abschnitt 24.3; TASKS.md, Schnittstelle der Kinder-Spuren).
// Reines Modul: kein DOM, kein Speicher, keine Engine. Texte sind {k8, k5?, k11?, k14?}; fehlt eine Gruppe, gilt k8.
// Jedes Thema gehört genau zu einer Stufe. Die Lektionen einer Stufe stehen in kinder/stufen/<n>.json (DATEIEN) und werden
// mit laden(stufe, daten) übergeben; ohne Daten liefert lektionen() [].
//
// Lektion {id, stufe, thema, titel, ziel, schritte}; Schritt {id, art, fen, seite, text, ...}:
//   zeig      zuege? (SAN ab fen, zum Vorspielen), pfeile? [[von, nach]], felder? (hervorheben)
//   zusammen  Aufgabe mit Hilfe vorab (pfeile, felder); allein: Aufgabe ohne Hilfe. Beide haben aufgabe:'zug'|'felder'|'wahl',
//             ziel (zug: alle erlaubten SAN, felder: alle anzutippenden Felder, wahl: Index in wahl), hilfe, warum
//             (Erklärung nach der Antwort), wahl? [Text]. seite = Seite am Zug.
//   spiel     kleines Spiel ab fen gegen den Gegner: ziel 'matt' (Matt setzen), 'mehr' (mehr Wert als am Anfang),
//             'halten' (keinen Wert verlieren, nicht matt werden), grenze = Zahl der eigenen Züge, hilfe.
//   seite = Farbe des Kindes (unten auf dem Brett).
export const STUFEN=[
 {id:0,titel:{k8:'So ziehen die Figuren',k5:'Die Figuren',k11:'So ziehen die Figuren',k14:'Die Zugregeln der Figuren'},themen:['turm','laeufer','dame','koenig','springer','bauer','schlagen']},
 {id:1,titel:{k8:'Schach, Matt und Sonderregeln',k5:'Schach und Matt',k11:'Schach, Matt und Sonderregeln',k14:'Schach, Matt, Patt und Sonderregeln'},themen:['schach','abwehr','matt','patt','rochade','umwandlung','enpassant']},
 {id:2,titel:{k8:'Nichts verschenken',k5:'Nichts verschenken',k11:'Nichts verschenken',k14:'Kein Material verschenken'},themen:['wert','gedeckt','ungedeckt','tausch','drohung']},
 {id:3,titel:{k8:'Matt setzen',k5:'Matt setzen',k11:'Matt setzen',k14:'Matt setzen'},themen:['matt1','mattdame','mattturm','grundreihe','schaefermatt']},
 {id:4,titel:{k8:'Erste Taktik'},themen:['gabel','fesselung','spiess','abzug']},
 {id:5,titel:{k8:'Die Eröffnung'},themen:['mitte','entwicklung','italienisch','schwarz_e4','schwarz_d4','fallen']},
 {id:6,titel:{k8:'Dein erstes Turnier'},themen:['uhr','beruehrt','notation','remis','ruhe']}];

// Anzeigenamen der Themen, kurz genug für eine Aufzählung in einem Satz.
export const NAMEN={turm:'Turmzüge',laeufer:'Läuferzüge',dame:'Damenzüge',koenig:'Königszüge',springer:'Springerzüge',
 bauer:'Bauernzüge',schlagen:'Schlagen',schach:'Schach erkennen',abwehr:'Schach abwehren',matt:'Matt erkennen',patt:'Patt erkennen',
 rochade:'Rochade',umwandlung:'Umwandlung',enpassant:'en passant',wert:'Werte der Figuren',gedeckt:'gedeckte Figuren',
 ungedeckt:'ungedeckte Figuren finden',tausch:'Tauschen',drohung:'die Frage „Was will er?“',matt1:'Matt in einem Zug',
 mattdame:'Matt mit der Dame',mattturm:'Matt mit zwei Türmen',grundreihe:'Grundreihenmatt',schaefermatt:'Schäfermatt',
 gabel:'Gabel',fesselung:'Fesselung',spiess:'Spieß',abzug:'Abzug',mitte:'Kampf um die Mitte',entwicklung:'Figuren herausbringen',
 italienisch:'Italienisch',schwarz_e4:'Schwarz gegen 1. e4',schwarz_d4:'Schwarz gegen 1. d4',fallen:'Eröffnungsfallen',
 uhr:'Schachuhr',beruehrt:'berührt – geführt',notation:'Mitschreiben',remis:'Remis',ruhe:'Ruhe vor dem Zug'};

const VON=Object.fromEntries(STUFEN.flatMap(s=>s.themen.map(t=>[t,s.id])));
// Stufe eines Themas oder undefined
export const stufeVon=t=>VON[t];
// Text in der Altersgruppe, sonst k8
export const text=(t,gruppe='k8')=>t==null?null:typeof t=='string'?t:t[gruppe]??t.k8;

// Dateien mit Lektionen je Stufe (relativ zum Wurzelverzeichnis der App)
export const DATEIEN={0:'kinder/stufen/0.json',1:'kinder/stufen/1.json',2:'kinder/stufen/2.json',3:'kinder/stufen/3.json',4:'kinder/stufen/4.json',5:'kinder/stufen/5.json'};
const D={};
// Daten einer Stufe übergeben; -> Zahl der Lektionen
export function laden(stufe,d){D[stufe]=d;return d.l.length}

// Texte in der Altersgruppe auflösen (fehlt sie, gilt k8); wahl ist eine Liste von Texten
const aufloesen=(o,g,K)=>{const r={...o};for(const k of K)if(r[k]!=null)r[k]=text(r[k],g);if(r.wahl)r.wahl=r.wahl.map(t=>text(t,g));return r};
// -> [{id, stufe, thema, titel, ziel, schritte}] mit Texten als Zeichenketten der Gruppe; [] ohne Daten
export function lektionen(stufe,gruppe='k8'){const d=D[stufe];if(!d)return[];
 return d.l.map(L=>({...aufloesen(L,gruppe,['titel','ziel']),stufe,schritte:L.schritte.map(s=>{const {regel,...r}=s;return aufloesen(r,gruppe,['text','hilfe','warum'])})}))}

// Ist die Eingabe richtig? Für Schritte (aufgabe) und Prüfungsaufgaben (art). zug: SAN (Schach- und Mattzeichen egal),
// felder: Liste der Felder (Reihenfolge egal), wahl: Index
export function richtig(a,eingabe){const art=a.aufgabe||a.art,ohne=s=>String(s).replace(/[+#?!]/g,'');
 if(art=='zug')return a.ziel.some(m=>ohne(m)==ohne(eingabe));
 if(art=='felder'){const e=[...new Set(eingabe||[])];return e.length==a.ziel.length&&e.every(f=>a.ziel.includes(f))}
 if(art=='wahl')return+eingabe===a.ziel;return false}
