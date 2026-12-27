# Disegna i quattro tamburi visti dall'alto. Uso: python3 tamburi.py (numpy, opencv)
import numpy as np, cv2, math
N=1560; OUT=1000; V=262.0
ax=((np.arange(N)+.5)/N*2-1)*V; X,Y=np.meshgrid(ax,ax); X=X.astype(np.float32); Y=Y.astype(np.float32); R=np.hypot(X,Y); A=np.arctan2(Y,X); px=2*V/N
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
rng=np.random.default_rng(11)
def noise(s,sh=(N,N)):
    g=cv2.GaussianBlur(rng.standard_normal(sh).astype(np.float32),(0,0),s/px); return g/g.std()
M1=noise(30);M2=noise(11);M3=noise(3.2);F=noise(.6)
def radial(n,s):                                             # venature: rumore lungo l'angolo
    a=rng.standard_normal(n).astype(np.float32);a=np.convolve(np.r_[a,a,a],np.hanning(s)/np.hanning(s).sum(),'same')[n:2*n];a/=a.std();i=((A/(2*math.pi)+.5)*n)%n;j=i.astype(int)%n;f=(i-j).astype(np.float32);return a[j]*(1-f)+a[(j+1)%n]*f
G1=radial(2600,9);G2=radial(500,7);PL=radial(150,3)
def render(skin,wood,wood2):
    z=-7*np.clip(1-(R/196)**2,0,1)*-.25                      # la pelle è appena bombata
    z-=26*(1-np.sqrt(np.clip(1-((np.clip(R,190,214)-190)/25)**2,0,1)))   # piega sul bordo
    z+=.55*PL*ss(180,204,R)*(1-ss(212,217,R))                # pieghe della pelle tirata
    z-=9*ss(213,217,R); z+=11*np.sqrt(np.clip(1-((R-229)/15)**2,0,1))*ss(215,218,R)
    z+=M3*.10+F*.018
    tk=np.zeros((N,N),np.float32)
    for rad,n,off,r0 in((203.5,56,0,4.5),(212.3,56,.5,4.0)):
        for i in range(n):
            t=(i+off)/n*2*math.pi;cx,cy=rad*math.cos(t),rad*math.sin(t);x0=int((cx-8+V)/px);y0=int((cy-8+V)/px);k=int(16/px);sl=np.s_[max(y0,0):y0+k,max(x0,0):x0+k]
            d=np.hypot(X[sl]-cx,Y[sl]-cy)/r0;z[sl]+=3.4*np.sqrt(np.clip(1-d*d,0,1));tk[sl]=np.maximum(tk[sl],1-ss(.90,1.06,d))
    z=cv2.GaussianBlur(z.astype(np.float32),(0,0),.55/px);gy,gx=np.gradient(z,px);q=1/np.sqrt(gx*gx+gy*gy+1);nx,ny,nz=-gx*q,-gy*q,q
    rx,ry=2*nz*nx,2*nz*ny
    box=lambda cx,cy,w,h,s:np.exp(-(np.abs((rx-cx)/w)**s+np.abs((ry-cy)/h)**s))
    key=box(-.5,-.62,.42,.32,2.4);strip=box(.15,-.9,.6,.12,3);fill=box(.72,.5,.26,.42,2.4)
    dif=np.clip(nx*-.42+ny*-.55+nz*.72,0,1)
    fall=(1.10-.30*np.clip((X*.62+Y*.78)/V+.15,-.6,1))        # la luce cala verso il basso a destra
    s=np.array(skin,np.float32)*(1+.022*M1+.018*M2+.013*M3+.012*F)[...,None]
    worn=np.exp(-(R/92)**2);s=s*(1-.10*worn[...,None])+np.array([.10,.055,.02])*(.35*worn*(.7+.3*M2))[...,None]
    s*=(1-.30*ss(150,200,R))[...,None];k_=(.40+.86*dif*fall)[...,None];s=s*k_*(np.array([1.03,1.0,.96])+(1-np.clip(k_,0,1))*np.array([.10,-.02,-.12]))+key[...,None]*.10
    w=np.array(wood,np.float32)*(1-.5*0)+0;g=np.clip(.5+.30*G1+.22*G2,0,1)[...,None];w=np.array(wood)*(1-g)+np.array(wood2)*g;w=w*(.34+.92*dif)[...,None]+key[...,None]*np.array([.62,.55,.50])+strip[...,None]*.20+fill[...,None]*np.array([.12,.13,.18])
    m=ss(213.5,216.5,R)[...,None];c=s*(1-m)+w*m
    t=np.array([.075,.075,.08])*(.5+dif)[...,None]+key[...,None]*.75+strip[...,None]*.3+fill[...,None]*np.array([.14,.17,.24])
    ao=cv2.GaussianBlur(tk,(0,0),2.2/px);c=c*(1-.55*(ao*(1-tk)))[...,None];c=c*(1-tk[...,None])+t*tk[...,None]
    c*=(1-.5*np.exp(-((R-215.5)/1.6)**2))[...,None];c*=(1-.4*ss(238,243,R))[...,None]
    a=1-ss(241.6,243.2,R)
    im=np.dstack([np.clip(c,0,1),a]).astype(np.float32);im[...,:3]*=a[...,None];im=cv2.resize(im,(OUT,OUT),interpolation=cv2.INTER_AREA);al=im[...,3:];im[...,:3]=np.where(al>1e-4,im[...,:3]/np.maximum(al,1e-4),0)
    return (np.clip(im,0,1)*255+.5).astype(np.uint8)[...,[2,1,0,3]]
