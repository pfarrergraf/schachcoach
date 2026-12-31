// GG.3: Meisterkurs Göring-Gambit -> kurse/e-goering.json (Form: docs/meisterkurse/format.md)
//   node tools/goering-kurs.mjs            schreibt den Kurs, dann: nice -n 15 node tools/kurs-pruef.mjs e-goering --wert
// Züge, Werte, Fallen und Pläne aus kurse/plan/goering.json (GG.1, GG.2); Zahlen aus human.json (über den Baum) und kurse/stufen.json.
// Herkunft je Halbzug wird hier gesetzt, nicht von Hand: B = book.json kennt Stellung und Zug, S = der Zug steht in den
// Daten des Baumknotens (human.json), sonst E (Stockfish, Baum oder Nachrechnung von tools/kurs-pruef.mjs).
import fs from 'node:fs';import {Chess} from '../chess.js';

const R = new URL('../', import.meta.url), lies = f => JSON.parse(fs.readFileSync(new URL(f, R), 'utf8'));
const G = lies('kurse/plan/goering.json'), BUCH = (b => b.positions || b)(lies('book.json'));
const epd = f => f.split(' ').slice(0, 4).join(' '), rein = m => m.replace(/[!?]+$/, '');
const KERN = 'e4 e5 Nf3 Nc6 d4 exd4 c3';

function herkunft(fen, san) {
  const b = BUCH[epd(fen)];
  if (b && JSON.stringify(b).includes('"' + san + '"')) return 'B';
  const n = G.knoten[epd(fen)];
  return n?.daten?.human?.z?.some(z => z[0] == san) ? 'S' : 'E';
}

const s = w => KERN + (w ? ' ' + w : '');

