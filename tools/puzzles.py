# Lichess-Aufgaben (CC0) auswählen -> puzzles.json [[id,fen,züge,wertung,themen],...]
# Neu:      puzzles.py <puzzle.csv.zst> puzzles.json
# Ergänzen: puzzles.py <puzzle.csv.zst> puzzles.json puzzles.json  (behält jede Aufgabe mit ID und Reihenfolge, die Karten
#           hängen an der ID; setzt die Themen neu und hängt Aufgaben für dünne Mattbilder hinten an, bis MIN erreicht ist)
import zstandard,csv,io,json,random,sys,collections
random.seed(7);B=collections.defaultdict(list);N=collections.Counter()
MATE='backRankMate smotheredMate anastasiaMate arabianMate bodenMate hookMate dovetailMate doubleBishopMate operaMate pillsburysMate epauletteMate cornerMate swallowstailMate triangleMate morphysMate blindSwineMate killBoxMate vukovicMate balestraMate'.split()
keep=set('fork pin skewer discoveredAttack doubleCheck deflection attraction hangingPiece trappedPiece mateIn1 mateIn2 mateIn3 sacrifice capturingDefender intermezzo quietMove defensiveMove exposedKing kingsideAttack attackingF2F7 promotion advancedPawn zugzwang rookEndgame pawnEndgame interference xRayAttack clearance enPassant opening endgame middlegame'.split()+MATE)
MIN={t:30 for t in MATE}|{'backRankMate':150,'smotheredMate':150}
alt=json.load(open(sys.argv[3])) if len(sys.argv)>3 else None;ids={p[0]:i for i,p in enumerate(alt or [])};C=collections.defaultdict(list)
src=io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(open(sys.argv[1],'rb')))
for r in csv.DictReader(src):
    R=int(r['Rating']);th=' '.join(t for t in r['Themes'].split() if t in keep)
    if r['PuzzleId'] in ids:alt[ids[r['PuzzleId']]][4]=th;continue
    if not 900<=R<2500 or int(r['Popularity'])<93 or int(r['NbPlays'])<1500 or int(r['RatingDeviation'])>85: continue
    it=[r['PuzzleId'],r['FEN'],r['Moves'],R,th]
    if alt is not None:
        for t in set(th.split())&set(MATE):C[t].append(it)
        continue
    b=R//100;N[b]+=1
    if len(B[b])<480:B[b].append(it)
    else:
        j=random.randrange(N[b])
        if j<480:B[b][j]=it
if alt is None:o=[p for b in sorted(B) for p in B[b]];json.dump(o,open(sys.argv[2],'w'),separators=(',',':'));print(len(o),dict(N));sys.exit()
# Aufstocken: dünnstes Motiv zuerst, je Motiv reihum über die Wertungsstufen, damit jede Taktikzahl etwas findet
n=collections.Counter(t for p in alt for t in p[4].split());neu={}
for t in sorted(MATE,key=lambda t:n[t]/MIN[t]):
    S=collections.defaultdict(list)
    for it in C[t]:S[it[3]//100].append(it)
    for s in S.values():random.shuffle(s)
    while n[t]<MIN[t] and any(S.values()):
        for b in sorted(S):
            if S[b] and n[t]<MIN[t]:
                it=S[b].pop()
                if it[0] not in neu:neu[it[0]]=it;n.update(it[4].split())
o=alt+sorted(neu.values(),key=lambda p:(p[3],p[0]));json.dump(o,open(sys.argv[2],'w'),separators=(',',':'))
print(len(alt),'behalten,',len(neu),'neu');print({t:n[t] for t in MATE})
