# Partien 1200-1499 (Blitz/Schnell/Klassisch) aus dem Lichess-Archiv -> eine Zugzeile je Partie (24 Halbzüge). Liest zstd von stdin.
import zstandard,io,re,sys
rx=re.compile(r'\{[^}]*\}|\d+\.+|[?!]+');n=k=0;h=[0,0,0];out=open(sys.argv[1],'w')
try:
  for l in io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(sys.stdin.buffer),errors='replace'):
    if l.startswith('[WhiteElo'): h[0]=l[11:-3]
    elif l.startswith('[BlackElo'): h[1]=l[11:-3]
    elif l.startswith('[Event '): h[2]='Bullet' in l
    elif l.startswith('1.'):
      n+=1
      if not h[2] and '1200'<=h[0]<'1500' and '1200'<=h[1]<'1500' and len(h[0])==len(h[1])==4:
        t=rx.sub(' ',l[:2600]).split();t=[x for x in t if x not in('1-0','0-1','1/2-1/2','*')][:24]
        if len(t)>=6:k+=1;out.write(' '.join(t)+'\n')
except zstandard.ZstdError as e: print('Ende:',e)
print(n,'gelesen',k,'genommen')
