// Kapitel „Caro-Kann: Vorstoß“ (3.e5 Lf5). Format und Prüfregeln: docs/kapitel.md. Alle Zugfolgen beginnen nach `start`, SAN englisch.
// fallen: wer = Farbe, die sie stellt. orte: [Weg, Köderzug, Text zum richtigen Zug, {f, b}]; frei: [Weg, Zug, Text, {f}] = sieht ähnlich aus, ist aber gut (Folgen: GE.5, unten).
// nach: so viele eigene Züge nach der Strafe spielst du noch, bis der Gewinn auf dem Brett steht.
// erklaert (GE.2/GE.4): Folgen der Stationen, die genau dieses Muster zeigen; der Fallen-Blick zeigt nur Fallen, deren Erklärung schon gesehen ist.
// Läuferjagd und Sturm: h4 h5, „jetzt kommt g4 nicht mehr“ (zeig-caro-vorstoss, film-c-h4; Sturm auch film-c-bajonett: h4 h5 hält den h-Bauern auf). Stoß e6 und
// verpufft: kap-vorstoss-e6. b2: kap-vorstoss-b2, der verlassene Bauer auch film-c-f4 (Le3 verlässt c1, Dxb2). Ohne Eintrag, weil keine Folge und kein
// Kurskapitel das Muster zeigt (dann bleiben sie im Blick wie bisher, die Folge am Brett erklärt sie): zufrueh (c5 vor e6, Lf8 kann nicht zurückschlagen),
// springer (Sd4-f5, Sc3-b5), diagonale (Dh4+ nach f4/g4), fessel (Lb4 gegen Sc3 und Dame; film-c-c4zug zeigt dort Da5+ Dd2, nicht die Fesselung).
const start='e4 c6 d4 d5 e5 Bf5';
// GE.5/GE.6: je Ort und je freiem Zug die Folge zum Ansehen (Format wie folgen.js: [Züge, Satz, {a: Pfeile}], Satz beim letzten Zug des Schritts):
// f = nach dem Köder die Strafe (bzw. nach dem guten Zug der Plan), b = statt des Köders der bessere Zug und wie es weitergeht. Der erste Satz von b nennt Seite und
// ersetzten Zug (Kp.besserSatz). Jeder Satz nennt nur Figuren und Felder, die in dieser Stellung oder ihrer Folge stimmen (tests/ge-folgen.test.mjs); Linien mit
// Stockfish Tiefe 24 (tools/kapitel-orte.mjs vorstoss --linien), Werte für die Leiste aus dem Baum, sonst kapitel/vorstoss-folgen.json.
const H5=['Bd3 Bxd3','Weiß bietet den Läufertausch an, und Schwarz nimmt.'],G4=['g4','Der Bauer greift den Läufer f5 an. Auch nach g6 holt ihn der Bauer h4 mit h5 ein.',{a:'g4f5r f5g6 h4h5r'}],
 C2=['Qxc2','Die Dame schlägt zurück. Schwarz hat für den Läufer nur einen Bauern.'],HEBEL='Schwarz greift mit dem Hebel c5 das Zentrum an.',
 STOSS=[['e6 fxe6','Weiß opfert den Bauern, und Schwarz nimmt. Jetzt ist die Diagonale von h5 nach e8 offen.',{a:'h5e8r'}],['Ne5 Nf6','Der Springer kommt nach e5 und zielt auf g6. Schwarz entwickelt den Springer.',{a:'e5g6r'}],
  ['Bh5+ g6','Der Läufer gibt auf h5 Schach, und der Bauer g6 stellt sich dazwischen.',{a:'h5e8r'}],['Nxg6','Der Springer schlägt auf g6 und greift den Turm h8 an.',{a:'g6h8r'}]],
 D4=[['Bxd4 Nxd4 Nxd4','Auf d4 werden die Figuren getauscht.'],['Bb4','Der Läufer fesselt den Springer c3 an die Dame e1.',{a:'b4c3 c3e1'}]],
 FESSEL=[['Bb4 Na4','Der Läufer greift den Springer c3 an, und er weicht nach a4 aus.',{a:'b4c3r'}],['Ne7 Bxb4','Schwarz entwickelt sich. Weiß tauscht die Läufer.'],['Qxb4+ c3','Die Dame schlägt mit Schach zurück. Der Bauer c3 stellt sich dazwischen.']];
