# Crea i suoni del flauto di bambù e del gong (assets/flauto.ogg e assets/gong.ogg). Le campane rin le calcola direttamente l'app, in vento.js.
# Uso: python3 fiati.py <FluidR3_GM.sf2> <cartella "Gong 1" di VCSL> <cartella di uscita>     (numpy, scipy, soundfile, sf2utils, ffmpeg)
# Flauto: una nota vera di shakuhachi (FluidR3 GM, Frank Wen, licenza MIT) si scompone in armoniche e soffio e si risuona a sei altezze:
# così respiro e piccoli movimenti restano quelli veri, e non si sente il nastro accelerato o rallentato.
# Gong: due colpi veri della Versilian Community Sample Library (CC0), accordati al Re dell'handpan.
import sys,os,json,subprocess,logging,numpy as np,soundfile as sf,scipy.signal as sg
logging.disable(50);SR=44100;rng=np.random.default_rng(11);SF2,GONG,OUT=sys.argv[1:4]
rms=lambda v:np.sqrt((v**2).mean()+1e-18)
def kpeso(x):# sonorità percepita (filtro K)
    b1,a1=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585];b2,a2=[1,-2,1],[1,-1.99004745483398,.99007225036621];return 20*np.log10(rms(sg.lfilter(b2,a2,sg.lfilter(b1,a1,x))))
