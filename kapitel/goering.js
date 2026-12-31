// Kapitel „Göring-Gambit“ (1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3). Format und Prüfregeln: docs/kapitel.md, Vorbild kapitel/vorstoss.js. Alle Zugfolgen beginnen nach `start`, SAN englisch.
// fallen: wer = Farbe, die sie stellt. orte: [Weg, Köderzug, Text zum richtigen Zug]; frei: [Weg, Zug, Text] = sieht ähnlich aus, ist aber gut.
// Fallen-IDs, Wege und Köder wie in kurse/plan/goering.json (gerechnet mit Tiefe 24): stand.kap.goering.f teilt sich das Kapitel mit dem Üben im Kurs (kapitel/goering-stand.js).
// nach: so viele eigene Züge nach der Strafe spielst du noch, bis der Gewinn auf dem Brett steht.
// erklaert (GE.2): wo das Muster erklärt wird, Kurskapitel aus e-goering (Titel) und Folgen dieses Kapitels; der Fallen-Blick zeigt nur Fallen, deren
// Erklärung schon gesehen ist. Drei Fallen stehen nur in Vertiefungen des Kurses (Teil 9 bis 11), im Kapitel erklärt sie die Ankündigung der Stufe 1.
const start='e4 e5 Nf3 Nc6 d4 exd4 c3';
const fallen=[
{id:'db3-f7',wer:'w',titel:'Die Dame auf b3 gegen f7',nach:2,erklaert:{kurs:['Der Läufer schlägt auf f3'],folge:['kap-goering-f7']},
 muster:'Steht der weiße Läufer auf c4, schau, ob die Dame nach b3 kann. Dann greifen zwei Figuren f7 an. Schwarz muss f7 decken, bevor er etwas anderes tut.',
 strafe:'Dame und Läufer schlagen auf f7. Der schwarze König steht dann offen, oft geht eine Figur verloren oder es ist sofort matt.',
 orte:[['dxc3 Nxc3 d6 Bc4 Bg4 Qb3','Bxf3','Die Dame auf d7 deckt f7 ein zweites Mal. Nach dem Schlag auf f3 kommt Lxf7+, Ke7 und De6 ist matt.'],
  ['dxc3 Nxc3 d6 Bc4','Be7','Nach Le7 kommt Db3, und f7 ist zweimal angegriffen. Der Läufer auf e7 hilft dort nicht.'],
  ['dxc3 Nxc3 d6 Bc4 Be6 Bxe6 fxe6 Qb3 Qc8 Ng5 Nd4 Qa4+ Nc6 Nb5','a6','Der König deckt e6 selbst. Nach a6 schlägt der Springer auf e6 und gabelt danach auf c7. Am einfachsten war vorher Sd8, das e6 und f7 deckt.']],
 frei:[['dxc3 Nxc3 d6 Bc4 Bg4 h3','Bxf3','Ohne Dame auf b3 darf der Läufer tauschen. f7 ist nur einmal angegriffen.'],
  ['dxc3 Nxc3 d6 Bc4 Nf6 O-O','Be7','Hier ist Le7 gut. Der Springer f6 steht schon, und nach der Rochade deckt der Turm f7.']]},
{id:'e5-dd5',wer:'w',titel:'Der Stoß e5 und die Dame auf d5',nach:1,erklaert:{kurs:['Der Springer springt nach e4'],folge:['kap-goering-e5']},
 muster:'Steht ein schwarzer Springer auf f6 und der d-Bauer noch auf d7, prüft Weiß den Stoß e5. Der Springer muss weg. Auf e4 steht er lose, und die Dame kommt nach d5.',
 strafe:'Die Dame auf d5 greift den Springer auf e4 an und zusammen mit dem Läufer c4 auch f7. Beides kann Schwarz nicht decken.',
 orte:[['dxc3 Nxc3 Bb4 Bc4 Nf6 e5','Ne4','Der Gegenstoß d5 greift den Läufer c4 an. Weiß hat keine Zeit für Dd5, und das Spiel bleibt gleich.'],
  ['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5','Ne4','Auch hier hilft d5. Der Läufer c4 hängt, und Weiß muss sich zuerst um ihn kümmern.'],
  ['dxc3 Nxc3 Nf6 Bc4','Be7','Mit d6 hat der Stoß e5 keine Kraft. Nach Le7 kommt e5, der Springer muss weg, und die Dame zielt von d5 auf f7.']],
 frei:[['Nf6 e5','Ne4','Hier steht der Springer auf e4 gut. Weiß hat keinen Läufer auf c4 und damit keinen zweiten Angriff auf f7.']]},
{id:'lxf7-sg5',wer:'w',titel:'Lxf7+ und der Springer auf g5',nach:2,erklaert:{kurs:['Der Springer springt nach g4']},
 muster:'Steht ein schwarzer Springer auf g4 und der König noch auf e8, prüft Weiß das Opfer auf f7. Nach Kxf7 kommt der Springer mit Schach nach g5, und die Dame schlägt auf g4. Oder die Dame gibt auf d5 Schach und nimmt einen losen Läufer.',
 strafe:'Weiß gibt den Läufer auf f7 und holt mit Schach eine Figur zurück. Schwarz hat den Bauern f7 verloren und kann nicht mehr rochieren.',
 orte:[['dxc3 Nxc3 Bb4 Bc4 Nf6 e5','Ng4','Der Gegenstoß d5 greift den Läufer c4 an, bevor er auf f7 schlagen kann.'],
  ['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5','Ng4','Auch hier hilft d5. Auf g4 steht der Springer lose, und nach Lxf7+ fällt er.'],
  ['dxc3 Nxc3 Bc5 Bc4','Nf6','Mit d6 bleibt der Stoß e5 harmlos. Nach Sf6 kommt e5, der Springer muss weg, dann Lxf7+ und Schach auf d5, und der Läufer c5 fällt.']],
 frei:[['dxc3 Nxc3 d6 Bc4','Nf6','Hier ist Sf6 gut. Der Bauer d6 steht schon, und auf e5 schlägt er einfach.']]},
{id:'sg5-dh5',wer:'w',titel:'Offene Linien: Springer g5 und Dame h5',nach:2,erklaert:{kurs:['Springer nach g5, Dame nach h5']},
 muster:'Nach dem Gambit sind die Wege zum schwarzen König offen. Steht ein weißer Springer auf g5 und der Läufer auf c4 oder b2, prüft Schwarz vor jedem Zug: Was schlägt Weiß auf f7 oder h7?',
 strafe:'Springer, Läufer und Dame greifen f7 und h7 zugleich an. Schwarz verliert Material, und sein König steht ohne Schutz.',
 orte:[['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nge7 Ng5','O-O','Erst Se5 oder d5, dann rochieren. Beide Züge nehmen dem Läufer c4 den Blick auf f7. Nach der Rochade kommt Dh5.'],
  ['dxc3 Bc4 cxb2 Bxb2 d6 O-O','Nf6','Der Läufer auf e6 stellt sich vor f7. Nach Sf6 kommt Sg5, und zwei Figuren greifen f7 an.']],
 frei:[['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nge7 O-O','O-O','Ohne Springer auf g5 hat die Dame keinen Partner. Hier ist die Rochade richtig.']]},
{id:'lxf7-zu-frueh',wer:'b',titel:'Lxf7+ zur falschen Zeit',nach:1,erklaert:{kurs:['Das Opfer zur falschen Zeit']},
 muster:'Das Opfer auf f7 lohnt nur, wenn danach etwas kommt: ein Schach mit Gewinn, ein loser Springer, ein loser Läufer. Prüf vor dem Opfer, was Weiß nach Kxf7 hat.',
 strafe:'Nach Kxf7 hat Weiß nur einen Bauern für den Läufer. Der schwarze König findet ein sicheres Feld, und Weiß fehlt eine Figur.',
 orte:[['dxc3 Nxc3 Bb4 Bc4 Nf6','Bxf7+','Erst muss der Springer f6 weg. Nach e5 wird das Opfer mit Sg5 eine echte Drohung.'],
  ['dxc3 Bc4 cxb2 Bxb2 d6','Bxf7+','Ohne Springer auf g5 bringt das Opfer nichts. Nach Db3+ stellt sich der Läufer auf e6 dazwischen. Ruhige Entwicklung ist besser.']],
 frei:[['dxc3 Nxc3 Bb4 Bc4 Nf6 e5 Ng4','Bxf7+','Jetzt passt es. Nach Kxf7 kommt Sg5 mit Schach, und die Dame schlägt den Springer g4.'],
  ['dxc3 Bc4 Bc5','Bxf7+','Hier steht der Läufer c5 lose. Nach Kxf7 holt die Dame ihn mit zwei Schachs zurück.']]},
{id:'gabel-c3',wer:'b',titel:'Das Schach auf b4 und die Gabel auf c3',nach:1,erklaert:{kurs:['Die Gabel auf c3'],folge:['kap-goering-gabel']},
 muster:'Gibt Schwarz auf b4 Schach, prüf vor Sc3: Kann ein schwarzer Springer auf c3 schlagen? Dann schlägt der Läufer mit Schach weiter und trifft den Turm a1.',
 strafe:'Der Springer tauscht auf c3, der Läufer schlägt mit Schach nach und greift den Turm a1 an. Weiß verliert den Turm für den Läufer und dazu einen Bauern.',
 orte:[['Nf6 e5 Nd5 cxd4 Bb4+','Nc3','Eine Figur stellt sich auf d2 dazwischen. Auf c3 steht dann nichts, was der Springer d5 schlagen kann.']],
 frei:[['d5 exd5 Qxd5 cxd4 Bb4+','Nc3','Hier steht kein Springer auf d5, sondern die Dame. Sc3 greift sie an und gewinnt Zeit.']]}];
