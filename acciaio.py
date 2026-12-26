# Disegna il corpo dell'handpan (assets/pan-*.webp): rilievo, luce e colori del metallo temprato.
# Uso: python3 acciaio.py   (servono numpy e opencv-python-headless)
import numpy as np, cv2, math, os
N=1560; OUT=1040; V=262.0
SC={'8':8,'9':9}  # note nel cerchio
def layout(n):
    odd=n%2; pr=n>>1; o=[]
    for i in range(n):
        if odd and i==n-1: a=180; s=0
        else:
            st=180/((pr+.5) if odd else pr); a=st*((i>>1)+(.45 if odd else .5)); s=-1 if i%2 else 1
        q=1-i/n*.24; x=math.sin(math.radians(a))*168*(s or 1); y=math.cos(math.radians(a))*168
        o.append((x,y,(47 if odd else 51)*q,(57 if odd else 60)*q,-math.atan2(x,y)))
    return o
ax=((np.arange(N)+.5)/N*2-1)*V; X,Y=np.meshgrid(ax,ax); X=X.astype(np.float32); Y=Y.astype(np.float32); R=np.hypot(X,Y); px=2*V/N
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
rng=np.random.default_rng(7)
def noise(s): 
    g=cv2.GaussianBlur(rng.standard_normal((N,N)).astype(np.float32),(0,0),s/px); return g/g.std()
HAM=noise(9)*.6+noise(18)*1.0; FINE=noise(.7)
T=np.array([[236,196,92],[201,122,62],[125,63,115],[47,95,158],[136,182,201]],np.float32)/255  # paglia, bronzo, porpora, blu, celeste
def ramp(t):
    t=np.clip(t,0,1)*(len(T)-1); i=np.minimum(t.astype(int),len(T)-2); f=(t-i)[...,None]; return T[i]*(1-f)+T[i+1]*f
def render(n):
    z=86*np.sqrt(np.clip(1-(R/300)**2,0,1))+HAM*.10
    conca=np.zeros((N,N),np.float32); tint=np.zeros((N,N),np.float32); hue=np.zeros((N,N),np.float32); inside=np.zeros((N,N),np.float32)
    for x,y,rx,ry,rot in layout(n):
        c,s=math.cos(-rot),math.sin(-rot); u=(X-x)*c-(Y-y)*s; w=(X-x)*s+(Y-y)*c; d=np.hypot(u/rx,w/ry)
        z-=5.5*(1-ss(.84,1.10,d))                          # il campo è spianato
        z-=9.5*np.clip(1-(d/.52)**2,0,1)**1.4               # conca al centro
        conca=np.maximum(conca,1-ss(.40,.60,d))
        k=np.exp(-((d-1.12)/.085)**2); m=k>tint; tint=np.where(m,k,tint); hue=np.where(m,ss(1.0,1.27,d),hue); inside=np.maximum(inside,1-ss(.92,1.04,d))
    d=R/62; conca=np.maximum(conca,.55*(1-ss(.45,.95,d))); z+=17*np.clip(1-(d/1.02)**2,0,1)**1.15; z+=5*np.clip(1-(d/.46)**2,0,1)**1.3
    k=np.exp(-((d-1.13)/.085)**2); m=k>tint; tint=np.where(m,k,tint); hue=np.where(m,ss(1.0,1.27,d),hue)
    z-=7*ss(221,226,R)                                      # gradino del bordo
    z-=16*np.clip((R-233)/9,0,1)**2
    z=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.1/px)
    gy,gx=np.gradient(z,px); q=1/np.sqrt(gx*gx+gy*gy+1); nx,ny,nz=-gx*q,-gy*q,q
    rx_,ry_,rz=2*nz*nx,2*nz*ny,2*nz*nz-1                    # riflesso visto dall'alto
    def box(cx,cy,w,h,soft): return np.exp(-(np.abs((rx_-cx)/w)**soft+np.abs((ry_-cy)/h)**soft))
    key=box(-.46,-.60,.40,.30,2.6); strip=box(.10,-.86,.55,.10,3); fill=box(.72,.50,.24,.42,2.4); low=box(-.1,.80,.6,.12,2.6)
    dif=np.clip(nx*-.42+ny*-.55+nz*.72,0,1)
    base=np.array([.215,.250,.272],np.float32)*(.42+.95*dif)[...,None]
    base*=(1+FINE*.022+HAM*.014)[...,None]
    base*=(1-.16*inside)[...,None]
    vela=(1-.58*conca)[...,None]                           # riflessi più tenui dove c'è il nome della nota
    c=base+vela*(key[...,None]*np.array([.56,.585,.60])+strip[...,None]*np.array([.20,.215,.23])+fill[...,None]*np.array([.10,.17,.27])+low[...,None]*np.array([.20,.13,.10]))
    lum=c.mean(2,keepdims=True)
    c=c*(1-.62*tint[...,None])+ramp(hue)*(lum*1.9)*(.62*tint[...,None])
    ang=(np.arctan2(Y,X)+math.pi*.75)%(2*math.pi)/(2*math.pi); tri=1-np.abs(ang*2-1)
    rim=ss(222.5,225,R); fl=(.50+.62*dif+.40*key+.25*fill)[...,None]
    c=c*(1-rim[...,None])+ramp(tri)*fl*rim[...,None]
    c*=(1-.62*np.exp(-((R-223)/2.0)**2))[...,None]          # fuga scura fra guscio e bordo
    c*=(1-.35*ss(236,242,R))[...,None]
    a=1-ss(240.2,241.8,R)
    im=np.dstack([np.clip(c,0,1)**(1/1.06),a]).astype(np.float32); im[...,:3]*=a[...,None]
    im=cv2.resize(im,(OUT,OUT),interpolation=cv2.INTER_AREA); al=im[...,3:]; im[...,:3]=np.where(al>1e-4,im[...,:3]/np.maximum(al,1e-4),0)
    b=(np.clip(im,0,1)*255+.5).astype(np.uint8); return b[...,[2,1,0,3]]
if __name__=='__main__':
    here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'assets')
    for k,n in SC.items(): cv2.imwrite(os.path.join(here,f'pan-{k}.webp'),render(n),[cv2.IMWRITE_WEBP_QUALITY,88])