# ---- fine nagado
cv2.imwrite('assets/nagado.webp',render([.95,.83,.68],[.40,.115,.075],[.23,.05,.04]),[cv2.IMWRITE_WEBP_QUALITY,88])
def finish(c,a,out):
    im=np.dstack([np.clip(c,0,1),a]).astype(np.float32);im[...,:3]*=a[...,None];im=cv2.resize(im,(OUT,OUT),interpolation=cv2.INTER_AREA);al=im[...,3:];im[...,:3]=np.where(al>1e-4,im[...,:3]/np.maximum(al,1e-4),0)
    cv2.imwrite(out,(np.clip(im,0,1)*255+.5).astype(np.uint8)[...,[2,1,0,3]],[cv2.IMWRITE_WEBP_QUALITY,87])
# tamburi a corde: la pelle è cucita su un anello più largo della cassa, le corde escono dai fori e scendono oltre il bordo
def corde(skin,rope,n,rb,rw,out,stitch):
    z=np.zeros((N,N),np.float32)
    z+=2.2*np.sqrt(np.clip(1-((R-rb)/7)**2,0,1))               # la cassa spinge sotto la pelle
    z-=5*ss(rb+4,rb+16,R); z+=12*np.sqrt(np.clip(1-((R-219)/16)**2,0,1))*ss(203,206,R)
    z+=.40*PL*ss(rb+4,rb+12,R)*(1-ss(202,206,R))+M3*.08+F*.016
    hole=np.zeros((N,N),np.float32);rp=np.zeros((N,N),np.float32);st=np.zeros((N,N),np.float32);tw=np.zeros((N,N),np.float32)
    for i in range(n):
        t=(i+.5)/n*2*math.pi;ca,sa=math.cos(t),math.sin(t);u=X*ca+Y*sa;v=-X*sa+Y*ca
        h=np.hypot(u-(rb+22),v)/(rw*1.5);hole=np.maximum(hole,1-ss(.82,1.02,h))
        for s in(-1,1):
            vv=v-s*rw*.92-(u-(rb+22))*s*.05
            d=np.abs(vv)/rw;L_=np.clip((u-(rb+22))/3,0,1)*np.clip((242.5-u)/2.5,0,1);b=np.sqrt(np.clip(1-d*d,0,1))*L_
            tube=(1-ss(.9,1.04,d))*np.minimum(L_*2,1);z=np.where(tube>.02,np.maximum(z,0)*(1-tube)+(14*ss(205,217,u)*(1-ss(226,243,u))+rw*1.1*b)*tube,z)
            tw=np.where(tube>.4,np.sin((u*1.0+vv*1.6)*2*math.pi/(rw*1.9)),tw);rp=np.maximum(rp,tube)
    if stitch:                                                   # cucitura a punti lunghi sull'anello
        m=int(n*5)
        ph=(A/(2*math.pi)*m)%1;st=(np.abs(ph-.5)<.31)*(1-ss(1.5,2.1,np.abs(R-(rb+36))));st=cv2.GaussianBlur(st.astype(np.float32),(0,0),.4/px);z+=1.6*st
    z+=tw*rp*.55
    z=cv2.GaussianBlur(z.astype(np.float32),(0,0),.6/px);gy,gx=np.gradient(z,px);q=1/np.sqrt(gx*gx+gy*gy+1);nx,ny,nz=-gx*q,-gy*q,q;rx,ry=2*nz*nx,2*nz*ny
    box=lambda cx,cy,w,h,s:np.exp(-(np.abs((rx-cx)/w)**s+np.abs((ry-cy)/h)**s))
    key=box(-.5,-.62,.42,.32,2.4);dif=np.clip(nx*-.42+ny*-.55+nz*.72,0,1);fall=(1.10-.30*np.clip((X*.62+Y*.78)/V+.15,-.6,1))
    s=np.array(skin,np.float32)*(1+.026*M1+.020*M2+.012*M3+.010*F)[...,None]
    worn=np.exp(-(R/70)**2);s=s*(1-.09*worn[...,None])+np.array([.10,.055,.02])*(.32*worn*(.7+.3*M2))[...,None]
    s*=(1-.16*ss(rb-30,rb,R)*(1-ss(rb,rb+6,R)))[...,None];s*=(1-.24*ss(rb+4,rb+20,R)*(1-ss(204,214,R)))[...,None]
    k_=(.40+.86*dif*fall)[...,None];c=s*k_*(np.array([1.03,1.0,.96])+(1-np.clip(k_,0,1))*np.array([.10,-.02,-.12]))+key[...,None]*.10
    c=c*(1-.85*hole[...,None])+np.array([.10,.06,.045])*.85*hole[...,None]
    ropec=np.array(rope,np.float32);c=c*(1-st[...,None])+ropec*(.35+.9*dif)[...,None]*st[...,None]
    ao=cv2.GaussianBlur(rp,(0,0),3/px);c*=(1-.5*ao*(1-rp))[...,None]
    rr=ropec*((.34+1.0*dif)*(1+.10*tw))[...,None]+key[...,None]*.16;c=c*(1-rp[...,None])+rr*rp[...,None]
    c*=(1-.42*ss(226,235,R)*(1-rp))[...,None]
    a=np.maximum(1-ss(233.6,235.2,R),rp*(1-ss(241,243,R)));finish(c,a,out)
corde([.97,.92,.82],[.78,.17,.09],10,168,6.2,'assets/shime.webp',0)
corde([.94,.87,.74],[.20,.22,.46],18,174,4.6,'assets/okedo.webp',1)
# odaiko: legno chiaro a vista, tre file di borchie fitte
src=open(__file__).read().split('# ---- fine nagado')[0].replace('((203.5,56,0,4.5),(212.3,56,.5,4.0))','((201,96,0,2.7),(206.8,96,.5,2.7),(212.4,96,0,2.7))').replace('/92)**2','/128)**2').replace('(1-.10*worn','(1-.17*worn').replace('.35*worn','.62*worn')
exec(src);cv2.imwrite('assets/odaiko.webp',render([.93,.79,.60],[.70,.43,.22],[.42,.215,.09]),[cv2.IMWRITE_WEBP_QUALITY,87])