// Strafe und richtige Abwehr je Köder (aus kurse/plan/goering.json): gehören mit in den Baum
const folgen_=['dxc3 Nxc3 d6 Bc4 Bg4 Qb3 Bxf3 Bxf7+ Ke7 Qe6#','dxc3 Nxc3 d6 Bc4 Bg4 Qb3 Qd7 Ng5 Nh6 h3 Na5 Bxf7+ Nxf7 Qxf7+ Qxf7 Nxf7',
 'dxc3 Nxc3 d6 Bc4 Be7 Qb3 Na5 Bxf7+ Kf8 Qa4 Kxf7 Qxa5 Nf6 e5 Ng4','dxc3 Nxc3 d6 Bc4 Nf6 Qb3 Qd7 Qc2 Be7 O-O O-O Rd1 Bd8 h3',
 'dxc3 Nxc3 d6 Bc4 Be6 Bxe6 fxe6 Qb3 Qc8 Ng5 Nd4 Qa4+ Nc6 Nb5 a6 Nxe6 axb5 Qxa8 Qxa8 Nxc7+ Kd7 Nxa8','dxc3 Nxc3 d6 Bc4 Be6 Bxe6 fxe6 Qb3 Qc8 Ng5 Nd4 Qa4+ Nc6 Nb5 Ke7 f4 h6 Nf3 Nf6 O-O',
 'dxc3 Nxc3 d6 Bc4 Be6 Bxe6 fxe6 Qb3 Qc8 Ng5 Nd8 f4 Be7 f5 c6 O-O e5 Be3 Qc7 Rfd1',
 'dxc3 Nxc3 Bb4 Bc4 Nf6 e5 Ne4 Qd5 Bxc3+ bxc3 Qe7 Qxe4 d6 Bd5 Nxe5 O-O O-O','dxc3 Nxc3 Bb4 Bc4 Nf6 e5 d5 exf6 dxc4 Qxd8+ Nxd8 fxg7 Bxc3+ bxc3 Rg8 Bh6',
 'dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5 Ne4 Qd5 Qe7 Qxe4 d6 O-O dxe5 Bb5 Bd7 Bxc6 Bxc6','dxc3 Nxc3 Nf6 Bc4 Be7 e5 Ng4 Qd5 O-O h3 Nh6 Bxh6 gxh6 O-O-O Kh8',
 'dxc3 Nxc3 Nf6 Bc4 d6 Qb3 Qd7 O-O Na5 Qb5 Nxc4 Qxc4 Be7 e5','dxc3 Nxc3 Bb4 Bc4 Nf6 e5 Ng4 Bxf7+ Kxf7 Ng5+ Ke8 Qxg4 Bxc3+ bxc3 Nxe5 Qh5+ g6',
 'dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5 Ng4 Bxf7+ Kxf7 Ng5+ Ke8 Qxg4 Nxe5 Qh5+ g6 Qe2 Qe7','dxc3 Nxc3 Bc5 Bc4 Nf6 e5 Ng4 Bxf7+ Kxf7 Qd5+ Kf8 Qxc5+ d6 exd6 cxd6',
 'dxc3 Nxc3 Bc5 Bc4 d6 O-O Nge7 Na4 O-O Nxc5 dxc5 Qxd8 Nxd8 Bf4','dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nge7 Ng5 O-O Qh5 h6 Nxf7 Rxf7 Bxf7+ Kh7 O-O Ng8 Bb3 Nf6',
 'dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nge7 Ng5 d5 exd5 Ne5 Bb3 h6 Ne4 O-O O-O Nf5 c4','dxc3 Bc4 cxb2 Bxb2 d6 O-O Nf6 Ng5 Be6 Nxe6 fxe6 Bxe6 Qe7 Bd5 h5 Qb3 Nd8',
 'dxc3 Nxc3 Bb4 Bc4 Nf6 Bxf7+ Kxf7 e5 Bxc3+ bxc3 Re8 Bf4 d6 Qb3+ Kf8 O-O-O','dxc3 Bc4 cxb2 Bxb2 d6 Bxf7+ Kxf7 Qb3+ Be6 Qxb7 Rb8 Qxc6 Rxb2 Nbd2 Rb6 Qc2',
 'dxc3 Bc4 cxb2 Bxb2 d6 Nbd2 Be6 O-O Nf6 Bxe6 fxe6 Ng5 e5 Qb3 Qd7 f4','Nf6 e5 Nd5 cxd4 Bb4+ Nc3 Nxc3 bxc3 Bxc3+ Bd2 Bxa1 Qxa1 d6 d5 Nxe5 Nxe5',
 'Nf6 e5 Nd5 cxd4 Bb4+ Bd2 d6 Bxb4 Ncxb4 Bc4 O-O O-O Be6 Qd2 Nc6'];
