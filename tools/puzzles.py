# Lichess-Aufgaben (CC0) auswählen -> puzzles.json [[id,fen,züge,wertung,themen],...]
import zstandard,csv,io,json,random,sys,collections
random.seed(7);B=collections.defaultdict(list);N=collections.Counter()
keep=set('fork pin skewer discoveredAttack doubleCheck deflection attraction hangingPiece trappedPiece backRankMate smotheredMate mateIn1 mateIn2 mateIn3 sacrifice capturingDefender intermezzo quietMove defensiveMove exposedKing kingsideAttack attackingF2F7 promotion advancedPawn zugzwang rookEndgame pawnEndgame interference xRayAttack clearance enPassant opening endgame middlegame'.split())
src=io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(open(sys.argv[1],'rb')))
for r in csv.DictReader(src):
    R=int(r['Rating'])
    if not 900<=R<2500 or int(r['Popularity'])<93 or int(r['NbPlays'])<1500 or int(r['RatingDeviation'])>85: continue
    b=R//100;N[b]+=1;it=[r['PuzzleId'],r['FEN'],r['Moves'],R,' '.join(t for t in r['Themes'].split() if t in keep)]
    if len(B[b])<480:B[b].append(it)
    else:
        j=random.randrange(N[b])
        if j<480:B[b][j]=it
o=[p for b in sorted(B) for p in B[b]];json.dump(o,open(sys.argv[2],'w'),separators=(',',':'));print(len(o),dict(N))
