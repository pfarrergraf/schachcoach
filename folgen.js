// „Zeig mir“: kurze Folgen zum Zuschauen. Das Brett spielt, der Coach erklärt. Züge und Bewertungen sind mit Stockfish geprüft (tests/folgen.test.mjs prüft die Legalität).
// teile: [{k: Kapitel, s: Züge bis zur Startstellung, z: Schritte}]. Schritt: 'Text' oder [Züge in SAN, Text, {a: Pfeile 'e2e4' (grün) oder 'e2e4r' (rot), m: '!!' | '!' | '?!' | '?' | '??' zum letzten Zug}]. Zeichen für einen Zug davor direkt anhängen: 'axb5?? Rxa8'.
// Fehlerzeichen nach Verlust an Gewinnaussicht wie bei Lichess: ?! ab 5, ? ab 10, ?? ab 15 Prozentpunkte. Verliert ein Zug viel, muss die Folge es sagen; die Bewertungen stehen in folgen-wert.json (tools/folgen-wert.mjs).
import {Chess} from './chess.js';import {de} from './explain.js';
const LON='Londoner System (Weiß)',CARO='Caro-Kann (Schwarz)';
export const FOLGEN=[
{id:'zeig-london-plan',gruppe:LON,side:'w',titel:'London 1: Der Plan und das Opfer auf h7',kurz:'Aufbau, offene h-Linie, Matt in 14 Zügen',teile:[
 {k:'Der Plan',z:['Das ist dein Londoner Aufbau, wenn dich niemand stört. Ich zeige dir, worauf du damit eigentlich spielst.',
  ['d4 d5 Bf4','Der Läufer geht zuerst heraus. Danach erst baust du die Pyramide, sonst sperrst du ihn ein.',{a:'c1f4'}],
  ['Nf6 e3 e6 Nf3 Bd6','Schwarz bietet dir den Tausch der Läufer an.',{a:'d6f4r'}],
  ['Bg3','Geh einfach zurück nach g3. Dein Läufer bleibt gedeckt, und du lädst Schwarz zu einem Fehler ein.',{a:'f4g3'}],
  ['O-O Bd3','Das ist die wichtigste Figur im Londoner System. Dieser Läufer schaut quer über das Brett bis nach h7.',{a:'d3h7'}]]},
 {k:'Der Fehler des Gegners',z:[
  ['Bxg3','Schwarz tauscht die Läufer. Er denkt: Ein Tausch macht die Stellung einfacher. Schlecht ist das noch nicht, aber es hilft dir.'],
  ['hxg3','Nimm mit dem h-Bauern. Jetzt steht dein Turm auf einer offenen Linie, genau gegen den König.',{a:'h1h7 d3h7'}],
  ['c5 c3 Nc6 Nbd2 b6','Schwarz entwickelt ruhig weiter. Er sieht nicht, dass schon zwei Figuren auf h7 zielen.',{m:'??',a:'d3h7 h1h7'}],
  ['Ne5','Der Springer springt ins Zentrum. Jetzt hat auch die Dame freie Bahn nach h5.',{m:'!',a:'d1h5'}],
  ['Bb7','Halt kurz an. Siehst du den Zug?']]},
 {k:'Der Überraschungszug',z:[
  ['Bxh7+','Läufer schlägt h7! Du gibst eine Figur, damit der König keinen Schutz mehr hat.',{m:'!!'}],
  ['Nxh7 Qh5','Die Dame kommt dazu. Es droht sofort Matt auf h7.',{a:'h5h7'}],
  ['Re8 Qxf7+ Kh8 Ng6#','Und Springer nach g6 ist matt. Der König hat kein Feld mehr.',{m:'!',a:'g6h8 f7g8'}]]},
 {k:'Hier darfst du nicht hineintappen',s:'d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 Bxg3',z:['Zurück zum Moment nach dem Tausch. Die Versuchung ist groß, sofort zu opfern.',
  ['Bxh7+','Zu früh! Dein Springer steht noch nicht auf e5, und die Dame kommt nicht nach h5.',{m:'??'}],
  ['Nxh7','Du hast einfach eine Figur weniger. Erst alle Angreifer sammeln, dann opfern.']]},
 {k:'Merksatz',s:'d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 Bxg3 hxg3 c5 c3 Nc6 Nbd2 b6 Ne5',z:[['','Läufer auf d3, Springer auf e5, Turm auf der h-Linie. Erst wenn alle drei da sind, schlägt es auf h7 ein.',{a:'d3h7 h1h7 d1h5'}]]}]},

{id:'zeig-london-c5c4',gruppe:LON,side:'w',titel:'London 2: Schwarz spielt früh c5 und c4',kurz:'Die Kette sprengen, statt zurückzuweichen',teile:[
 {k:'Was dich stört',z:['Du willst deine Pyramide bauen. Schwarz stürmt mit dem c-Bauern vor und nimmt deinem Läufer das beste Feld.',
  ['d4 d5 Bf4 Nf6 Nf3 c5','Der erste Stich. Bleib ruhig und decke dein Zentrum.',{a:'c5d4r'}],
  ['e3 c4','Und der zweite. Jetzt kann dein Läufer nicht mehr nach d3.',{m:'?!',a:'c4d3r'}],
  'Dein Gegner denkt: Ich gewinne Raum und nehme ihm den Läufer weg. Wer jetzt nachgibt und den Läufer brav nach e2 stellt, gibt ihm recht.']},
 {k:'Dein neues Konzept',z:['In Wahrheit hat Schwarz dir geholfen. Auf d4 greift dich niemand mehr an. Dein Zentrum steht fest.',
  ['b3','Greif die Spitze der Kette an! Jeder vorgeschobene Bauer ist auch ein Ziel.',{m:'!',a:'b3c4'}]]},
 {k:'Der Fehler des Gegners',z:[
  ['b5','Schwarz will seinen stolzen Bauern behalten. Das ist der natürliche Zug, und er ist schlecht.',{m:'?',a:'b5c4r'}],
  ['a4','Noch ein Hebel. Jetzt wackelt die ganze Kette.',{m:'!',a:'a4b5'}],
  ['a6','Er deckt wieder brav mit einem Bauern. Halt kurz an. Warum hilft das nicht?',{m:'?!'}]]},
 {k:'Der Überraschungszug',z:[
  ['axb5','Bauer schlägt b5! Der a-Bauer kann nicht zurückschlagen, denn dahinter steht sein Turm ungedeckt.',{m:'!!',a:'a1a8'}],
  ['axb5?? Rxa8','Tut er es doch, holst du den ganzen Turm.',{m:'!'}]]},
 {k:'Hier darfst du nicht hineintappen',s:'d4 d5 Bf4 Nf6 Nf3 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2',z:['Eine andere Stellung, wieder mit dem Bauern auf c4. Er hat deine Dame angegriffen, und du bist nach c2 ausgewichen.',
  ['Bf5','Er stellt dir einen Läufer hin, scheinbar umsonst. Das ist Gift!',{a:'f5c2r'}],
  ['Qxf5','Wer zugreift, lässt b2 allein.',{m:'??'}],
  ['Qxb2','Du hast einen Läufer gewonnen, aber jetzt fällt dein Turm in der Ecke und danach noch der Springer daneben.',{m:'!',a:'b2a1r'}]]},
 {k:'So geht es richtig',s:'d4 d5 Bf4 Nf6 Nf3 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Bf5',z:[['Qc1','Die Dame geht ruhig nach c1. Sie deckt b2, und dir ist nichts passiert.',{m:'!',a:'c1b2'}]]},
 {k:'Merksatz',s:'d4 d5 Bf4 Nf6 Nf3 c5 e3 c4 b3',z:[['','Kommt der Bauer nach c4, weichst du nicht aus. Du greifst ihn mit b3 an, danach mit a4.',{a:'b3c4 a2a4'}]]}]},

{id:'zeig-london-lf5',gruppe:LON,side:'w',titel:'London 3: Der Läufer auf f5 und der Überfall auf c2',kurz:'Tauschen oder abwehren, mit Figurengewinn',teile:[
 {k:'Was dich stört',z:['Der schwarze Läufer kommt nach f5 und schaut genau auf dein Feld d3. Was nun?',
  ['d4 d5 Bf4 Nf6 e3 Bf5','Dein erster Gedanke ist vielleicht: Jetzt geht mein Plan nicht mehr.',{a:'f5d3r'}],
  ['Bd3','Doch, er geht! Stell dich ihm einfach gegenüber. So nimmst du ihm die Diagonale wieder weg.',{m:'!',a:'d3f5'}],
  ['Bxd3 Qxd3','Deine Dame steht im Zentrum, und du bist gut entwickelt. Mehr brauchst du nicht.']]},
 {k:'Die gefährliche Fassung',s:'d4 d5 Bf4 Nc6 Nf3 Bf5 e3',z:['Anders ist es, wenn der Springer schon auf c6 steht.',
  ['Nb4','Läufer und Springer zielen zusammen auf c2. Das spielt etwa jeder sechste Gegner auf deiner Stufe.',{a:'b4c2r f5c2r'}],
  'Er denkt: Gleich gable ich König und Turm.']},
 {k:'Hier darfst du nicht hineintappen',z:[
  ['c3','Den Springer mit dem Bauern verjagen, das macht die Hand von allein.',{m:'??',a:'c3b4'}],
  ['Nc2+','Schach! Der Springer ist gedeckt, und dein Turm ist weg. Dieser eine Zug verliert die Partie.',{m:'!',a:'c2e1r c2a1r'}]]},
 {k:'So geht es richtig',s:'d4 d5 Bf4 Nc6 Nf3 Bf5 e3 Nb4',z:['Also zurück. Halt kurz an. Es gibt ein Schach, das alles löst.',
  ['Bb5+','Läufer nach b5, Schach! Du gewinnst Zeit.',{m:'!!',a:'b5e8'}],
  ['c6 Ba4','Und jetzt siehst du die Idee. Der Läufer deckt c2 von weit hinten.',{m:'!',a:'a4c2'}]]},
 {k:'Der Fehler des Gegners',z:[
  ['Nxc2+','Er schlägt trotzdem. Er hat den Läufer auf a4 übersehen, denn Züge nach hinten sieht man schlecht.',{m:'??'}],
  ['Bxc2 Bxc2 Qxc2','Zwei Figuren für dich, eine für ihn und ein Bauer. Du hast eine ganze Figur gewonnen.']]},
 {k:'Merksatz',z:['Läufer auf f5: gegenüberstellen und tauschen. Springer auf b4: erst Schach auf b5, dann zurück nach a4. Niemals zuerst den c-Bauern ziehen.']}]},

{id:'zeig-london-lg4',gruppe:LON,side:'w',titel:'London 4: Der Läufer auf g4',kurz:'Wann Springer e5 gewinnt und wann er die Dame verliert',teile:[
 {k:'Was dich stört',z:['Der schwarze Läufer kommt nach g4 und greift deinen Springer an. Das wirkt lästig, ist aber eine Chance.',
  ['d4 d5 Bf4 Nf6 Nf3 Bg4','Schau zuerst auf deinen Bauern e2. Solange er dort steht, ist deine Dame hinter dem Springer geschützt.',{a:'g4d1r'}],
  ['Ne5','Darum darf der Springer jetzt springen. Er greift den Läufer an.',{m:'!',a:'e5g4'}]]},
 {k:'Der Fehler des Gegners',z:[
  ['e6','Schwarz denkt: Mein Läufer ist doch vom Springer gedeckt.',{m:'?!',a:'f6g4r'}],
  ['Nxg4 Nxg4','Ein fairer Tausch. Noch etwas stärker wäre vorher Bauer h3, aber dieser Weg ist einfacher und stellt eine Falle. Halt kurz an. Wie bekommt deine Dame freie Sicht auf g4?']]},
 {k:'Der Überraschungszug',z:[
  ['e4','Bauer nach e4! Er bietet sich an, aber dahinter schaut deine Dame plötzlich auf g4.',{m:'!',a:'d1g4'}],
  ['dxe4','Schwarz schnappt sich den Bauern. Er sieht nur, was er schlagen kann. Richtig wäre, den Springer zurückzuziehen.',{m:'??'}],
  ['Qxg4','Und der Springer ist weg. Ein Bauer für eine Figur, das ist ein gutes Geschäft.']]},
 {k:'Hier darfst du nicht hineintappen',s:'d4 d5 Bf4 Nc6 Nf3 Bg4 e3 e6',z:['Jetzt sieht es fast genauso aus. Aber dein Bauer steht schon auf e3.',
  ['Ne5','Derselbe Zug, und diesmal ist er eine Katastrophe.',{m:'??',a:'g4d1r'}],
  ['Bxd1','Der Weg zur Dame war offen. Der Springer war gefesselt.',{m:'!'}]]},
 {k:'So geht es richtig',s:'d4 d5 Bf4 Nc6 Nf3 Bg4 e3 e6',z:[['c4','Steht der Bauer auf e3, spielst du am anderen Flügel. Der Läufer fehlt dort, und b7 ist schwach.',{m:'!',a:'c4d5 d1b3 b3b7'}]]},
 {k:'Merksatz',s:'d4 d5 Bf4 Nf6 Nf3 Bg4',z:[['','Bauer noch auf e2: Der Springer darf nach e5. Bauer schon auf e3: Finger weg vom Springer, spiel c4.',{a:'f3e5'}]]}]},

{id:'zeig-london-db6',gruppe:LON,side:'w',titel:'London 5: Die Dame auf b6 frisst b2',kurz:'Bauer geben, Turm gewinnen',teile:[
 {k:'Was dich stört',s:'d4 d5 Bf4',z:['Dein Läufer ist nach f4 gegangen. Seitdem ist b2 dein wunder Punkt, und gute Gegner wissen das.',
  ['c5 e3 Qb6','Die Dame greift b2 an. Er denkt: Entweder er verteidigt sich passiv, oder ich gewinne einen Bauern.',{a:'b6b2r'}]]},
 {k:'Dein neues Konzept',z:['Verteidige nicht. Greif zurück!',
  ['Nc3','Der Springer zielt auf d5. Der Bauer b2 bleibt als Köder stehen.',{m:'!!',a:'c3d5'}]]},
 {k:'Der Fehler des Gegners',z:[
  ['Qxb2','Er nimmt. Seine Dame ist jetzt weit weg von zu Hause.',{m:'??'}],'Halt kurz an. Welches Feld im schwarzen Lager deckt niemand mehr?',
  ['Nxd5','Springer schlägt d5! Es droht die Gabel auf c7, gegen König und Turm.',{m:'!!',a:'d5c7 c7a8 c7e8'}],
  ['cxd4 Bb5+','Erst noch ein Schach. Jede Figur kommt mit Tempo ins Spiel.',{m:'!',a:'b5e8'}],
  ['Bd7 Rb1','Der Turm jagt die Dame. Sie muss weg.',{m:'!',a:'b1b2'}],
  ['Qxa2 Nc7+','Jetzt kommt die Gabel.',{m:'!!',a:'c7e8 c7a8'}],
  ['Kd8 Nxa8','Du hast einen ganzen Turm gewonnen, und der schwarze König steht in der Mitte.']]},
 {k:'Hier darfst du nicht hineintappen',s:'d4 d5 Bf4 c5 e3 Qb6 Nc3 Qxb2 Nxd5 cxd4',z:['Es gibt eine Stelle, an der viele zu gierig sind.',
  ['Nc7+ Kd8 Nxa8','Du nimmst den Turm sofort. Das gewinnt noch, aber sieh, was dann kommt.',{m:'?'}],
  ['Qc3+ Ke2','Dein eigener König muss laufen. Hol erst deine Figuren mit Schach heraus, dann nimm den Turm.',{a:'c3e1r'}]]},
 {k:'Merksatz',s:'d4 d5 Bf4 c5 e3 Qb6 Nc3',z:[['','Frühe Dame nach b6, und du hast noch nicht c3 gespielt: Springer nach c3, und b2 ist vergiftet. Hast du c3 schon gespielt, stell deine Dame nach b3.',{a:'c3d5'}]]}]},

{id:'zeig-london-autopilot',gruppe:LON,side:'w',titel:'London 6: Nicht im Autopilot spielen',kurz:'Gegen 1…e5: die Falle kennen und umdrehen',teile:[
 {k:'Hier darfst du nicht hineintappen',z:['Der teuerste Fehler im Londoner System passiert schon im zweiten Zug.',
  ['d4 e5','Schwarz opfert einen Bauern. Eigentlich ist das schlecht für ihn. Aber deine Hand will trotzdem den Läufer nach f4 ziehen.',{m:'?'}],
  ['Bf4','Autopilot!',{m:'??'}],
  ['exf4','Und der Läufer ist weg. Schau vor jedem Zug, was sich geändert hat, auch in Zug zwei.']]},
 {k:'So geht es richtig',s:'d4 e5',z:[['dxe5','Nimm den Bauern. Du stehst sofort besser.',{m:'!'}],
  ['Nc6 Nf3 Qe7','Schwarz will den Bauern zurück und stellt dabei eine Falle.',{a:'e7b4r'}],
  ['Bf4 Qb4+','Schach, und zugleich hängen f4 und b2. Er denkt: Einer von beiden fällt bestimmt.',{a:'b4e1r b4f4r b4b2r'}],
  ['Bd2 Qxb2','Jetzt kommt der wichtigste Moment.']]},
 {k:'Die Falle',z:[
  ['Bc3','Der Läufer greift die Dame an. Das sieht stark aus.',{m:'??'}],
  ['Bb4','Doch der Läufer ist gefesselt, und dein Turm hängt.',{m:'!',a:'b4e1r'}],
  ['Qd2 Bxc3 Qxc3 Qc1#','Matt nach acht Zügen. Diese Falle solltest du einmal gesehen haben.',{m:'!'}]]},
 {k:'Der Fehler des Gegners',s:'d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2',z:[
  ['Nc3','Der Springer ist richtig. Dein Turm hat jetzt Platz für den nächsten Schlag.',{m:'!',a:'a1b1'}],
  ['Nb4','Jeder dritte Gegner auf deiner Stufe spielt so weiter. Er will auf c2 einschlagen.',{m:'?!',a:'b4c2r'}],
  ['Nd4','Der Springer deckt c2.',{m:'!',a:'d4c2'}],
  ['c5','Er verjagt den Springer. Halt kurz an. Musst du wirklich weg?',{m:'?',a:'c5d4r'}]]},
 {k:'Der Überraschungszug',z:[
  ['Rb1','Turm nach b1! Du lässt den Springer hängen und fragst die Dame, wohin sie will.',{m:'!!',a:'b1b2'}],
  ['Qa3 Ndb5','Der Springer greift die Dame an. Und auf c7 droht die Gabel.',{m:'!!',a:'b5a3 b5c7'}],
  ['Qa5 a3','Jetzt greifst du auch noch den Springer an, und auf c7 droht weiter die Gabel. Das ist gewonnen.',{a:'a3b4'}]]},
 {k:'Merksatz',s:'d4 e5 dxe5',z:['Nach e5 nimmst du den Bauern. Kommt die Dame nach b2, dann Springer nach c3, niemals Läufer nach c3.']}]},

{id:'zeig-caro-vorstoss',gruppe:CARO,side:'b',titel:'Caro-Kann 1: Dein London mit Schwarz',kurz:'Die Vorstoßvariante: h5 rechtzeitig, dann Druck auf b2',teile:[
 {k:'Der Plan',z:['Caro-Kann passt gut zu dir, denn du kennst den Aufbau schon. Erst der Läufer heraus, dann die Pyramide, nur mit Schwarz.',
  ['e4 c6 d4 d5 e5','Weiß rückt vor. Das ist die Variante, die am meisten Ärger macht.'],
  ['Bf5','Der Läufer kommt vor der Pyramide heraus, wie in deinem Londoner System.',{m:'!',a:'c8f5'}]]},
 {k:'Hier darfst du nicht hineintappen',z:[
  ['h4','Dieser Zug sieht harmlos aus. Er ist eine Falle.',{a:'h4h5r g2g4r'}],
  ['e6','Mehr als jeder dritte Spieler baut hier einfach die Pyramide weiter.',{m:'??'}],
  ['g4 Be4 f3 Bg6 h5','Der Läufer wird gejagt und findet kein Feld mehr. Eine Figur ist weg.',{m:'!',a:'h5g6r'}]]},
 {k:'So geht es richtig',s:'e4 c6 d4 d5 e5 Bf5 h4',z:[['h5','Bauer nach h5! Nach h4 machst du immer Platz oder stoppst den Bauern. Jetzt kommt g4 nicht mehr.',{m:'!',a:'h5g4'}]]},
 {k:'Dein Angriff',s:'e4 c6 d4 d5 e5 Bf5',z:['Spielt Weiß ruhig, greifst du seine Bauernkette an.',
  ['Nf3 e6 Be2 c5','Immer dieser Hebel. Du greifst d4 an, das Fundament der Kette.',{m:'!',a:'c5d4'}],
  ['O-O Nc6 c3 cxd4 cxd4','Tausch zuerst auf d4. Gehst du sofort mit der Dame nach b6, schlägt Weiß auf c5, und du stehst schlechter.'],
  ['Qb6','Jetzt kommt die Dame. Sie greift b2 an und drückt mit dem Springer auf d4. Das kennst du vom Londoner System, nur von der anderen Seite.',{a:'b6b2 b6d4 c6d4'}]]},
 {k:'Der Fehler des Gegners',z:[
  ['Bg5','Weiß entwickelt sich und denkt: Der Läufer steht hier aktiv. Halt kurz an. Welchen Bauern hat er allein gelassen?',{m:'??',a:'g5c1r'}],
  ['Qxb2','Dame schlägt b2! Oft heißt es, diesen Bauern dürfe man nie nehmen. Hier darfst du, denn niemand fängt deine Dame.',{m:'!'}],
  ['Qd2 Qxd2 Bxd2','Die Damen gehen vom Brett, und dein Mehrbauer bleibt. So gewinnt man ruhig.']]},
 {k:'Merksatz',s:'e4 c6 d4 d5 e5 Bf5',z:['Läufer heraus, bei h4 sofort h5, dann der Hebel c5. Erst auf d4 tauschen, dann die Dame nach b6. Verlässt der weiße Läufer c1, schau nach b2.']}]},

{id:'zeig-caro-tausch',gruppe:CARO,side:'b',titel:'Caro-Kann 2: Der Abtausch und der Bauer auf d4',kurz:'Läufer nach g4, dann der Schlag im Zentrum',teile:[
 {k:'Der Plan',z:['Viele Gegner tauschen gleich auf d5. Das ist für dich angenehm, denn du spielst einfach deinen gewohnten Aufbau.',
  ['e4 c6 d4 d5 exd5 cxd5','Schlag immer mit dem c-Bauern zurück. So behältst du dein Zentrum.',{m:'!'}],
  ['Bd3','Der Läufer nimmt dir das Feld f5. Das ist genau das, was dich im Londoner System ärgert.',{a:'d3f5r'}]]},
 {k:'Hier darfst du nicht hineintappen',z:[
  ['Bf5','Der gewohnte Zug kostet hier eine Figur, denn der Läufer ist nicht gedeckt.',{m:'??'}],['Bxf5','Einfach weg. Auch hier gilt: kein Autopilot.']]},
 {k:'So geht es richtig',s:'e4 c6 d4 d5 exd5 cxd5 Bd3',z:[['Nc6','Greif lieber sofort den Bauern auf d4 an.',{m:'!',a:'c6d4'}],
  ['Nf3 Bg4','Und fessle den Springer, der ihn deckt. Zwei Figuren arbeiten jetzt gegen d4.',{m:'!',a:'g4f3 c6d4'}]]},
 {k:'Der Fehler des Gegners',z:[
  ['O-O e6 Nc3','Weiß entwickelt sich, wie man es lernt. Er denkt: Der Bauer auf d4 ist doch gedeckt. Halt kurz an. Stimmt das?',{m:'?',a:'f3d4r'}]]},
 {k:'Der Überraschungszug',z:[
  ['Nxd4','Springer schlägt d4! Der weiße Springer ist gefesselt und deckt nur zum Schein.',{m:'!!',a:'g4d1'}],
  ['Nxd4?! Bxd1','Schlägt er trotzdem zurück, verliert er die Dame.',{m:'!'}],
  ['Bb5+ Ke7','Keine Angst vor den Schachs. Geh mit dem König nach e7.'],
  ['Bg5+ f6 Raxd1','Du hast Dame und Bauer gewonnen und dafür zwei Leichtfiguren gegeben. Das reicht zum Gewinn.']]},
 {k:'Merksatz',s:'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 Nf3 Bg4',z:[['','Ein gefesselter Verteidiger deckt nicht. Zähl immer nur die Figuren, die wirklich ziehen dürfen.',{a:'g4d1 c6d4'}]]}]},

{id:'zeig-sizi-d4',gruppe:'Sizilianisch: Beschleunigter Drachen (Schwarz)',side:'b',titel:'Sizilianisch: Nach d4 erst schlagen',kurz:'Der häufige Fehler e6 und zwei starke Antworten',teile:[
 {k:'Hier darfst du nicht hineintappen',z:['Im Sizilianischen entscheidet oft schon der dritte Zug.',
  ['e4 c5 Nf3 Nc6 d4','Weiß öffnet das Zentrum. Viele denken jetzt: Erst einmal solide e6.'],
  ['e6','Das ist der falsche Moment.',{m:'??'}],
  ['d5','Der Bauer rückt vor und greift deinen Springer an.',{m:'!',a:'d5c6r'}],
  ['exd5?! exd5','Schlägst du, schlägt er zurück. Dein Springer muss weg, und kein Feld ist gut. Ich zeige dir zwei.',{a:'d5c6r'}],
  ['Nd4 Nxd4 cxd4 Qxd4','Am besten ist noch der Springer nach d4. Weiß tauscht und schlägt den Bauern. Du hast einen Bauern weniger, und seine Dame beherrscht das Zentrum.']]},
 {k:'Der andere Rückzug',s:'e4 c5 Nf3 Nc6 d4 e6 d5 exd5 exd5',z:[
  ['Nce7','Weichst du nach e7 zurück, wird es noch schlimmer.',{m:'?'}],
  ['d6','Der Bauer greift den Springer gleich wieder an und sperrt deine Figuren ein.',{m:'!',a:'d6e7r'}],
  'Auch wenn du auf d5 gar nicht schlägst, steht Weiß klar besser. Der Fehler war also schon e6, nicht erst der Zug danach.']},
 {k:'So geht es richtig',s:'e4 c5 Nf3 Nc6 d4',z:[['cxd4','Schlag zuerst auf d4. Immer.',{m:'!'}],
  ['Nxd4 g6 Nc3 Bg7','Dann kommt der Läufer nach g7. Er schaut quer über das Brett auf d4.',{a:'g7d4'}],
  ['Be3 Nf6 Bc4 O-O','Du bist schon rochiert. Weiß noch nicht.']]},
 {k:'Dein Angriff',z:[
  ['f3','Weiß stützt e4 und denkt: Jetzt ist mein Zentrum sicher.'],
  ['Qb6','Dame nach b6! Sie greift den Bauern b2 an und drückt zusammen mit deinem Springer auf d4.',{m:'!',a:'b6b2 b6d4 c6d4'}],
  ['Bb3','Weiß stellt seinen Läufer auf die b-Linie. So kommt deine Dame nicht mehr an b2 heran. Halt kurz an. Was passiert, wenn dein Springer von f6 verschwindet?']]},
 {k:'Der Überraschungszug',z:[
  ['Nxe4','Springer schlägt e4! Du öffnest deinem Läufer den Weg nach d4.',{m:'!',a:'g7d4'}],
  ['fxe4','Weiß schlägt den Springer. Das ist sein Fehler. Mit Springer nach d5 stünde es ungefähr gleich.',{m:'?!'}],
  ['Bxd4 Bxd4?! Qxd4','Du holst die Figur zurück und behältst einen Bauern mehr.',{m:'!'}],
  ['Qxd4 Nxd4','Auch ohne Damen stehst du besser. Der weiße Bauer auf e4 steht allein.']]},
 {k:'Bonus: Damenfang im fünften Zug',s:'e4 c5 Bc4 e6 d4 cxd4 Qxd4 Nc6',z:['Spielt Weiß den Läufer früh nach c4, steht seine Dame oft zu weit vorn. Du greifst sie an.',
  ['Qc3','Sie weicht nach c3 aus. Das macht hier etwa jeder sechste Gegner.',{m:'??'}],
  ['Bb4','Läufer nach b4! Die Dame ist gefesselt und verloren.',{m:'!',a:'b4c3 c3e1'}]]},
 {k:'Merksatz',s:'e4 c5 Nf3 Nc6 d4 cxd4',z:['Kommt d4, dann schlag zuerst. Danach g6, Läufer nach g7, und immer auf den Bauern e4 schauen.']}]}
];
// Bilder einer Folge: je Zug ein Bild, der Text steht beim letzten Zug des Schritts. Nur für Videos (tools/filme.mjs): T.fen = Startstellung, {q:1} = Frage mit Denkpause, {v:1} = Text schon beim ersten Zug, die weiteren laufen daneben; h = Züge bis hierher
export function bilder(F){const o=[];let c;for(const T of F.teile){if(T.fen||T.s!=null||!c){c=new Chess(T.fen);if(T.s)T.s.split(' ').forEach(m=>c.move(m))}
  let last=c.history({verbose:true}).at(-1)||null;const neu=o.length;
  for(const x of T.z){const[z,t,e={}]=typeof x=='string'?['',x]:x,zz=z?z.split(' ').map(m=>last=c.move(m.replace(/[!?]+$/,''))):[],zm=z.split(' ').map(m=>m.match(/[!?]+$/)?.[0]||''),L=c.history({verbose:true}),n=L.length-zz.length,L1=zz.length-1;
   for(const[i,m]of (zz.length?zz:[null]).entries()){const ende=i>=L1,sagt=e.v?!i:ende;o.push({k:T.k,anfang:o.length==neu,fen:m?m.after:c.fen(),last:m||last,zug:m,text:sagt?t:'',m:m?ende&&e.m||zm[i]:'',frage:!!e.q,neben:e.v?i?-1:L1:0,h:L.slice(0,n+i+(m?1:0)),a:ende&&e.a?e.a.split(' ').map(p=>[p.slice(0,2),p.slice(2,4),p[4]=='r'?'#d62b1f':'#15781b']):[]})}}}
 return o}