def ogg(x,nome,coda=''):
    w=f'{OUT}/{nome}.wav';sf.write(w,x,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-c:a','libvorbis','-q:a','5',f'{OUT}/{nome}.ogg'],check=True);os.remove(w)

# ---- la nota vera, scomposta
from sf2utils.sf2parse import Sf2File
ch=[]
for s in Sf2File(open(SF2,'rb')).samples:
    if 'shakhchi c6' in getattr(s,'name',''):ch.append(sg.resample_poly(np.frombuffer(s.raw_sample_data,dtype='<i2').astype(float)/32768,441,380))
n0=min(map(len,ch));x=sum(c[:n0] for c in ch)/2;x/=abs(x).max();F0=523.25
def eterodina(x,f,lp=28):
    z=x*np.exp(-2j*np.pi*f*np.arange(len(x))/SR);b=sg.butter(3,lp/(SR/2),output='sos');pad=4000;zz=np.concatenate([z[pad:0:-1],z,z[-2:-pad-2:-1]]);return sg.sosfiltfilt(b,zz)[pad:pad+len(z)]
a1=eterodina(x,F0);m=slice(int(.6*SR),int(1.4*SR));w=np.abs(a1[m])**2;df=np.gradient(np.unwrap(np.angle(a1)))*SR/2/np.pi;F0+=(df[m]*w).sum()/w.sum()# altezza esatta, dal giro di fase
AR=[eterodina(x,F0*h,28 if h<4 else 36) for h in range(1,15)];res=x-sum(2*np.real(a*np.exp(2j*np.pi*F0*h*np.arange(n0)/SR)) for h,a in enumerate(AR,1))
dv=np.clip(np.gradient(np.unwrap(np.angle(AR[0])))*SR/2/np.pi/F0,-.02,.02);dv=sg.sosfiltfilt(sg.butter(2,9/(SR/2),output='sos'),dv);A=np.array([np.abs(a) for a in AR])
# inviluppo del soffio nel tempo e in frequenza (finestre da 23 ms), da rifare con rumore nuovo
NF=1024;hop=256;win=np.hanning(NF);k=np.hanning(9);k/=k.sum()
fr=np.array([np.abs(np.fft.rfft(res[i:i+NF]*win)) for i in range(0,n0-NF,hop)]);S=np.sqrt(np.array([np.convolve(r**2,k,'same') for r in fr]));S=sg.sosfiltfilt(sg.butter(2,.16,output='sos'),S,axis=0).clip(1e-7);fax=np.fft.rfftfreq(NF,1/SR)

# ---- la stessa nota a un'altra altezza, lunga quanto serve
def tempo(t):# da istante della nota nuova a istante della nota vera: l'attacco è lo stesso, poi si va avanti e indietro nella parte tenuta
    a,b=.72,1.44;L=b-a;u=np.maximum(0,t-a);v=u%(2*L);return np.where(t<a,t,a+np.where(v<L,v,2*L-v))
def note(f,T):
    n=int(T*SR);t=np.arange(n)/SR;q=tempo(t)*SR;r=f/F0;semi=12*np.log2(r);ix=np.arange(n0)
    vb=4.7;pr=np.clip((t-.62)/.9,0,1)**1.5;cent=13*pr*np.sin(2*np.pi*vb*(t-.62))# vibrato lento che nasce dopo due terzi di secondo, come fa chi muove la testa
    ph=2*np.pi*np.cumsum(f*(1+np.interp(q,ix,dv))*2**(cent/1200))/SR;y=np.zeros(n);basso=np.clip(-semi/10,0,1);alto=np.clip(semi/9,0,1)
    base=np.interp(q,ix,A[0]);lv=base/A[0][int(.8*SR)]# la forza della nota, resa più uguale: il primo soffio resta, ma non copre il resto
    comp=np.where(base>1e-5,np.maximum(lv,1e-3)**-.42,1);comp=sg.sosfiltfilt(sg.butter(2,12/(SR/2),output='sos'),np.clip(comp,.3,1.9))
    for h in range(1,A.shape[0]+1):
        if f*h>15000:break
        g=1. if h==1 else 10**(({2:11,3:8,4:9,5:8}.get(h,7)*basso-{2:2,3:3}.get(h,4)*alto)/20)
        y+=2*np.interp(q,ix,A[h-1])*g*np.cos(h*ph)*(1+.10*pr*np.sin(2*np.pi*vb*(t-.62)+.6+.35*h))
    y*=comp
    # il soffio: rumore nuovo con lo stesso profilo, spostato insieme alla nota sotto i 4 kHz
    mm=np.zeros(n+NF);ww=np.zeros(n+NF);z=rng.standard_normal(n+NF);scala=fax/np.where(fax<5000,r**.75,r**.35)
    for i in range(0,n,hop):
        j=min(len(S)-1,int(q[min(n-1,i)]/hop));e=np.interp(scala,fax,S[j]);X=np.fft.rfft(z[i:i+NF]*win);X*=e/np.sqrt((win**2).sum());mm[i:i+NF]+=np.fft.irfft(X,NF)*win;ww[i:i+NF]+=win**2
    s=(mm/np.maximum(ww,1e-3))[:n]*comp*10**((1+3*basso)/20)
    # un po' di soffio stretto attorno alle prime armoniche: è la nota "sporca" del bambù
    b=sg.sosfilt(sg.butter(2,42/(SR/2),output='sos'),rng.standard_normal(n));b/=rms(b[SR//4:]);b2=sg.sosfilt(sg.butter(2,60/(SR/2),output='sos'),rng.standard_normal(n));b2/=rms(b2[SR//4:])
    amp=2*np.interp(q,ix,A[0])*comp;s+=amp*(.030*b*np.cos(ph+1.1)+(.022+.02*basso)*b2*np.cos(2*ph+.4));return y,s,ph
def giro(f,a=1.02,L=1.7021,X=.22,coda=.16):# una nota con un pezzo che si può ripetere: la fine del giro cade nello stesso punto dell'onda del suo inizio
    y,s,ph=note(f,a+L+X+coda+.1);ia=int(a*SR);ib=int((a+L)*SR);c=np.arange(ib-400,ib+400);d=np.angle(np.exp(1j*(ph[c]-ph[ia])));ib=c[np.argmin(abs(d))];nx=int(X*SR);u=np.linspace(0,1,nx)
    y2=y[:ib].copy();s2=s[:ib].copy();y2[ib-nx:]=y[ib-nx:ib]*(1-u)+y[ia-nx:ia]*u;s2[ib-nx:]=s[ib-nx:ib]*np.sqrt(1-u)+s[ia-nx:ia]*np.sqrt(u)
    return np.concatenate([y2+s2,(y+s)[ia:ia+int(coda*SR)]]),ia/SR,ib/SR
pos=.03;T=[];o=[np.zeros(int(.03*SR))]
for nm,f in(('D4',293.665),('F4',349.228),('A4',440.),('C5',523.251),('E5',659.255),('G5',783.991)):
    q,a,b=giro(f);q*=10**((-23-kpeso(q[int(.25*SR):int(b*SR)])-(1.5 if nm in('E5','G5') else 0))/20);T.append([round(pos,4),round(a,5),round(b,5),round(len(q)/SR,3)]);o+=[q,np.zeros(int(.05*SR))];pos+=len(q)/SR+int(.05*SR)/SR
ogg(np.concatenate(o),'flauto');print('flauto, per vento.js:',json.dumps(T))

# ---- il gong: due colpi, forte e piano
def carica(p,rate=1.):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout;x=np.frombuffer(r,dtype='<f4').astype(float)
    if rate!=1:n=int(len(x)/rate);x=sg.resample(x[:int(n*rate)],n)
    return x
def fond(x):s=x[SR:SR*9];Z=abs(np.fft.rfft(s*np.hanning(len(s)),1<<21));f=np.fft.rfftfreq(1<<21,1/SR);m=(f>130)&(f<160);return f[m][Z[m].argmax()]
T=[];o=[np.zeros(int(.03*SR))];pos=.03
for nm,dur,lv in(('gong_f.wav',8.2,-21.5),('gong_mf.wav',7.2,-24.5)):
    p=os.path.join(GONG,nm);x=carica(p,146.832/fond(carica(p)));i=np.argmax(abs(x)>.035*abs(x).max());x=x[max(0,i-int(.004*SR)):];x=sg.sosfiltfilt(sg.butter(2,45/(SR/2),'high',output='sos'),x[:int(dur*SR)]);t=np.arange(len(x))/SR
    a=int(.003*SR);x[:a]*=np.linspace(0,1,a);x*=np.sin(np.clip((dur-t)/2.6,0,1)*np.pi/2)**1.3;x*=10**((lv-kpeso(x[:int(2.5*SR)]))/20);T.append([round(pos,4),dur]);o+=[x,np.zeros(int(.06*SR))];pos+=len(x)/SR+int(.06*SR)/SR
ogg(np.concatenate(o),'gong');print('gong, per vento.js:',json.dumps(T))