// Hauptwege zum Selbstspielen: Zug oder [Zug, Text]
const theorie=[
{id:'t-haupt',titel:'Der Hauptweg: Lb4 und Lxc3+',kurz:'Doppelbauer gegen offene Linien, 8 Züge',z:['dxc3',['Nxc3','Ein Bauer für die Entwicklung. Der Springer steht sofort im Spiel.'],['Bb4','Schwarz fesselt den Springer.'],['Bc4','Der Läufer zielt auf f7. Das ist fast immer der erste Plan.'],['Bxc3+','Schwarz gibt den Läufer und verdoppelt die weißen Bauern.'],'bxc3',['d6','Schwarz deckt e5 und öffnet den Läufer c8.'],['Ba3','Der Läufer drückt auf d6. Zieht der Bauer weg, kann Schwarz nicht mehr kurz rochieren.'],['Be6','Schwarz bietet den Läufertausch an.'],'Bxe6','fxe6',['Qb3','Die Dame greift e6 und b7 zugleich an.'],['Qd7','Die Dame deckt e6.'],['e5','Der Stoß öffnet die Linien zum König.'],['O-O-O','Schwarz rochiert lang. Der König deckt jetzt b7. Das Spiel ist ausgeglichen.']]},
{id:'t-lc4',titel:'Zwei Bauern: der Läufer nach c4',kurz:'Erst entwickeln, der Bauer c3 läuft nicht weg',z:['dxc3',['Bc4','Weiß lässt den Bauern c3 stehen und entwickelt.'],['cxb2','Schwarz nimmt einen zweiten Bauern.'],['Bxb2','Jetzt zielen zwei Läufer auf den Königsflügel.'],'d6','O-O',['Be6','Der Läufer stellt sich vor f7. Das ist die richtige Abwehr.'],['Qb3','Die Dame greift b7 und e6 an.'],'Qd7',['Bd5','Der Läufer bleibt im Zentrum.'],'Nd8','Re1','Nf6','Nc3','Be7']},
{id:'t-e5',titel:'Der Stoß e5 und der Gegenstoß d5',kurz:'Die kritische Antwort, das Spiel ist gleich',z:['dxc3','Nxc3','Bb4','Bc4','Nf6',['e5','Der Stoß e5. Der Springer muss weg.'],['d5','Der beste Zug. Der Bauer greift den Läufer c4 an.'],['exf6','Weiß nimmt den Springer, Schwarz den Läufer.'],'dxc4',['Qxd8+','Weiß tauscht die Damen mit Schach.'],'Nxd8',['fxg7','Der Bauer greift den Turm h8 an.'],['Bxc3+','Erst schlägt Schwarz noch auf c3.'],'bxc3',['Rg8','Der Turm geht aus dem Angriff.'],['Bh6','Der Läufer deckt den Bauern g7. Das Spiel ist ausgeglichen.']]},
{id:'t-d5',titel:'Schwarz lehnt ab: der Bauer nach d5',kurz:'Kein Bauer weniger, das Spiel ist gleich',z:[['d5','Schwarz lehnt das Gambit ab und öffnet die Mitte.'],'exd5','Qxd5',['cxd4','Weiß hat den Bauern zurück und steht im Zentrum.'],'Bb4+',['Nc3','Der Springer deckt das Schach und greift die Dame an.'],'Bg4',['Be2','Der Läufer löst die Fesselung.'],'Bxf3','Bxf3','Qc4',['Qb3','Weiß bietet den Damentausch an.'],'Qxb3',['axb3','Die a-Linie ist offen, und Weiß hat das Läuferpaar.'],'Nxd4','Bxb7','Rb8',['Rxa7','Schwarz hat d4 geholt, Weiß dafür a7 und b7. Das Spiel ist gleich.']]},
{id:'t-sf6',titel:'Schwarz lehnt ab: der Springer nach f6',kurz:'Erst der Stoß e5, dann Ruhe im Zentrum',z:[['Nf6','Schwarz greift den Bauern e4 an.'],['e5','Der Springer muss weg.'],'Nd5','cxd4',['Bb4+','Das Schach auf b4. Jetzt nicht mit dem Springer decken.'],['Bd2','Der Läufer stellt sich dazwischen. Auf c3 gibt es keine Gabel.'],'d6','Bxb4','Ncxb4','Bc4','O-O','O-O','Be6','Qd2','Nc6']},
{id:'t-lc5',titel:'Die ruhige Verteidigung mit Lc5',kurz:'Springer d5, dann b4 und a4',z:['dxc3','Nxc3',['Bc5','Schwarz entwickelt sich ruhig und stellt nichts ein.'],'Bc4',['d6','Erst d6. Dann ist der Stoß e5 harmlos.'],'O-O','Nf6',['Bg5','Weiß tauscht den Springer, der d5 deckt.'],'h6','Bxf6','Qxf6',['Nd5','Der Springer steht stark im Zentrum.'],'Qd8',['b4','Weiß jagt den Läufer c5.'],'Bb6','a4','a6','Nxb6','cxb6',['b5','Der Springer c6 muss weichen. Weiß hat Raum für den Bauern, mehr nicht.'],'Ne7']},
{id:'t-d6',titel:'Die ruhige Verteidigung mit d6',kurz:'Raum statt Bauer',z:['dxc3','Nxc3',['d6','Schwarz deckt e5 und öffnet den Läufer c8.'],'Bc4','Nf6','O-O','Be7',['h3','Weiß nimmt dem Läufer c8 das Feld g4.'],'O-O','Be3','h6',['Rc1','Die Türme kommen auf die offenen Linien.'],'a6','Re1','Be6',['Nd5','Weiß hat Raum und Spiel, aber keinen Vorteil.']]}];
// Prüfstellungen: aus eigener Kraft halten oder ausbauen. min = so viel (Bauern-Hundertstel, aus deiner Sicht) muss bleiben
const pruef=[
{id:'p-laeufer',art:'mittel',titel:'Das Läuferpaar nach dem Rückgewinn',side:'w',weg:'dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 Ba3 Na5 Bd3 d6 e5 Nd7 O-O O-O exd6 cxd6 Bxd6 Re8 Re1 Nf8 Rxe8 Qxe8',zuege:8,min:40,text:'Weiß hat den Bauern zurück und das Läuferpaar. Halte den Vorteil.',tipps:['Der Läufer d6 hält den Springer f8 fest.','Die Dame gehört nach d2, der Springer nach g5.']},
{id:'p-versandet',art:'mittel',titel:'Der Angriff ist versandet',side:'w',weg:'dxc3 Nxc3 d6 Bc4 Nf6 O-O Be7 h3 O-O Be3 h6 Rc1 a6 Re1 Be6 Nd5',zuege:8,min:-90,text:'Ein Bauer weniger, aber Raum und aktive Figuren. Spiel ruhig weiter, ohne neue Opfer.',tipps:['Die Türme bleiben auf den offenen Linien c und e.','Tausche nicht alles ab. Mit Figuren auf dem Brett zählt der Raum.']},
{id:'p-lc5',art:'mittel',titel:'Nach der ruhigen Verteidigung',side:'w',weg:'dxc3 Nxc3 Bc5 Bc4 d6 O-O Nf6 Bg5 h6 Bxf6 Qxf6 Nd5 Qd8 b4 Bb6 a4 a6 Nxb6 cxb6 b5 Ne7',zuege:8,min:-60,beide:1,text:'Der Bauer ist zurück, die Stellung ist gleich. Halte sie.',tipps:['Der Bauer b6 ist ein Ziel.','Der Turm gehört auf die d-Linie.']},
{id:'p-abgelehnt',art:'end',titel:'Das Endspiel nach der Ablehnung',side:'w',weg:'d5 exd5 Qxd5 cxd4 Bb4+ Nc3 Bg4 Be2 Bxf3 Bxf3 Qc4 Qb3 Qxb3 axb3 Nxd4 Bxb7 Rb8 Rxa7',zuege:10,min:-60,beide:1,text:'Ohne Damen, und das Spiel ist gleich. Achte auf die Bauern am Damenflügel.',tipps:['Der König geht zuerst in Sicherheit.','Der Läufer b7 braucht ein sicheres Feld.']},
{id:'p-f7',art:'end',titel:'Nach der Abwehr auf f7',side:'w',weg:'dxc3 Nxc3 d6 Bc4 Bg4 Qb3 Qd7 Ng5 Nh6 h3 Na5 Bxf7+ Nxf7 Qxf7+ Qxf7 Nxf7 Kxf7 hxg4',zuege:10,min:0,text:'Die Damen sind weg, und Weiß hat den Bauern zurück. Bring den kleinen Vorteil nach Hause.',tipps:['Der Läufer gehört nach f4, der König in die Mitte.','Die schwarzen Bauern auf der g-Linie sind schwach.']}];
const S=start+' ',G='Göring-Gambit (Weiß)';
// Eigene Folgen des Kapitels (Format wie folgen.js); Bewertungen über tools/goering-folgen.mjs
const folgen=[
{id:'kap-goering-f7',gruppe:G,side:'w',titel:'Die Dame auf b3 gegen f7',kurz:'Matt auf e6 und die richtige Abwehr',teile:[
 {k:'Die Falle',s:S+'dxc3 Nxc3 d6 Bc4 Bg4',z:['Schwarz fesselt den Springer f3. Das sieht aktiv aus.',
  ['Qb3','Die Dame greift f7 und b7 zugleich an.',{m:'!',a:'b3f7r c4f7r'}],
  ['Bxf3','Schwarz schlägt den Springer und übersieht die Drohung.',{m:'??'}],
  ['Bxf7+ Ke7','Der Läufer schlägt mit Schach. Der König muss nach e7.'],
  ['Qe6#','Matt auf e6.',{m:'!'}]]},
 {k:'Die Abwehr',s:S+'dxc3 Nxc3 d6 Bc4 Bg4 Qb3',z:['Dieselbe Stellung. Jetzt deckt Schwarz richtig.',
  ['Qd7','Die Dame deckt f7 ein zweites Mal.',{a:'d7f7'}],
  ['Ng5 Nh6','Der Springer greift f7 als Dritter an. Schwarz deckt mit dem Springer h6.',{a:'g5f7r h6f7'}]]},
 {k:'Merksatz',s:S+'dxc3 Nxc3 d6 Bc4',z:['Steht der Läufer auf c4, zähle die Angriffe auf f7. Kommt die Dame nach b3, muss Schwarz zuerst f7 decken.']}]},
{id:'kap-goering-e5',gruppe:G,side:'w',titel:'Der Stoß e5',kurz:'Wann er eine Figur gewinnt und wann d5 hilft',teile:[
 {k:'Die Falle',s:S+'dxc3 Nxc3 Bb4 Bc4 Nf6',z:['Schwarz entwickelt den Springer nach f6.',
  ['e5','Der Bauer greift den Springer an.',{a:'e5f6r'}],
  ['Ne4','Der Springer springt nach vorn. Das sieht aktiv aus.',{m:'??'}],
  ['Qd5','Die Dame greift den Springer e4 und den Bauern f7 an.',{m:'!',a:'d5e4r d5f7r'}],
  ['Bxc3+ bxc3 Qe7','Schwarz deckt f7 mit der Dame.'],
  ['Qxe4','Der Springer fällt. Weiß hat eine Figur mehr.']]},
 {k:'Die Abwehr',s:S+'dxc3 Nxc3 Bb4 Bc4 Nf6 e5',z:['Dieselbe Stellung. Jetzt antwortet Schwarz richtig.',
  ['d5','Der Bauer greift den Läufer c4 an. Für die Dame nach d5 bleibt keine Zeit.',{m:'!',a:'d5c4'}],
  ['exf6 dxc4','Beide schlagen eine Figur. Das Spiel ist ausgeglichen.']]},
 {k:'Merksatz',s:S+'dxc3 Nxc3 Bb4 Bc4 Nf6 e5',z:['Gegen e5 hilft der Gegenstoß d5. Er greift den Läufer c4 an, bevor die Dame nach d5 kommt.']}]},
{id:'kap-goering-gabel',gruppe:G,side:'w',titel:'Die Gabel auf c3',kurz:'Wenn Weiß selbst in die Falle tappt',teile:[
 {k:'Die Falle',s:S+'Nf6 e5 Nd5 cxd4 Bb4+',z:['Schwarz gibt auf b4 Schach.',
  ['Nc3','Weiß stellt den Springer dazwischen. Das sieht natürlich aus.',{m:'??'}],
  ['Nxc3 bxc3 Bxc3+','Schwarz schlägt zweimal auf c3. Der Läufer gibt Schach und greift den Turm a1 an.',{a:'c3e1r c3a1r'}],
  ['Bd2 Bxa1','Der Turm fällt.']]},
 {k:'Richtig',s:S+'Nf6 e5 Nd5 cxd4 Bb4+',z:[
  ['Bd2','Der Läufer stellt sich dazwischen. Auf c3 steht nichts, was der Springer schlagen kann.',{m:'!'}]]},
 {k:'Merksatz',s:S+'Nf6 e5 Nd5 cxd4 Bb4+',z:['Vor jedem Zug nach c3 fragen: Kann ein Springer dort schlagen und der Läufer mit Schach nachsetzen?']}]}];