export const texte=F=>[...new Set(F.teile.flatMap(T=>T.z.map(x=>typeof x=='string'?x:x[1])))].filter(Boolean);
// Leiste: Text (+1,3 / −0,4 / #3) und Anteil von Weiß in Prozent (Gewinnformel von Lichess)
export const leiste=w=>{const m=Math.abs(w)>9000,v=w<0?'−':'+';return m?{t:w==1e4||w==-1e4?'#':v+'#'+(1e4-Math.abs(w))/10,p:w>0?100:0}:{t:(Math.round(w/10)?v:'')+(Math.abs(w)/100).toFixed(1).replace('.',','),p:Math.round(1e3/(1+Math.exp(-.00368208*w)))/10}};
export const von=g=>FOLGEN.filter(f=>f.gruppe==g);
const FARBE={'!!':'good','!':'good','?!':'trap','?':'trap','??':'trap'};
// Abspielen. ctx: {B,say,ask,acts,bar,line,tick,alive,talk,hush,quiet}. Liefert 'fertig' oder wird durch alive() abgebrochen.
export async function zeige(ctx,F,warte=ms=>new Promise(r=>setTimeout(r,ms))){const{B,say,acts,bar,line,tick,alive,talk,hush,quiet}=ctx,P=bilder(F);let i=0,aus=false,weck=()=>{};
 const anf=n=>{while(n>0&&!P[n-1].text)n--;return n},geh=n=>{hush();i=n;weck('sprung')};   // anf: erstes Bild des Schritts
 const zurueck=()=>geh(anf(Math.max(0,anf(i)-1))),vor=()=>{if(!P[i])return;let n=P[i].text?i+1:i;if(aus||!P[i].text)while(n<P.length-1&&!P[n].text)n++;geh(n)};
 const knoepfe=()=>acts([['Zurück',zurueck],aus?['Weiter',()=>halte(false),1]:['Pause',()=>halte(true)],['Vor',vor]]);
 // halte: die eine Pause, auch von außen (ctx.pause: Leiste, App verlassen, Benachrichtigung); Weiter erklärt das Bild von vorn
 const halte=an=>{if(an==aus)return;aus=an;hush();ctx.pausiert?.(an);knoepfe();weck(an?'halt':'sprung')};
 ctx.pause?.(halte);knoepfe();
 while(i<P.length){alive();const b=P[i],n=i;B.set(b.fen,{side:F.side,last:b.last});if(b.zug)tick();if(b.a.length)B.arrows(b.a);if(b.m)B.badge(b.last.to,b.m,FARBE[b.m]);ctx.wert?.(b.fen);bar((i+1)/P.length);line(b.k,null);
  if(b.text){talk.replaceChildren();if(b.m)say(`${de(b.zug.san)}${b.m}`,FARBE[b.m],null);say(b.text)}
  // Stumm geschaltet oder Clip fehlt: Zeit zum Lesen statt Zeit zum Hören
  const t0=Date.now(),lesen=b.text.length*62,ruhe=async()=>{await quiet();const d=Date.now()-t0;if(d<b.text.length*25)await warte(Math.max(1800,lesen)-d);await warte(b.frage||b.text.includes('Halt kurz an')?3500:1000)};
  let w=await Promise.race([new Promise(r=>weck=r),b.text?ruhe():warte(1300)]);alive();
  while(w!='sprung'&&aus){w=await new Promise(r=>weck=r);alive()}
  if(w!='sprung'&&i==n)i++}
 hush();ctx.pause?.(null);return'fertig'}