const fallen=[
{id:'jagd',wer:'w',titel:'Die Läuferjagd',nach:2,erklaert:{folge:['zeig-caro-vorstoss','film-c-h4']},
 muster:'Schau, ob Weiß mit g4 den Läufer angreifen kann. Hat er dann noch ein sicheres Feld? Mit einem Bauern auf h4 wird es eng.',
 strafe:'Der Läufer wird mit Bauern gejagt. Jeder Bauernzug greift ihn an, und am Ende fehlt ihm ein sicheres Feld.',
 orte:[['h4','e6','Erst Platz für den Läufer, dann erst e6. Der Bauer auf h5 nimmt Weiß das Feld g4.',{
   f:[G4,['Be4','Der Läufer geht nach e4. Dort ist er auch nicht sicher.'],['f3 Bxc2','Der Bauer f3 greift ihn wieder an. Der Läufer hat kein Feld mehr und schlägt auf c2.'],C2],
   b:[['h5','Besser als 4… e6 ist für Schwarz 4… h5. Der Bauer nimmt Weiß das Feld g4.',{a:'h5g4'}],H5,['Qxd3 e6','Erst jetzt schließt Schwarz die Kette. Der Läufer ist getauscht und kann nicht mehr gejagt werden.']]}],
  ['Nc3 e6 h4','Nd7','Nach e6 ist der Rückweg nach d7 zu. Deshalb muss der h-Bauer sofort ziehen.',{
   f:[G4,['Be4','Der Läufer geht nach e4. Der Rückweg nach d7 ist zu, dort steht der Springer.'],['f3 Bxc2','Der Bauer f3 greift ihn wieder an. Der Läufer schlägt auf c2, weil er kein Feld mehr hat.'],C2],
   b:[['h5','Besser als 5… Sd7 ist für Schwarz 5… h5. Der Bauer nimmt Weiß das Feld g4.',{a:'h5g4'}],H5,['Qxd3 c5','Die Dame schlägt zurück. '+HEBEL,{a:'c5d4'}]]}],
  ['h4 Qb6 g4','Be4','Der Rückweg nach d7 ist noch offen. Auf e4 fängt ihn der Bauer f3.',{
   f:[['f3','Der Bauer greift den Läufer e4 an. Der Läufer hat kein sicheres Feld mehr.',{a:'f3e4r'}],['Bxc2','Er schlägt auf c2, damit Schwarz wenigstens einen Bauern bekommt.'],
    ['Qxc2 Qxd4','Die Dame schlägt zurück. Schwarz nimmt noch den Bauern d4, hat aber für den Läufer nur zwei Bauern.']],
   b:[['Bd7','Besser als 5… Le4 ist für Schwarz 5… Ld7. Der Läufer geht zurück und bleibt am Leben.'],['c4 dxc4','Weiß greift das Zentrum an, und Schwarz nimmt.'],
    ['Bxc4 h5','Der Läufer schlägt zurück. Schwarz greift mit dem h-Bauern den Bauern g4 an.',{a:'h5g4'}]]}],
  ['h4 a6 g4','Be4','Der Rückzug sieht passiv aus, aber der Läufer lebt.',{
   f:[['f3','Der Bauer greift den Läufer e4 an. Der Läufer hat kein sicheres Feld mehr.',{a:'f3e4r'}],['Bxc2','Der Läufer schlägt auf c2 und holt sich wenigstens einen Bauern.'],
    ['Qxc2 c5','Die Dame schlägt zurück. Weiß hat eine Figur für einen Bauern.']],
   b:[['Bd7','Besser als 5… Le4 ist für Schwarz 5… Ld7. Der Läufer zieht sich zurück und ist dort sicher.'],['c4 e6','Weiß greift das Zentrum an. Schwarz schließt die Kette, und der Läufer d7 steht dahinter sicher.'],
    ['Be3 Bb4+','Der Läufer gibt auf b4 Schach.',{a:'b4e1r'}]]}],
  ['Nc3 e6 g4','Be4','Auf g6 ist der Läufer sicher. Auf e4 tauscht der Springer c3 den Läufer ab, und der Bauer e4 wird schwach.',{
   f:[['Nxe4','Der Springer schlägt den Läufer.'],['dxe4','Schwarz schlägt zurück. Der Bauer e4 steht allein.'],['Bg2 c5','Der Läufer greift den Bauern e4 an. '+HEBEL,{a:'g2e4r c5d4'}],
    ['Bxe4','Der Läufer nimmt den Bauern. Weiß hat einen Bauern mehr.']],
   b:[['Bg6','Besser als 5… Le4 ist für Schwarz 5… Lg6. Dort ist der Läufer sicher.'],['Nge2 c5','Der Springer entwickelt sich. '+HEBEL,{a:'c5d4'}],
    ['h4 h5','Der Bauer h4 will den Läufer weiterjagen. Schwarz zieht h5 und hält ihn auf.',{a:'h4h5r'}]]}],
  ['c3 e6 h4 Nd7 g4','Bg6','Hier geht der Läufer nach e4. Auf f3 schlägt er den Springer b1.',{
   f:[['h5','Der Bauer greift den Läufer g6 an. Er muss wieder weg.',{a:'h5g6r'}],['Be4','Der Läufer geht nach e4.'],['f3 Bxb1','Der Bauer f3 greift ihn an. Der Läufer tauscht sich gegen den Springer b1.'],
    ['Rxb1','Der Turm schlägt zurück. Der Läufer ist weg, und Weiß hat viel Raum am Königsflügel.']],
   b:[['Be4','Besser als 6… Lg6 ist für Schwarz 6… Le4. Der Läufer geht gleich nach e4.'],['f3 Bxb1','Der Bauer f3 greift ihn an. Der Läufer schlägt den Springer b1, so bekommt Schwarz etwas für ihn.'],
    ['Rxb1 h5','Der Turm schlägt zurück. Schwarz greift mit dem h-Bauern den Bauern g4 an.',{a:'h5g4'}]]}]],
 frei:[['h4 h5 c4','e6','Der Bauer steht schon auf h5. Jetzt darf die Kette zugehen.',{
   f:[['Nc3 dxc4','Weiß entwickelt den Springer. Schwarz nimmt auf c4.'],['Bxc4 Nd7','Der Läufer schlägt zurück. Der Springer will über b6 nach d5.',{a:'d7b6 b6d5'}],
    ['Nge2 Be7','Weiß entwickelt den zweiten Springer. Der Läufer greift den Bauern h4 an.',{a:'e7h4'}]]}],
  ['Nc3','e6','Der h-Bauer steht noch auf h2. Auf g4 findet der Läufer das Feld g6.',{
   f:[['g4 Bg6','Weiß greift den Läufer mit dem Bauern an. Er geht nach g6, und der Bauer h2 ist zu weit weg, um ihn zu jagen.'],['Nge2 c5','Der Springer entwickelt sich. '+HEBEL,{a:'c5d4'}],
    ['h4 h5','Jetzt kommt der h-Bauer. Schwarz antwortet mit h5, und der Läufer behält sein Feld.']]}],
  ['h4','h6','Auch h6 gibt dem Läufer ein Feld, nämlich h7. Etwas genauer ist h5.',{
   f:[H5,['Qxd3 e6','Die Dame schlägt zurück. Schwarz schließt die Kette.'],['h5 c5','Weiß gewinnt Raum am Königsflügel. '+HEBEL,{a:'c5d4'}]]}]]},
{id:'stoss',wer:'w',titel:'Der Stoß nach e6',nach:1,erklaert:{folge:['kap-vorstoss-e6']},
 muster:'Steht dein Bauer noch auf e7, kann Weiß e6 opfern. Prüf vor jedem ruhigen Zug: Was passiert, wenn der Bauer nach e6 geht?',
 strafe:'Weiß gibt einen Bauern und reißt die Felder um den König auf. Der Bauer landet auf e6, und die Entwicklung klemmt.',
 orte:[['Nf3 h6 Be2','Bh7','Erst e6, dann ist der Stoß weg. Der Läufer steht auf f5 noch gut.',{
   f:STOSS,
   b:[['e6','Besser als 5… Lh7 ist für Schwarz 5… e6. Der Bauer schließt die Kette, und der Stoß ist weg.'],['O-O a6','Weiß rochiert. Schwarz nimmt dem Läufer e2 das Feld b5.',{a:'a6b5'}],['a4 c5',HEBEL,{a:'c5d4'}]]}],
  ['Nf3 h6 Bd3 Bxd3 Qxd3','Nd7','Zieh e6, bevor Weiß es tut. Sonst kommt der Stoß, und der Springer d7 geht verloren.',{
   f:[['e6','Der Bauer greift den Springer d7 an. Schlägt Schwarz auf e6, ist es auf g6 sofort matt.',{a:'e6d7r d3g6r'}],['Qc8','Den Springer kann Schwarz nicht mehr retten. Die Dame will wenigstens auf d7 zurückschlagen.'],
    ['exd7+ Qxd7','Der Bauer schlägt den Springer mit Schach. Die Dame nimmt zurück, und Weiß hat eine Figur gegen einen Bauern.']],
   b:[['e6','Besser als 6… Sd7 ist für Schwarz 6… e6. Jetzt gibt es den Stoß nicht mehr.'],['c4 dxc4','Weiß greift das Zentrum an. Schwarz nimmt auf c4.'],
    ['Qxc4 Ne7','Die Dame schlägt zurück. Der Springer will nach d5.',{a:'e7d5'}]]}],
  ['Bd3','Bg6','Einfach tauschen. Auf g6 schlägt Weiß, und dann kommt e6.',{
   f:[['Bxg6 hxg6','Weiß tauscht die Läufer. Schwarz schlägt mit dem h-Bauern zurück.'],['e6','Jetzt kommt der Stoß. Der Bauer greift f7 an.',{a:'e6f7r'}],['Nh6','Der Springer deckt f7.',{a:'h6f7'}],
    ['Nf3 Qd6','Weiß entwickelt den Springer. Die Dame greift den Bauern e6 an.',{a:'d6e6'}],['Bxh6 gxh6','Der Läufer tauscht sich gegen den Springer h6. Die schwarzen Bauern sind zerrissen.']],
   b:[['Bxd3','Besser als 4… Lg6 ist für Schwarz 4… Lxd3. Schwarz tauscht die Läufer.'],['Qxd3 e6','Die Dame schlägt zurück. Schwarz schließt sofort die Kette.'],['c3 c5','Weiß stützt d4. '+HEBEL,{a:'c5d4'}]]}],
  ['Bd3 Bg6 Bxg6 hxg6 Nf3','Nd7','Jetzt ist e6 dringend. Selbst Meister haben das hier vergessen.',{
   f:[['e6','Der Bauer greift den Springer d7 und den Bauern f7 an.',{a:'e6d7r e6f7r'}],['Qc7','Schwarz lässt den Springer stehen. Schlagen auf e6 wäre noch schlechter.'],
    ['exd7+ Qxd7','Der Bauer schlägt den Springer mit Schach. Weiß hat eine Figur gegen einen Bauern.']],
   b:[['e6','Besser als 6… Sd7 ist für Schwarz 6… e6. Der Stoß ist damit weg.'],['O-O Nh6','Weiß rochiert. Der Springer will nach f5.',{a:'h6f5'}],
    ['Qe2 Nf5','Der Springer steht auf f5 gut und greift den Bauern d4 an.',{a:'f5d4'}]]}],
  ['Nf3 Nd7 Bd3','Bg6','Tausch auf d3. Nach dem Tausch auf g6 kommt sonst e6, und der Springer d7 hängt.',{
   f:[['Bxg6','Weiß tauscht die Läufer.'],['fxg6','Schwarz schlägt mit dem f-Bauern zurück. Jetzt ist das Feld e6 schwach.'],['e6 Ndf6','Der Bauer greift den Springer d7 an, und der Springer weicht aus.',{a:'e6d7r'}],
    ['Ng5 Nh6','Der Springer zielt von g5 auf f7. Schwarz deckt das Feld mit dem anderen Springer.',{a:'g5f7r h6f7'}]],
   b:[['Bxd3','Besser als 5… Lg6 ist für Schwarz 5… Lxd3. Schwarz tauscht die Läufer.'],['Qxd3 e6','Die Dame schlägt zurück, und Schwarz schließt die Kette.'],
    ['O-O Ne7','Weiß rochiert. Der Springer will über e7 nach f5.',{a:'e7f5'}]]}],
  ['Bd3 Bxd3 Qxd3','h5','Erst das Zentrum, nicht der Rand. Mit e6 oder c5 bist du sicher.',{
   f:[['e6','Der Bauer greift f7 an.',{a:'e6f7r'}],['Nh6','Der Springer deckt f7.',{a:'h6f7'}],['Nf3 Qd6','Weiß entwickelt den Springer. Die Dame greift den Bauern e6 an.',{a:'d6e6'}],
    ['exf7+ Nxf7','Der Bauer schlägt auf f7 mit Schach. Die Bauern vor dem schwarzen König sind zerrissen, und e6 ist schwach.']],
   b:[['e6','Besser als 5… h5 ist für Schwarz 5… e6. Jetzt gibt es den Stoß nicht mehr.'],['Ne2 c5','Der Springer entwickelt sich. '+HEBEL,{a:'c5d4'}],
    ['c3 Qb6','Weiß stützt d4. Die Dame drückt auf b2 und d4.',{a:'b6b2 b6d4'}]]}],
  ['f4 h6 Nf3','Bh7','Mit e6 schließt du die Tür. Der Läufer hat Zeit.',{
   f:[['e6','Weiß opfert den Bauern und greift f7 an.',{a:'e6f7r'}],['Nf6','Schwarz nimmt nicht und entwickelt den Springer.'],
    ['Bd3 Qc8','Der Läufer bietet den Tausch auf h7 an. Die Dame greift den Bauern e6 an.',{a:'d3h7r c8e6'}],['exf7+ Kxf7','Der Bauer schlägt auf f7 mit Schach. Der König muss selbst nehmen und kann nicht mehr rochieren.']],
   b:[['e6','Besser als 5… Lh7 ist für Schwarz 5… e6. Die Tür ist zu.'],['Bd3 Ne7','Weiß bietet den Läufertausch an. Der Springer deckt den Läufer f5.',{a:'e7f5'}],
    ['O-O Bxd3 Qxd3','Weiß rochiert, und die Läufer werden getauscht.']]}]],
 frei:[['Nf3 e6 Be2','Nd7','Der Bauer steht schon auf e6. Der Springer darf nach d7.',{
   f:[['O-O Ne7','Weiß rochiert. Der zweite Springer will über e7 nach f5.',{a:'e7f5'}],['c3 h6','Weiß stützt d4. Schwarz gibt dem Läufer mit h6 ein Feld zum Rückzug.']]}],
  ['Bd3 Bxd3 Qxd3 e6 Nf3','Nd7','Die Tür ist zu. Jetzt entwickelst du in Ruhe.',{
   f:[['O-O Ne7','Weiß rochiert. Der Springer will nach f5 oder d5.',{a:'e7f5 e7d5'}],['c4 dxc4','Weiß greift das Zentrum an, und Schwarz nimmt.'],['Qxc4 Nd5','Die Dame schlägt zurück. Der Springer steht auf d5 fest.']]}],
  ['Bd3','Bxd3','Der Tausch ist genau richtig. Weiß hat Raum, und du hast eine Sorge weniger.',{
   f:[['Qxd3 e6','Die Dame schlägt zurück. Schwarz schließt sofort die Kette.'],['Ne2 c5','Der Springer entwickelt sich. '+HEBEL,{a:'c5d4'}],
    ['c3 Nc6','Weiß stützt d4. Der Springer greift d4 noch einmal an.',{a:'c6d4'}]]}]]},
{id:'zufrueh',wer:'w',titel:'Der Hebel c5 zu früh',nach:0,
 muster:'Der Hebel c5 braucht e6. Prüf vorher: Kann dein Läufer von f8 auf c5 zurückschlagen?',
 strafe:'Weiß schlägt einfach auf c5. Der Läufer f8 ist noch eingesperrt, und der Bauer ist erst einmal weg.',
 orte:[['Nf3','c5','Erst e6, dann c5. Das kostet nur einen Zug und spart einen Bauern.',{
   f:[['dxc5','Weiß schlägt auf c5. Der Läufer f8 kann nicht zurückschlagen, der Bauer e7 steht im Weg.',{a:'f8c5'}],['a6 a3','Schwarz nimmt dem Läufer f1 das Feld b5. Weiß bereitet b4 vor.',{a:'a6b5 a3b4'}],
    ['Nc6 b4','Der Springer kommt heraus. Der Bauer b4 deckt den Bauern c5, und Weiß behält ihn.',{a:'b4c5'}]],
   b:[['e6','Besser als 4… c5 ist für Schwarz 4… e6. Erst öffnet der Bauer dem Läufer f8 den Weg.',{a:'f8c5'}],['Be2 Nd7','Beide Seiten entwickeln sich.'],
    ['c3 c5','Jetzt kommt der Hebel. Auf dxc5 schlägt der Läufer zurück.',{a:'c5d4 f8c5'}]]}],
  ['c3','c5','Auch gegen c3 gilt: erst e6, dann c5.',{
   f:[['dxc5','Weiß schlägt auf c5. Der Läufer f8 kann nicht zurückschlagen.',{a:'f8c5'}],['a6 b4','Schwarz nimmt dem Läufer f1 das Feld b5. Der Bauer b4 hält den Bauern c5.',{a:'a6b5 b4c5'}],
    ['Nc6 f4','Der Springer kommt heraus. Weiß stützt mit f4 den Bauern e5.',{a:'f4e5'}]],
   b:[['e6','Besser als 4… c5 ist für Schwarz 4… e6. Der Läufer f8 bekommt den Weg nach c5.',{a:'f8c5'}],['Nf3 c5','Weiß entwickelt den Springer. Jetzt kommt der Hebel.',{a:'c5d4'}],
    ['Be2 Nc6','Beide Seiten entwickeln sich. Der Springer greift d4 an.',{a:'c6d4'}]]}]],
 frei:[['Nf3 e6 Be2','c5','Jetzt ist es der richtige Moment. Auf dxc5 schlägt der Läufer zurück.',{
   f:[['Be3 cxd4','Weiß deckt d4 mit dem Läufer. Schwarz tauscht.'],['Nxd4 Ne7','Der Springer schlägt zurück. Der Springer e7 deckt den Läufer f5.',{a:'e7f5'}],
    ['c4 Nbc6','Weiß greift d5 an. Der zweite Springer greift den Springer d4 an.',{a:'c4d5 c6d4'}]]}],
  ['f4 e6 Nf3','c5','Nach e6 steht der Hebel bereit. Weiß hat mit f4 die eigene Königsstellung gelockert.',{
   f:[['Be3 Qb6','Der Läufer deckt d4. Die Dame greift b2 an.',{a:'b6b2'}],['dxc5 Bxc5','Weiß schlägt auf c5, und der Läufer schlägt zurück.'],['Bxc5 Qxc5','Die Läufer werden getauscht. Das Spiel ist ausgeglichen.']]}]]},
{id:'springer',wer:'w',titel:'Der Springerangriff',nach:1,
 muster:'Schau bei jedem weißen Springer, wohin er mit Angriff springt: von d4 nach f5, von c3 nach b5.',
 strafe:'Der Springer greift ein, solange eine schwarze Figur schlecht gedeckt ist. So gewinnt Weiß Zeit und Material.',
 orte:[['Nf3 e6 Be2 c5 Be3 cxd4 Nxd4','Nd7','Der Springer gehört nach e7. Dort deckt er f5 und d5.',{
   f:[['Nxf5','Der Springer schlägt den Läufer f5.'],['exf5','Schwarz schlägt zurück. Jetzt ist der Bauer d5 nicht mehr gedeckt.'],['Qxd5','Die Dame schlägt den Bauern d5 und greift auch b7 an.',{a:'d5b7r'}],
    ['Ne7 Qxb7','Schwarz greift die Dame an. Sie nimmt noch den Bauern b7.']],
   b:[['Ne7','Besser als 7… Sd7 ist für Schwarz 7… Se7. Der Springer deckt den Läufer f5 und den Bauern d5.',{a:'e7f5 e7d5'}],
    ['c4 Nbc6','Weiß greift d5 an. Der zweite Springer greift den Springer d4 an.',{a:'c4d5 c6d4'}],['Qa4 a6','Die Dame fesselt den Springer c6. Schwarz bereitet b5 vor.',{a:'a4e8r a6b5'}]]}],
  ['Nf3 e6 Nc3 c5 Be3 cxd4 Nxd4','Nc6','Der Läufer hängt. Geh mit ihm nach g6.',{
   f:[['Nxf5 exf5','Der Springer schlägt den Läufer, und Schwarz nimmt zurück. Jetzt greifen Dame und Springer c3 den Bauern d5 an, und nur die Dame d8 deckt ihn.',{a:'d1d5r c3d5r'}],
    ['Qxd5 Qxd5','Die Dame schlägt den Bauern d5. Schwarz tauscht die Damen.'],['Nxd5','Der Springer schlägt zurück. Weiß hat einen Bauern mehr, und der Springer d5 steht stark.']],
   b:[['Bg6','Besser als 7… Sc6 ist für Schwarz 7… Lg6. Der Läufer geht aus dem Angriff des Springers d4.'],['Bb5+ Nd7','Der Läufer gibt Schach, und der Springer stellt sich dazwischen.',{a:'b5e8r'}],
    ['Na4 Rc8','Weiß springt an den Rand. Der Turm besetzt die offene c-Linie.']]}],
  ['Nf3 e6 Be2 c5 Be3 Qb6 Nc3 Nc6 O-O','cxd4','Hier nimmt die Dame auf b2. Der Tausch auf d4 hilft nur Weiß.',{
   f:[['Nxd4 Nxd4','Der Springer schlägt zurück, und die Springer werden getauscht.'],['Bxd4','Der Läufer schlägt zurück und greift die Dame b6 an.',{a:'d4b6r'}],['Qa5','Die Dame weicht aus.'],
    ['g4 Bg6','Der Bauer jagt den Läufer.',{a:'g4f5r'}],['f4','Der Bauer f4 will nach f5 und den Läufer g6 einsperren. Weiß greift am Königsflügel an.',{a:'f4f5r'}]],
   b:[['Qxb2','Besser als 8… cxd4 ist für Schwarz 8… Dxb2. Die Dame nimmt den Bauern, und nichts hängt.'],['Qe1 cxd4','Die Dame deckt den Springer c3. Jetzt tauscht Schwarz auf d4.',{a:'e1c3'}],...D4]}],
  ['Nf3 e6 Be2 c5 Be3 Qb6 Nc3 Nc6 O-O Qxb2 Qe1','Qa3','Die Dame darf noch nicht weg. Der Springer c3 will nach b5. Schlag zuerst auf d4.',{
   f:[['Nb5','Der Springer greift die Dame a3 an. Von c7 aus würde er König und Turm angreifen.',{a:'b5a3r b5c7r'}],['Qa5','Die Dame weicht aus und bietet den Tausch an.'],
    ['Qxa5 Nxa5','Die Damen werden getauscht.'],['dxc5','Weiß schlägt auf c5. Jetzt droht der Springer b5, auf d6 oder c7 einzudringen.',{a:'b5d6r b5c7r'}]],
   b:[['cxd4','Besser als 9… Da3 ist für Schwarz 9… cxd4. Erst wird im Zentrum getauscht.'],...D4]}]],
 frei:[['Nf3 e6 Be2 c5 Be3 cxd4 Nxd4','Ne7','Der Springer deckt den Läufer f5. So hält alles zusammen.',{
   f:[['g4 Bg6','Der Bauer greift den Läufer an. Er geht nach g6.',{a:'g4f5r'}],['f4 Nbc6','Weiß droht f5. Der Springer greift den Springer d4 an.',{a:'f4f5r c6d4'}],
    ['c3 a6','Weiß deckt den Springer d4 mit dem Bauern. Schwarz nimmt dem Läufer das Feld b5.',{a:'a6b5'}]]}],
  ['Nf3 e6 Be2 c5 Be3','cxd4','Hier darfst du tauschen. Danach kommt sofort der Springer nach e7.',{
   f:[['Nxd4 Ne7','Der Springer schlägt zurück. Sofort deckt der Springer e7 den Läufer f5.',{a:'e7f5'}],['O-O Nbc6','Weiß rochiert. Der zweite Springer greift den Springer d4 an.',{a:'c6d4'}],
    ['Bb5 a6','Der Läufer fesselt den Springer c6. Schwarz fragt ihn, was er will.',{a:'b5c6r'}]]}]]},
{id:'gift',wer:'w',titel:'Der vergiftete Bauer b2',nach:1,erklaert:{folge:['kap-vorstoss-b2']},
 muster:'Vor dem Schlag auf b2 drei Fragen: Hängt etwas anderes? Wer deckt b2? Kommt die Dame wieder heraus?',
 strafe:'Der Bauer kostet zu viel. Weiß gewinnt eine Figur oder sogar die Dame.',
 orte:[['h4 h5 Bg5 Qb6 Bd3','Qxb2','Der Läufer f5 hängt. Nimm d4 oder tausch zuerst auf d3.',{
   f:[['Bxf5','Der Läufer schlägt den Läufer f5.'],['Qxa1','Die Dame nimmt noch den Turm a1, steht dort aber weit weg vom Spiel.'],
    ['e6','Der Bauer bricht durch und greift f7 an.',{a:'e6f7r'}],['g6 Bd3','Schwarz jagt den Läufer weg. Er bleibt auf der Diagonale nach g6.',{a:'d3g6r'}]],
   b:[['Qxd4','Besser als 6… Dxb2 ist für Schwarz 6… Dxd4. Die Dame nimmt den Bauern d4 und greift den Bauern e5 an.',{a:'d4e5'}],
    ['Nf3 Qg4','Der Springer greift die Dame an. Sie geht nach g4 und deckt den Läufer f5.',{a:'f3d4r g4f5'}],['Bxf5 Qxf5','Die Läufer werden getauscht. Schwarz hat einen Bauern mehr.']]}],
  ['Nf3 e6 Be2 c5 dxc5 Bxc5 Nc3 Ne7 Bg5 Qb6 O-O','Qxb2','Der Springer springt nach a4 und greift Dame und Läufer zugleich an. Bring lieber den König in Sicherheit.',{
   f:[['Na4','Der Springer greift die Dame b2 und den Läufer c5 an.',{a:'a4b2r a4c5r'}],['Qb4','Die Dame weicht aus und deckt den Läufer c5.',{a:'b4c5'}],
    ['Rb1 Qa3','Der Turm greift die Dame an. Sie muss weiter nach a3.',{a:'b1b4r'}],['Rxb7','Der Turm dringt auf b7 ein. Die schwarze Dame steht abseits, und Weiß greift an.']],
   b:[['O-O','Besser als 9… Dxb2 ist für Schwarz 9… 0-0. Der König kommt in Sicherheit.'],['Na4 Qc7','Der Springer greift den Läufer c5 an, und die Dame deckt ihn.',{a:'a4c5r c7c5'}],
    ['c4 dxc4','Weiß greift das Zentrum an, und Schwarz nimmt.'],['Nxc5 Qxc5','Der Springer tauscht sich gegen den Läufer. Das Spiel ist ausgeglichen.']]}],
  ['Nf3 e6 Bd3 Bxd3 Qxd3 c5 dxc5 Bxc5 Nc3 Qb6 O-O','Qxb2','Der Läufer c1 deckt b2. Die Dame wäre einfach weg.',{
   f:[['Bxb2','Der Läufer c1 schlägt die Dame. Schwarz hat sie für einen Bauern verloren.'],['Nc6 Nb5','Schwarz entwickelt sich. Der Springer will nach c7 oder d6.',{a:'b5c7r b5d6r'}],
    ['Rd8','Der Turm deckt das Feld d6. Weiß hat die Dame für einen Bauern.',{a:'d8d6'}]],
   b:[['Qc6','Besser als 9… Dxb2 ist für Schwarz 9… Dc6. Die Dame deckt den Läufer c5.',{a:'c6c5'}],['b4 Bxb4','Weiß opfert den Bauern b4, und der Läufer nimmt ihn.'],
    ['Nb5 Qd7','Der Springer zielt auf d6 und c7. Die Dame deckt beide Felder.',{a:'b5d6r b5c7r d7d6 d7c7'}]]}]],
 frei:[['Nf3 e6 Be2 c5 Be3 Qb6 Nc3 Nc6 O-O','Qxb2','Der Läufer e3 deckt den Bauern b2 nicht. Hier darf die Dame nehmen.',{
   f:[['Qe1','Die Dame deckt den Springer c3.',{a:'e1c3'}],['cxd4','Schwarz tauscht im Zentrum.'],...D4]}],
  ['f4 e6 Nf3 c5 c3 Nc6 Be2 Qb6 O-O cxd4 cxd4 Bg4 Be3','Qxb2','Der Läufer steht auf e3, und nichts hängt. Nimm den Bauern.',{
   f:[['Nbd2 Bf5','Weiß entwickelt den Springer. Der Läufer nimmt ihm das Feld b1.',{a:'f5b1'}],['Nb3 Qc2','Der Springer will die Dame einsperren. Sie bietet auf c2 den Tausch an.'],
    ['Qxc2 Bxc2','Die Damen werden getauscht. Schwarz behält den Mehrbauern.']]}],
  ['h4 h5 Bd3 Bxd3 Qxd3 e6 Bg5 Qb6 Nd2 c5 c4','Qxb2','Der Läufer steht auf g5. Die Dame nimmt und kommt wieder heraus.',{
   f:[['Rd1 Nc6','Der Turm deckt den Springer d2. Der Springer greift d4 an.',{a:'d1d2 c6d4'}],['Ne2 Nb4','Der Springer deckt d4. Der Springer b4 greift die Dame d3 an.',{a:'e2d4 b4d3r'}],
    ['Qf3 Nc2+','Die Dame weicht aus. Der Springer gibt auf c2 Schach.',{a:'c2e1r'}]]}]]},
{id:'geschenk',wer:'b',titel:'Der verlassene Bauer b2',nach:0,erklaert:{folge:['kap-vorstoss-b2','film-c-f4']},
 muster:'Zieht der weiße Läufer von c1 weg, schau sofort nach b2. Steht die schwarze Dame auf b6, fällt der Bauer oft umsonst.',
 strafe:'Die Dame nimmt auf b2 und bringt gleich die nächste Drohung mit.',
 orte:[['Nf3 e6 Be2 c5 O-O Nc6 c3 cxd4 cxd4 Qb6','Bg5','Weiß entwickelt besser den Springer nach c3 und lässt den Läufer zu Hause.',{
   f:[['Qxb2','Die Dame nimmt den Bauern b2, denn der Läufer hat c1 verlassen. Jetzt greift sie den Springer b1 und den Turm a1 an.',{a:'b2b1r b2a1r'}],['Qd2 Qxd2','Weiß bietet den Damentausch an, und Schwarz nimmt.'],
    ['Bxd2','Der Läufer schlägt zurück. Schwarz hat einen Bauern mehr.']],
   b:[['Nc3','Besser als 9. Lg5 ist für Weiß 9. Sc3. Der Läufer bleibt auf c1 und deckt den Bauern b2.',{a:'c1b2'}],['Bg4 Na4','Der Läufer greift den Springer f3 an. Der Springer greift die Dame b6 an.',{a:'g4f3r a4b6r'}],
    ['Qc7 b3','Die Dame weicht aus. Weiß will den Läufer c1 nach b2 stellen.',{a:'c1b2'}]]}],
  ['Nf3 e6 Be3 Qb6','Nc3','Weiß muss zuerst b2 decken, etwa mit der Dame nach c1.',{
   f:[['Qxb2','Die Dame nimmt den Bauern b2 und greift den Springer c3 und den Turm a1 an.',{a:'b2c3r b2a1r'}],['Qb1 Qxc2','Weiß bietet den Damentausch an. Die Dame nimmt noch den Bauern c2.'],
    ['Qxc2 Bxc2','Die Damen werden getauscht. Schwarz hat zwei Bauern mehr.']],
   b:[['Qc1','Besser als 6. Sc3 ist für Weiß 6. Dc1. Die Dame deckt den Bauern b2.',{a:'c1b2'}],['Ne7 c3','Schwarz entwickelt den Springer. Weiß stützt d4.'],
    ['h6','Schwarz gibt dem Läufer f5 ein Rückzugsfeld.']]}],
  ['h4 h5 Bg5 Qb6 Bd3 Qxd4','Qe2','Weiß greift besser mit dem Springer nach f3 die Dame an.',{
   f:[['Qxb2','Die Dame nimmt auch den Bauern b2 und greift den Turm a1 an.',{a:'b2a1r'}],['Bxf5 e6','Weiß schlägt den Läufer. Der Bauer e6 greift den Läufer f5 an.',{a:'e6f5r'}],
    ['c3 Qxe2+','Weiß zieht c3. Schwarz tauscht die Damen mit Schach.'],['Nxe2 exf5','Der Springer schlägt zurück, und der Bauer nimmt den Läufer f5. Schwarz hat zwei Bauern mehr.']],
   b:[['Nf3','Besser als 7. De2 ist für Weiß 7. Sf3. Der Springer greift die Dame d4 an.',{a:'f3d4r'}],['Qg4 Bxf5','Die Dame deckt den Läufer f5. Weiß tauscht ihn trotzdem.',{a:'g4f5'}],
    ['Qxf5 c4','Die Dame schlägt zurück. Weiß greift mit c4 das Zentrum an.',{a:'c4d5r'}]]}],
  ['Nf3 e6 Be2 c5 dxc5 Bxc5 Nc3 Ne7 Bg5 Qb6','Bh4','Weiß rochiert besser. Dann ist der Bauer b2 vergiftet.',{
   f:[['Qxb2','Die Dame nimmt den Bauern b2 und greift den Springer c3 an.',{a:'b2c3r'}],['Nb5','Der Springer weicht aus und zielt auf c7.',{a:'b5c7r'}],
    ['Nbc6 Rb1','Schwarz entwickelt den Springer. Der Turm greift die Dame an.',{a:'b1b2r'}],['Qxa2 Nc7+','Die Dame nimmt noch den Bauern a2. Der Springer gibt auf c7 Schach.',{a:'c7e8r'}],
    ['Kd7 Rxb7','Der König geht nach d7, und der Turm nimmt den Bauern b7. Schwarz hat einen Bauern mehr.']],
   b:[['O-O','Besser als 9. Lh4 ist für Weiß 9. 0-0. Der König kommt in Sicherheit.'],['h6 Bd2','Der Bauer greift den Läufer an. Er geht zurück nach d2.',{a:'h6g5r'}],
    ['O-O Na4','Schwarz rochiert auch. Der Springer greift die Dame und den Läufer c5 an.',{a:'a4b6r a4c5r'}]]}],
  ['Nf3 e6 Be2 c5 Be3 Qb6 Nc3 c4','O-O','Weiß muss b2 zuerst decken, etwa mit dem Turm auf b1.',{
   f:[['Qxb2','Die Dame nimmt den Bauern b2 und greift den Springer c3 an.',{a:'b2c3r'}],['Qb1 Qxb1','Weiß bietet den Damentausch an, und Schwarz nimmt.'],
    ['Raxb1 b6','Der Turm greift den Bauern b7 an. Er geht nach b6, und Schwarz hat einen Bauern mehr.',{a:'b1b7r'}]],
   b:[['Rb1','Besser als 8. 0-0 ist für Weiß 8. Tb1. Der Turm deckt den Bauern b2.',{a:'b1b2'}],['Qd8 O-O','Die Dame geht zurück. Jetzt rochiert Weiß.'],
    ['Bb4','Der Läufer greift den Springer c3 an.',{a:'b4c3r'}]]}]],
 frei:[['Nf3 e6 Be2 c5 Be3 Qb6','Nc3','Hier darf Weiß b2 anbieten. Für den Bauern bekommt Weiß Entwicklung.',{
   f:[['Nc6 O-O','Schwarz entwickelt den Springer. Weiß rochiert und lässt b2 stehen.'],['Qxb2 Qe1','Die Dame nimmt. Die weiße Dame deckt den Springer c3.',{a:'e1c3'}],
    ['cxd4 Bxd4','Schwarz tauscht im Zentrum, und der Läufer schlägt zurück.']]}],
  ['Nf3 e6 Be2 c5 O-O Nc6 c3 cxd4 cxd4 Qb6','Nc3','Der Läufer bleibt auf c1 und deckt b2. So ist es richtig.',{
   f:[['Bg4 Na4','Der Läufer greift den Springer f3 an. Der Springer greift die Dame an.',{a:'g4f3r a4b6r'}],['Qc7 a3','Die Dame weicht aus. Der Bauer a3 nimmt dem Springer c6 das Feld b4.',{a:'a3b4'}],
    ['a6 b4','Beide Seiten machen Platz am Damenflügel. Weiß hat Raum und deckt alles.']]}]]},
{id:'diagonale',wer:'b',titel:'Das Schach auf h4',nach:0,
 muster:'Sind der f-Bauer und der g-Bauer weg, ist die Diagonale von h4 nach e1 offen. Dann gibt die Dame Schach.',
 strafe:'Die Dame gibt auf h4 Schach. Der weiße König muss laufen und darf nicht mehr rochieren.',
 orte:[['f4 e6','g4','Nach f4 darf Weiß den g-Bauern nicht mehr ziehen. Der Springer nach f3 bewacht h4.',{
   f:[['Qh4+','Die Dame gibt auf h4 Schach.',{a:'h4e1r'}],['Kd2','Der König geht nach d2. Rochieren kann er nicht mehr.'],['Be4','Der Läufer greift den Turm h1 an.',{a:'e4h1r'}],
    ['Qe1 Qxe1+','Weiß bietet den Damentausch an, und Schwarz nimmt mit Schach.'],['Kxe1 Bxh1','Der König schlägt zurück, und der Läufer nimmt den Turm h1.']],
   b:[['Nf3','Besser als 5. g4 ist für Weiß 5. Sf3. Der Springer bewacht das Feld h4.',{a:'f3h4'}],['c5 Be3','Schwarz greift das Zentrum an. Weiß deckt d4 mit dem Läufer.',{a:'c5d4'}],
    ['Qb6','Die Dame drückt auf b2 und d4.',{a:'b6b2 b6d4'}]]}],
  ['Nc3 e6 g4 Bg6','f4','Nach g4 darf Weiß den f-Bauern nicht mehr ziehen. Der Springer geht nach e2.',{
   f:[['Qh4+','Die Dame gibt auf h4 Schach.',{a:'h4e1r'}],['Kd2','Der König geht nach d2 und kann nicht mehr rochieren.'],
    ['h5 f5','Schwarz greift den Bauern g4 an. Weiß stößt mit f5 gegen den Läufer.',{a:'h5g4r f5g6r'}],['exf5 gxf5','Schwarz schlägt auf f5, Weiß nimmt zurück.'],
    ['Qxd4+','Die Dame schlägt den Bauern d4 mit Schach. Der weiße König steht offen.']],
   b:[['Nge2','Besser als 6. f4 ist für Weiß 6. Sge2. Der Bauer f2 bleibt stehen und hält die Diagonale zu.'],['c5 h4','Schwarz greift das Zentrum an. Weiß droht h5 gegen den Läufer.',{a:'c5d4 h4h5r'}],
    ['h5 Nf4','Schwarz hält den h-Bauern auf. Der Springer greift den Läufer g6 und den Bauern h5 an.',{a:'f4g6r f4h5r'}]]}]],
 frei:[['Nc3 e6','g4','Der f-Bauer steht noch auf f2. Das Schach auf h4 geht hier nicht.',{
   f:[['Bg6 Nge2','Der Läufer weicht nach g6 aus. Weiß entwickelt den Springer.'],['c5 h4','Schwarz greift das Zentrum an. Weiß droht h5.',{a:'c5d4 h4h5r'}],
    ['h5','Schwarz hält den h-Bauern auf, und der Läufer behält sein Feld.']]}],
  ['f4 e6','Nf3','Der Springer f3 bewacht das Feld, auf dem die Dame Schach geben würde. Alles in Ordnung für Weiß.',{
   f:[['c5 Be3','Schwarz greift das Zentrum an. Der Läufer deckt d4.',{a:'c5d4'}],['Qb6 dxc5','Die Dame drückt auf b2. Weiß schlägt auf c5.',{a:'b6b2'}],
    ['Bxc5 Bxc5 Qxc5','Die Läufer werden getauscht. Das Spiel ist ausgeglichen.']]}]]},
{id:'zuweit',wer:'b',titel:'Der Sturm geht zu weit',nach:0,erklaert:{folge:['zeig-caro-vorstoss','film-c-h4','film-c-bajonett']},
 muster:'Jeder Bauer im Sturm braucht einen Helfer. Zähl nach: Wer deckt g4, wer deckt h5?',
 strafe:'Der Sturm hat eine Lücke. Schwarz schlägt zu und steht besser.',
 orte:[['h4 h5','g4','Der Bauer auf h5 bewacht g4 schon. Weiß tauscht besser die Läufer.',{
   f:[['hxg4','Schwarz schlägt auf g4 und hat einen Bauern mehr.'],['Be2 Qd7','Der Läufer greift den Bauern g4 an. Die Dame stellt sich hinter den Läufer f5, der den Bauern deckt.',{a:'e2g4r f5g4'}],
    ['Nc3 c5','Weiß entwickelt den Springer. '+HEBEL,{a:'c5d4'}]],
   b:[['Bd3','Besser als 5. g4 ist für Weiß 5. Ld3. Weiß bietet den Läufertausch an.'],['Bxd3 Qxd3','Die Läufer werden getauscht.'],
    ['Qa5+ Nd2','Die Dame gibt Schach, und der Springer stellt sich dazwischen.',{a:'a5e1r'}]]}],
  ['Nf3 e6 h4 c5','g4','Der Springer f3 versperrt der Dame den Weg nach g4. Der Läufer nimmt den Bauern.',{
   f:[['Bxg4','Der Läufer nimmt den Bauern g4. Die Dame d1 kann nicht zurückschlagen, der Springer f3 steht im Weg.',{a:'d1g4'}],['c3 Nc6','Weiß stützt d4. Der Springer greift d4 an.',{a:'c6d4'}],
    ['Nbd2 Qc7','Weiß entwickelt den Springer. Die Dame greift den Bauern e5 an.',{a:'c7e5'}]],
   b:[['Bb5+','Besser als 6. g4 ist für Weiß 6. Lb5+. Der Läufer gibt Schach.',{a:'b5e8r'}],['Nd7 Be3','Der Springer stellt sich dazwischen. Weiß deckt d4 mit dem Läufer.'],
    ['c4 h5','Schwarz schließt mit c4 die Mitte. Weiß gewinnt mit h5 Raum am Königsflügel.']]}],
  ['Bd3 e6','g4','Der Läufer d3 steht angegriffen da. Weiß schlägt besser zuerst auf f5.',{
   f:[['Bxd3','Der Läufer tauscht sich gegen den Läufer d3.'],['cxd3 h5','Weiß schlägt mit dem Bauern zurück. Schwarz greift sofort den Bauern g4 an.',{a:'h5g4r'}],
    ['gxh5 Nh6','Weiß schlägt auf h5. Der Springer will nach f5, und die weißen Bauern sind zerrissen.',{a:'h6f5'}]],
   b:[['Bxf5','Besser als 5. g4 ist für Weiß 5. Lxf5. Weiß tauscht die Läufer.'],['exf5 Nd2','Schwarz schlägt mit dem e-Bauern zurück. Weiß entwickelt den Springer.'],
    ['Na6 Ne2','Beide Seiten bringen die Springer heraus.']]}],
  ['Nc3 e6 g4 Bg6 Nge2 c5 h4 h5','gxh5','Weiß verstärkt besser mit dem Springer nach f4. Das Schlagen auf h5 hilft nur dem Läufer.',{
   f:[['Bxh5','Der Läufer schlägt zurück und greift den Springer e2 an.',{a:'h5e2r'}],['Bg5 Qa5','Weiß entwickelt den Läufer. Die Dame fesselt den Springer c3.',{a:'a5c3r c3e1'}],
    ['Qd2 Nc6','Die Dame deckt den Springer c3. Schwarz entwickelt sich und greift d4 an.',{a:'d2c3 c6d4'}]],
   b:[['Nf4','Besser als 8. gxh5 ist für Weiß 8. Sf4. Der Springer greift den Läufer g6 und den Bauern h5 an.',{a:'f4g6r f4h5r'}],['Bh7 Nxh5','Der Läufer weicht aus. Der Springer nimmt den Bauern h5.'],
    ['Nc6 dxc5','Schwarz entwickelt sich. Weiß schlägt auf c5.']]}]],
 frei:[['Nc3 e6 g4 Bg6 Nge2 c5 h4 h5','Nf4','Der Springer greift den Läufer g6 und den Bauern h5 an. Das ist der richtige Weg.',{
   f:[['Bh7 Nxh5','Der Läufer weicht nach h7 aus. Der Springer nimmt den Bauern h5.'],['Nc6 dxc5','Schwarz entwickelt den Springer. Weiß schlägt auf c5.'],
    ['Bxc5','Der Läufer schlägt zurück und zielt auf f2.',{a:'c5f2'}]]}],
  ['Nc3 e6 g4 Bg6','Nge2','Der Springer hilft den Bauern und lässt die Diagonale zu.',{
   f:[['c5 h4','Schwarz greift das Zentrum an. Weiß droht h5.',{a:'c5d4 h4h5r'}],['h5 Nf4','Schwarz hält den Bauern auf. Der Springer greift den Läufer g6 und den Bauern h5 an.',{a:'f4g6r f4h5r'}],
    ['Bh7 Nxh5','Der Läufer weicht aus, und der Springer nimmt den Bauern h5.']]}]]},
{id:'verpufft',wer:'b',titel:'Der Stoß e6 verpufft',nach:0,erklaert:{folge:['kap-vorstoss-e6']},
 muster:'Der Stoß nach e6 wirkt nur, wenn dort der f-Bauer schlagen muss. Kann der Läufer nehmen, ist es ein Geschenk.',
 strafe:'Hier muss Schwarz nicht mit dem f-Bauern schlagen. Der Stoß hat kein Ziel, und Weiß verliert Material.',
 orte:[['Be2 Nd7','e6','Der Läufer f5 kann auf e6 schlagen. Weiß entwickelt besser den Springer nach f3.',{
   f:[['Bxe6','Der Läufer schlägt auf e6. Der Bauer f7 bleibt stehen.'],['Bd3 Ngf6','Weiß entwickelt den Läufer. Schwarz bringt den zweiten Springer heraus.'],
    ['h3 Ne4','Weiß nimmt dem Läufer das Feld g4. Der Springer steht auf e4 stark, und Weiß hat einen Bauern weniger.',{a:'h3g4'}]],
   b:[['Nf3','Besser als 5. e6 ist für Weiß 5. Sf3. Der Springer entwickelt sich.'],['e6 O-O','Schwarz schließt die Kette, und der Stoß ist weg. Weiß rochiert.'],['Ne7 Nbd2','Beide Seiten entwickeln sich weiter.']]}],
  ['f4 h6 Nf3 Nd7','e6','Der Läufer nimmt auf e6. Der Stoß kommt einen Zug zu früh.',{
   f:[['Bxe6','Der Läufer schlägt auf e6. Schwarz hat einen Bauern mehr.'],['Bd3 g6','Der Läufer d3 zielt auf g6. Schwarz stellt einen Bauern davor.',{a:'d3g6r'}],
    ['Ne5 h5','Der Springer springt nach e5. Schwarz nimmt Weiß mit h5 das Feld g4.',{a:'h5g4'}]],
   b:[['Nh4','Besser als 6. e6 ist für Weiß 6. Sh4. Der Springer greift den Läufer f5 an.',{a:'h4f5r'}],['g6 Be2','Schwarz deckt den Läufer f5 mit dem Bauern g6. Weiß entwickelt den Läufer.'],
    ['e6 Nxf5','Jetzt schließt Schwarz die Kette. Der Springer tauscht sich gegen den Läufer f5.'],['gxf5','Schwarz schlägt zurück. Weiß hat das Läuferpaar.']]}],
  ['Bd3 Bxd3','e6','Zuerst schlägt die Dame auf d3 zurück. Sonst zieht der schwarze Läufer davon und behält die Figur.',{
   f:[['Bg6','Der Läufer zieht davon. Weiß hat eine Figur weniger.'],['Nf3 Qc8','Weiß entwickelt den Springer. Die Dame greift den Bauern e6 an.',{a:'c8e6'}],
    ['exf7+ Bxf7','Der Bauer schlägt auf f7 mit Schach, und der Läufer schlägt zurück. Schwarz hat eine Figur mehr.']],
   b:[['Qxd3','Besser als 5. e6 ist für Weiß 5. Dxd3. Die Dame schlägt zurück, und die Läufer sind getauscht.'],['e6 c3','Schwarz schließt die Kette. Weiß stützt d4.'],
    ['c5 Ne2',HEBEL+' Der Springer entwickelt sich.',{a:'c5d4'}]]}],
  ['Nf3 h6 Bd3 Bxd3','e6','Zuerst schlägt die Dame auf d3. Erst danach wird e6 gefährlich.',{
   f:[['Bh7','Der Läufer zieht nach h7 und behält die Figur.'],['exf7+ Kxf7','Der Bauer schlägt auf f7 mit Schach. Der König nimmt ihn.'],['Ne5+ Ke8','Der Springer gibt Schach, und der König geht zurück.'],
    ['Qh5+ g6','Die Dame gibt Schach, und der Bauer stellt sich dazwischen. Weiß hat Angriff, aber eine Figur weniger.']],
   b:[['Qxd3','Besser als 6. e6 ist für Weiß 6. Dxd3. Die Dame schlägt zurück.'],['e6 c4','Schwarz schließt die Kette. Weiß greift das Zentrum an.'],['dxc4 Qxc4','Schwarz nimmt auf c4, und die Dame schlägt zurück.']]}]],
 frei:[['Nf3 h6 Be2 Bh7','e6','Der Läufer steht auf h7 und kann nicht auf e6 schlagen. Hier wirkt der Stoß.',{
   f:[['fxe6 Ne5','Schwarz schlägt mit dem f-Bauern. Der Springer kommt nach e5 und zielt auf g6.',{a:'e5g6r'}],['Nf6 Bh5+','Schwarz entwickelt den Springer. Der Läufer gibt auf h5 Schach.',{a:'h5e8r'}],
    ['g6 Nxg6','Der Bauer stellt sich dazwischen. Der Springer schlägt auf g6 und greift den Turm h8 an.',{a:'g6h8r'}]]}],
  ['Bd3 Bg6 Bxg6 hxg6','e6','Der Läufer ist getauscht. Jetzt trifft der Stoß die schwachen Felder.',{
   f:[['Nh6','Der Springer deckt f7.',{a:'h6f7'}],['Qf3','Die Dame zielt auf f7.',{a:'f3f7r'}],
    ['f6 Qh3','Schwarz schließt die f-Linie. Die Dame greift den Springer h6 an, und der Bauer e6 steht wie ein Keil in der schwarzen Stellung.',{a:'h3h6r'}]]}]]},
{id:'fessel',wer:'b',titel:'Der Läufer springt nach vorn',nach:0,
 muster:'Stehen Springer c3 und die Dame auf einer Diagonale, wartet der Läufer auf b4. Und ein ungedeckter Läufer auf d3 lädt zum Schlagen ein.',
 strafe:'Der Läufer trifft eine Figur, die sich nicht wehren kann. Weiß verliert Material.',
 orte:[['Nf3 e6 Be2 c5 Be3 Qb6 Nc3 c4 b3 Qa5','Qd2','Weiß stellt besser den Läufer nach d2. Dann ist der Springer gedeckt.',{
   f:[['Bb4','Der Läufer fesselt den Springer c3 an die Dame d2. Schlägt er auf c3, verliert Weiß die Dame.',{a:'b4c3r c3d2'}],['Qc1','Die Dame geht aus der Fesselung.'],
    ['Bxc3+ Bd2','Der Läufer schlägt den Springer mit Schach. Der Läufer e3 stellt sich dazwischen.'],['Bxd2+ Qxd2','Die Läufer werden getauscht. Weiß hat einen Springer weniger.']],
   b:[['Bd2','Besser als 9. Dd2 ist für Weiß 9. Ld2. Der Läufer deckt den Springer c3.',{a:'d2c3'}],...FESSEL]}],
  ['h4 h5 c4 dxc4 Bxc4 e6 Nc3 Nd7','Bd3','Nach dem Tausch auf d3 hängt der Bauer e5. Weiß entwickelt besser weiter.',{
   f:[['Bxd3','Schwarz tauscht auf d3.'],['Bg5 Be7','Weiß bringt erst den Läufer heraus. Der Läufer e7 bietet den Tausch an.'],
    ['Qxd3 Nxe5','Die Dame schlägt zurück. Der Springer nimmt den Bauern e5 und greift die Dame an.',{a:'e5d3r'}]],
   b:[['Nf3','Besser als 8. Ld3 ist für Weiß 8. Sf3. Der Springer deckt den Bauern e5.',{a:'f3e5'}],['Bg4 Bg5','Der Läufer fesselt den Springer f3 an die Dame. Weiß entwickelt den Läufer.',{a:'g4f3r f3d1'}],
    ['Be7 Be2','Schwarz bietet den Läufertausch an. Weiß löst die Fesselung.']]}]],
 frei:[['Nf3 e6 Be2 c5 Be3 Qb6 Nc3 c4 b3 Qa5','Bd2','Der Läufer deckt den Springer c3. Die Dame bleibt aus der Fesselung.',{f:FESSEL}]]}];
