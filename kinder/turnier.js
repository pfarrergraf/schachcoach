// Dein erstes Turnier (KG.4 ff.; docs/vision-2500/PLAN.md, Abschnitt 24.5; TASKS.md, Schnittstelle der Kinder-Spuren).
// Reines Modul: kein DOM, kein Speicher, keine Engine.
//
// REGELN: Turnierwissen als Lektionen der Stufe 6 in derselben Form wie kinder/stufen/<n>.json (.l), also
// S.laden(6, {l: REGELN}) und danach S.lektionen(6, gruppe) aus kinder/stufen.js. Texte {k8}.
// Die Regeln folgen den Grundsätzen der FIDE-Regeln (Art. 4 Berühren, 6 Uhr, 7 Regelwidrigkeiten, 8 Aufschreiben,
// 9 Remis, 11 Verhalten), in eigenen Worten. Wo Kinderturniere abweichen können, sagt der Text „Frag vor dem Turnier nach“.
// inhalt: welche Punkte aus KG.4 die Lektion abdeckt. regel (nur für tests/kg-regeln.test.mjs, lektionen() entfernt es):
//   beruehrt {feld}: ziel = alle erlaubten Züge der Figur auf feld; schlagen {feld}: ziel = alle Schläge auf feld;
//   festsitzt {feld}: die Figur auf feld hat keinen Zug; rochade: kurze Rochade erlaubt; notation: der Text nennt den Zug vom Zettel („steht Sf3.“), ziel sind
//   genau die erlaubten Züge mit dieser deutschen Schreibweise; schreiben {von, nach}: wahl[ziel] ist die deutsche Schreibweise
//   dieses Zugs, keine andere Antwort; illegal {von, nach}: der Zug ist verboten; patt, matt, remis_material (keiner kann matt setzen),
//   spielbar (weder vorbei noch zu wenig Material); gegner_nackt: der Gegner hat nur den König; gegner_kann_matt: er hat mehr;
//   angegriffen: ziel = eigene Figuren (ohne König und Bauern), die der Gegner angreift; schlagbar: ziel = Felder, auf denen
//   die Seite am Zug schlagen kann.
import * as S from './stufen.js';

const k=t=>({k8:t}),w=(...a)=>a.map(k);