const stationen=[
{id:'s1',titel:'Der Läufer nach c4, die Dame nach b3',kurz:'f7 ist das Ziel',folgen:['kap-goering-f7'],fallen:['db3-f7','sg5-dh5'],theorie:['t-haupt','t-lc4']},
{id:'s2',titel:'Der Stoß e5',kurz:'Eine Figur gewinnen, und wann d5 hilft',folgen:['kap-goering-e5'],fallen:['e5-dd5','lxf7-sg5'],theorie:['t-e5']},
{id:'s3',titel:'Wenn Weiß zu schnell ist',kurz:'Das Opfer zur falschen Zeit und die Gabel',folgen:['kap-goering-gabel'],fallen:['lxf7-zu-frueh','gabel-c3'],theorie:['t-d5','t-sf6']},
{id:'s4',titel:'Die ruhige Verteidigung',kurz:'Kein Fehler von Schwarz, trotzdem spielbar',folgen:[],fallen:[],theorie:['t-lc5','t-d6']},
{id:'s5',titel:'Mittelspiel und Endspiel',kurz:'Den Vorteil halten, gegen Stockfish',folgen:[],fallen:[],theorie:[],pruef:pruef.map(p=>p.id)}];
const zug=x=>Array.isArray(x)?x[0]:x;
// GE.1: Einführung = Meisterkurs e-goering bis „Der Springer springt nach e4“ (Teil 8), ohne die Vertiefung „Zwei Bauern statt einem“: Matt in neun Zügen
// und Ein Bauer für die Zeit (Idee und Zugfolge), die drei Muster Läufer c4, Dame b3, Bauer e5 und je die Falle, die aus Muster zwei und drei folgt (Lxf3, Se4).
// Geschätzt sechs Minuten im Lesetempo (Kp.einfuehrung), gesprochen eher sieben. Ab Teil 9 kommen drei Vertiefungsfallen, dann die ruhige Verteidigung und das
// Ablehnen; schon mit der ruhigen Verteidigung wären es gesprochen über acht Minuten. Darum endet die Einführung nach Teil 8, der Rest steht unter „Vertiefen“.
export const KAPITEL={id:'goering',gruppe:G,side:'w',titel:'Göring-Gambit: Fallen und Hauptwege',name:'Göring-Gambit',kurz:'Fallen stellen und meiden, mit beiden Farben',einfuehrung:'e-goering',einfuehrungBis:'Der Springer springt nach e4',
 saetze:{du_w:'Ich spiele Schwarz. Spiel du das Göring-Gambit.',du_b:'Jetzt bist du Schwarz, und ich spiele das Göring-Gambit.'},start,fallen,theorie,pruef,partien:[],folgen,stationen,
 wege:()=>[...fallen.flatMap(f=>[...f.orte,...f.frei].map(o=>o[0]+' '+o[1])),...theorie.map(t=>t.z.map(zug).join(' ')),...pruef.filter(p=>p.weg).map(p=>p.weg),...folgen_].map(w=>start+' '+w)};
