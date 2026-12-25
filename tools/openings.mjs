// Lichess chess-openings (CC0) -> openings.json {fen3:"ECO Name"} mit deutschen Namen.  node tools/openings.mjs .cache/eco
import {Chess} from '../chess.js'; import {de} from '../explain.js'; import fs from 'fs';
// Längere Wendungen zuerst. Was hier fehlt, bleibt als Eigenname stehen (z. B. „Najdorf“).
const P=[["Anti-Qxd4 Move Order","Anti-Dxd4-Zugfolge"],["Queen's Gambit Declined","Abgelehntes Damengambit"],["Queen's Gambit Accepted","Angenommenes Damengambit"],["Queen's Gambit","Damengambit"],
["King's Gambit Accepted","Angenommenes Königsgambit"],["King's Gambit Declined","Abgelehntes Königsgambit"],["King's Gambit","Königsgambit"],
["King's Indian Defense","Königsindisch"],["King's Indian Attack","Königsindischer Angriff"],["Queen's Indian Defense","Damenindisch"],["Nimzo-Indian Defense","Nimzo-Indisch"],
["Bogo-Indian Defense","Bogo-Indisch"],["Old Indian Defense","Altindisch"],["Indian Defense","Indische Verteidigung"],["Semi-Slav Defense","Halbslawisch"],["Slav Defense","Slawisch"],
["Sicilian Defense","Sizilianisch"],["French Defense","Französisch"],["Caro-Kann Defense","Caro-Kann"],["Italian Game","Italienische Partie"],["Ruy Lopez","Spanische Partie"],
["Scotch Game","Schottische Partie"],["Scotch Gambit","Schottisches Gambit"],["Petrov's Defense","Russische Verteidigung"],["Four Knights Game","Vierspringerspiel"],["Three Knights Opening","Dreispringerspiel"],
["Two Knights Defense","Zweispringerspiel"],["Vienna Game","Wiener Partie"],["Vienna Gambit","Wiener Gambit"],["Center Game","Mittelgambit"],["Danish Gambit","Nordisches Gambit"],
["Bishop's Opening","Läuferspiel"],["King's Pawn Game","Königsbauernspiel"],["King's Pawn Opening","Königsbauernspiel"],["Queen's Pawn Game","Damenbauernspiel"],["King's Knight Opening","Königsspringerspiel"],
["English Opening","Englische Eröffnung"],["Dutch Defense","Holländisch"],["Scandinavian Defense","Skandinavisch"],["Alekhine Defense","Aljechin-Verteidigung"],["Pirc Defense","Pirc-Verteidigung"],
["Modern Defense","Moderne Verteidigung"],["Philidor Defense","Philidor-Verteidigung"],["Grünfeld Defense","Grünfeld-Indisch"],["Benoni Defense","Benoni"],["Catalan Opening","Katalanisch"],
["London System","London-System"],["Colle System","Colle-System"],["Trompowsky Attack","Trompowsky-Angriff"],["Torre Attack","Torre-Angriff"],["Réti Opening","Réti-Eröffnung"],
["Zukertort Opening","Zukertort-Eröffnung"],["Bird Opening","Bird-Eröffnung"],["Polish Opening","Polnische Eröffnung"],["Englund Gambit","Englund-Gambit"],["Latvian Gambit","Lettisches Gambit"],
["Elephant Gambit","Elefantengambit"],["Blackmar-Diemer Gambit","Blackmar-Diemer-Gambit"],["Benko Gambit","Wolga-Gambit"],["Budapest Defense","Budapester Gambit"],["Tarrasch Defense","Tarrasch-Verteidigung"],
["Nimzowitsch Defense","Nimzowitsch-Verteidigung"],["Owen Defense","Owen-Verteidigung"],["Ponziani Opening","Ponziani-Eröffnung"],["Fried Liver Attack","Gebratene Leber"],["Evans Gambit","Evans-Gambit"],
["Giuoco Piano","Giuoco Piano"],["Giuoco Pianissimo","Giuoco Pianissimo"],["Morphy Defense","Morphy-Verteidigung"],["Berlin Defense","Berliner Verteidigung"],["Accelerated Dragon","Beschleunigter Drache"],
["Dragon Variation","Drachenvariante"],["Advance Variation","Vorstoßvariante"],["Exchange Variation","Abtauschvariante"],["Classical Variation","Klassische Variante"],["Main Line","Hauptvariante"],
["Closed Variation","Geschlossene Variante"],["Open Variation","Offene Variante"],["Fianchetto Variation","Fianchetto-Variante"],["Symmetrical Variation","Symmetrische Variante"]];
const W={Variation:"Variante",Defense:"Verteidigung",Attack:"Angriff",Gambit:"Gambit",Countergambit:"Gegengambit",Opening:"Eröffnung",Game:"Partie",Accepted:"angenommen",Declined:"abgelehnt",
Line:"Linie",System:"System",Classical:"klassisch",Modern:"modern",Exchange:"Abtausch",Normal:"normal",Orthodox:"orthodox",Closed:"geschlossen",Open:"offen",Advance:"Vorstoß",Symmetrical:"symmetrisch",
Reversed:"umgekehrt",Knights:"Springer",Two:"Zwei",Four:"Vier",with:"mit",Main:"Haupt",Fianchetto:"Fianchetto",Accelerated:"beschleunigt",Pawn:"Bauer",Trap:"Falle"};
export function deName(n){let s=n;for(const[a,b]of P)s=s.split(a).join(b);return de(s.replace(/\b[A-Z][a-z]+\b|\bwith\b/g,w=>W[w]??w))}
if(process.argv[2]){const o={};
 for(const f of 'abcde')for(const l of fs.readFileSync(process.argv[2]+'/'+f+'.tsv','utf8').trim().split('\n').slice(1)){const [e,n,p]=l.split('\t');const c=new Chess();for(const m of p.replace(/\d+\.+\s*/g,'').split(/\s+/))c.move(m);o[c.fen().split(' ').slice(0,3).join(' ')]=e+' '+deName(n)}
 fs.writeFileSync('openings.json',JSON.stringify(o));console.log(Object.keys(o).length)}