export const REGELN=[
 {id:'uhr-1',stufe:6,thema:'uhr',inhalt:['uhr'],titel:k('Die Schachuhr'),ziel:k('Du drückst die Uhr richtig und kennst die Zeitregel.'),schritte:[
  {id:'uhr-1-zeig',art:'zeig',fen:'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4',seite:'w',
   text:k('Im Turnier steht neben dem Brett eine Uhr. Sie hat zwei Zeiten, eine für jeden. Nach deinem Zug drückst du deinen Knopf. Sofort läuft die Zeit deines Gegners.')},
  {id:'uhr-1-zeit',art:'zeig',fen:'8/8/4k3/8/8/2Q5/4K3/8 w - - 0 1',seite:'w',felder:['e6'],
   text:k('Ist deine Zeit um, hast du meist verloren. Eine Ausnahme gibt es. Hier hat dein Gegner nur noch den König. Damit kann er dich nie matt setzen. Fällt deine Zeit, ist es trotzdem remis.')},
  {id:'uhr-1-zus',art:'zusammen',aufgabe:'wahl',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',seite:'w',
   text:k('Gleich ziehst du. Mit welcher Hand drückst du danach die Uhr?'),ziel:0,wahl:w('Mit der Hand, die gezogen hat','Mit der anderen Hand','Mit beiden Händen'),
   hilfe:k('Eine Hand macht alles.'),warum:k('Ziehen und drücken geschieht mit derselben Hand. Die andere Hand bleibt ruhig liegen.')},
  {id:'uhr-1-a1',art:'allein',aufgabe:'wahl',fen:'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2',seite:'w',
   text:k('Wann drückst du deine Uhr?'),ziel:1,wahl:w('Vor deinem Zug','Nach deinem Zug','Wenn der Gegner zieht'),
   hilfe:k('Erst kommt der Zug.'),warum:k('Zuerst ziehst du, danach drückst du. Drück sanft und nie vor dem Zug.')},
  {id:'uhr-1-a2',art:'allein',aufgabe:'wahl',fen:'4k3/8/8/8/8/8/3QP3/4K3 w - - 0 1',seite:'w',regel:{art:'gegner_nackt'},
   text:k('Deine Zeit ist um. Dein Gegner hat nur noch den König. Was gilt?'),ziel:0,wahl:w('Remis','Du hast verloren','Du hast gewonnen'),
   hilfe:k('Kann er dich mit dem König allein matt setzen?'),warum:k('Mit dem König allein setzt niemand matt. Deshalb ist es remis.')},
  {id:'uhr-1-a3',art:'allein',aufgabe:'wahl',fen:'4k3/r7/8/8/8/8/3QP3/4K3 w - - 0 1',seite:'w',regel:{art:'gegner_kann_matt'},
   text:k('Deine Zeit ist um. Dein Gegner hat noch einen Turm. Was gilt?'),ziel:1,wahl:w('Remis','Du hast verloren','Du hast gewonnen'),
   hilfe:k('Mit einem Turm kann man matt setzen.'),warum:k('Sein Turm könnte noch matt setzen. Darum hast du verloren.')},
  {id:'uhr-1-a4',art:'allein',aufgabe:'wahl',fen:'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',seite:'w',
   text:k('Wie viel Zeit hast du im Turnier?'),ziel:2,wahl:w('Immer zehn Minuten','So viel, wie du willst','Das legt jedes Turnier fest'),
   hilfe:k('Turniere sind verschieden.'),warum:k('Jedes Turnier bestimmt seine Zeit selbst. Frag vor dem Turnier nach.')}]},

 {id:'beruehrt-1',stufe:6,thema:'beruehrt',inhalt:['beruehrt'],titel:k('Berührt – geführt'),ziel:k('Du weißt, welche Figur du nach dem Berühren ziehen musst.'),schritte:[
  {id:'beruehrt-1-zeig',art:'zeig',fen:'rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3',seite:'w',felder:['f3','d5'],
   text:k('Fasst du eine eigene Figur an, musst du sie ziehen. Berührst du eine Figur des Gegners, musst du sie schlagen. Nur wenn das nicht geht, ist ein anderer Zug frei.')},
  {id:'beruehrt-1-los',art:'zeig',fen:'rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',seite:'w',zuege:['Nc3'],
   text:k('Lässt du die Figur auf einem Feld los, ist der Zug fertig. Zurücknehmen geht nicht. Willst du eine Figur nur gerade stellen? Sag vorher laut: „Ich rücke zurecht.“')},
  {id:'beruehrt-1-zus',art:'zusammen',aufgabe:'zug',fen:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',seite:'w',regel:{art:'beruehrt',feld:'h1'},
   text:k('Du wolltest rochieren und hast zuerst den Turm angefasst. Zieh jetzt den Turm.'),ziel:['Rf1','Rg1'],
   hilfe:k('Rochieren ist jetzt verboten.'),warum:k('Wer zuerst den Turm berührt, muss den Turm ziehen. Fass bei der Rochade immer zuerst den König an.')},
  {id:'beruehrt-1-a1',art:'allein',aufgabe:'zug',fen:'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',seite:'w',regel:{art:'schlagen',feld:'e5'},
   text:k('Du hast den schwarzen Bauern auf e5 berührt. Mach den Zug, der jetzt gilt.'),ziel:['Nxe5'],
   hilfe:k('Eine berührte Figur des Gegners musst du schlagen.'),warum:k('Berührt heißt geschlagen. Nur der Springer kommt an den Bauern heran.')},
  {id:'beruehrt-1-a2',art:'allein',aufgabe:'zug',fen:'r1bqkbnr/pppp1ppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4',seite:'w',regel:{art:'schlagen',feld:'d4'},
   text:k('Du hast den schwarzen Bauern auf d4 angefasst. Was musst du tun?'),ziel:['Nxd4','Qxd4'],
   hilfe:k('Welche deiner Figuren erreichen d4?'),warum:k('Den Bauern musst du schlagen. Springer oder Dame dürfen es tun.')},
  {id:'beruehrt-1-a3',art:'allein',aufgabe:'wahl',fen:'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',seite:'w',regel:{art:'festsitzt',feld:'a1'},
   text:k('Du hast den Turm auf a1 angefasst. Er kann nicht ziehen. Was gilt?'),ziel:2,
   wahl:w('Du musst trotzdem den Turm ziehen','Du hast verloren','Du darfst einen anderen Zug machen'),
   hilfe:k('Kann der Turm überhaupt irgendwohin?'),warum:k('Kann die berührte Figur nicht ziehen, ist jeder Zug frei. Eine Strafe gibt es nicht.')},
  {id:'beruehrt-1-a4',art:'allein',aufgabe:'wahl',fen:'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',seite:'w',regel:{art:'rochade'},
   text:k('Du willst kurz rochieren. Welche Figur fasst du zuerst an?'),ziel:0,wahl:w('Den König','Den Turm','Das ist egal'),
   hilfe:k('Bei der Rochade zieht der König zwei Felder.'),warum:k('Zuerst kommt der König, danach der Turm. Mit einer Hand machst du beides.')}]},

 {id:'beruehrt-2',stufe:6,thema:'beruehrt',inhalt:['unmoeglich','schiedsrichter'],titel:k('Ein unmöglicher Zug'),ziel:k('Du weißt, was nach einem unmöglichen Zug geschieht.'),schritte:[
  {id:'beruehrt-2-zeig',art:'zeig',fen:'4k3/4r3/8/8/8/8/4N3/4K3 w - - 0 1',seite:'w',pfeile:[['e2','c3'],['e7','e1']],
   text:k('Dieser Springerzug ist unmöglich. Der Springer ist gefesselt. Zieht er weg, steht dein König im Schach.')},
  {id:'beruehrt-2-folge',art:'zeig',fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',seite:'w',
   text:k('Nach einem unmöglichen Zug wird die Stellung zurückgestellt. Mit der berührten Figur muss richtig gezogen werden, wenn es geht. Der Gegner bekommt meist etwas Zeit dazu. Beim zweiten unmöglichen Zug kann die Partie verloren sein. Frag vor dem Turnier nach, was bei euch gilt.')},
  {id:'beruehrt-2-zus',art:'zusammen',aufgabe:'zug',fen:'4k3/8/8/8/1b6/8/3B4/4K3 w - - 0 1',seite:'w',regel:{art:'beruehrt',feld:'d2'},
   text:k('Du hast den Läufer auf d2 angefasst. Er ist gefesselt. Zieh ihn so, wie es erlaubt ist.'),ziel:['Bc3','Bxb4'],
   hilfe:k('Er darf nur auf der Linie zum schwarzen Läufer bleiben.'),warum:k('Auf dieser Linie schützt er weiter den König. Jeder andere Läuferzug wäre unmöglich.')},
  {id:'beruehrt-2-a1',art:'allein',aufgabe:'zug',fen:'4r1k1/8/8/8/8/8/8/2B1K3 w - - 0 1',seite:'w',regel:{art:'beruehrt',feld:'c1'},
   text:k('Dein König steht im Schach. Du hast den Läufer angefasst. Zieh ihn richtig.'),ziel:['Be3'],
   hilfe:k('Der Läufer muss sich vor den König stellen.'),warum:k('Nur auf e3 hält der Läufer das Schach auf. Alles andere wäre unmöglich.')},
  {id:'beruehrt-2-a2',art:'allein',aufgabe:'zug',fen:'4k3/4r3/8/8/8/8/4R3/4K3 w - - 0 1',seite:'w',regel:{art:'beruehrt',feld:'e2'},
   text:k('Du hast deinen Turm auf e2 berührt. Er ist gefesselt. Zieh ihn richtig.'),ziel:['Re3','Re4','Re5','Re6','Rxe7+'],
   hilfe:k('Er darf die Linie e nicht verlassen.'),warum:k('Auf der Linie e schützt der Turm weiter den König. Am besten schlägt er gleich den schwarzen Turm.')},
  {id:'beruehrt-2-a3',art:'allein',aufgabe:'wahl',fen:'3qk3/8/8/8/8/8/3N4/3K4 w - - 0 1',seite:'w',regel:{art:'illegal',von:'d2',nach:'f3'},
   text:k('Darf dein Springer von d2 nach f3 ziehen?'),ziel:1,wahl:w('Ja, das geht','Nein, dein König stünde im Schach','Nur, wenn der Gegner zustimmt'),
   hilfe:k('Schau, was hinter dem Springer steht.'),warum:k('Die schwarze Dame zielt auf deinen König. Weicht der Springer, stünde der König im Schach.')},
  {id:'beruehrt-2-a4',art:'allein',aufgabe:'wahl',fen:'r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5',seite:'w',
   text:k('Dein Gegner macht einen unmöglichen Zug. Was tust du?'),ziel:0,
   wahl:w('Uhr anhalten und den Schiedsrichter rufen','Seinen König schlagen','Schimpfen und weiterspielen'),
   hilfe:k('Den Fehler klärt jemand, der die Regeln gut kennt.'),warum:k('Den König schlägt man nie. Der Schiedsrichter stellt alles richtig.')},
  {id:'beruehrt-2-a5',art:'allein',aufgabe:'wahl',fen:'rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq - 0 4',seite:'w',
   text:k('Dir fällt auf: Dein eigener letzter Zug war unmöglich. Was tust du?'),ziel:2,
   wahl:w('Schnell weiterspielen','Heimlich zurückstellen','Ehrlich sein und den Schiedsrichter rufen'),
   hilfe:k('Ehrlich spielen ist wichtiger als gewinnen.'),warum:k('Fehler passieren jedem. Ehrlich sein gehört zum Schach.')}]},

 {id:'notation-1',stufe:6,thema:'notation',inhalt:['notation'],titel:k('Züge aufschreiben'),ziel:k('Du kannst einfache Züge lesen und aufschreiben.'),schritte:[
  {id:'notation-1-zeig',art:'zeig',fen:'rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq - 0 1',seite:'w',felder:['c4'],
   text:k('Jedes Feld hat einen Namen. Vorne steht die Linie von a bis h. Hinten steht die Reihe von 1 bis 8. Der weiße Bauer steht auf c4.')},
  {id:'notation-1-figuren',art:'zeig',fen:'rnbqkbnr/ppp2ppp/3p4/4p3/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq - 0 3',seite:'w',zuege:['Nf3','Nc6'],
   text:k('Jede Figur hat einen Buchstaben. K ist der König, D die Dame. T ist der Turm, L der Läufer, S der Springer. Beim Bauern schreibst du nur das Zielfeld, etwa e4. Springerzüge sehen so aus: Sf3 und Sc6.')},
  {id:'notation-1-zus',art:'zusammen',aufgabe:'zug',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 2',seite:'b',regel:{art:'notation'},
   text:k('Auf dem Zettel steht Sf6. Mach diesen Zug.'),ziel:['Nf6'],
   hilfe:k('S ist der Springer.'),warum:k('Sf6 heißt: Ein Springer zieht nach f6.')},
  {id:'notation-1-a1',art:'allein',aufgabe:'zug',fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',seite:'w',regel:{art:'notation'},
   text:k('Auf dem Zettel steht Lc4. Mach diesen Zug.'),ziel:['Bc4'],
   hilfe:k('L ist der Läufer.'),warum:k('Lc4 heißt: Ein Läufer zieht nach c4.')},
  {id:'notation-1-a2',art:'allein',aufgabe:'zug',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',seite:'b',regel:{art:'notation'},
   text:k('Auf dem Zettel steht d6. Mach diesen Zug.'),ziel:['d6'],
   hilfe:k('Ohne Buchstaben zieht ein Bauer.'),warum:k('Nur das Feld steht da. Also zieht ein Bauer nach d6.')},
  {id:'notation-1-a3',art:'allein',aufgabe:'zug',fen:'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 6 5',seite:'w',regel:{art:'notation'},
   text:k('Auf dem Zettel steht Te1. Mach diesen Zug.'),ziel:['Re1'],
   hilfe:k('T ist der Turm.'),warum:k('Te1 heißt: Ein Turm zieht nach e1.')},
  {id:'notation-1-a4',art:'allein',aufgabe:'wahl',fen:'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',seite:'w',
   text:k('Wann schreibst du deinen Zug auf?'),ziel:1,wahl:w('Vor dem Zug','Nach dem Zug','Erst nach der Partie'),
   hilfe:k('Vorher aufschreiben ist verboten.'),warum:k('Zuerst ziehst du, danach schreibst du. So steht auf dem Zettel nur, was gespielt wurde.')},
  {id:'notation-1-a5',art:'allein',aufgabe:'wahl',fen:'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',seite:'w',
   text:k('Musst du in jedem Turnier mitschreiben?'),ziel:2,wahl:w('Ja, immer','Nein, nie','Nicht immer, frag vor dem Turnier nach'),
   hilfe:k('Bei schnellen Partien ist es anders.'),warum:k('In langen Partien schreibt jeder mit. Bei Schnellschach musst du meist nicht. Frag vor dem Turnier nach.')},
  {id:'notation-1-a6',art:'allein',aufgabe:'wahl',fen:'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2',seite:'w',regel:{art:'schreiben',von:'g1',nach:'f3'},
   text:k('Dein Springer zieht von g1 nach f3. Was schreibst du auf?'),ziel:1,wahl:w('Lf3','Sf3','f3'),
   hilfe:k('Welcher Buchstabe gehört zum Springer?'),warum:k('S steht für den Springer, f3 ist sein Zielfeld. Ohne Buchstaben wäre es ein Bauernzug.')}]},

 {id:'notation-2',stufe:6,thema:'notation',inhalt:['notation'],titel:k('Schlagen, Schach und Rochade aufschreiben'),ziel:k('Du kannst Schlagen, Schach, Rochade und Umwandlung lesen.'),schritte:[
  {id:'notation-2-zeig',art:'zeig',fen:'r1bqkbnr/ppp2ppp/2np4/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',seite:'w',zuege:['Bxf7+','Kxf7'],
   text:k('Beim Schlagen steht ein x vor dem Feld. Bei Schach kommt ein Plus dahinter. Hier schlägt Weiß mit Schach: Lxf7+. Schwarz schlägt zurück: Kxf7.')},
  {id:'notation-2-rochade',art:'zeig',fen:'8/4P3/8/8/1k6/8/8/4K2R w K - 0 1',seite:'w',zuege:['O-O','Kc5','e8=Q'],
   text:k('Die kurze Rochade schreibt man 0-0. Für die lange stehen drei Nullen da. Bei der Umwandlung steht die neue Figur hinten: e8D.')},
  {id:'notation-2-zus',art:'zusammen',aufgabe:'zug',fen:'rnbqk1nr/pppp1ppp/8/2b1p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',seite:'w',regel:{art:'notation'},
   text:k('Auf dem Zettel steht Sxe5. Mach diesen Zug.'),ziel:['Nxe5'],
   hilfe:k('Das x heißt: Hier wird geschlagen.'),warum:k('Sxe5 heißt: Ein Springer schlägt auf e5.')},
  {id:'notation-2-a1',art:'allein',aufgabe:'zug',fen:'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R w KQkq - 0 6',seite:'w',regel:{art:'notation'},
   text:k('Auf dem Zettel steht 0-0. Mach diesen Zug.'),ziel:['O-O'],
   hilfe:k('Zwei Nullen sind die kurze Rochade.'),warum:k('Bei 0-0 geht der König zwei Felder zum Turm. Der Turm springt über ihn.')},
  {id:'notation-2-a2',art:'allein',aufgabe:'zug',fen:'3k4/1P6/8/8/8/8/5K2/8 w - - 0 1',seite:'w',regel:{art:'notation'},
   text:k('Auf dem Zettel steht b8D+. Mach diesen Zug.'),ziel:['b8=Q+'],
   hilfe:k('D hinten heißt: Der Bauer wird zur Dame.'),warum:k('Der Bauer zieht nach b8 und wird eine Dame. Das Plus sagt: Sie gibt Schach.')},
  {id:'notation-2-a3',art:'allein',aufgabe:'zug',fen:'3r2k1/5pp1/7p/8/8/8/5PPP/3R2K1 w - - 0 1',seite:'w',regel:{art:'notation'},
   text:k('Auf dem Zettel steht Txd8+. Mach diesen Zug.'),ziel:['Rxd8+'],
   hilfe:k('T ist der Turm, x heißt schlagen.'),warum:k('Dein Turm schlägt auf d8 und gibt Schach.')},
  {id:'notation-2-a4',art:'allein',aufgabe:'wahl',fen:'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',seite:'w',
   text:k('Was bedeutet das Zeichen x?'),ziel:0,wahl:w('Hier wurde geschlagen','Hier wurde Schach gegeben','Das ist eine Rochade'),
   hilfe:k('Denk an Sxe5.'),warum:k('Ein x steht immer bei einem Schlag. Für Schach gibt es das Plus.')},
  {id:'notation-2-a5',art:'allein',aufgabe:'wahl',fen:'r1bqkbnr/pppp1pp1/2n4p/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',seite:'w',regel:{art:'schreiben',von:'c4',nach:'f7'},
   text:k('Dein Läufer schlägt auf f7 und gibt Schach. Was schreibst du auf?'),ziel:2,wahl:w('Lf7','Sxf7+','Lxf7+'),
   hilfe:k('Läufer, Schlag und Schach gehören alle aufs Papier.'),warum:k('L für den Läufer, x für den Schlag. Hinten kommt das Plus für Schach.')}]},

 {id:'remis-1',stufe:6,thema:'remis',inhalt:['remis','patt'],titel:k('Patt und zu wenig Figuren'),ziel:k('Du erkennst Patt und Stellungen, in denen keiner gewinnen kann.'),schritte:[
  {id:'remis-1-zeig',art:'zeig',fen:'7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',seite:'w',felder:['h8'],
   text:k('Remis heißt: Keiner gewinnt, jeder bekommt einen halben Punkt. Patt ist auch ein Remis. Der schwarze König steht nicht im Schach. Trotzdem hat Schwarz keinen Zug.')},
  {id:'remis-1-wenig',art:'zeig',fen:'8/8/3k4/8/8/4B3/4K3/8 w - - 0 1',seite:'w',felder:['e3'],
   text:k('Mit König und Läufer kann niemand gegen den König matt setzen. Ein Springer statt des Läufers reicht auch nicht. Bleibt nur so wenig übrig, ist die Partie sofort remis.')},
  {id:'remis-1-zus',art:'zusammen',aufgabe:'wahl',fen:'k7/2Q5/1K6/8/8/8/8/8 b - - 0 1',seite:'b',regel:{art:'patt'},
   text:k('Du spielst Schwarz und bist am Zug. Wie endet die Partie?'),ziel:1,wahl:w('Weiß gewinnt','Remis durch Patt','Schwarz gewinnt'),
   hilfe:k('Steht dein König im Schach? Hast du einen Zug?'),warum:k('Kein Schach und kein Zug: Das ist Patt. Patt bedeutet Remis.')},
  {id:'remis-1-a1',art:'allein',aufgabe:'wahl',fen:'8/8/8/4k3/8/8/2N5/1K6 w - - 0 1',seite:'w',regel:{art:'remis_material'},
   text:k('Du hast König und Springer, er nur den König. Wer kann gewinnen?'),ziel:2,wahl:w('Du','Dein Gegner','Keiner, es ist remis'),
   hilfe:k('Reicht ein Springer für ein Matt?'),warum:k('Mit einem Springer allein setzt niemand matt. Deshalb ist es sofort remis.')},
  {id:'remis-1-a2',art:'allein',aufgabe:'wahl',fen:'8/8/8/4k3/8/8/8/R3K3 w - - 0 1',seite:'w',regel:{art:'spielbar'},
   text:k('Du hast König und Turm, er nur den König. Ist es remis?'),ziel:0,wahl:w('Nein, du kannst matt setzen','Ja, sofort','Ja, wenn er will'),
   hilfe:k('Mit einem Turm geht ein Matt.'),warum:k('König und Turm setzen matt. Hier spielst du weiter auf Sieg.')},
  {id:'remis-1-a3',art:'allein',aufgabe:'wahl',fen:'8/8/8/8/8/1q6/2k5/K7 w - - 0 1',seite:'w',regel:{art:'patt'},
   text:k('Du spielst Weiß und bist am Zug. Wie endet die Partie?'),ziel:1,wahl:w('Schwarz gewinnt','Remis durch Patt','Weiß gewinnt'),
   hilfe:k('Prüfe jedes Feld neben deinem König.'),warum:k('Dein König steht nicht im Schach. Jedes Nachbarfeld ist aber angegriffen, also Patt.')},
  {id:'remis-1-a4',art:'allein',aufgabe:'wahl',fen:'3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1',seite:'b',regel:{art:'matt'},
   text:k('Du spielst Schwarz und bist am Zug. Wie endet die Partie?'),ziel:0,wahl:w('Weiß gewinnt','Remis durch Patt','Schwarz gewinnt'),
   hilfe:k('Steht dein König im Schach?'),warum:k('Der Turm gibt Schach, und kein Zug hilft. Matt ist kein Patt.')}]},

 {id:'remis-2',stufe:6,thema:'remis',inhalt:['remis'],titel:k('Remis anbieten'),ziel:k('Du weißt, wie man Remis anbietet und verlangt.'),schritte:[
  {id:'remis-2-zeig',art:'zeig',fen:'rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3',seite:'w',
   text:k('Remis anbieten geht so: Zuerst machst du deinen Zug. Danach fragst du: „Remis?“ Zuletzt drückst du die Uhr. Dein Gegner nimmt an oder zieht einfach weiter.')},
  {id:'remis-2-wdh',art:'zeig',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',seite:'w',zuege:['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1','Ng8'],
   text:k('Hier kommt dieselbe Stellung zum dritten Mal. Jetzt darfst du Remis verlangen. Ruf dazu den Schiedsrichter, bevor du ziehst. Von allein wird es nicht remis.')},
  {id:'remis-2-zus',art:'zusammen',aufgabe:'wahl',fen:'rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3',seite:'w',
   text:k('Du willst Remis anbieten. Was kommt zuerst?'),ziel:2,wahl:w('Die Uhr drücken','Den Gegner fragen','Deinen Zug machen'),
   hilfe:k('Erst der Zug, dann die Frage, dann die Uhr.'),warum:k('Zuerst kommt dein Zug. Danach fragst du und drückst die Uhr.')},
  {id:'remis-2-a1',art:'allein',aufgabe:'wahl',fen:'rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',seite:'w',
   text:k('Dein Gegner bietet Remis an. Du willst weiterspielen. Was tust du?'),ziel:0,
   wahl:w('Einfach deinen Zug machen','Laut schimpfen','Den Schiedsrichter holen'),
   hilfe:k('Ein Zug ist auch eine Antwort.'),warum:k('Wer zieht, lehnt das Remis ab. Du kannst auch „Nein, danke“ sagen.')},
  {id:'remis-2-a2',art:'allein',aufgabe:'wahl',fen:'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',seite:'b',
   text:k('Darfst du immer wieder Remis anbieten?'),ziel:1,wahl:w('Ja, so oft du willst','Nein, das stört deinen Gegner','Nur, wenn du verlierst'),
   hilfe:k('Stell dir vor, jemand fragt dich alle zwei Züge.'),warum:k('Immer wieder fragen stört beim Denken. Einmal genügt, bis sich die Stellung ändert.')},
  {id:'remis-2-a3',art:'allein',aufgabe:'wahl',fen:'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',seite:'w',
   text:k('Ab wann darfst du Remis anbieten?'),ziel:2,wahl:w('Erst nach einem Matt','Nur in Zeitnot','Manche Turniere regeln das, frag vor dem Turnier nach'),
   hilfe:k('Nicht jedes Turnier hat dieselbe Regel.'),warum:k('Manche Turniere verbieten frühe Remisangebote. Frag vor dem Turnier nach.')},
  {id:'remis-2-a4',art:'allein',aufgabe:'wahl',fen:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4',seite:'b',
   text:k('Dieselbe Stellung kommt zum dritten Mal. Was kannst du tun?'),ziel:0,
   wahl:w('Den Schiedsrichter rufen und Remis verlangen','Seinen König schlagen','Aufstehen und gehen'),
   hilfe:k('Remis verlangt man beim Schiedsrichter.'),warum:k('Dreimal dieselbe Stellung heißt: Du darfst Remis verlangen. Darüber entscheidet der Schiedsrichter.')}]},

 {id:'ruhe-1',stufe:6,thema:'ruhe',inhalt:['ruhe'],titel:k('Ruhe vor dem Zug'),ziel:k('Du schaust vor jedem Zug, was dein Gegner will.'),schritte:[
  {id:'ruhe-1-zeig',art:'zeig',fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',seite:'b',pfeile:[['h5','f7'],['c4','f7']],
   text:k('Setz dich vor dem Zug kurz auf deine Hände. Frag dich: Was will er? Hier will Weiß auf f7 matt setzen. Wer sofort zieht, übersieht das leicht.')},
  {id:'ruhe-1-saal',art:'zeig',fen:'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',seite:'w',
   text:k('Im Spielsaal ist es still. Mit anderen Spielern sprichst du während der Partie nicht. Dein Handy bleibt aus, sonst kann die Partie verloren sein. Frag vor dem Turnier nach, wohin das Handy kommt.')},
  {id:'ruhe-1-zus',art:'zusammen',aufgabe:'felder',fen:'4k3/8/8/3p4/2B5/5N2/8/4K3 w - - 0 1',seite:'w',regel:{art:'angegriffen'},
   text:k('Bevor du ziehst: Welche deiner Figuren greift er an?'),ziel:['c4'],
   hilfe:k('Ein Bauer schlägt schräg nach vorn.'),warum:k('Der Bauer auf d5 greift deinen Läufer an. Dein Springer steht sicher.')},
  {id:'ruhe-1-a1',art:'allein',aufgabe:'felder',fen:'r3k3/8/8/8/8/2n5/8/R2QK2B w - - 0 1',seite:'w',regel:{art:'angegriffen'},
   text:k('Bevor du ziehst: Tippe alle deine Figuren, die er angreift.'),ziel:['a1','d1'],
   hilfe:k('Schau dir jede seiner Figuren einzeln an.'),warum:k('Sein Springer greift die Dame an, sein Turm den Turm. Dein Läufer steht sicher.')},
  {id:'ruhe-1-a2',art:'allein',aufgabe:'felder',fen:'4k3/6b1/2n5/1B6/8/8/8/4K1R1 b - - 0 1',seite:'b',regel:{art:'angegriffen'},
   text:k('Du spielst Schwarz. Welche deiner Figuren greift Weiß an?'),ziel:['c6','g7'],
   hilfe:k('Folge den Linien von Läufer und Turm.'),warum:k('Sein Läufer zielt auf den Springer, sein Turm auf den Läufer. Beide brauchen Hilfe.')},
  {id:'ruhe-1-a3',art:'allein',aufgabe:'felder',fen:'4k3/8/3r4/n7/4N3/8/1q6/R3K3 w - - 0 1',seite:'w',regel:{art:'schlagbar'},
   text:k('Bevor du ziehst: Welche seiner Figuren kannst du schlagen? Tippe alle.'),ziel:['a5','d6'],
   hilfe:k('Prüfe jede deiner Figuren nacheinander.'),warum:k('Dein Springer erreicht den Turm, dein Turm den Springer. Die Dame erreichst du nicht.')},
  {id:'ruhe-1-a4',art:'allein',aufgabe:'wahl',fen:'rnbqkb1r/pppp1ppp/4pn2/8/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 0 3',seite:'w',
   text:k('Dir fällt ein guter Zug ein. Was tust du vor dem Ziehen?'),ziel:1,
   wahl:w('Sofort ziehen','Noch einmal prüfen, was er will','Den Nachbarn fragen'),
   hilfe:k('Ein Blick mehr kostet wenig Zeit.'),warum:k('Gute Ideen haben manchmal ein Loch. Ein zweiter Blick findet es.')}]},

 {id:'ruhe-2',stufe:6,thema:'ruhe',inhalt:['hand','niederlage','schiedsrichter'],titel:k('Fair spielen'),ziel:k('Du weißt, wie du dich vor, in und nach der Partie verhältst.'),schritte:[
  {id:'ruhe-2-zeig',art:'zeig',fen:'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',seite:'w',
   text:k('Vor der Partie gibst du deinem Gegner die Hand. Nach der Partie auch, egal wie sie ausging. Tragt danach beide das Ergebnis ein.')},
  {id:'ruhe-2-streit',art:'zeig',fen:'rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2',seite:'b',
   text:k('Gibt es Streit, darfst du die Uhr anhalten. Heb die Hand und ruf den Schiedsrichter. Er entscheidet, nicht ihr beide.')},
  {id:'ruhe-2-zus',art:'zusammen',aufgabe:'wahl',fen:'rnbqkbnr/ppp1pppp/8/3p4/8/5NP1/PPPPPP1P/RNBQKB1R b KQkq - 0 2',seite:'b',
   text:k('Die Partie ist vorbei. Was tust du zuerst?'),ziel:0,wahl:w('Dem Gegner die Hand geben','Sofort weglaufen','Die Figuren umwerfen'),
   hilfe:k('So fängt die Partie auch an.'),warum:k('Ein Handschlag sagt: Danke für die Partie. Das gilt für Sieger und Verlierer.')},
  {id:'ruhe-2-a1',art:'allein',aufgabe:'wahl',fen:'r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',seite:'w',
   text:k('Du hast verloren und bist traurig. Was hilft dir jetzt?'),ziel:2,
   wahl:w('Den Gegner ärgern','Das Brett umwerfen','Durchatmen und etwas trinken'),
   hilfe:k('Traurig sein ist erlaubt.'),warum:k('Jeder verliert manchmal, auch Weltmeister. Eine Pause hilft vor der nächsten Runde.')},
  {id:'ruhe-2-a2',art:'allein',aufgabe:'wahl',fen:'rnbqkbnr/pppp1ppp/8/4p3/2P5/8/PP1PPPPP/RNBQKBNR w KQkq - 0 2',seite:'w',
   text:k('Wo besprichst du die Partie danach?'),ziel:1,wahl:w('Laut am Brett neben anderen','Draußen, nicht im Spielsaal','Gar nicht'),
   hilfe:k('Andere spielen noch.'),warum:k('Im Spielsaal wird noch gedacht. Reden könnt ihr draußen.')},
  {id:'ruhe-2-a3',art:'allein',aufgabe:'wahl',fen:'r1bqkbnr/pp1ppppp/2n5/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',seite:'w',
   text:k('Dein Gegner sagt, dein Zug gilt nicht. Ihr streitet. Was tust du?'),ziel:0,
   wahl:w('Uhr anhalten und den Schiedsrichter rufen','Lauter reden als er','Einfach aufgeben'),
   hilfe:k('Wer entscheidet im Turnier?'),warum:k('Streit klärt der Schiedsrichter. Ihr spielt weiter, wenn er entschieden hat.')},
  {id:'ruhe-2-a4',art:'allein',aufgabe:'wahl',fen:'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',seite:'w',
   text:k('Wie lernst du am meisten aus einer Niederlage?'),ziel:2,
   wahl:w('Nie mehr daran denken','Dem Gegner die Schuld geben','Später die Partie mit dem Trainer anschauen'),
   hilfe:k('Dein Zettel hilft dabei.'),warum:k('Auf dem Zettel steht die ganze Partie. Gemeinsam findet ihr den Fehler.')}]}];

