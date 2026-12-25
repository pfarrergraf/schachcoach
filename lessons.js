// Sammelt alle Lektionspakete (Format: lessons/ANLEITUNG.md), ordnet Gruppen zu und legt die Lernreihenfolge fest.
import {LESSONS as basis} from './lessons/basis.js';
import {LESSONS as offen} from './lessons/offen.js';
import {LESSONS as london} from './lessons/london.js';
import {LESSONS as weiss} from './lessons/weiss-e4.js';
import {LESSONS as drachen} from './lessons/sizi-drachen.js';
import {LESSONS as klassisch} from './lessons/sizi-klassisch.js';
import {LESSONS as d4} from './lessons/d4-schwarz.js';
import {LESSONS as plaeneLondon} from './lessons/plaene-london.js';
import {LESSONS as plaeneItal} from './lessons/plaene-italienisch.js';
import {LESSONS as plaeneDrachen} from './lessons/plaene-drachen.js';
import {LESSONS as plaeneKid} from './lessons/plaene-koenigsindisch.js';
import {LESSONS as erg} from './lessons/ergaenzung.js';
const G={'Italienisch und Evans-Gambit (Weiß)':'ital-main fried-liver blackburne evans-main greco evans-declined','Offene Spiele 1.e4 e5 (Schwarz)':'two-knights-black noah','Gegen Seltenes (Weiß)':'legal petrov','Gegen Sizilianisch (Weiß)':'alapin','Sizilianisch: gegen Nebenvarianten (Schwarz)':'siberian','Gegen Französisch (Weiß)':'french-adv','Gegen Caro-Kann (Weiß)':'caro-smother','Caro-Kann (Schwarz)':'caro-main','Damengambit (Weiß)':'qga englund lasker-trap','Damengambit abgelehnt (Schwarz)':'qgd-main elephant','Budapester Gambit (Schwarz)':'kieninger'};
for(const g in G)for(const id of G[g].split(' '))basis.find(l=>l.id==id).group=g;
// Reihenfolge der Gruppen in der Übersicht
const ORDER=['Italienisch und Evans-Gambit (Weiß)','Londoner System (Weiß)','Spanisch (Weiß)','Schottisch (Weiß)','Damengambit (Weiß)','Gegen Sizilianisch (Weiß)','Gegen Französisch (Weiß)','Gegen Caro-Kann (Weiß)','Gegen Skandinavisch (Weiß)','Gegen Pirc und Modern (Weiß)','Gegen Seltenes (Weiß)','Offene Spiele 1.e4 e5 (Schwarz)','Sizilianisch: Beschleunigter Drachen (Schwarz)','Sizilianisch: Drachen (Schwarz)','Sizilianisch: Najdorf (Schwarz)','Sizilianisch: Sweschnikow (Schwarz)','Sizilianisch: Taimanow (Schwarz)','Sizilianisch: gegen Nebenvarianten (Schwarz)','Caro-Kann (Schwarz)','Damengambit abgelehnt (Schwarz)','Königsindisch (Schwarz)','Slawisch (Schwarz)','Übergänge (Schwarz)','Muster: Caro-Kann und Slawisch (Schwarz)','Nimzo-Indisch (Schwarz)','Budapester Gambit (Schwarz)','Gegen das Londoner System (Schwarz)',
 // Mittelspielpläne nach den Eröffnungen (Spur E2)
 'Londoner System: Pläne (Weiß)','Italienisch: Pläne (Weiß)','Sizilianisch: Pläne (Schwarz)','Königsindisch: Pläne (Schwarz)'];
const rk=l=>{const i=ORDER.indexOf(l.group);return i<0?99:i};
export const LESSONS=[...basis,...offen,...london,...weiss,...drachen,...klassisch,...d4,...erg,...plaeneLondon,...plaeneItal,...plaeneDrachen,...plaeneKid].sort((a,b)=>rk(a)-rk(b));
// Voreingestelltes Repertoire (Weiß: Italienisch und London, Schwarz: Caro-Kann, Slawisch und Sizilianisch); in der App umstellbar
export const REP=ORDER.filter(g=>/^(Italienisch|Londoner|Caro-Kann|Slawisch|Sizilianisch)/.test(g));
// Lernweg: erst das Repertoire (je Gruppe eine Kostprobe, dann der Rest), danach alle übrigen Eröffnungen
const START='ital-main fried-liver ital-d3-main offen-schaefermatt blackburne offen-italienisch london-main evans-main london-b2'.split(' ');
const seen={};LESSONS.forEach(l=>{l.pos=(seen[l.group]=(seen[l.group]??-1)+1)});
const out=l=>REP.includes(l.group)?0:1;
export const PATH=[...LESSONS].sort((a,b)=>{const s=l=>{const i=START.indexOf(l.id);return i>=0?i:100+l.pos*100+rk(l)};return out(a)-out(b)||s(a)-s(b)});
