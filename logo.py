# Ensō, il logo: un cerchio dipinto con un solo gesto di pennello, in oro, che resta aperto; lo chiude un punto rosso cinabro, il colpo di chi suona.
# Il pennello è simulato: centinaia di setole che si scaricano strada facendo. Lo script salva le icone di Android e l'anello usato nell'app.
import numpy as np,cv2,os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))
SEME,W,GIRO,INIZIO,RP,PR=7,.119,312,222,.0565,.3325
ORO=[(0,'#fff0b8'),(.3,'#f0cb68'),(.52,'#d19a35'),(.72,'#b27a22'),(1,'#f3d583')]
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)
def rumore(rng,n,passi,amp=1):
    k=max(2,int(passi));v=rng.normal(0,1,k+3);x=np.linspace(0,k,n);i=x.astype(int);f=x-i;f=f*f*(3-2*f);return amp*(v[i]*(1-f)+v[i+1]*f)
def pennello(seme=SEME,N=2400,R=.335,setole=420,secco=1.04,spirale=.035,ov=.03):
    rng=np.random.default_rng(seme);S=np.zeros((N,N),np.float32);T=900;t=np.linspace(0,1,T);th=np.radians(INIZIO)-np.radians(GIRO)*t
    r=R*N*(1+ov*.5*np.sin(2*th+rng.uniform(0,6))+rumore(rng,T,5,.006)-spirale*(t-.35))
    # pressione della mano: attacco pieno, corpo che respira, uscita leggera
    w=W*N*(np.clip(t/.035,0,1)**.5*.45+.55)*(1-.16*np.sin(np.pi*np.clip((t-.12)/.5,0,1)))*(1-.55*np.clip((t-.70)/.30,0,1)**1.5)*(1+rumore(rng,T,7,.035))
    fasce=np.interp(np.linspace(0,1,setole),np.linspace(0,1,34),rng.normal(0,1,34));sp=max(1,int(round(W*N/setole*2.7)))
    for i in range(setole):
        u=(i+.5)/setole*2-1;u+=rng.normal(0,.004);fine=1-abs(rng.normal(0,.030))-.02*abs(u);ini=max(0,(abs(u)**2.2)*.018+abs(rng.normal(0,.002)))
        carico=1.22-1.02*secco*t**1.55+.20*fasce[i]+rumore(rng,T,26,.17)+rng.normal(0,.07)-.18*abs(u)**6
        on=(1/(1+np.exp(-(carico-.40)/.055))*(t>=ini)*(t<=fine))>.5;rr=r+u*w*.5*(1+.015*np.sin(9*t+i))+rumore(rng,T,18,1.6)
        P=np.stack([N/2+rr*np.cos(th),N/2-rr*np.sin(th)],1);k=0
        while k<T-1:
            if not on[k]:k+=1;continue
            j=k
            while j<T-1 and on[j+1]:j+=1
            if j>k:cv2.polylines(S,[np.round(P[k:j+1]*16).astype(np.int32)],False,1.0,sp,cv2.LINE_AA,4)
            k=j+1
    for _ in range(9):
        q=rng.uniform(.93,1.02);a=np.radians(INIZIO)-np.radians(GIRO)*q;rr=R*N*(1-spirale*(q-.35))+rng.normal(0,W*N*.32);cv2.circle(S,(int((N/2+rr*np.cos(a))*16),int((N/2-rr*np.sin(a))*16)),int(rng.uniform(1.5,5)*16),1.0,-1,cv2.LINE_AA,4)
    S=cv2.GaussianBlur(S,(0,0),2.6);S=np.clip((S-.34)/.30,0,1);return cv2.GaussianBlur(S,(0,0),1.0)
M_=pennello()
def disco(n,cx,cy,r):
    y,x=np.mgrid[0:n,0:n].astype(np.float32);return np.clip(r*n-np.hypot(x-cx*n,y-cy*n)+.5,0,1)
def oro(n):
    y,x=np.mgrid[0:n,0:n].astype(np.float32)/n;C=np.array([hx(s[1]) for s in ORO]);return np.dstack([np.interp((x+y)/2,[s[0] for s in ORO],C[:,c]) for c in range(3)])
def segno(n,sc=1.0,mono=False,punto=True):
    M=M_.shape[0];k=M/(n*sc);H=np.array([[1/k,0,n/2-n*sc/2],[0,1/k,n/2-n*sc/2]],np.float32)
    A=cv2.warpAffine(cv2.GaussianBlur(M_,(0,0),k*.42) if k>1.2 else M_,H,(n,n),flags=cv2.INTER_LINEAR)
    a=np.radians(INIZIO+(360-GIRO)/2);cx=.5+PR*np.cos(a)*sc;cy=.5-PR*np.sin(a)*sc;r=RP*sc;P=disco(n,cx,cy,r)*punto;al=np.clip(A+P,0,1)
    if mono:c=np.full((n,n,3),255,np.float32)
    else:
        y,x=np.mgrid[0:n,0:n].astype(np.float32);d=np.clip(np.hypot(x-(cx-r*.32)*n,y-(cy-r*.36)*n)/(r*1.9*n),0,1)[...,None];q=(P>A)[...,None];c=np.where(q,hx('#e8583a')*(1-d)+hx('#b92a14')*d,oro(n))
    return Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8),'RGBA')
def icona(n,sc=1.12):
    y,x=np.mgrid[0:n*3,0:n*3].astype(np.float32)/(n*3);d=np.clip(np.hypot(x-.4,y-.32)/.85,0,1)[...,None]
    b=Image.fromarray((hx('#232b2f')*(1-d)+hx('#0d1113')*d).astype(np.uint8)).convert('RGBA');b.alpha_composite(segno(n*3,sc));b.putalpha(Image.fromarray((disco(n*3,.5,.5,.497)*255).astype(np.uint8)));return b.resize((n,n),Image.LANCZOS)
if __name__=='__main__':
    for d,k in(('mdpi',1),('hdpi',1.5),('xhdpi',2),('xxhdpi',3),('xxxhdpi',4)):
        os.makedirs(f'{D}/res/mipmap-{d}',exist_ok=True);n=int(108*k)
        segno(n*2,.69).resize((n,n),Image.LANCZOS).save(f'{D}/res/mipmap-{d}/ic_fg.png');segno(n*2,.69,True).resize((n,n),Image.LANCZOS).save(f'{D}/res/mipmap-{d}/ic_mono.png')
        icona(int(48*k)).save(f'{D}/res/mipmap-{d}/ic_launcher.png')
    # nell'app: solo l'anello (il punto lo disegna la pagina, così può cadere al suo posto)
    segno(720,1.0,punto=False).save(f'{D}/assets/enso.webp',quality=90,method=6)