// plan({heute, turnier, minuten, stand}) -> [{tag, bausteine:[{typ, thema, minuten}]}] von heute bis zum Tag vor dem Turnier
// (KG.5). Rein, ohne Uhrzeit und Zufall, Tage in UTC. Lektionen je Thema; sind die Stufen geladen (S.laden), je Lektion.
// Die Woche hängt am Turniertag (rest = Tage bis zum Turnier, r = rest % 7), darum verschiebt sich der Plan nicht, wenn das
// Kind den Tag wie geplant übt: r 2 frei, r 0 und 5 Partie mit Uhr (ab vier Wochen vorher und erst, wenn die Uhr dran war),
// r 6 Rätsel, sonst neue Lektion; davor fünf Minuten Wiederholung oder Turnierwissen (ab vier Wochen vorher, fünf Minuten
// je Lektion aus REGELN, in deren Reihenfolge, also uhr zuerst; reichen die Plätze vor der letzten Woche nicht, ein zweiter).
// Letzte Woche fünf Minuten kürzer und ohne neue Lektion, am Tag davor nur Leichtes (höchstens zehn Minuten).
// typ wie TYP in kinder/ansicht.js. thema: lektion ein Thema der Stufen 0–5, regeln eines der Stufe 6, aufgaben eines aus
// kinder/aufgaben.json, das schon gelernt ist, partie 'uhr', wiederholung null (die App wählt die fälligen Karten).
// stand wie in kinder/ansicht.js: stufe, pruefung.ergebnis.kann, fertig {<thema>-<n>: Tag}, zeit {Tag: Sekunden}.
// Aufholen ohne Druck: ausgefallene Tage kürzen nur die neuen Lektionen am Ende, nie Minuten, freie Tage, Wiederholung,
// Partien oder Turnierwissen; nach drei Tagen ohne Üben vor heute ist der erste Übungstag ein leichter Wiedereinstieg (zehn
// Minuten: Wiederholung oder Turnierwissen, dann Leichtes), auch wenn heute schon geübt wurde.
export const AUFGABEN_THEMEN=['matt1','ungedeckt','gabel','fesselung','spiess','abzug','grundreihe','schaefermatt'];
const TAG=864e5;
const iso=t=>new Date(t).toISOString().slice(0,10),ms=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||''),t=m?Date.UTC(+m[1],m[2]-1,+m[3]):NaN;return t===t&&iso(t)===s?t:NaN};
export function plan({heute,turnier,minuten=15,stand}={}){
 const h=ms(heute),n=Math.round((ms(turnier)-h)/TAG);if(!(n>=1))return[];
 const m=[10,15,20].includes(minuten)?minuten:15,st=stand||{},fertig=st.fertig&&typeof st.fertig=='object'?st.fertig:{};
 const e=st.pruefung?.ergebnis,s0=Number.isInteger(st.stufe)?st.stufe:Number.isInteger(e?.stufe)?e.stufe:0;
 const angefangen=new Set(Object.keys(fertig).map(id=>id.replace(/-\d+$/,'')));
 // Fehlende Lektionen in der Reihenfolge der App (ab der Stufe des Kindes); mit geladenen Stufen je Lektion, sonst je Thema
 const offen=[];
 for(const s of S.STUFEN)if(s.id>=s0&&s.id<6){const L=S.lektionen(s.id);
  if(L.length){for(const l of L)if(!fertig[l.id])offen.push(l.thema)}else for(const t of s.themen)if(!angefangen.has(t))offen.push(t)}
 const gelernt=new Set([...S.STUFEN.filter(s=>s.id<s0).flatMap(s=>s.themen),...(e?.kann||[]),...[...angefangen].filter(t=>!offen.includes(t))]);
 const regeln=REGELN.filter(L=>!fertig[L.id]).map(L=>L.thema);
 const zuletzt=Object.keys(st.zeit||{}).filter(t=>ms(t)<h).sort().at(-1);
 let neustart=!!zuletzt&&Math.round((h-ms(zuletzt))/TAG)>=4;
 const frei=r=>r%7==2,partieTag=r=>r%7==0||r%7==5;
 // Plätze für Turnierwissen vor der letzten Woche nach Tag i (der erste Baustein; an Partietagen nur ab 15 Minuten)
 const plaetze=i=>{let c=0;for(let j=i+1;j<n;j++){const r=n-j;if(r>=8&&r<=28&&!frei(r)&&(m>=15||!partieTag(r)))c++}return c};
 const plan=[];
 for(let i=0;i<n;i++){const rest=n-i,tag=iso(h+i*TAG),B=[],raetsel=AUFGABEN_THEMEN.filter(t=>gelernt.has(t)),neu=[];
  const dazu=(typ,thema,min)=>{if(min<=0)return;const b=B.find(x=>x.typ==typ&&x.thema==thema);if(b)b.minuten+=min;else B.push({typ,thema,minuten:min})};
  const aufgabe=min=>raetsel.length?dazu('aufgaben',raetsel[rest%raetsel.length],min):dazu('wiederholung',null,min);
  const lektion=min=>{const t=offen.shift();dazu('lektion',t,min);if(!offen.includes(t))neu.push(t)};
  const turnier=rest<=28,uhr=!regeln.includes('uhr');
  const erst=()=>turnier&&regeln.length?dazu('regeln',regeln.shift(),5):dazu('wiederholung',null,5);
  if(rest==1)dazu('leicht',gelernt.has('matt1')?'matt1':null,Math.min(10,m));
  else if(frei(rest));
  else if(neustart){neustart=false;erst();dazu('leicht',null,5)}
  else if(rest<=7){const t=m-5;
   if(partieTag(rest)&&uhr){if(t>=15)erst();dazu('partie','uhr',t>=15?t-5:Math.max(10,t))}
   else if(t>=10){erst();aufgabe(t-5)}
   else regeln.length?dazu('regeln',regeln.shift(),5):aufgabe(5)}
  else if(turnier&&partieTag(rest)&&uhr){if(m>=15)erst();dazu('partie','uhr',m>=15?m-5:m)}
  else{erst();let frei2=m-5;
   if(turnier&&regeln.length>plaetze(i)){dazu('regeln',regeln.shift(),5);frei2-=5}
   if(frei2>0){if(rest%7==6&&raetsel.length)aufgabe(frei2);else if(offen.length)lektion(frei2);else aufgabe(frei2)}}
  for(const t of neu)gelernt.add(t);
  plan.push({tag,bausteine:B})}
 return plan}
