// Kapitel „Göring-Gambit“ (1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3). Format und Prüfregeln: docs/kapitel.md, Vorbild kapitel/vorstoss.js. Alle Zugfolgen beginnen nach `start`, SAN englisch.
// fallen: wer = Farbe, die sie stellt. orte: [Weg, Köderzug, Text zum richtigen Zug]; frei: [Weg, Zug, Text] = sieht ähnlich aus, ist aber gut.
// Fallen-IDs, Wege und Köder wie in kurse/plan/goering.json (gerechnet mit Tiefe 24): stand.kap.goering.f teilt sich das Kapitel mit dem Üben im Kurs (kapitel/goering-stand.js).
// nach: so viele eigene Züge nach der Strafe spielst du noch, bis der Gewinn auf dem Brett steht.
// strafe: allgemeiner Satz wie in kurse/plan/goering.json (Kurs); das Kapitel zeigt ihn nicht mehr, sondern je Ort die Folge (GE.5, zeig.f).
// erklaert (GE.2): wo das Muster erklärt wird, Kurskapitel aus e-goering (Titel) und Folgen dieses Kapitels; der Fallen-Blick zeigt nur Fallen, deren
// Erklärung schon gesehen ist. Drei Fallen stehen nur in Vertiefungen des Kurses (Teil 9 bis 11), im Kapitel erklärt sie die Ankündigung der Stufe 1.
const start='e4 e5 Nf3 Nc6 d4 exd4 c3';
// GE.5/GE.6: je Ort und je freiem Zug die Folge zum Ansehen (Format wie folgen.js: [Züge, Satz, {a: Pfeile}], Satz beim letzten Zug des Schritts):
// f = nach dem Köder die Strafe (bzw. nach dem guten Zug der Plan), b = statt des Köders der bessere Zug und wie es weitergeht. Der erste Satz von b nennt Seite und
// ersetzten Zug (Kp.besserSatz). Jeder Satz nennt nur Figuren und Felder, die in dieser Stellung oder ihrer Folge stimmen (tests/ge-folgen.test.mjs); Linien mit
// Stockfish Tiefe 24 (kurse/plan/goering.json, tools/kapitel-orte.mjs), Werte für die Leiste aus dem Baum, sonst kapitel/goering-folgen.json.
const D5={ab:['exf6 dxc4','Beide Seiten schlagen eine Figur.'],
  // nach Lb4 und Sf6: Damentausch; nach Lxc3+ bxc3: Schach auf e2
  tausch:[['Qxd8+ Nxd8','Weiß tauscht die Damen mit Schach.'],['fxg7 Rg8','Der Bauer schlägt auf g7 und greift den Turm an. Der Turm geht nach g8, und das Spiel ist ausgeglichen.']],
  schach:[['Qe2+ Be6','Die Dame gibt Schach, und der Läufer stellt sich dazwischen.',{a:'e2e8r'}]]},
 LXF7=[['Kxf7','Der König schlägt den Läufer.'],['Ng5+','Der Springer gibt Schach. Gleichzeitig ist der Weg der Dame nach g4 frei.',{a:'g5f7r d1g4r'}],
  ['Ke8 Qxg4','Der König geht zurück, und die Dame schlägt den Springer g4. Weiß hat die Figur zurück, und Schwarz kann nicht mehr rochieren.']],
 DD5=[['Qd5','Die Dame greift den Springer e4 an und zusammen mit dem Läufer c4 auch den Bauern f7.',{a:'d5e4r d5f7r c4f7r'}]],
 F7Q=['Kommt die Dame nach b3, deckt die Dame d7 den Bauern f7 ein zweites Mal.',{a:'d7f7 b3f7r'}];
