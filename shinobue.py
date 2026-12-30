# Crea il suono dello shinobue (assets/shinobue.ogg) dalle registrazioni di un flauto vero.
# Uso: python3 shinobue.py <cartella "OtowabiShinobue Samples"> <cartella di uscita>     (numpy, scipy, soundfile, ffmpeg)
# Le registrazioni sono di otowabishinobue (Copyright (c) 2019 fumikomidori, licenza MIT, https://github.com/fumikomidori/otowabishinobue): uno shinobue da 8, in Do.
# Ogni nota si accorda, poi si separa il suono (le armoniche) dal fiato (tutto il resto). Il fiato nelle registrazioni scoppietta e cambia molto da una nota all'altra: qui si liscia e si porta uguale per tutte, leggero.
# Alla fine le note hanno la stessa forza e un pezzo tenuto che si può ripetere all'infinito senza che si senta.
import sys,os,json,struct,subprocess,numpy as np,soundfile as sf,scipy.signal as sg,scipy.ndimage as ndi
SR=48000;CART,OUT=sys.argv[1:3]
rms=lambda v:np.sqrt((v**2).mean()+1e-18)
def kpeso(x):# sonorità percepita (filtro K, coefficienti per 48 kHz)
    b1,a1=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585];b2,a2=[1,-2,1],[1,-1.99004745483398,.99007225036621];return 20*np.log10(rms(sg.lfilter(b2,a2,sg.lfilter(b1,a1,x))))