const teile = [
 {k: 'Matt in neun Zügen', s: s('dxc3 Nxc3 d6 Bc4 Bg4 Qb3 Bxf3 Bxf7+ Ke7 Qe6#'), z: [
  ['', 'Schwarz ist matt, nach nur neun Zügen. Dabei hat er eine ganze Figur mehr. Wie konnte das passieren?', {f: 'e7 e6 f7'}],
  ['', 'Am Anfang stand ein Geschenk: Weiß hat freiwillig einen Bauern hergegeben. Das ist das Göring-Gambit, und du lernst jetzt, wofür der Bauer gut ist.', {a: 'e6e7 f7e6'}]]},

 {k: 'Ein Bauer für die Zeit', s: '', z: [
  ['e4 e5', 'Ihr beginnt beide mit dem Königsbauern.'],
  ['Nf3 Nc6', 'Dein Springer greift den Bauern auf e5 an, der schwarze Springer deckt ihn.', {a: 'f3e5 c6e5'}],
  ['d4 exd4', 'Du stellst den Bauern nach d4, und Schwarz schlägt ihn.', {f: 'd4'}],
  {q: 'Schwarz hat deinen Bauern auf d4 geschlagen. Mit welchem Bauernzug bietest du ihm noch einen Bauern an, damit deine Figuren schneller ins Spiel kommen?', m: 'c3',
   t: 'Der Bauer geht nach c3. Nimmt Schwarz auch ihn, schlägt dein Springer zurück und steht sofort im Spiel. Das ist das Göring-Gambit.',
   h: 'Ein Bauer am Damenflügel kann den Bauern auf d4 angreifen.',
   ok: {Nxd4: 'Gut und sicher: Du holst den Bauern sofort zurück. Das ist die Schottische Partie. In diesem Kurs geht es um das Gambit.',
        Bc4: 'Auch spielbar: erst der Läufer. Hier lernst du aber den Bauernzug nach c3.'},
   sonst: 'Gesucht ist der Bauer nach c3. Er greift den Bauern auf d4 an und bietet ihn zugleich zum Tausch an.', karte: true, a: 'c3d4', f: 'd4'},
  ['dxc3', 'Schwarz nimmt das Geschenk an. Auf 1200 bis 1500 tun das drei von vier Spielern.'],
  {q: 'Auf c3 steht jetzt ein schwarzer Bauer. Womit schlägst du ihn, so dass dabei eine Figur ins Spiel kommt?', m: 'Nxc3',
   t: 'Der Springer schlägt auf c3. Er steht jetzt im Spiel und blickt auf d5 und b5.',
   h: 'Dein Springer auf b1 hat noch nicht gezogen.',
   ok: {Bc4: 'Auch gut: Du lässt den Bauern stehen und bringst erst den Läufer. Nimmt Schwarz dann auf b2, hast du zwei Bauern gegeben. Das ist noch schärfer.',
        Qb3: 'Spielbar, die Dame zielt früh auf f7 und b7. Einfacher ist es, erst die leichten Figuren zu bringen.',
        Bb5: 'Spielbar, aber erst einmal fehlt dir der Bauer ohne Ausgleich. Der Springer holt ihn zurück und kommt dabei ins Spiel.',
        Bd3: 'Spielbar, der Läufer deckt den Bauern e4. Aktiver ist der Springerschlag.'},
   sonst: 'Am natürlichsten schlägt der Springer von b1 auf c3. So kommt er mit Gewinn an Zeit ins Spiel.', a: 'c3d5 c3b5', f: 'd5 b5'},
  ['', 'Zähl nach: Du hast einen Bauern weniger. Dafür hast du zwei Figuren im Spiel, Schwarz erst eine.', {f: 'f3 c3 c6'}],
  ['', 'Die c-Linie und die d-Linie sind offen. Gleich kommt dein Läufer nach c4 und blickt auf f7.', {a: 'f1c4 c4f7', f: 'f7'}],
  ['', 'Darum geht es im ganzen Gambit: ein Bauer gegen Zeit. Das Ziel heißt f7, denn dort deckt nur der König.', {f: 'f7', muster: ['m-f7-f2']}]]},

 {k: 'Zwei Bauern statt einem', art: 'abweichung', tiefer: true, stufe: 1800, s: s('dxc3'), z: [
  ['Bc4 cxb2', 'Statt zurückzuschlagen kannst du zuerst den Läufer bringen. Nimmt Schwarz auch auf b2, hast du zwei Bauern gegeben.', {a: 'c4f7'}],
  ['Bxb2', 'Dafür zielen beide Läufer auf den schwarzen Königsflügel.', {a: 'b2g7 c4f7'}],
  'Die Rechnung sieht beide Wege gleich, ungefähr ausgeglichen. Der Springerschlag ist einfacher: ein Bauer weniger statt zwei, bei gleichem Wert.']},

 {k: 'Muster eins: der Läufer nach c4', z: [
  'Schwarz hat jetzt vier häufige Antworten: den Läufer nach b4, den Springer nach f6, den Bauern nach d6 oder den Läufer nach c5.',
  ['d6', 'Hier stellt Schwarz den Bauern nach d6. Er deckt das Feld e5 und öffnet dem Läufer c8 den Weg.', {f: 'e5', a: 'c8g4'}],
  {q: 'Schwarz hat den Bauern nach d6 gezogen. Wohin stellst du deinen Läufer, damit er auf den schwächsten Punkt im schwarzen Lager zielt?', m: 'Bc4',
   t: 'Der Läufer geht nach c4 und zielt auf f7. Diesen Zug spielst du im Gambit fast immer.',
   h: 'Such die Diagonale, die zu f7 führt.',
   ok: {Bb5: 'Auch gut: Der Läufer fesselt den Springer c6. Der Plan gegen f7 ist aber klarer.',
        Qb3: 'Auch gut: Die Dame zielt schon auf f7 und b7. Der Läufer nach c4 kommt gleich dazu.',
        Be3: 'Spielbar: Der Läufer kommt ins Spiel. Von c4 aus würde er mehr tun.',
        Bf4: 'Spielbar: Der Läufer kommt ins Spiel. Von c4 aus würde er mehr tun.'},
   sonst: 'Dein Läufer auf f1 gehört nach c4. Von dort zielt er auf f7.', karte: true, a: 'c4f7', f: 'f7'}]},

 {k: 'Muster zwei: die Dame nach b3', muster: ['m-f7-f2'], z: [
  ['Bg4', 'Schwarz stellt den Läufer nach g4 und fesselt deinen Springer an die Dame. Das sieht natürlich aus, ist aber ungenau. Besser ist der Springer nach f6.', {m: '?!', a: 'g4d1r'}],
  {q: 'Auf f7 deckt nur der König, und der schwarze Läufer ist nach g4 gegangen. Mit welchem Damenzug greifst du f7 ein zweites Mal an und triffst dazu den Bauern auf b7?', m: 'Qb3',
   t: 'Die Dame geht nach b3. Jetzt zielen Dame und Läufer zusammen auf f7, und auch der Bauer b7 hängt.',
   h: 'Die Dame braucht ein Feld auf derselben Diagonale wie dein Läufer.',
   ok: {'O-O': 'Gut, erst der König in Sicherheit. Die Dame nach b3 kommt dann im nächsten Zug.',
        h3: 'Spielbar: Du fragst den Läufer, ob er tauschen will. Mit der Dame nach b3 triffst du aber sofort f7 und b7.'},
   sonst: 'Die Dame gehört nach b3. Von dort zielt sie zusammen mit dem Läufer auf f7.', karte: true, a: 'b3f7 c4f7 b3b7', f: 'f7 b7'},
  ['', 'Jetzt muss Schwarz f7 decken. Ein naheliegender Zug verliert sofort: Davon handelt die Falle gleich nach diesem Kapitel.', {f: 'f7'}],
  ['Qd7', 'Die beste Verteidigung: Die Dame auf d7 deckt f7.', {a: 'd7f7'}],
  {q: 'Die schwarze Dame deckt f7 von d7 aus. Mit welcher Figur greifst du f7 ein drittes Mal an?', m: 'Ng5',
   t: 'Der Springer springt nach g5. Drei weiße Figuren zielen auf f7, und Schwarz muss weiter verteidigen.',
   h: 'Eine Figur, die gerade gefesselt war, ist jetzt frei.',
   ok: {Be3: 'Ruhig und gut: Der Läufer kommt ins Spiel. Mit dem Springer nach g5 machst du mehr Druck.',
        'Bxf7+': 'Spielbar, aber nach dem Tausch auf f7 und dem Schlag auf b7 ist es nur ausgeglichen. Mit dem Springer behältst du den Druck.'},
   sonst: 'Gesucht ist der Springer nach g5. Er greift f7 als dritte Figur an.', a: 'g5f7 c4f7 b3f7', f: 'f7'},
  ['Nh6', 'Schwarz deckt f7 noch einmal, diesmal mit dem Springer.', {a: 'h6f7'}],
  'Schwarz hat sich gehalten, aber er musste genau ziehen. Du stehst etwa einen halben Bauern besser.']},

 {k: 'Der Läufer schlägt auf f3', art: 'falle', fuer: 'w', gesund: true, s: s('dxc3 Nxc3 d6 Bc4 Bg4 Qb3'),
  verteidigung: {s: 'Qd7', t: 'Richtig ist die Dame nach d7. Sie deckt f7, und schlägt dein Läufer dort, nimmt die Dame zurück.'}, z: [
  ['Bxf3', 'Schwarz schlägt deinen Springer. Eine Figur mehr, denkt er. Das ist ein schwerer Fehler.', {m: '??'}],
  {q: 'Schwarz hat deinen Springer geschlagen. Du darfst zurückschlagen, aber es gibt etwas viel Stärkeres. Was spielst du?', m: 'Bxf7+',
   t: 'Der Läufer schlägt mit Schach auf f7. Der König muss nach e7 oder d7, und in beiden Fällen folgt dasselbe.',
   h: 'Wo zielen Dame und Läufer gemeinsam hin?',
   w: {gxf3: 'Du holst die Figur zurück, mehr nicht. Mit dem Schlag auf f7 war Matt in zwei Zügen möglich.'},
   sonst: 'Schau auf f7: Dame und Läufer greifen das Feld an, und nur der König deckt es.', a: 'b3e6', f: 'e6'},
  ['Ke7', 'Der König geht nach e7.'],
  {q: 'Der schwarze König steht auf e7 mitten im Brett. Welcher Damenzug setzt ihn matt?', m: 'Qe6#',
   t: 'Die Dame geht nach e6, gedeckt vom Läufer auf f7. Das ist matt.', h: 'Die Dame braucht ein Feld direkt vor dem König, das dein Läufer deckt.',
   sonst: 'Die Dame gehört nach e6. Dort deckt sie der Läufer, und der König hat kein Feld mehr.', karte: true, f: 'e6 e7'},
  'Zwei Züge, und die Partie ist vorbei. Das ist das Bild vom Anfang.']},

 {k: 'Muster drei: der Bauer nach e5', s: s('dxc3 Nxc3 Bb4'), z: [
  ['', 'Zurück zur häufigsten Antwort: Der Läufer geht nach b4 und fesselt deinen Springer an den König.', {a: 'b4e1r'}],
  ['Bc4', 'Dein Läufer geht wie immer nach c4. Das kennst du schon.', {a: 'c4f7'}],
  ['Nf6', 'Schwarz entwickelt den Springer nach f6. Er greift deinen Bauern auf e4 an.', {a: 'f6e4r'}],
  {q: 'Der schwarze Springer auf f6 greift deinen Bauern auf e4 an. Mit welchem Bauernzug jagst du ihn weg?', m: 'e5',
   t: 'Der Bauer geht nach e5 und greift den Springer an. Der Springer muss weg, und fast jedes Feld hat einen Haken.',
   h: 'Ein Bauer kann den Springer angreifen.',
   ok: {'O-O': 'Auch gut: erst der König in Sicherheit. Der Stoß nach e5 bleibt eine Drohung.',
        Bg5: 'Spielbar: Du fesselst den Springer. Der Bauernzug nach e5 ist direkter.'},
   w: {'Bxf7+': ['Zu früh. Der König schlägt den Läufer, und du hast nichts nachzulegen: Kein Springer kann mit Schach nach g5, keine schwarze Figur steht lose.', 'Kxf7 e5 Bxc3+ bxc3 Re8']},
   sonst: 'Gesucht ist der Bauer nach e5. Er greift den Springer an, und der muss das Feld räumen.', karte: true, a: 'e5f6', f: 'e4 g4'},
  ['', 'Wohin mit dem Springer? Die Felder e4 und g4 sehen natürlich aus. Beide sind Fallen, die du gleich kennenlernst.', {f: 'e4 g4'}],
  ['d5', 'Die beste Antwort ist der Gegenstoß nach d5. Der Bauer greift deinen Läufer an.', {m: '!', a: 'd5c4r'}],
  ['exf6 dxc4', 'Du schlägst den Springer, Schwarz schlägt den Läufer. Beide haben eine Figur genommen.'],
  ['Qxd8+ Nxd8', 'Du tauschst die Damen mit Schach.'],
  ['fxg7 Rg8', 'Dein Bauer schlägt auf g7 und greift den Turm an. Der Turm geht nach g8.', {f: 'g7'}],
  ['Bh6', 'Der Läufer auf h6 deckt g7.', {a: 'h6g7'}],
  'Das Material ist gleich, die Stellung auch. Gegen den besten Zug bringt der Stoß hier keinen Vorteil. Aber Schwarz musste diesen einen Zug finden.']},

 {k: 'Der Springer springt nach e4', art: 'falle', fuer: 'w', gesund: true, haeufig: {n: 113, anteil: 0.32, stufe: '1400'}, s: s('dxc3 Nxc3 Bb4 Bc4 Nf6 e5'),
  verteidigung: {s: 'd5', t: 'Richtig ist der Gegenstoß nach d5. Der Bauer greift deinen Läufer an, und für den Damenzug hast du keine Zeit.'}, z: [
  ['Ne4', 'Der Springer springt nach e4, mitten ins Zentrum. Auf 1200 bis 1500 zieht fast jeder Dritte so. Es ist ein schwerer Fehler.', {m: '??'}],
  {q: 'Der schwarze Springer steht auf e4, und keine schwarze Figur deckt ihn. Welcher Damenzug greift ihn an und zielt zugleich auf f7?', m: 'Qd5',
   t: 'Die Dame geht nach d5. Sie greift den Springer an und zusammen mit dem Läufer auch f7. Beides kann Schwarz nicht decken.',
   h: 'Such ein Feld im Zentrum, von dem die Dame zwei Ziele trifft.',
   sonst: 'Die Dame gehört nach d5. Von dort trifft sie den Springer auf e4 und f7.', karte: true, a: 'd5e4 d5f7 c4f7', f: 'e4 f7'},
  ['Bxc3+ bxc3', 'Schwarz tauscht auf c3 mit Schach, du schlägst zurück.'],
  ['Qe7', 'Die Dame deckt f7.', {a: 'e7f7'}],
  ['Qxe4', 'Und du schlägst den Springer. Eine ganze Figur mehr.', {f: 'e4'}],
  'Merk dir das Bild: ein Springer ohne Deckung auf e4, dein Läufer auf c4, deine Dame nach d5.']},

 {k: 'Der Springer springt nach g4', art: 'falle', fuer: 'w', gesund: true, tiefer: true, stufe: 1600, haeufig: {n: 113, anteil: 0.17, stufe: '1400'}, s: s('dxc3 Nxc3 Bb4 Bc4 Nf6 e5'),
  verteidigung: {s: 'd5', t: 'Auch hier ist der Gegenstoß nach d5 richtig. Er greift deinen Läufer an, bevor der auf f7 schlagen kann.'}, z: [
  ['Ng4', 'Der Springer weicht nach g4 aus. Das sieht aktiv aus, ist aber ein Fehler.', {m: '?'}],
  {q: 'Der schwarze Springer steht auf g4, der König noch auf e8. Welches Opfer bringt dir die Figur mit Gewinn zurück?', m: 'Bxf7+',
   t: 'Der Läufer schlägt mit Schach auf f7. Nimmt der König, springt dein Springer mit Schach nach g5, und die Dame schlägt den Springer auf g4.',
   h: 'Opfere auf dem schwächsten Feld.',
   sonst: 'Gesucht ist das Opfer auf f7 mit Schach. Danach kommt der Springer mit Schach nach g5.', karte: true, a: 'c4f7', f: 'f7 g4'},
  ['Kxf7', 'Der König schlägt.'],
  {q: 'Der König steht auf f7. Mit welchem Springerzug gibst du Schach und machst deiner Dame den Weg nach g4 frei?', m: 'Ng5+',
   t: 'Der Springer gibt Schach von g5. Jetzt sieht deine Dame den Springer auf g4.', h: 'Der Springer auf f3 steht deiner Dame im Weg.',
   sonst: 'Gesucht ist der Springer nach g5 mit Schach. Dann ist der Weg von d1 nach g4 frei.', a: 'd1g4', f: 'g4'},
  ['Ke8 Qxg4', 'Der König geht zurück, und die Dame schlägt den Springer.', {f: 'g4'}],
  'Die Figur ist zurück. Schwarz hat den Bauern f7 verloren und kann nicht mehr rochieren.',
  'Dasselbe Opfer klappt auch gegen einen losen Läufer auf c5: Nach dem Schlag des Königs gibt die Dame auf d5 Schach und nimmt den Läufer.']},

 {k: 'Das Opfer zur falschen Zeit', art: 'falle', fuer: 'b', gesund: true, tiefer: true, stufe: 1600, haeufig: {n: 234, anteil: 0.043, stufe: '1400'}, s: s('dxc3 Nxc3 Bb4 Bc4 Nf6'),
  verteidigung: {s: 'e5', t: 'Richtig ist erst der Bauer nach e5. Der Springer muss weg, und erst danach wird das Opfer auf f7 eine echte Drohung.'}, z: [
  ['Bxf7+', 'Viele kennen das Opfer auf f7 und spielen es sofort. Hier ist es ein schwerer Fehler.', {m: '??'}],
  ['Kxf7', 'Der König schlägt den Läufer.'],
  ['', 'Jetzt fehlt der Nachschlag. Kein Springer kann mit Schach nach g5, und keine schwarze Figur steht lose.', {f: 'g5'}],
  ['e5 Bxc3+', 'Du jagst den Springer, aber Schwarz tauscht zuerst auf c3 mit Schach.'],
  ['bxc3 Re8', 'Der Turm kommt auf die e-Linie, und der König findet Schutz.'],
  'Du hast einen Läufer für einen Bauern gegeben. Prüf vor jedem Opfer auf f7, was nach dem Schlag des Königs kommt.']},

 {k: 'Springer nach g5, Dame nach h5', art: 'falle', fuer: 'w', gesund: true, tiefer: true, stufe: 1600, s: s('dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nge7 Ng5'),
  verteidigung: {s: 'd5', t: 'Richtig ist erst der Gegenstoß nach d5. Der Bauer versperrt deinem Läufer den Blick auf f7. Danach darf Schwarz rochieren.'}, z: [
  ['O-O', 'Schwarz rochiert. Das sieht vernünftig aus, ist aber ein schwerer Fehler.', {m: '??'}],
  {q: 'Dein Springer steht auf g5, dein Läufer auf c4, und der schwarze König hat gerade rochiert. Welcher Damenzug bringt die dritte Figur gegen h7 und f7?', m: 'Qh5',
   t: 'Die Dame geht nach h5. Sie droht auf h7 matt, und f7 ist dreimal angegriffen.', h: 'Die Dame sucht ein Feld neben dem Springer.',
   sonst: 'Gesucht ist die Dame nach h5. Zusammen mit dem Springer zielt sie auf h7.', a: 'h5h7 g5h7 g5f7 c4f7', f: 'h7 f7'},
  ['h6 Nxf7', 'Schwarz deckt h7, aber der Springer schlägt auf f7.'],
  ['Rxf7 Bxf7+', 'Der Turm schlägt, der Läufer schlägt mit Schach zurück.'],
  'Du hast den Turm für den Springer gewonnen, und der schwarze König steht offen.']},

 {k: 'Die ruhige Verteidigung', s: s('dxc3 Nxc3 Bc5'), z: [
  ['', 'Schwarz kann auch ganz ruhig spielen. Hier steht sein Läufer auf c5, und Schwarz stellt nichts ein.', {a: 'c5f2'}],
  ['Bc4 d6', 'Dein Läufer geht nach c4, Schwarz stellt den Bauern nach d6. Jetzt hat der Stoß nach e5 keine Kraft.', {f: 'e5'}],
  ['O-O Nf6', 'Du rochierst, Schwarz entwickelt den Springer.'],
  {q: 'Schwarz steht solide, und sein Springer auf f6 deckt das Feld d5. Mit welchem Läuferzug nimmst du diesen Verteidiger ins Visier?', m: 'Bg5',
   t: 'Der Läufer geht nach g5 und greift den Springer an. Tauschst du ihn, wird d5 frei für deinen Springer.',
   h: 'Dein Läufer auf c1 kann den Springer angreifen.',
   ok: {Nd5: 'Auch gut: Der Springer springt sofort nach d5.',
        h3: 'Spielbar: Du nimmst dem Läufer c8 das Feld g4. Der Läuferzug nach g5 ist aktiver.'},
   sonst: 'Gesucht ist der Läufer nach g5. Er greift den Springer an, der d5 deckt.', karte: true, a: 'g5f6 f6d5', f: 'd5'},
  ['h6 Bxf6 Qxf6', 'Schwarz fragt den Läufer, du tauschst auf f6.'],
  ['Nd5 Qd8', 'Dein Springer besetzt d5 und greift Dame und c7 an. Die Dame geht zurück.', {a: 'd5c7', f: 'd5'}],
  ['b4 Bb6', 'Dein Bauer jagt den Läufer.'],
  ['a4 a6', 'Der nächste Bauer droht, den Läufer noch weiter zu jagen.', {a: 'a4a5'}],
  ['Nxb6 cxb6', 'Du tauschst den Läufer. Schwarz hat jetzt zwei Bauern auf der b-Linie.', {f: 'b7 b6'}],
  ['b5 Ne7', 'Dein Bauer vertreibt den Springer.'],
  'Für den Bauern hast du Raum und aktive Figuren, mehr nicht. Die Rechnung sagt: ausgeglichen. Das ist der Preis des Gambits gegen genaues Spiel.']},

 {k: 'Schwarz lehnt ab', s: KERN, z: [
  ['d5', 'Schwarz nimmt das Geschenk nicht an und stößt in der Mitte zurück. Unter starken Online-Spielern ist das die häufigste Antwort.', {a: 'd5e4r'}],
  ['exd5 Qxd5', 'Du schlägst, und die schwarze Dame nimmt zurück.'],
  ['cxd4', 'Jetzt nimmst du den Bauern auf d4. Du hast ein schönes Zentrum, und kein Bauer fehlt dir.', {f: 'd4'}],
  ['Bb4+', 'Der Läufer gibt Schach.', {a: 'b4e1r'}],
  {q: 'Der schwarze Läufer gibt Schach von b4. Mit welcher Figur stellst du dich dazwischen und greifst dabei die Dame an?', m: 'Nc3',
   t: 'Der Springer geht nach c3. Er deckt das Schach und greift die Dame auf d5 an. Du gewinnst Zeit.',
   h: 'Ein Springer kann das Schach decken.',
   sonst: 'Gesucht ist der Springer nach c3. Er deckt das Schach und trifft die Dame.', karte: true, a: 'c3d5', f: 'd5'},
  ['Bg4 Be2', 'Schwarz fesselt deinen Springer auf f3. Dein Läufer auf e2 hebt die Fesselung auf.', {a: 'g4d1r'}],
  ['Bxf3 Bxf3 Qc4', 'Schwarz tauscht auf f3, die Dame weicht nach c4 aus.'],
  ['Qb3 Qxb3 axb3', 'Du bietest den Damentausch an. Nach dem Schlag mit dem a-Bauern ist die a-Linie für deinen Turm offen.', {a: 'a1a7'}],
  ['Nxd4 Bxb7 Rb8 Rxa7', 'Schwarz holt sich den Bauern d4, du nimmst dafür zwei Bauern am Damenflügel.'],
  'Das Endspiel ist ausgeglichen. Gegen die Ablehnung hast du keinen Vorteil, aber auch keinen Bauern weniger.']},

 {k: 'Der Springer nach f6', art: 'abweichung', tiefer: true, stufe: 1600, s: KERN, z: [
  ['Nf6', 'Schwarz entwickelt erst den Springer und greift deinen Bauern auf e4 an.', {a: 'f6e4r'}],
  ['e5 Nd5', 'Dein Bauer jagt den Springer, er springt nach d5.'],
  ['cxd4 Bb4+', 'Du schlägst auf d4, der Läufer gibt Schach.', {a: 'b4e1r'}],
  {q: 'Der Läufer gibt Schach von b4, und auf d5 steht ein schwarzer Springer. Womit deckst du das Schach?', m: 'Bd2',
   t: 'Der Läufer geht nach d2. Auf c3 steht dann nichts, was der Springer schlagen kann.',
   h: 'Denk an den Springer auf d5. Welches Feld kann er schlagen?',
   ok: {Nbd2: 'Genauso gut: Der Springer deckt von d2, und auf c3 bleibt nichts zu holen.'},
   w: {Nc3: ['Der Springer auf d5 tauscht auf c3, der Läufer schlägt mit Schach nach und trifft deinen Turm auf a1.', 'Nxc3 bxc3 Bxc3+']},
   sonst: 'Gesucht ist der Läufer nach d2. Er deckt das Schach, ohne dem Springer ein Ziel zu geben.', a: 'd5c3r', f: 'c3'},
  'Der Unterschied zur Ablehnung mit dem Bauern nach d5: Dort stand die Dame auf d5, hier ein Springer, und der kann auf c3 tauschen.']},

 {k: 'Die Gabel auf c3', art: 'falle', fuer: 'b', gesund: true, haeufig: {n: 138, anteil: 0.094, stufe: '1400'}, s: s('Nf6 e5 Nd5 cxd4 Bb4+'),
  verteidigung: {s: 'Bd2', t: 'Richtig ist der Läufer nach d2. Er deckt das Schach, und auf c3 steht nichts, was der Springer schlagen kann.'}, z: [
  ['Nc3', 'Der Springer stellt sich dazwischen, wie bei der Ablehnung. Diesmal ist es ein schwerer Fehler.', {m: '??'}],
  ['Nxc3 bxc3 Bxc3+', 'Der schwarze Springer tauscht auf c3, und der Läufer schlägt mit Schach nach. Jetzt greift er deinen Turm an.', {a: 'c3a1r'}],
  ['Bd2 Bxa1', 'Du deckst das Schach, und der Läufer nimmt den Turm.'],
  'Du hast einen Turm für einen Läufer verloren. Prüf vor jedem Schach auf b4, ob ein schwarzer Springer auf c3 schlagen kann.']},

 {k: 'Wenn der Angriff versandet', s: s('dxc3 Nxc3 d6 Bc4 Nf6 O-O'), z: [
  ['', 'Manchmal findet Schwarz jeden richtigen Zug. Dann versandet der Angriff, und dir fehlt ein Bauer. Was nun?'],
  ['Be7', 'Schwarz entwickelt den Läufer und will rochieren. Danach deckt sein Turm f7.', {f: 'f7'}],
  {q: 'Schwarz steht solide, ein schneller Angriff geht nicht mehr. Mit welchem kleinen Bauernzug nimmst du dem Läufer c8 das Feld g4?', m: 'h3',
   t: 'Der Bauer geht nach h3. Der Läufer c8 kann deinen Springer nicht mehr fesseln, und du baust in Ruhe auf.',
   h: 'Ein Bauer am Königsflügel kann das Feld g4 decken.',
   ok: {Bf4: 'Auch gut: Der Läufer kommt aktiv ins Spiel.', Bb3: 'Auch gut: Der Läufer geht schon vorsorglich aus dem Weg.',
        Re1: 'Gut: Der Turm stellt sich hinter den Bauern e4.', Be3: 'Auch gut: Der Läufer kommt ins Spiel.'},
   sonst: 'Gesucht ist der Bauer nach h3. Er nimmt dem Läufer c8 das Feld g4.', a: 'h3g4', f: 'g4'},
  ['O-O Be3', 'Schwarz rochiert, dein Läufer geht nach e3.'],
  ['h6 Rc1', 'Dein Turm kommt auf die offene c-Linie.', {a: 'c1c7'}],
  ['a6 Re1', 'Der andere Turm geht nach e1, hinter den Bauern e4.', {f: 'e4'}],
  ['Be6 Nd5', 'Dein Springer besetzt d5. Alle deine Figuren stehen aktiv.', {f: 'd5'}],
  'Die Rechnung sieht Schwarz minimal vorn, etwa zwei Zehntel eines Bauern. Praktisch ist das ausgeglichen: Du hast Raum und Spiel, Schwarz einen Bauern mehr, der wenig tut.',
  'Mit diesem Plan stehst du nicht schlechter, auch wenn dir ein Bauer fehlt.']},

 {k: 'Was der Bauer bringt', s: 'e4 e5 Nf3 Nc6 d4 exd4', z: [
  ['', 'Noch einmal zur Stellung vor dem Gambit. Wie spielen andere hier?', {f: 'd4'}],
  {stat: true, stufen: ['1400', '1600', '2000'], text: 'Das Gambit ist selten, holt aber auf 1600 63 von 100 Punkten.'},
  'Belegt überlegen ist das Gambit trotzdem nicht. Über viele Partien ist der Vorsprung klein und kann Zufall sein. Aber dein Gegner muss Fragen beantworten, die er selten übt.']},

 {k: 'Der Hauptweg', s: s('dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6'), z: [
  ['', 'Zum Schluss der Hauptweg der Rechnung. Schwarz hat auf c3 getauscht, du hast mit dem Bauern zurückgeschlagen, und sein Springer steht auf f6.', {f: 'c3 f6'}],
  {q: 'Der schwarze König steht noch auf e8, und dein Läufer auf c1 hat eine freie Diagonale. Wohin stellst du ihn, damit Schwarz nicht kurz rochieren kann?', m: 'Ba3',
   t: 'Der Läufer geht nach a3. Er blickt bis f8, und Schwarz kann nicht kurz rochieren.',
   h: 'Der König müsste bei der kurzen Rochade über f8 ziehen.',
   ok: {e5: 'Auch gut: der bekannte Stoß nach e5. Die beste Antwort ist wieder der Gegenstoß nach d5.'},
   sonst: 'Gesucht ist der Läufer nach a3. Von dort kontrolliert er f8.', karte: true, a: 'a3f8', f: 'f8'},
  ['Na5 Bd3', 'Der Springer greift deinen Läufer an, der Läufer geht nach d3.'],
  ['d6 e5', 'Schwarz stellt den Bauern nach d6 dazwischen, du stößt nach e5.'],
  ['Nd7 O-O O-O', 'Der Springer weicht aus, und beide rochieren.'],
  ['exd6 cxd6 Bxd6', 'Du holst den Bauern zurück. Jetzt ist das Material gleich.'],
  ['Re8 Re1 Nf8', 'Beide Türme kommen auf die e-Linie.'],
  ['Rxe8 Qxe8 Qd2 Be6', 'Die Türme werden getauscht.'],
  ['Bxf8 Qxf8 Ng5 g6', 'Du tauschst den Springer auf f8, dein Springer springt nach g5.'],
  ['Nxe6 fxe6', 'Der Springer nimmt den Läufer. Schwarz hat jetzt einen schwachen Bauern auf e6.', {f: 'e6'}],
  ['Re1 Qd6 Qe2 Rf8', 'Turm und Dame zielen auf e6.'],
  ['Rd1 Qe7 g3 Kg7', 'Du stellst den Turm auf die offene d-Linie.'],
  ['Bc2 b6 Qe5+ Qf6', 'Die Dame dringt mit Schach nach e5 ein.'],
  ['Rd7+ Rf7 Rxf7+ Kxf7', 'Dein Turm gibt auf d7 Schach, und die Türme werden getauscht.'],
  ['Qc7+ Qe7 Qf4+ Qf6 Qc7+', 'Jetzt gibt die Dame Schach um Schach.'],
  'Hier kann Weiß die Züge wiederholen, dann ist es remis. Wer mehr will, behält die Damen: Du stehst etwa einen halben Bauern besser, mehr nicht.']},

 {k: 'Was du mitnimmst', z: [
  'Das Göring-Gambit gibt einen Bauern für Zeit und offene Linien. Dein Ziel heißt f7.',
  'Vier Muster tragen fast jede Partie: der Läufer nach c4, die Dame nach b3, der Bauernstoß nach e5 gegen den Springer f6 und das Opfer auf f7, wenn danach ein Schach mit Gewinn folgt.',
  'Gegen die ruhige Verteidigung und gegen den Gegenstoß nach d5 hast du keinen Vorteil, aber gutes Spiel. Ein Bauer weniger ist hier kein Grund zur Sorge.',
  'Und prüf vor jedem Schach auf b4, ob ein schwarzer Springer auf c3 schlagen kann. So stellst du die Fallen und tappst selbst in keine.']}];

