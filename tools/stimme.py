# texte.json -> Opus-Clips im Zwischenspeicher.  python stimme.py texte.json <cache> <modell.onnx> <teil> <teile>
import sys,json,os,subprocess,io,wave
from piper_tts import PiperVoice
T,C,M,k,n=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]);os.makedirs(C,exist_ok=True)
v=PiperVoice.load(M);L=[(h,t) for p in json.load(open(T)).values() for h,t in p.items()]
for i,(h,t) in enumerate(L):
    f=f'{C}/{h}.ogg'
    if i%n!=k or os.path.exists(f):continue
    b=io.BytesIO()
    with wave.open(b,'wb') as w:v.synthesize_wav(t,w)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','-','-af','silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-18:TP=-2','-ar','48000','-c:a','libopus','-b:a','24k','-ac','1',f+'.tmp.ogg'],input=b.getvalue(),check=True);os.replace(f+'.tmp.ogg',f)
print('fertig',k)
