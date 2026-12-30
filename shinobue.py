# Crea il suono dello shinobue (assets/shinobue.ogg) dalle registrazioni di un flauto vero.
# Uso: python3 shinobue.py <cartella "OtowabiShinobue Samples"> <cartella di uscita>     (numpy, scipy, soundfile, ffmpeg)
# Le registrazioni sono di otowabishinobue (Copyright (c) 2019 fumikomidori, licenza MIT, https://github.com/fumikomidori/otowabishinobue): uno shinobue da 8, in Do.
# Ogni nota si accorda, si porta alla stessa forza delle altre e si taglia in modo che il pezzo tenuto si possa ripetere all'infinito senza che si senta.
import sys,os,json,struct,subprocess,numpy as np,soundfile as sf,scipy.signal as sg,scipy.ndimage as ndi
SR=44100;CART,OUT=sys.argv[1:3]
rms=lambda v:np.sqrt((v**2).mean()+1e-18)
def kpeso(x):# sonorità percepita (filtro K)
    b1,a1=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585];b2,a2=[1,-2,1],[1,-1.99004745483398,.99007225036621];return 20*np.log10(rms(sg.lfilter(b2,a2,sg.lfilter(b1,a1,x))))
def leggi(p):# file NCW: blocchi da 512 campioni, scritti come differenze con il minor numero di bit
    b=open(p,'rb').read();assert b[:4]==b'\x01\xa8\x9e\xd6';ch,bi,sr,n,od,oB,_=struct.unpack('<HHIIIII',b[8:32]);nb=(oB-od)//4;off=struct.unpack(f'<{nb}I',b[od:oB]);o=[]
    for k in range((n+511)//512):
        q=oB+off[k];m,base,bits,fl,_=struct.unpack('<IihHI',b[q:q+16]);assert m==0x3e9a0c16;q+=16;w=abs(bits) if bits else bi
        u=np.unpackbits(np.frombuffer(b[q:q+64*w],np.uint8),bitorder='little').reshape(512,w).astype(np.int64);v=(u<<np.arange(w)).sum(1);v=np.where(v>=1<<(w-1),v-(1<<w),v);o.append(np.concatenate([[base],base+np.cumsum(v[:-1])]) if bits>0 else v)
    return sr,np.concatenate(o)[:n].astype(float)/(1<<(bi-1))
def eterodina(x,f,sr,lp):
    z=x*np.exp(-2j*np.pi*f*np.arange(len(x))/sr);b=sg.butter(3,lp/(sr/2),output='sos');p=4000;zz=np.concatenate([z[p:0:-1],z,z[-2:-p-2:-1]]);return sg.sosfiltfilt(b,zz)[p:p+len(z)]
def nota(m):
    sr,x=leggi(f'{CART}/{m}.ncw');g=440*2**((m-69)/12);a=eterodina(x,g,sr,60);f=np.gradient(np.unwrap(np.angle(a)))*sr/2/np.pi;u=slice(int(.4*sr),int(4.2*sr));w=np.abs(a[u])**2;vera=g+(f[u]*w).sum()/w.sum()   # altezza vera, dal giro di fase
    # accordata al La 440, istante per istante: si legge il nastro alla velocità che tiene ferma la fase della nota (le ondeggiature lente del fiato le rimette l'app)
    fa=2*np.pi*vera*np.arange(len(x))/sr+np.unwrap(np.angle(eterodina(x,vera,sr,9)));fa=np.maximum.accumulate(fa);n=int((fa[-1]-fa[0])/2/np.pi/g*SR)-1;t=np.interp(fa[0]+2*np.pi*g*np.arange(n)/SR,fa,np.arange(len(x)))
    x=sg.sosfiltfilt(sg.butter(6,19500/(sr/2),output='sos'),x);x=ndi.map_coordinates(x,[t],order=5,mode='nearest')
    x=sg.sosfiltfilt(sg.butter(3,g*.55/(SR/2),'high',output='sos'),x)                                                                                              # via il rimbombo della stanza
    a=np.abs(eterodina(x,g,SR,14));med=np.median(a[int(.3*SR):int(4*SR)]);k=np.clip(a/med,.2,3)**-.6;t=np.arange(len(x))/SR;k=1+(k-1)*np.clip(t/.12,0,1);x=x*k       # il fiato resta vivo, ma senza vuoti
    c=eterodina(x,g,SR,60);A=20*np.log10(np.abs(c)+1e-6)[::44];q=SR/44
    # il giro: si cercano due punti con la stessa forza, in un tratto tranquillo, a distanza di un numero intero di onde
    best=None;H=[eterodina(x,g*h,SR,30)[::44] for h in(1,2,3)]
    for ia in np.arange(.5,1.02,.02):
        for L in np.arange(1.2,1.75,.02):
            i,j=int(ia*q),int((ia+L)*q);h=int(.11*q)
            if j+int(.2*q)>len(A):continue
            # quanto si somigliano i due lembi che si sovrappongono: forza e fase delle prime tre armoniche
            v=sum(np.abs(z[i-2*h:i]-z[j-2*h:j]).mean() for z in H)/np.abs(H[0]).mean()+.05*A[i:j].std()+.04*(ia-.5)
            if best is None or v<best[0]:best=(v,ia,L)
    v,ia,L=best;i=int(ia*SR);L=round(L*g)/g;j=i+int(round(L*SR));X=int(.22*SR);u=np.linspace(0,1,X)
    y=x[:j].copy();y[j-X:]=x[j-X:j]*(1-u)+x[i-X:i]*u;y[:int(.004*SR)]*=np.linspace(0,1,int(.004*SR));y=np.concatenate([y,x[i:i+int(.16*SR)]])
    alto=-.11*max(0,m-81)                                                                                                                                             # le note più acute, a parità di forza, pungono: un poco meno
    y*=10**((-23+alto-kpeso(y[int(.25*SR):j]))/20);return y,i/SR,j/SR,v,1200*np.log2(vera/g)
NOTE=[72,74,76,77,79,81,84,86,88,89,91,93,96,98];pos=.03;T=[];o=[np.zeros(int(.03*SR))]
for m in NOTE:
    y,a,b,v,c=nota(m);T.append([round(pos,4),round(a,5),round(b,5),round(len(y)/SR,3)]);o+=[y,np.zeros(int(.05*SR))];pos+=len(y)/SR+int(.05*SR)/SR;print(m,'giro %.2f-%.2f'%(a,b),'costo %.2f'%v,'era %+.0f cent'%c,'picco %.2f'%abs(y).max(),file=sys.stderr)
x=np.concatenate(o);w=f'{OUT}/shinobue.wav';sf.write(w,x,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-c:a','libvorbis','-q:a','4',f'{OUT}/shinobue.ogg'],check=True)
print('shinobue, per vento.js:',json.dumps(T))