// Herkunft eintragen (Startstellung je Teil wie kurse.js: fen, sonst s, sonst Ende des letzten Hauptteils)
const neben = T => T.art == 'abweichung' || T.art == 'falle' || T.tiefer;
let ende = new Chess().fen();
for (const T of teile) {
  const c = new Chess(T.fen || (T.s !== undefined ? undefined : ende));
  if (!T.fen && T.s) for (const m of T.s.split(' ')) if (!c.move(m)) throw new Error(`${T.k}: ${m} in s`);
  for (const x of T.z) {
    if (Array.isArray(x)) {
      const ms = x[0] ? x[0].split(' ') : [], h = [];
      for (const m of ms) { h.push(herkunft(c.fen(), rein(m))); if (!c.move(rein(m))) throw new Error(`${T.k}: ${m}`) }
      if (ms.length) x[2] = {...(x[2] || {}), h: h.join('')};
    } else if (x && x.q) {
      x.hk = herkunft(c.fen(), rein(x.m));
      if (!c.move(rein(x.m))) throw new Error(`${T.k}: Frage ${x.m}`);
    }
  }
  if (!neben(T)) ende = c.fen();
}

const K = {v: 1, id: 'e-goering', art: 'eroeffnung', rang: 5, stufe: 1400, stand: 'entwurf',
 titel: 'Göring-Gambit: ein Bauer für den Angriff auf f7',
 kurz: 'Weiß gibt einen Bauern, entwickelt schnell und greift f7 an: vier Muster, die Fallen beider Seiten und der ehrliche Preis',
 seite: 'w', gruppe: 'Göring-Gambit (Weiß)', merksatz: 'e-goering', muster: ['m-f7-f2', 'm-koenig-im-zentrum'],
 quellen: [
  {k: 'baum', art: 'engine', text: `Baum und Rechnung zum Göring-Gambit (kurse/plan/goering.json, ${G.quellen.engine.name}, Tiefe ${G.quellen.engine.tiefe}, Schlüsselstellungen Tiefe ${G.quellen.engine.schluesseltiefe}); Pläne und Fallen aus tools/goering-fallen.mjs`},
  {k: 'human', art: 'statistik', text: 'Häufigkeiten aus human.json (Lichess 1200 bis 1499) und elite.json (Lichess-Elite), mit n am Baumknoten'},
  {k: 'stufen', art: 'statistik', text: 'Lichess-Partien nach Stufen (kurse/stufen.json). Die Tafel zeigt die Stellung nach dem dritten Zug von Schwarz; die Stellungen des Gambits selbst sind dort nicht gezählt.'},
  {k: 'vergleich', art: 'statistik', text: 'Eröffnungsvergleich des Eigentümers (Bericht im Material zu GG): plus 1,39 Punkte je 100 Partien, Bereich minus 1,32 bis 4,69, also nicht belegt überlegen'},
  {k: 'vorbild', art: 'buch', text: 'Aufbau nach Angriffsmustern statt nach Varianten angelehnt an ein Lehrvideo der Remote Chess Academy zum Göring-Gambit; Sätze, Linien und Zahlen eigen und nachgerechnet'},
  {k: 'buch', art: 'buch', text: 'Eröffnungsbuch der App (book.json) bis 4.c3'}],
 teile,
 ueben: [
  {fen: 'r2qk2r/ppp2ppp/2np1n2/2b5/2B1P3/2N2N2/PP3PPP/R2Q1RK1 w kq - 1 8', seite: 'w', ziel: 'remis', zuege: 15,
   text: 'Spiel den Plan gegen die ruhige Verteidigung selbst: Läufer nach g5, Tausch auf f6, Springer nach d5, dann die Bauern am Damenflügel. Halte die Stellung fünfzehn Züge lang mindestens ausgeglichen.'},
  {fen: '', seite: 'w', ziel: 'gewinn', zuege: 15, text: 'Du hast den Springer auf e4 schon fast gewonnen. Schlag ihn und bring die Mehrfigur nach Hause.'}],
 kurzfassung: [1, 2, 5]};

