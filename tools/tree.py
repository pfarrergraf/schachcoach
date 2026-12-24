# Zugbaum zählen (nur häufige Anfänge weiterverfolgen), Zugumstellungen zusammenführen -> tree.json {fen:{san:anzahl}}
import sys,collections,json,chess
G=[l.split() for l in open(sys.argv[1])];MIN=int(sys.argv[3]);print(len(G),'Partien',flush=True)
T=collections.defaultdict(collections.Counter);live={'':len(G)};bo={'':chess.Board()};path={}
idx=[(g,'') for g in G]
for d in range(24):
    C=collections.defaultdict(collections.Counter);nx=[]
    for g,p in idx:
        if len(g)>d:C[p][g[d]]+=1
    nb={}
    for p,c in C.items():
        b=bo[p];f=b.fen(en_passant='legal').rsplit(' ',2)[0]
        path.setdefault(f,p.strip())
        T[f].update(c)
        for s,n in c.items():
            if n>=MIN:x=b.copy(stack=False);x.push_san(s);nb[p+' '+s]=x
    idx=[(g,q) for g,p in idx if len(g)>d and (q:=p+' '+g[d]) in nb];bo=nb
o={f:{'n':sum(c.values()),'l':path[f],'m':c.most_common(12)} for f,c in T.items() if sum(c.values())>=MIN}
json.dump(o,open(sys.argv[2],'w'));print(len(o),'Stellungen')