// Hauptwege zum Selbstspielen: Zug oder [Zug, Text]
const theorie=[
{id:'t-b2',titel:'Die Dame nimmt auf b2',kurz:'Hauptweg mit Le2 und Le3, 17 Züge',z:['Nf3',['e6','Der Läufer steht draußen. Jetzt darf die Kette zugehen.'],'Be2',['c5','Der Hebel. Er greift den Bauern d4 an.'],'Be3',['Qb6','Die Dame greift b2 an, denn der Läufer hat c1 verlassen.'],'Nc3',['Nc6','Erst entwickeln. Der Springer greift d4 an.'],['O-O','Weiß bietet den Bauern b2 an.'],['Qxb2','Hier darf die Dame nehmen.'],['Qe1','Die Dame deckt den Springer c3. Als Nächstes will der Turm nach b1.'],['cxd4','Jetzt wird im Zentrum abgetauscht. Das nimmt dem Angriff die Kraft.'],'Bxd4','Nxd4','Nxd4',['Bb4','Der Läufer fesselt den Springer c3 an die Dame.'],'Rb1',['Bxc3','Die schwarze Dame hängt, aber die weiße auch.'],'Rxb2','Bxe1','Rxe1',['b6','Der Bauer ist gedeckt. Schwarz hat einen Bauern mehr.'],'h4',['h5','Wie immer: Auf h4 kommt h5. Der Läufer behält sein Feld g6.'],'Nxf5','exf5','c4',['Ne7','Der letzte Springer kommt ins Spiel und deckt d5 und f5.']]},
{id:'t-e7',titel:'Der Springer geht nach e7',kurz:'Ruhiger Weg ohne Abenteuer auf b2',z:['Nf3','e6','Be2','c5','Be3',['cxd4','Der ruhige Weg: zuerst tauschen.'],'Nxd4',['Ne7','Der wichtigste Zug. Der Springer deckt den Läufer f5.'],'O-O',['Nbc6','Der zweite Springer greift den Springer d4 an.'],'Bb5',['a6','Schwarz fragt den Läufer, was er will.'],'Bxc6+',['bxc6','Jetzt stehen c6 und d5 fest im Zentrum.'],'c4',['Qd7','Die Dame deckt c6 und macht den Weg für den Turm frei.'],'Nc3',['dxc4','Schwarz nimmt. Damit wird das Feld d5 frei.'],'Na4',['Nd5','Der Springer steht im Zentrum. Kein weißer Bauer kann ihn dort vertreiben.']]},
{id:'t-doppel',titel:'Weiß rochiert: der Springer nach f5',kurz:'Tausch auf d4, dann Druck und Doppelbauer',z:['Nf3','e6','Be2','c5','O-O',['Nc6','Der Springer greift d4 noch einmal an.'],'c3',['cxd4','Erst tauschen. Jetzt kann Weiß nicht mehr auf c5 schlagen.'],'cxd4',['Nge7','Der Springer will nach f5. Dort greift er d4 an.'],'Nc3',['Bg4','Der Läufer macht das Feld f5 frei und greift den Verteidiger von d4 an.'],'Be3',['Nf5','Der Springer greift e3 und d4 an.'],'h3',['Bxf3','Zuerst verschwindet der Verteidiger von d4.'],'Bxf3',['Nxe3','Der Läufer e3 war die Stütze der Kette. Weiß bekommt einen Doppelbauern.'],'fxe3','Be7','Rc1',['O-O','Der König ist sicher. Der Doppelbauer auf der e-Linie bleibt das Ziel.'],'Bg4',['Qb6','Die Dame greift b2 an und schaut auf d4.']]},
{id:'t-h4-d3',titel:'Auf h4 kommt h5, dann tauschen die Läufer',kurz:'Erst h5, dann Dame b6 und c5',z:['h4',['h5','Auf h4 sofort h5. Der Läufer behält seinen Platz.'],'Bd3',['Bxd3','Tauschen ist gut. Weiß hat mehr Raum.'],'Qxd3',['e6','Jetzt ist die Kette sicher.'],'Bg5',['Qb6','Der Läufer hat c1 verlassen. Die Dame greift b2 und d4 an.'],'Nd2',['c5','Der Hebel gegen d4.'],'c4',['Qxb2','Die Dame nimmt. Weiß hat dafür Entwicklung.'],'Rb1',['Qxd4','Noch ein Bauer, und Schwarz bietet den Damentausch an.'],'Qxd4','cxd4','Rxb7',['f6','Der Bauer greift den Läufer und den Bauern e5 an.']]},
{id:'t-h4-c4',titel:'Auf h4 kommt h5, dann greift Weiß mit c4 an',kurz:'Das Feld d5 gehört dem Springer',z:['h4','h5',['c4','Weiß greift das Zentrum an.'],['e6','Der Bauer h5 bewacht g4. Darum geht jetzt e6.'],'Nc3',['dxc4','Schwarz nimmt. So wird d5 ein Feld für die eigenen Springer.'],'Bxc4',['Nd7','Der Springer will über b6 nach d5.'],'Nge2',['Be7','Der Läufer greift den Bauern h4 an.'],'Ng3',['Bg6','Der Läufer weicht aus und deckt den Bauern h5.']]},
{id:'t-d3',titel:'Läufer d3: Damentausch auf a6',kurz:'Das ruhige Endspiel ohne Damen',z:['Bd3',['Bxd3','Einfach tauschen.'],'Qxd3','e6','Nf3',['Qa5+','Ein Schach mit Plan.'],'Bd2',['Qa6','Die Dame bietet den Tausch an. Weiß hat Raum, darum hilft jeder Tausch.'],'Qxa6','Nxa6','O-O',['c5','Auch ohne Damen bleibt der Hebel derselbe.'],'c3',['Ne7','Der Springer will nach f5.'],'Be3',['Nf5','Der Springer greift e3 und d4 an.']]},
{id:'t-bajonett',titel:'Der Bajonett-Angriff',kurz:'Sc3 und g4: Gegenschlag im Zentrum',z:['Nc3','e6','g4',['Bg6','Das einzige gute Feld.'],'Nge2',['c5','Gegen den Sturm am Flügel hilft der Schlag im Zentrum.'],'h4',['h5','Wieder derselbe Zug gegen h4.'],'Nf4',['Bh7','Der Läufer bleibt am Leben. Den Bauern h5 gibt Schwarz dafür her.'],'Nxh5',['Nc6','Entwicklung zählt jetzt mehr als der Bauer.'],'dxc5',['Bxc5','Der Läufer schaut nach f2.'],'Bg5',['Qb6','Dame und Läufer stehen hintereinander und zielen auf f2. Die Dame greift auch b2 an.'],'Qd2',['Qxb2','Der Läufer hat c1 verlassen. Die Dame nimmt.'],'Rb1',['Qxc2','Die Dame bietet den Tausch an.'],'Qxc2','Bxc2','Rc1',['d4','Der Gegenangriff. Der Läufer c2 hängt, aber der Springer c3 auch.']]},
{id:'t-c4',titel:'Gegen Sc3 und Le3 geht der Bauer nach c4',kurz:'Die Mitte schließen, am Damenflügel spielen',z:['Nc3','e6','Nf3',['c5','Der Hebel, wie immer nach e6.'],'Be3',['c4','Hier schließt Schwarz die Mitte. Weiß kann nicht mehr auf c5 schlagen.'],'Ne2',['Nc6','Der Springer entwickelt sich und greift d4 an.'],'Ng3',['Bg6','Der Läufer weicht aus und bleibt aktiv.'],'c3',['b5','Jetzt gehört der Damenflügel Schwarz. Der Plan heißt b4.'],'h4',['h6','Der Läufer bekommt das Feld h7.']]},
{id:'t-f4',titel:'Gegen f4 holt sich die Dame den Bauern b2',kurz:'Früher Druck, dann der Schlag',z:[['f4','Weiß stützt e5. Dafür wird der eigene König luftig.'],'e6','Nf3','c5','c3','Nc6','Be2',['Qb6','Die Dame drückt auf b2.'],'O-O','cxd4','cxd4',['Bg4','Der Läufer greift den Verteidiger von d4 an.'],'Be3',['Qxb2','Der Läufer hat c1 verlassen. Die Dame nimmt.'],'Nbd2',['Bf5','Der Läufer nimmt Weiß das Feld b1.']]}];
// Prüfstellungen: aus eigener Kraft halten oder ausbauen. min = so viel (Bauern-Hundertstel, aus deiner Sicht) muss bleiben
const pruef=[
{id:'p-doppel',art:'mittel',titel:'Druck auf den Doppelbauern',side:'b',weg:'Nf3 e6 Be2 c5 O-O Nc6 c3 cxd4 cxd4 Nge7 Nc3 Bg4 Be3 Nf5 h3 Bxf3 Bxf3 Nxe3 fxe3 Be7 Rc1 O-O',zuege:8,min:-70,beide:1,text:'Weiß hat Doppelbauern auf der e-Linie. Spiel ruhig weiter und halte die Stellung.',tipps:['Ziele sind b2 und e3. Die Türme gehören auf die c-Linie.','Mit f6 kannst du den Bauern e5 angreifen.']},
{id:'p-c4',art:'mittel',titel:'Angriff am Damenflügel',side:'b',weg:'Nc3 e6 Nf3 c5 Be3 c4 Ne2 Nc6 Ng3 Bg6 c3 b5 h4 h6',zuege:8,min:-90,beide:1,text:'Die Mitte ist geschlossen. Schwarz spielt am Damenflügel, Weiß am Königsflügel.',tipps:['Der Plan am Damenflügel heißt a5 und b4.','Achte auf den Läufer g6. Er braucht immer ein Rückzugsfeld.']},
{id:'p-mehrbauer',art:'end',titel:'Mehrbauer sicher verwerten',side:'b',weg:'Nf3 e6 Be2 c5 O-O Nc6 c3 cxd4 cxd4 Qb6 Bg5 Qxb2 Qd2 Qxd2 Nbxd2',zuege:10,min:90,text:'Die Falle auf b2 hat geklappt, die Damen sind weg. Behalte den Mehrbauern und entwickle dich.',tipps:['Erst alle Figuren entwickeln, dann tauschen.','Tausche Figuren, nicht Bauern.']},
{id:'p-ohnedamen',art:'end',titel:'Das Endspiel ohne Damen',side:'b',weg:'Bd3 Bxd3 Qxd3 e6 Nf3 Qa5+ Bd2 Qa6 Qxa6 Nxa6 O-O c5 c3 Ne7 Be3 Nf5',zuege:10,min:-70,beide:1,text:'Ausgeglichen, und die Damen sind weg. Der Springer f5 drückt auf e3 und d4.',tipps:['Der König darf im Zentrum bleiben, etwa auf d7.','Ein Turm auf der c-Linie macht Druck.']},
{id:'p-turm',art:'end',titel:'Turmendspiel mit Mehrbauer',side:'b',fen:'8/1p3pk1/p3p1p1/3pP2p/3P3P/2r2P2/P4KP1/1R6 b - - 0 1',zuege:12,min:250,text:'Dein Turm steht aktiv, und du hast einen Bauern mehr. Der Bauer b7 ist angegriffen.',tipps:['Ein Schach auf der zweiten Reihe drängt den König zurück.','Gegenangriff ist besser als stille Deckung.']},
{id:'p-festung',art:'end',titel:'Springer gegen Läufer: die Festung',side:'b',fen:'8/pp1kn3/4p1p1/3pP2p/3P1P1P/4BKP1/PP6/8 b - - 0 1',zuege:12,min:-60,beide:1,text:'Alle weißen Bauern am Königsflügel stehen fest. Halte die Stellung mit König und Springer.',tipps:['Der Springer gehört nach f5. Dort greift er d4 und g3 an.','Tausche den Springer nur, wenn das Bauernendspiel hält.']},
{id:'p-bauern',art:'end',titel:'Bauernendspiel: Raum gewinnt',side:'w',fen:'8/pp2k1pp/4p3/3pP3/3P1K2/8/PP3PPP/8 w - - 0 1',zuege:14,min:250,text:'Spiel hier Weiß. Der Bauer e5 nimmt dem schwarzen König die Felder. Merk dir für Schwarz: In dieser Struktur nicht alle Figuren tauschen.',tipps:['Der König geht nach g5 und danach die Bauern vor.','Rück die Bauern am Königsflügel gemeinsam vor.']}];
const partien=[
{id:'m-shirov',titel:'Shirov gegen Karpov, 1994',kurz:'Hauptweg: Schwarz erobert die c-Linie',side:'b',ab:9,intro:'Karpov hatte Schwarz. Er tauscht auf d4 und übernimmt dann Schritt für Schritt die c-Linie.',ende:'Der Läufer auf d1 ist gefallen, Schwarz behält eine Figur mehr. Der Weg dorthin war einfach: tauschen, c-Linie besetzen, Figuren verbessern.',
 z:'Nf3 e6 Be2 c5 O-O Nc6 c3 cxd4 cxd4 Nge7 a3 Nc8 Nbd2 Be7 b3 a5 Bb2 N8a7 Re1 O-O Nf1 Rc8 Ng3 Bg6 Qd2 Qb6 Bd1 Rc7 h4 h6 Re2 Rfc8 Qf4 Nb8 Re3 Nb5 Ne2 Nd7 Nh2 Rc6 Ng4 Qd8 Rh3 Qf8 a4 Na3 Bxa3 Bxa3 Rg3 h5 Ne3 Bb2 Ra2 Bc1 Qg5 Qb4 Nf4 Bxe3 fxe3 Rc1 Nxg6 Rxd1+'},
{id:'m-esipenko',titel:'Esipenko gegen Karjakin, 2021',kurz:'Ein Bauernzug, und der Springer hängt',side:'b',ab:7,intro:'Eine kurze Partie. Warte auf den Moment, in dem Weiß eine Deckung aufgibt.',ende:'Der Bauer von c2 hatte den Springer b3 gedeckt. Nach c3 war er schutzlos, und Weiß gab auf. Frag nach jedem Bauernzug: Was deckt er jetzt nicht mehr?',
 z:'Nd2 e6 Nb3 Ne7 Nf3 Nd7 Be2 Nc8 O-O Be7 Bd3 Bxd3 Qxd3 O-O Be3 a5 a4 Qb6 c3 Qxb3'},
{id:'m-giri',titel:'Giri gegen Carlsen, 2016',kurz:'Der Hebel f6 und das bessere Endspiel',side:'b',ab:7,intro:'Carlsen hatte Schwarz. Er greift den Bauern e5 mit dem f-Bauern an.',ende:'Der Bauer e5 ist gefallen, und der Springer sitzt fest auf d3. Hier gab Weiß auf.',
 z:'Nf3 e6 Be2 Bb4+ c3 Ba5 O-O Nd7 a4 Bc7 Nbd2 f6 Re1 Nh6 Nf1 fxe5 dxe5 O-O Bxh6 gxh6 Qd4 Be4 Ng3 c5 Qe3 Bxf3 Bxf3 Qg5 Qxg5+ hxg5 Bg4 Rae8 Re2 Nxe5 Bh5 Rd8 Rd1 c4 Nf1 Nd3'},
{id:'m-carlsen',titel:'Carlsen gegen Harikrishna, 2020',kurz:'Mit Weiß: der stille Zug mit dem Turm',side:'w',ab:10,intro:'Jetzt sitzt du auf der weißen Seite. Lange ist alles ausgeglichen. Dann greift Schwarz einen Läufer an und vergisst die eigene Dame.',ende:'Der Turm nach f1 griff die Dame auf f8 an. Danach hatte Weiß Dame und Läufer gegen Turm, Läufer und Springer. Schau bei offener Linie immer, wer am anderen Ende steht.',
 z:'Nf3 e6 Be2 c5 O-O Nc6 c3 cxd4 Nxd4 Nge7 Nxf5 Nxf5 Bd3 g6 Qe2 Bg7 f4 O-O Nd2 f6 exf6 Qxf6 Nf3 Rae8 Bb5 Qd8 Bd2 Nd6 Bd3 e5 fxe5 Nxe5 Nxe5 Rxe5 Rxf8+ Qxf8 Qg4 Ne4 Be3 Nc5 Rf1 Rxe3 Rxf8+'}];