const fallen=[
{id:'db3-f7',wer:'w',titel:'Die Dame auf b3 gegen f7',nach:2,erklaert:{kurs:['Der Läufer schlägt auf f3'],folge:['kap-goering-f7']},
 muster:'Steht der weiße Läufer auf c4, schau, ob die Dame nach b3 kann. Dann greifen zwei Figuren f7 an. Schwarz muss f7 decken, bevor er etwas anderes tut.',
 strafe:'Dame und Läufer schlagen auf f7. Der schwarze König steht dann offen, oft geht eine Figur verloren oder es ist sofort matt.',
 orte:[['dxc3 Nxc3 d6 Bc4 Bg4 Qb3','Bxf3','Die Dame auf d7 deckt f7 ein zweites Mal. Nach dem Schlag auf f3 kommt Lxf7+, Ke7 und De6 ist matt.',{
   f:[['Bxf7+','Der Läufer schlägt auf f7 und gibt Schach. Der König muss auf e7 oder d7 ausweichen.',{a:'c4f7r e8e7 e8d7'}],
    ['Ke7','Der König geht nach e7.'],
    ['Qe6#','Die Dame zieht nach e6, und das ist matt. Der Läufer f7 deckt sie, und der König hat kein freies Feld.',{a:'b3e6r f7e6r'}]],
   b:[['Qd7','Besser als 7… Lxf3 ist für Schwarz 7… Dd7. Die Dame deckt f7 ein zweites Mal.',{a:'d7f7'}],
    ['Ng5 Nh6','Der Springer greift f7 als Dritter an. Der Springer h6 deckt f7 zum dritten Mal.',{a:'g5f7r h6f7'}],
    ['h3 Na5','Der Bauer greift den Läufer g4 an. Der Springer greift die Dame und den Läufer c4 an.',{a:'h3g4r a5b3 a5c4'}]]}],
  ['dxc3 Nxc3 d6 Bc4','Be7','Nach Le7 kommt Db3, und f7 ist zweimal angegriffen. Der Läufer auf e7 hilft dort nicht.',{
   f:[['Qb3','Die Dame zieht nach b3. Jetzt greifen Dame und Läufer den Bauern f7 an, und der Läufer e7 deckt ihn nicht.',{a:'b3f7r c4f7r'}],
    ['Na5','Der Springer greift die Dame und den Läufer c4 an.',{a:'a5b3 a5c4'}],
    ['Bxf7+','Erst schlägt der Läufer auf f7, mit Schach.',{a:'c4f7r'}],
    ['Kf8 Qa4','Der König geht nach f8. Die Dame weicht aus und greift dabei den Springer a5 an.',{a:'a4a5r'}],
    ['Kxf7 Qxa5','Schwarz schlägt den Läufer, Weiß den Springer. Der Bauer f7 ist weg, und der König steht offen.']],
   b:[['Nf6','Besser als 6… Le7 ist für Schwarz 6… Sf6. Der Springer kommt zuerst heraus.'],
    ['Qb3 Qd7',...F7Q],['Qc2 Be7','Die Dame geht zurück nach c2, und Schwarz entwickelt den Läufer nach e7.']]}],
  ['dxc3 Nxc3 d6 Bc4 Be6 Bxe6 fxe6 Qb3 Qc8 Ng5 Nd4 Qa4+ Nc6 Nb5','a6','Der König deckt e6 selbst. Nach a6 schlägt der Springer auf e6 und gabelt danach auf c7.',{
   f:[['Nxe6','Weiß lässt den Springer b5 stehen. Der Springer g5 schlägt auf e6 und zielt auf c7.',{a:'e6c7r b5c7r'}],
    ['axb5','Schwarz schlägt den Springer b5. Damit ist die a-Linie offen.',{a:'a4a8r'}],
    ['Qxa8','Die Dame schlägt den Turm a8.'],
    ['Qxa8 Nxc7+','Schwarz nimmt die Dame. Der Springer schlägt auf c7, mit Schach und Angriff auf die Dame a8.',{a:'c7e8r c7a8r'}],
    ['Kd7 Nxa8','Der König geht weg, und der Springer schlägt die Dame.']],
   b:[['Ke7','Besser als 11… a6 ist für Schwarz 11… Ke7. Der König deckt den Bauern e6 selbst.',{a:'e7e6'}],
    ['f4 h6 Nf3','Schwarz jagt den Springer g5 zurück. Weiß hat Druck, aber noch nichts gewonnen.',{a:'h6g5'}]]}]],
 frei:[['dxc3 Nxc3 d6 Bc4 Bg4 h3','Bxf3','Ohne Dame auf b3 darf der Läufer tauschen. f7 ist nur einmal angegriffen.',{
   f:[['gxf3','Weiß schlägt mit dem Bauern zurück. Der Bauer f7 ist nur vom Läufer c4 angegriffen.',{a:'c4f7r'}],
    ['g6 Qb3 Qd7',...F7Q]]}],
  ['dxc3 Nxc3 d6 Bc4 Nf6 O-O','Be7','Hier ist Le7 gut. Der Springer f6 steht schon, und nach der Rochade deckt der Turm den Bauern f7.',{
   f:[['h3 O-O','Weiß nimmt dem Läufer c8 das Feld g4. Schwarz rochiert, und der Turm f8 deckt den Bauern f7.',{a:'h3g4 f8f7'}],['Be3 Ne5','Weiß entwickelt den Läufer. Der Springer greift den Läufer c4 an.',{a:'e5c4'}]]}]]},
{id:'e5-dd5',wer:'w',titel:'Der Stoß e5 und die Dame auf d5',nach:1,erklaert:{kurs:['Der Springer springt nach e4'],folge:['kap-goering-e5']},
 muster:'Steht ein schwarzer Springer auf f6 und der d-Bauer noch auf d7, prüft Weiß den Stoß e5. Der Springer muss weg. Auf e4 steht er lose, und die Dame kommt nach d5.',
 strafe:'Die Dame auf d5 greift den Springer auf e4 an und zusammen mit dem Läufer c4 auch f7. Beides kann Schwarz nicht decken.',
 orte:[['dxc3 Nxc3 Bb4 Bc4 Nf6 e5','Ne4','Der Gegenstoß d5 greift den Läufer c4 an. Weiß hat keine Zeit für Dd5, und das Spiel bleibt gleich.',{
   f:[...DD5,['Bxc3+ bxc3','Schwarz tauscht auf c3. Beide Angriffe bleiben.'],
    ['Qe7','Die Dame deckt f7. Der Springer e4 bleibt ohne Schutz.',{a:'e7f7'}],
    ['Qxe4','Die Dame schlägt den Springer. Weiß hat eine Figur gewonnen.']],
   b:[['d5','Besser als 7… Se4 ist für Schwarz 7… d5. Der Bauer greift den Läufer c4 an.',{a:'d5c4'}],D5.ab,...D5.tausch]}],
  ['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5','Ne4','Auch hier hilft d5. Der Läufer c4 hängt, und Weiß muss sich zuerst um ihn kümmern.',{
   f:[...DD5,['Qe7','Die Dame deckt f7. Der Springer e4 bleibt ohne Schutz.',{a:'e7f7'}],
    ['Qxe4','Die Dame schlägt den Springer. Weiß hat eine Figur gewonnen.'],['d6 O-O','Schwarz greift den Bauern e5 an, und Weiß rochiert.',{a:'d6e5'}]],
   b:[['d5','Besser als 8… Se4 ist für Schwarz 8… d5. Der Bauer greift den Läufer c4 an.',{a:'d5c4'}],D5.ab,...D5.schach]}],
  ['dxc3 Nxc3 Nf6 Bc4','Be7','Mit d6 hat der Stoß e5 keine Kraft. Nach Le7 kommt e5, der Springer muss weg, und die Dame zielt von d5 auf f7.',{
   f:[['e5','Der Bauer greift den Springer f6 an. Er muss weg.',{a:'e5f6r'}],
    ['Ng4','Der Springer geht nach g4.'],
    ['Qd5','Die Dame droht Matt auf f7. Dame und Läufer greifen das Feld zusammen an.',{a:'d5f7r c4f7r'}],
    ['O-O','Schwarz rochiert, und der Turm deckt f7.',{a:'f8f7'}],
    ['h3 Nh6 Bxh6 gxh6','Weiß jagt den Springer nach h6 und tauscht ihn dort. Die Bauern vor dem schwarzen König sind zerrissen.']],
   b:[['d6','Besser als 6… Le7 ist für Schwarz 6… d6. Auf e5 kann der Bauer dann schlagen.',{a:'d6e5'}],
    ['Qb3 Qd7',...F7Q],['Qc2 Ne5','Die Dame geht zurück nach c2, und der Springer greift den Läufer c4 an.',{a:'e5c4'}]]}]],
 frei:[['Nf6 e5','Ne4','Hier steht der Springer auf e4 gut. Der weiße Läufer steht noch auf f1, darum droht auf f7 nichts.',{
   f:[['cxd4 Bb4+','Weiß schlägt auf d4. Der Läufer gibt auf b4 Schach.',{a:'b4e1r'}],
    ['Nbd2 O-O','Der Springer stellt sich dazwischen, und Schwarz rochiert. Das Spiel ist ausgeglichen.']]}]]},
{id:'lxf7-sg5',wer:'w',titel:'Weiß schlägt auf f7, dann kommt der Springer nach g5',nach:2,erklaert:{kurs:['Der Springer springt nach g4']},
 muster:'Steht ein schwarzer Springer auf g4 und der König noch auf e8, prüft Weiß das Opfer auf f7. Nach Kxf7 kommt der Springer mit Schach nach g5, und die Dame schlägt auf g4. Oder die Dame gibt auf d5 Schach und nimmt einen losen Läufer.',
 strafe:'Weiß gibt den Läufer auf f7 und holt mit Schach eine Figur zurück. Schwarz hat den Bauern f7 verloren und kann nicht mehr rochieren.',
 orte:[['dxc3 Nxc3 Bb4 Bc4 Nf6 e5','Ng4','Der Gegenstoß d5 greift den Läufer c4 an, bevor er auf f7 schlagen kann.',{
   f:[['Bxf7+','Der Läufer schlägt auf f7 und gibt Schach.',{a:'c4f7r'}],...LXF7],
   b:[['d5','Besser als 7… Sg4 ist für Schwarz 7… d5. Der Bauer greift den Läufer c4 an, bevor er auf f7 schlagen kann.',{a:'d5c4'}],D5.ab,...D5.tausch]}],
  ['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5','Ng4','Auch hier hilft d5. Auf g4 steht der Springer lose, und nach Lxf7+ fällt er.',{
   f:[['Bxf7+','Der Läufer schlägt auf f7 und gibt Schach.',{a:'c4f7r'}],...LXF7],
   b:[['d5','Besser als 8… Sg4 ist für Schwarz 8… d5. Der Bauer greift den Läufer c4 an, bevor er auf f7 schlagen kann.',{a:'d5c4'}],D5.ab,...D5.schach]}],
  ['dxc3 Nxc3 Bc5 Bc4','Nf6','Mit d6 bleibt der Stoß e5 harmlos. Nach Sf6 kommt e5, der Springer muss weg, dann Lxf7+ und Schach auf d5, und der Läufer c5 fällt.',{
   f:[['e5','Der Bauer greift den Springer f6 an. Er muss weg. Auch der Gegenstoß d5 hilft hier nicht mehr.',{a:'e5f6r'}],
    ['Ng4','Der Springer geht nach g4. Zusammen mit dem Läufer c5 greift er f2 an.',{a:'g4f2r c5f2r'}],
    ['Bxf7+','Weiß kommt zuerst. Der Läufer schlägt auf f7 und gibt Schach.',{a:'c4f7r'}],
    ['Kxf7 Qd5+','Der König schlägt den Läufer. Die Dame gibt auf d5 Schach und greift dabei den Läufer c5 an.',{a:'d5f7r d5c5r'}],
    ['Kf8 Qxc5+','Der König geht nach f8, und die Dame schlägt den Läufer mit Schach. Weiß hat die Figur zurück, und der Angriff auf f2 ist vorbei.']],
   b:[['d6','Besser als 6… Sf6 ist für Schwarz 6… d6. Dann ist der Stoß e5 harmlos.',{a:'d6e5'}],
    ['O-O Nge7','Weiß rochiert, und der Springer geht nach e7. Dort greift ihn kein Bauer an.'],['Na4 O-O','Der Springer greift den Läufer c5 an, und Schwarz rochiert.',{a:'a4c5r'}]]}]],
 frei:[['dxc3 Nxc3 d6 Bc4','Nf6','Hier ist Sf6 gut. Der Bauer d6 steht schon, und kein Bauernstoß kann den Springer vertreiben.',{
   f:[['Qb3 Qd7',...F7Q],['O-O Na5','Weiß rochiert. Der Springer greift die Dame und den Läufer c4 an.',{a:'a5b3 a5c4'}]]}]]},
{id:'sg5-dh5',wer:'w',titel:'Offene Linien: Springer g5 und Dame h5',nach:2,erklaert:{kurs:['Springer nach g5, Dame nach h5']},
 muster:'Nach dem Gambit sind die Wege zum schwarzen König offen. Steht ein weißer Springer auf g5 und der Läufer auf c4 oder b2, prüft Schwarz vor jedem Zug: Was schlägt Weiß auf f7 oder h7?',
 strafe:'Springer, Läufer und Dame greifen f7 und h7 zugleich an. Schwarz verliert Material, und sein König steht ohne Schutz.',
 orte:[['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nge7 Ng5','O-O','Erst d5, dann rochieren. Der Bauer versperrt dem Läufer c4 den Weg nach f7. Auch Se5 ist gut. Nach der Rochade kommt Dh5.',{
   f:[['Qh5','Die Dame kommt nach h5. Mit dem Springer g5 greift sie h7 an, und zusammen mit Springer und Läufer greift sie f7 an.',{a:'h5h7r g5h7r h5f7r g5f7r c4f7r'}],
    ['h6','Der Bauer geht nach h6 und greift den Springer g5 an.',{a:'h6g5'}],
    ['Nxf7','Der Springer schlägt auf f7 und greift die Dame d8 an.',{a:'f7d8r'}],
    ['Rxf7 Bxf7+','Der Turm schlägt den Springer, und der Läufer schlägt den Turm mit Schach.'],
    ['Kh7 O-O','Der König geht nach h7, und Weiß rochiert.']],
   b:[['d5','Besser als 8… 0-0 ist für Schwarz 8… d5. Der Bauer versperrt dem Läufer c4 den Weg nach f7.',{a:'d5c4'}],
    ['exd5 Ne5','Weiß schlägt auf d5. Der Springer greift den Läufer c4 an.',{a:'e5c4'}],
    ['Bb3 h6','Der Läufer weicht aus. Der Bauer h6 greift den Springer g5 an.',{a:'h6g5'}],
    ['Ne4 O-O','Der Springer geht zurück. Erst jetzt rochiert Schwarz.']]}],
  ['dxc3 Bc4 cxb2 Bxb2 d6 O-O','Nf6','Der Läufer auf e6 stellt sich vor f7. Nach Sf6 kommt Sg5, und zwei Figuren greifen f7 an.',{
   f:[['Ng5','Der Springer zieht nach g5. Jetzt greifen Springer und Läufer c4 den Bauern f7 an. Schwarz kann ihn nicht genug decken.',{a:'g5f7r c4f7r'}],
    ['Be6','Der Läufer stellt sich vor f7.',{a:'e6c4'}],
    ['Nxe6 fxe6','Der Springer schlägt den Läufer, und der Bauer f7 schlägt zurück.'],
    ['Bxe6','Der Läufer schlägt den Bauern e6. Er zielt auf g8, darum kann Schwarz nicht kurz rochieren.',{a:'e6g8r'}]],
   b:[['Be6','Besser als 7… Sf6 ist für Schwarz 7… Le6. Der Läufer stellt sich vor f7.',{a:'e6c4'}],
    ['Nbd2 Nf6','Weiß entwickelt den Springer. Erst jetzt kommt der Springer nach f6.'],['Bxe6 fxe6','Die Läufer werden getauscht. Der Bauer e6 deckt die Felder d5 und f5.',{a:'e6d5 e6f5'}]]}]],
 frei:[['dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nge7 O-O','O-O','Hier ist die Rochade richtig. Weiß hat keine zwei Figuren, die zusammen auf h7 oder f7 schlagen können.',{
   f:[['Bb3 d6','Weiß stellt den Läufer zurück, und Schwarz öffnet den Läufer c8.'],['Nd4 a6','Der Springer kommt nach d4. Schwarz nimmt ihm mit a6 das Feld b5.',{a:'a6b5'}]]}]]},
{id:'lxf7-zu-frueh',wer:'b',titel:'Das Opfer auf f7 kommt zur falschen Zeit',nach:1,erklaert:{kurs:['Das Opfer zur falschen Zeit']},
 muster:'Das Opfer auf f7 lohnt nur, wenn danach etwas kommt: ein Schach mit Gewinn, ein loser Springer, ein loser Läufer. Prüf vor dem Opfer, was Weiß nach Kxf7 hat.',
 strafe:'Nach Kxf7 hat Weiß nur einen Bauern für den Läufer. Der schwarze König findet ein sicheres Feld, und Weiß fehlt eine Figur.',
 orte:[['dxc3 Nxc3 Bb4 Bc4 Nf6','Bxf7+','Erst muss der Springer f6 weg. Der Bauer e5 greift ihn an, und erst danach lohnt sich das Opfer.',{
   f:[['Kxf7','Der König schlägt den Läufer. Weiß hat für die Figur nur einen Bauern bekommen.'],
    ['e5','Der Bauer greift den Springer f6 an.',{a:'e5f6r'}],
    ['Bxc3+ bxc3','Schwarz tauscht zuerst auf c3.'],
    ['Re8','Der Turm greift den Bauern e5 an.',{a:'e8e5r'}]],
   b:[['e5','Besser als 7. Lxf7+ ist für Weiß 7. e5. Erst muss der Springer f6 weg.',{a:'e5f6'}],
    ['d5','Schwarz antwortet mit dem Gegenstoß d5 und greift den Läufer c4 an.',{a:'d5c4r'}],['exf6 dxc4','Beide Seiten schlagen eine Figur.']]}],
  ['dxc3 Bc4 cxb2 Bxb2 d6','Bxf7+','Hier bringt das Opfer nichts. Nach Db3+ stellt sich der Läufer auf e6 dazwischen. Ruhige Entwicklung ist besser.',{
   f:[['Kxf7','Der König schlägt den Läufer.'],
    ['Qb3+','Die Dame gibt Schach und greift den Bauern b7 an.',{a:'b3f7r b3b7r'}],
    ['Be6','Der Läufer stellt sich dazwischen und greift die Dame an.',{a:'e6b3'}],
    ['Qxb7 Rb8','Die Dame schlägt b7. Der Turm greift sie an.',{a:'b8b7'}],
    ['Qxc6 Rxb2','Die Dame schlägt den Springer c6, doch der Turm schlägt den Läufer b2.']],
   b:[['Nbd2','Besser als 7. Lxf7+ ist für Weiß 7. Sbd2. Der Springer kommt zuerst heraus.'],
    ['Be6 O-O','Schwarz stellt den Läufer vor f7, und Weiß rochiert.'],['Nf6 Bxe6 fxe6','Schwarz entwickelt den Springer, und die Läufer werden getauscht.']]}]],
 frei:[['dxc3 Nxc3 Bb4 Bc4 Nf6 e5 Ng4','Bxf7+','Jetzt passt es. Nach Kxf7 kommt Sg5 mit Schach, und die Dame schlägt den Springer g4.',{f:LXF7}],
  ['dxc3 Bc4 Bc5','Bxf7+','Hier steht der Läufer c5 lose. Nach Kxf7 holt die Dame ihn mit zwei Schachs zurück.',{
   f:[['Kxf7','Der König schlägt den Läufer.'],
    ['Qd5+','Die Dame gibt Schach und greift den Läufer c5 an.',{a:'d5f7r d5c5r'}],
    ['Ke8 Qh5+','Der König geht nach e8, und die Dame gibt von h5 noch einmal Schach.',{a:'h5e8r'}],
    ['Kf8 Qxc5+','Der König geht nach f8, und die Dame schlägt den Läufer mit Schach. Weiß hat die Figur zurück, und Schwarz kann nicht mehr rochieren.']]}]]},
{id:'gabel-c3',wer:'b',titel:'Das Schach auf b4 und die Gabel auf c3',nach:1,erklaert:{kurs:['Die Gabel auf c3'],folge:['kap-goering-gabel']},
 muster:'Gibt Schwarz auf b4 Schach, prüf vor Sc3: Kann ein schwarzer Springer auf c3 schlagen? Dann schlägt der Läufer mit Schach weiter und trifft den Turm a1.',
 strafe:'Der Springer tauscht auf c3, der Läufer schlägt mit Schach nach und greift den Turm a1 an. Weiß verliert den Turm für den Läufer und dazu einen Bauern.',
 orte:[['Nf6 e5 Nd5 cxd4 Bb4+','Nc3','Eine Figur stellt sich auf d2 dazwischen. Auf c3 steht dann nichts, was der Springer d5 schlagen kann.',{
   f:[['Nxc3','Der Springer d5 schlägt auf c3.'],
    ['bxc3 Bxc3+','Weiß schlägt zurück, und der Läufer schlägt mit Schach weiter. Er greift den Turm a1 an.',{a:'c3e1r c3a1r'}],
    ['Bd2 Bxa1','Der Läufer stellt sich dazwischen, und der Turm a1 fällt.'],
    ['Qxa1','Die Dame schlägt den Läufer a1.']],
   b:[['Bd2','Besser als 7. Sc3 ist für Weiß 7. Ld2. Der Läufer stellt sich dazwischen, und auf c3 steht nichts, was der Springer schlagen kann.',{a:'d2b4'}],
    ['d6 Bxb4 Ncxb4','Schwarz zieht d6, und die Läufer werden getauscht.']]}]],
 frei:[['d5 exd5 Qxd5 cxd4 Bb4+','Nc3','Hier steht die Dame auf d5, nicht ein Springer. Ohne Springer gibt es auf c3 keine Gabel.',{
   f:[['Bg4','Schwarz greift den Springer f3 an, der den Bauern d4 deckt.',{a:'g4f3r'}],
    ['Be2 Bxf3 Bxf3','Der Läufer stellt sich zwischen Springer und Dame. Nach dem Tausch auf f3 schlägt er zurück.'],
    ['Qc4','Die Dame geht nach c4. Das Spiel ist ausgeglichen.']]}]]}];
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