// Übung 2: Stellung nach 7…Se4?? 8.Dd5 Lxc3+ 9.bxc3 De7 (Weiß am Zug, die Figur hängt)
{const c = new Chess(); for (const m of (s('dxc3 Nxc3 Bb4 Bc4 Nf6 e5 Ne4 Qd5 Bxc3+ bxc3 Qe7')).split(' ')) c.move(m); K.ueben[1].fen = c.fen();}
{const c = new Chess(); for (const m of (s('dxc3 Nxc3 Bc5 Bc4 d6 O-O Nf6')).split(' ')) c.move(m); K.ueben[0].fen = c.fen();}

fs.writeFileSync(new URL('kurse/e-goering.json', R), JSON.stringify(K, null, 1) + '\n');
console.log('kurse/e-goering.json:', teile.length, 'Teile');

// Werte: Stellungen, die der Baum schon mit Stockfish gerechnet hat (Tiefe 24/30, Sicht Weiß), gehen nach kurse/e-goering.wert.json;
// den Rest rechnet tools/kurs-pruef.mjs --wert. Vorhandene Einträge bleiben stehen.
{const Ku = await import('../kurse.js'), p = new URL('kurse/e-goering.wert.json', R), W = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {v: 1, k: {}};
 let n = 0; for (const f of Ku.stellungen(K)) {const e = Ku.epd(f), x = G.knoten[e]; if (!W.k[e] && x && Number.isFinite(x.cp)) {W.k[e] = {cp: x.cp, t: x.t}; n++}}
 const k = Object.fromEntries(Object.entries(W.k).sort(([a], [b]) => a < b ? -1 : 1));
 fs.writeFileSync(p, '{"v":1,"k":{\n' + Object.entries(k).map(([e, v]) => JSON.stringify(e) + ':' + JSON.stringify(v)).join(',\n') + '\n}}\n');
 console.log('kurse/e-goering.wert.json:', n, 'Werte aus dem Baum');}