const S='e4 c6 d4 d5 e5 Bf5 ',G='Caro-Kann (Schwarz)';
// Eigene Folgen des Kapitels (Format wie folgen.js); weitere kommen über tools/kapitel-folgen.mjs aus den Drehbüchern
const folgen=[
{id:'kap-vorstoss-e6',gruppe:G,side:'b',titel:'Der Stoß nach e6',kurz:'Wann er gewinnt und wann er verpufft',teile:[
 {k:'Die Gefahr',s:S+'Nf3 h6',z:['Schwarz hat h6 gespielt, der Bauer e7 steht noch zu Hause.',
  ['Be2 Bh7','Der Läufer geht vorsorglich nach h7. Das sieht vernünftig aus.',{m:'?'}],
  ['e6','Weiß opfert den Bauern. Nimmt Schwarz, ist die Stellung aufgerissen.',{m:'!',a:'e6f7r'}],
  ['fxe6 Ne5','Der Springer steht stark auf e5, und das Feld g6 ist schwach. Schwarz entwickelt sich nur noch mühsam.',{a:'e5g6r'}]]},
 {k:'Der schlimmste Fall',s:S+'Nf3 h6 Bd3 Bxd3 Qxd3',z:['Hier steht die weiße Dame auf d3 und schaut nach g6.',
  ['Nd7','Schwarz entwickelt einen Springer und übersieht den Stoß.',{m:'??',a:'d3g6r'}],
  ['e6 fxe6?','Wer hier nimmt, verliert sofort.'],
  ['Qg6#','Matt auf g6.',{m:'!'}]]},
 {k:'Wann der Stoß verpufft',s:S+'Be2 Nd7',z:['Jetzt der Zwilling. Weiß stößt auch hier.',
  ['e6','Aber der Läufer steht noch auf f5.',{m:'??',a:'f5e6'}],
  ['Bxe6','Er nimmt einfach auf e6. Der f-Bauer bleibt stehen, und Schwarz hat einen Bauern mehr.',{m:'!'}]]},
 {k:'Merksatz',s:S+'Nf3 e6',z:['Spiel e6 früh, dann gibt es den Stoß nicht. Stößt Weiß doch, frag zuerst: Kann mein Läufer nehmen?']}]},
{id:'kap-vorstoss-b2',gruppe:G,side:'b',titel:'Der Bauer b2: Gift oder Geschenk?',kurz:'Drei Fragen vor dem Schlag',teile:[
 {k:'Das Geschenk',s:S+'Nf3 e6',z:['Weiß möchte den Läufer schnell entwickeln.',
  ['Be3 Qb6','Der Läufer hat c1 verlassen. Sofort greift die Dame b2 an.',{a:'b6b2'}],
  ['Nc3','Weiß lässt den Bauern stehen. Hier ist das ein schwerer Fehler.',{m:'??'}],
  ['Qxb2','Die Dame nimmt und greift gleich den Springer c3 an. Niemand kann sie fangen.',{m:'!',a:'b2c3'}]]},
 {k:'Das Gift',s:S+'h4 h5 Bg5 Qb6 Bd3',z:['Wieder ist c1 leer, wieder lockt b2. Halt kurz an. Was hängt?',
  ['Qxb2','Schwarz nimmt den Bauern.',{m:'??',a:'d3f5r'}],
  ['Bxf5','Und Weiß nimmt den Läufer.',{m:'!'}],
  ['Qxa1 e6','Die Dame holt noch den Turm, aber Weiß bricht mit e6 durch und steht klar besser.']]},
 {k:'Hier darfst du nehmen',s:S+'Nf3 e6 Be2 c5 Be3 Qb6 Nc3 Nc6 O-O',z:['In dieser Stellung hängt nichts, und die Dame kommt wieder heraus.',
  ['Qxb2','Also nimm. Es ist sogar der beste Zug.'],
  ['Qe1 cxd4 Bxd4 Nxd4 Nxd4 Bb4','Danach wird abgetauscht. Der Läufer fesselt den Springer c3, und der Mehrbauer bleibt.',{a:'b4c3 c3e1'}]]},
 {k:'Merksatz',s:S+'Nf3 e6 Be3 Qb6',z:['Drei Fragen vor dem Schlag auf b2. Hängt etwas anderes? Wer deckt b2? Kommt die Dame wieder heraus?']}]}];