def leggi(p):# file NCW: blocchi da 512 campioni, scritti come differenze con il minor numero di bit
    b=open(p,'rb').read();assert b[:4]==b'\x01\xa8\x9e\xd6';ch,bi,sr,n,od,oB,_=struct.unpack('<HHIIIII',b[8:32]);nb=(oB-od)//4;off=struct.unpack(f'<{nb}I',b[od:oB]);o=[]
    for k in range((n+511)//512):
        q=oB+off[k];m,base,bits,fl,_=struct.unpack('<IihHI',b[q:q+16]);assert m==0x3e9a0c16;q+=16;w=abs(bits) if bits else bi
        u=np.unpackbits(np.frombuffer(b[q:q+64*w],np.uint8),bitorder='little').reshape(512,w).astype(np.int64);v=(u<<np.arange(w)).sum(1);v=np.where(v>=1<<(w-1),v-(1<<w),v);o.append(np.concatenate([[base],base+np.cumsum(v[:-1])]) if bits>0 else v)
    return sr,np.concatenate(o)[:n].astype(float)/(1<<(bi-1))
def eterodina(x,f,sr,lp):# forza e fase di una frequenza nel tempo. I bordi si allungano allo specchio quanto serve al filtro, altrimenti all'inizio nascono suoni che non c'erano
    z=x*np.exp(-2j*np.pi*f*np.arange(len(x))/sr);b=sg.butter(3,lp/(sr/2),output='sos');p=min(len(z)-2,int(4*sr/lp));zz=np.concatenate([z[p:0:-1],z,z[-2:-p-2:-1]]);return sg.sosfiltfilt(b,zz)[p:p+len(z)]
def media(x,s):w=int(s*SR)|1;return np.sqrt(np.maximum(np.convolve(np.pad(x**2,w//2,mode='reflect'),np.ones(w)/w,'valid'),1e-18))
# quanto fiato si vuole, banda per banda, in dB rispetto al suono: come nella nota più pulita del flauto
BANDE=[(250,1000,-44),(1000,2000,-42),(2000,4000,-41),(4000,7000,-46),(7000,11000,-53),(11000,16000,-62)]
def nota(m):
    sr,x=leggi(f'{CART}/{m}.ncw');x=x[:int(5.2*sr)];g=440*2**((m-69)/12);a=eterodina(x,g,sr,60);f=np.gradient(np.unwrap(np.angle(a)))*sr/2/np.pi;u=slice(int(.4*sr),int(4.2*sr));w=np.abs(a[u])**2;vera=g+(f[u]*w).sum()/w.sum()   # altezza vera, dal giro di fase
    # accordata al La 440, istante per istante: si legge il nastro alla velocità che tiene ferma la fase della nota (le ondeggiature lente del fiato le rimette l'app)
    fa=2*np.pi*vera*np.arange(len(x))/sr+np.unwrap(np.angle(eterodina(x,vera,sr,9)));fa=np.maximum.accumulate(fa);n=int((fa[-1]-fa[0])/2/np.pi/g*SR)-1;t=np.interp(fa[0]+2*np.pi*g*np.arange(n)/SR,fa,np.arange(len(x)))
    x=sg.sosfiltfilt(sg.butter(6,19500/(sr/2),output='sos'),x);x=ndi.map_coordinates(x,[t],order=5,mode='nearest')
    # il suono: ogni armonica seguita nel tempo. All'attacco svelta, per tenerlo vivo; poi lenta, così il fiato resta fuori
    T=np.arange(len(x))/SR;att=np.clip((.2-T)/.1,0,1);d=np.zeros(len(x))
    for h in range(1,int(15500/g)+1):
        z=eterodina(x,g*h,SR,70)*att+eterodina(x,g*h,SR,max(5,11-h*.6))*(1-att);d+=2*np.real(z*np.exp(2j*np.pi*g*h*T))
    r=x-d;a=np.abs(eterodina(d,g,SR,14));med=np.median(a[int(.3*SR):int(4*SR)]);k=np.clip(a/med,.2,3)**-.7;k=1+(k-1)*np.clip(T/.12,0,1);d=d*k                   # la forza resta viva, ma senza vuoti
    forza=rms(d[int(.3*SR):int(4*SR)]);fiato=np.zeros(len(x));prima=[]
    for lo,hi,dB in BANDE:
        b=sg.sosfiltfilt(sg.butter(4,[lo/(SR/2),hi/(SR/2)],'band',output='sos'),r);e=media(b,.006);M=np.median(e[int(.3*SR):int(4*SR)]);prima.append(20*np.log10(M/forza))
        # gli sbuffi più forti del normale si abbassano al livello di sempre; all'inizio della nota il fiato può essere un po' di più, come dal vero
        v=np.minimum(1,1.25*M/e);v=np.minimum(v,np.roll(v,int(.002*SR)));v=np.convolve(v,np.hanning(int(.004*SR)|1)/np.hanning(int(.004*SR)|1).sum(),'same');fiato+=b*v*10**(dB/20)*forza/M*(1+1.6*np.clip((.13-T)/.1,0,1))
    c=eterodina(d,g,SR,60);A=20*np.log10(np.abs(c)+1e-6)[::48];q=SR/48
    # il giro: si cercano due punti con la stessa forza, in un tratto tranquillo, a distanza di un numero intero di onde
    best=None;H=[eterodina(d,g*h,SR,30)[::48] for h in(1,2,3)]
    for ia in np.arange(.4,1.02,.02):
        for L in np.arange(1.2,1.9,.02):
            i,j=int(ia*q),int((ia+L)*q)
            if j+int(.2*q)>len(A):continue
            # quanto si somigliano i due lembi che si sovrappongono: forza e fase delle prime tre armoniche
            h=int(.11*q);v=sum(np.abs(z[i-2*h:i]-z[j-2*h:j]).mean() for z in H)/np.abs(H[0]).mean()+.05*A[i:j].std()+.04*(ia-.5)
            if best is None or v<best[0]:best=(v,ia,L)
    v,ia,L=best;i=int(ia*SR);L=round(L*g)/g;j=i+int(round(L*SR));X=int(.22*SR);u=np.linspace(0,1,X);P=int(.004*SR)
    def giro(s,w0,w1):y=s[:j].copy();y[j-X:]=s[j-X:j]*w0+s[i-X:i]*w1;return np.concatenate([y,s[i:i+int(.16*SR)]])
    y=giro(d,1-u,u)+giro(fiato,np.sqrt(1-u),np.sqrt(u));y[:P]*=np.linspace(0,1,P)
    alto=-.11*max(0,m-81)                                                                                                                                             # le note più acute, a parità di forza, pungono: un poco meno
    y*=10**((-23+alto-kpeso(y[int(.25*SR):j]))/20);return y,i/SR,j/SR,v,1200*np.log2(vera/g),prima
NOTE=[72,74,76,77,79,81,84,86,88,89,91,93,96,98];pos=.03;T=[];o=[np.zeros(int(.03*SR))]
for m in NOTE:
    y,a,b,v,c,pr=nota(m);T.append([round(pos,5),round(a,5),round(b,5),round(len(y)/SR,3)]);o+=[y,np.zeros(int(.05*SR))];pos+=len(y)/SR+int(.05*SR)/SR;print(m,'giro %.2f-%.2f'%(a,b),'costo %.2f'%v,'era %+.0f cent'%c,'picco %.2f'%abs(y).max(),'fiato prima',' '.join('%.0f'%q for q in pr),file=sys.stderr)
x=np.concatenate(o);w=f'{OUT}/shinobue.wav';sf.write(w,x,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-c:a','libvorbis','-q:a','6',f'{OUT}/shinobue.ogg'],check=True)
print('shinobue, per vento.js:',json.dumps(T))