const stationen=[
{id:'s1',titel:'Rette den Läufer',kurz:'h4, g4 und die Jagd auf f5',folgen:['zeig-caro-vorstoss','film-c-h4'],fallen:['jagd','zuweit'],theorie:['t-h4-d3','t-h4-c4']},
{id:'s2',titel:'Der Stoß nach e6',kurz:'Wann er gewinnt, wann er verpufft',folgen:['kap-vorstoss-e6','film-c-ld3tausch'],fallen:['stoss','verpufft'],theorie:['t-d3']},
{id:'s3',titel:'Der Hebel c5',kurz:'Der richtige Moment und der Springer auf d4',folgen:['film-c-m-c5','film-c-plaene','film-c-sf5'],fallen:['zufrueh','springer'],theorie:['t-e7','t-doppel']},
{id:'s4',titel:'Der Bauer b2',kurz:'Gift oder Geschenk',folgen:['kap-vorstoss-b2','film-c-f4'],fallen:['gift','geschenk'],theorie:['t-b2','t-f4']},
{id:'s5',titel:'Scharfe Wege',kurz:'Bajonett-Angriff, Schach auf h4, Fesselung',folgen:['film-c-bajonett','film-c-c4zug'],fallen:['diagonale','fessel'],theorie:['t-bajonett','t-c4']},
{id:'s6',titel:'Mittelspiel und Endspiel',kurz:'Den Vorteil halten, gegen Stockfish',folgen:['film-c-m-sf5'],fallen:[],theorie:[],pruef:pruef.map(p=>p.id)},
{id:'s7',titel:'Musterpartien',kurz:'Zug für Zug mitraten',folgen:['film-c-p-giri'],fallen:[],theorie:[],partien:partien.map(p=>p.id)}];
const zug=x=>Array.isArray(x)?x[0]:x;
// GE.4: Einführung = Meisterkurs e-caro-kann (der einzige Caro-Kann-Kurs; seine Hauptlinie ist genau dieser Vorstoß 3.e5 Lf5) bis „Der Hebel gegen die Kette“
// (Teil 13), ohne Vertiefungen: Wer steht besser?, Die Antwort auf e4 (Idee 1…c6 und 2…d5, die drei Antworten von Weiß), Springer f7, Läufer h5, Läufer vor e6
// heraus (3.e5 Lf5, der Kern), Weiß tauscht den Läufer (Ld3 Lxd3, wie Theorie t-d3), Hebel gegen die Kette (c5 gegen d4). Teil 1, 3 und 5 (zusammen etwa zwei
// Minuten) gehören zur klassischen Variante und zum Abtausch, nicht zum Vorstoß; sie bleiben, weil der Film nur vom Anfang laufen kann (Teil 10 beginnt mit
// „Zurück zur Stellung nach deinem Bauern auf d5“) und wer Caro-Kann nicht kennt, so die Grundidee „erst der Läufer, dann e6“ und den Rest der Eröffnung sieht.
// Unter „Vertiefen“ stehen darum auch Abtausch, Lf4, Sf3 und Lc4. Dauer: sechs Minuten im Lesetempo (Kp.einfuehrung), gesprochen eher sieben, wie Göring.
// Mit „Den Bauern zurückholen“ (Teil 14) wären es gesprochen über acht Minuten, dieselbe Grenze wie bei Göring. Die Einführung endet darum mit Schwarz einen
// Bauern zurück, was Teil 13 selbst sagt („für den Moment … Du holst ihn nicht sofort zurück“); das Zurückholen ist das erste Kapitel unter „Vertiefen“.
export const KAPITEL={id:'vorstoss',gruppe:G,side:'b',titel:'Caro-Kann: der Vorstoß',name:'Caro-Kann',kurz:'Fallen erkennen und stellen, mit beiden Farben',einfuehrung:'e-caro-kann',einfuehrungBis:'Der Hebel gegen die Kette',start,fallen,theorie,pruef,partien,folgen,stationen,
 wege:()=>[...fallen.flatMap(f=>[...f.orte,...f.frei].map(o=>o[0]+' '+o[1])),...theorie.map(t=>t.z.map(zug).join(' ')),...pruef.filter(p=>p.weg).map(p=>p.weg),
  'Nf3 e6 c3 c5 dxc5 Bxc5 b4 Bb6','h4 h5 Bd3 Bxd3 Qxd3 Qa5+ Nd2 e6 Nf3 c5','Nf3 e6 c3 c5 Be2 Nc6 O-O cxd4 cxd4 Nge7'].map(w=>start+' '+w)};
