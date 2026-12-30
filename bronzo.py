# Disegna gong, campana e flauto di bambù con la stessa luce di handpan e tamburi. Uso: python3 bronzo.py (numpy, opencv)
import numpy as np, cv2, math, os
N=1560; OUT=900; V=262.0
ax=((np.arange(N)+.5)/N*2-1)*V; X,Y=np.meshgrid(ax,ax); X=X.astype(np.float32); Y=Y.astype(np.float32); R=np.hypot(X,Y); A=np.arctan2(Y,X); px=2*V/N
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
rng=np.random.default_rng(23)
def noise(s,sh=(N,N)):
    g=cv2.GaussianBlur(rng.standard_normal(sh).astype(np.float32),(0,0),s/px); return g/g.std()
QUI=os.path.join(os.path.dirname(os.path.abspath(__file__)),'assets')
def finish(c,a,out,n=OUT,q=88):
    im=np.dstack([np.clip(c,0,1),a]).astype(np.float32);im[...,:3]*=a[...,None];im=cv2.resize(im,(n,n),interpolation=cv2.INTER_AREA);al=im[...,3:];im[...,:3]=np.where(al>1e-4,im[...,:3]/np.maximum(al,1e-4),0)
    cv2.imwrite(os.path.join(QUI,out),(np.clip(im,0,1)*255+.5).astype(np.uint8)[...,[2,1,0,3]],[cv2.IMWRITE_WEBP_QUALITY,q])
def luce(z,s=.6):
    z=cv2.GaussianBlur(z.astype(np.float32),(0,0),s/px);gy,gx=np.gradient(z,px);q=1/np.sqrt(gx*gx+gy*gy+1);nx,ny,nz=-gx*q,-gy*q,q;rx,ry=2*nz*nx,2*nz*ny
    box=lambda cx,cy,w,h,p:np.exp(-(np.abs((rx-cx)/w)**p+np.abs((ry-cy)/h)**p))
    return np.clip(nx*-.42+ny*-.55+nz*.72,0,1),box(-.46,-.60,.40,.30,2.6),box(.10,-.86,.55,.10,3),box(.72,.50,.24,.42,2.4),box(-.1,.80,.6,.12,2.6)
# martellature: tante conche poco profonde, una accanto all'altra
def colpi(n,r0,r1,s,prof):
    z=np.zeros((N,N),np.float32)
    for _ in range(n):
        t=rng.uniform(0,2*math.pi);r=math.sqrt(rng.uniform(r0*r0,r1*r1));k=rng.uniform(.75,1.25)*s;cx,cy=r*math.cos(t),r*math.sin(t);w=int(k*1.1/px);i=int((cy+V)/px);j=int((cx+V)/px)
        a=np.s_[max(0,i-w):i+w,max(0,j-w):j+w];d=np.hypot(X[a]-cx,Y[a]-cy)/k;z[a]-=prof*rng.uniform(.5,1)*np.clip(1-d*d,0,1)**1.5
    return z
def gong():
    M=noise(26);M2=noise(8);F=noise(.7)
    z=colpi(1500,70,205,9,.55)*(ss(70,80,R)*(1-ss(198,206,R)))+F*.010
    z+=30*np.sqrt(np.clip(1-(R/58)**2,0,1))*1.0                # la borchia al centro, dove si colpisce
    z+=3.0*np.exp(-((R-66)/3.2)**2)-1.8*np.exp(-((R-74)/2.2)**2)
    for r in(116,122,176,182):z-=1.0*np.exp(-((R-r)/1.1)**2)    # cerchi incisi al tornio
    z-=13*ss(206,214,R);z+=17*np.sqrt(np.clip(1-((R-227)/16)**2,0,1))*ss(211,214,R)
    dif,key,strip,fill,low=luce(z)
    lu=np.array([.80,.56,.25],np.float32);pat=np.array([.255,.165,.095],np.float32)   # bronzo lucido e bronzo annerito
    p=ss(66,76,R)*(1-ss(110,119,R))*.90+ss(179,186,R)*(1-ss(204,210,R))*.86;p=np.clip(p+.10*M*ss(76,90,R)*(1-ss(204,210,R)),0,1)
    raggi=.5+.5*np.cos(A*2-math.pi*.42);an=(.70+.42*raggi**3)[...,None]     # il riflesso a ventaglio del metallo tornito
    b=lu*(1-p[...,None])+pat*p[...,None];b=b*(1+.035*M2+.03*F)[...,None]
    piano=ss(76,80,R)*(1-ss(204,208,R));c=b*(.26+.98*dif)[...,None]*(1-piano[...,None]+piano[...,None]*an)
    c+=(key[...,None]*np.array([.55,.47,.33])+strip[...,None]*np.array([.26,.21,.14])+fill[...,None]*np.array([.16,.13,.14])+low[...,None]*np.array([.22,.11,.05]))*(1-.55*p[...,None])
    c*=(1-.50*np.exp(-((R-61)/2.6)**2)-.55*np.exp(-((R-210)/2.6)**2))[...,None];c*=(1-.35*ss(237,243,R))[...,None]
    finish(c,1-ss(241,242.6,R),'gong.webp')
# una campana rin vista dall'alto, sul suo cuscino
def rin():
    M=noise(14);F=noise(.7);k=16
    z=26*np.sqrt(np.clip(1-((R-196)/52)**2,0,1))              # il cuscino è un anello imbottito
    pie=np.cos(A*k);z+=1.5*pie*ss(150,175,R)*(1-ss(236,243,R))
    # tessuto a onde (seigaiha), con il filo d'oro
    s=27.0;on=np.zeros((N,N),np.float32)
    U=A*192;W=R-150
    for riga in range(-1,6):
        cy=riga*s*.5;ox=(riga%2)*s*.5;u=(U-ox)%s-s/2;w=W-cy;d=np.hypot(u,w);dentro=(d<s*.5)&(w>-1)
        an=np.zeros_like(d);
        for q in(.47,.32,.17):an=np.maximum(an,np.exp(-((d-s*q)/.95)**2))
        on=np.where(dentro,an,on)
    fm=ss(150,158,R);z+=.5*on*fm+noise(1.1)*.05*fm
    zb=np.where(R<158,40*np.sqrt(np.clip(1-((R-147)/11)**2,0,1)),0)   # l'orlo spesso della campana
    dentro=1-ss(134,140,R);zc=-60*np.sqrt(np.clip(1-(R/150)**2,0,1))   # la conca
    z=np.where(R<158,np.where(R<137,zc+colpi(520,10,128,13,.7),zb+30),z)
    dif,key,strip,fill,low=luce(z,.8)
    st=np.array([.50,.085,.085],np.float32)*(1-.75*on[...,None])+np.array([.86,.62,.28],np.float32)*(.75*on[...,None])
    c=st*(.30+.92*dif)[...,None]*(1+.05*F)[...,None]+key[...,None]*.05
    lu=np.array([.84,.61,.28],np.float32);m=(1-ss(157,159,R))[...,None]
    fondo=np.array([.30,.19,.095],np.float32)+np.array([.36,.24,.10],np.float32)*(ss(20,134,R)**2.2)[...,None]
    fas=(.5+.5*np.cos(A-math.radians(55)))[...,None];inn=fondo*(.42+.62*dif)[...,None]*(1+.03*M)[...,None]+fas**3*np.array([.34,.22,.09])*(ss(40,130,R)**1.5)[...,None]+np.exp(-((X+34)**2+(Y+44)**2)/900)[...,None]*np.array([.20,.15,.09])
    inn+=np.exp(-((R-104)/3.5)**2)[...,None]*np.array([.12,.08,.04])*fas
    orlo=lu*(.30+.95*dif)[...,None]+key[...,None]*np.array([.62,.54,.38])+strip[...,None]*np.array([.30,.25,.17])+fill[...,None]*np.array([.20,.16,.15])
    b=orlo*(1-dentro[...,None])+inn*dentro[...,None];b*=(1-.60*np.exp(-((R-136)/3.2)**2))[...,None]
    c=c*(1-m)+b*m;c*=(1-.62*np.exp(-((R-162)/6)**2)*(1-m[...,0]))[...,None];c*=(1-.45*ss(232,243,R))[...,None]
    finish(c,1-ss(240.5,242.4,R),'rin.webp',720)
# lo shakuhachi, in diagonale: la radice in basso a sinistra, l'imboccatura in alto a destra. L: quanto è lungo
LU=600.;FORI=[.22,.32,.42,.52]
def flauto():
    c45=math.sqrt(.5);S=(X-Y)*c45;T=(X+Y)*c45                 # S lungo il flauto (radice -L/2), T di traverso
    u=(S-15)/LU+.5;nodi=[.045,.115,.30,.475,.665,.86];w=37+3*np.cos((u-.2)*3)+0*u
    rad=1-ss(.0,.20,u);w=w+27*rad**1.7                         # la radice si allarga
    for q in nodi:w=w+2.6*np.exp(-((u-q)/.010)**2)
    curva=10*np.sin(np.clip(u,0,1)*math.pi)*-1+14*rad**2;t=T-curva
    d=t/w;tondo=np.sqrt(np.clip(1-d*d,0,1));dentro=(np.abs(d)<1)
    z=w*tondo*.92
    for q in nodi:z-=3.2*np.exp(-((u-q)/.0035)**2)*tondo;z+=1.6*np.exp(-((u-q+.011)/.005)**2)*tondo
    g1=cv2.GaussianBlur(rng.standard_normal((N,N)).astype(np.float32),(0,0),1.2);K=cv2.getRotationMatrix2D((N/2,N/2),45,1)
    fib=rng.standard_normal((N,1)).astype(np.float32);fib=np.repeat(cv2.GaussianBlur(fib,(1,0),0,sigmaX=0.1,sigmaY=1.6),N,1) if False else None
    v=rng.standard_normal(4000).astype(np.float32);v=np.convolve(v,np.hanning(7)/3.5,'same');i=np.clip(((t+120)*12).astype(int),0,3999);fibre=v[i]*(.6+.4*g1/g1.std()*.3)
    z+=fibre*.05
    dif,key,strip,fill,low=luce(z,.7)
    lu=np.array([.80,.60,.32],np.float32);sc=np.array([.44,.25,.11],np.float32)
    mac=np.clip(.35*noise(20)+.30*noise(7),-1,1);p=np.clip(.32*rad+.16+.16*mac+.10*fibre*.3,0,1)
    for q in nodi:p=np.clip(p+.55*np.exp(-((u-q)/.007)**2)+.22*np.exp(-((u-q-.018)/.016)**2),0,1)
    b=lu*(1-p[...,None])+sc*p[...,None];b*=(1+.05*fibre)[...,None]
    # i segni delle radichette tagliate
    for q,m_ in((.018,7),(.045,8),(.082,7)):
        for j in range(m_):
            tj=(j-(m_-1)/2)/(m_-1)*1.75;e=np.hypot((u-q-.006*((j%2)*2-1))*LU,(d-math.sin(tj*.86))*w)/4.2;b=b*(1-.75*np.exp(-e**4))[...,None]
    c=b*(.24+1.02*dif)[...,None]+key[...,None]*np.array([.30,.26,.19])+strip[...,None]*.10+fill[...,None]*np.array([.07,.08,.11])
    for q in FORI:                                             # i fori: un orlo chiaro e il buio dentro
        e=np.hypot((u-q)*LU,t-0)/12.5;c=c*(1-(1-ss(.92,1.06,e)))[...,None]+np.array([.075,.045,.03])*(1-ss(.92,1.06,e))[...,None];c+=np.exp(-((e-1.12)/.09)**2)[...,None]*np.array([.20,.15,.08])*(.5+.5*np.clip(-(t*.7-(u-q)*LU*.7)/12,-1,1))[...,None]
    # l'imboccatura: la punta tagliata di sbieco, con l'inserto scuro
    bocca=(u>.965)&(np.abs(d)<.62);tg=ss(.955,.975,u+.018*(1-d*d));c=c*(1-.72*(tg*(1-ss(.50,.62,np.abs(d))))[...,None])+np.array([.13,.075,.05])*(.72*tg*(1-ss(.50,.62,np.abs(d))))[...,None]
    a=(1-ss(.975,1.0,np.abs(d)))*ss(-.002,.002,u-.012*np.sqrt(np.clip(1-d*d,0,1))+.010)*(1-ss(.992,.996,u+.010*d*d))
    finish(c,a.astype(np.float32),'flauto.webp')
# lo shinobue: sottile, l'imboccatura a sinistra e sette fori a destra, come lo vede chi lo suona. Legature di rattan laccato nero e rosso, lacca rossa nei fori.
# Due figure: distesa (fue.webp, per il lettore) e in diagonale (shinobue.webp, per gli elenchi). BO, FO: dove stanno l'imboccatura e i fori
BO=-176.;FO=[-58+46*i for i in range(7)]
def canna(S,T,w,sh,k=1.):
    u=(S+250)/500;t=T;d=t/w;tondo=np.sqrt(np.clip(1-d*d,0,1));z=w*tondo*.95
    fasce=[(-250,-214),(-206,-198),(-146,-138),(-132,-118),(236,250)]   # dove il rattan stringe la canna
    leg=sum((ss(a-.8,a+.8,S)*(1-ss(b-.8,b+.8,S)) for a,b in fasce));giri=np.abs(np.sin((S+.18*t)*math.pi/3.1))
    z+=leg*tondo*(1.5+1.1*giri)
    nodo=-108.;z-=2.0*np.exp(-((S-nodo)/1.7)**2)*tondo;z+=1.5*np.exp(-((S-nodo+4)/2.6)**2)*tondo
    g1=noise(1.2,sh);v=rng.standard_normal(4000).astype(np.float32);v=np.convolve(v,np.hanning(7)/3.5,'same');i=np.clip(((t+90)*18).astype(int),0,3999);fibre=v[i]*(.6+.12*g1);z+=fibre*.035*(1-leg)
    # i fori svasano appena il bordo
    fori=[(BO,10.5*k,8.6*k)]+[(x,8.6*k,7.6*k) for x in FO];buio=np.zeros(sh,np.float32);orlo=np.zeros(sh,np.float32);E=np.full(sh,9.,np.float32)
    for x,a,b in fori:
        e=np.hypot((S-x)/a,t/b);z-=2.2*np.exp(-((e-1)/.28)**2)*(e<1.9);E=np.minimum(E,e)
    dif,key,strip,fill,low=luce(z,.55)
    lu=np.array([.86,.67,.38],np.float32);sc=np.array([.50,.29,.13],np.float32);mac=np.clip(.35*noise(16,sh)+.25*noise(5,sh),-1,1);p=np.clip(.14+.15*mac+.10*fibre*.3+.6*np.exp(-((S-nodo)/2.4)**2)+.2*np.exp(-((S-nodo-7)/6)**2),0,1)
    b=lu*(1-p[...,None])+sc*p[...,None];b*=(1+.05*fibre)[...,None]
    filo=sum(np.exp(-((S-x)/1.25)**2) for x in(-232,-125,243));nero=np.array([.055,.042,.045],np.float32)*(1-filo[...,None])+np.array([.62,.085,.055],np.float32)*filo[...,None];b=b*(1-leg[...,None])+nero*leg[...,None]
    c=b*(.24+1.02*dif)[...,None]+key[...,None]*np.array([.34,.30,.24])*(1+.5*leg[...,None])+strip[...,None]*.13+fill[...,None]*np.array([.07,.08,.11])
    den=1-ss(.90,1.06,E);ombra=np.clip(.5-t/9,0,1)
    dentro=np.array([.40,.055,.04],np.float32)*(1-ombra[...,None])*.75+np.array([.05,.02,.018],np.float32)
    c=c*(1-den[...,None])+dentro*den[...,None];c+=np.exp(-((E-1.13)/.10)**2)[...,None]*np.array([.22,.17,.10])*(.5+.5*np.clip(t/8,-1,1))[...,None]
    a=(1-ss(.965,1.0,np.abs(d)))*ss(-250.6,-249.4,S-4*d*d)*(1-ss(249.4,250.6,S+4*d*d));return c,a.astype(np.float32)
def fue():
    M=int(66/px);sh=(M,N);S,T=np.meshgrid(ax,((np.arange(M)+.5)/M*2-1)*33);S=S.astype(np.float32);T=T.astype(np.float32);c,a=canna(S,T,23.,sh)
    im=np.dstack([np.clip(c,0,1),a]).astype(np.float32);im[...,:3]*=a[...,None];im=cv2.resize(im,(1400,int(round(1400*M/N))),interpolation=cv2.INTER_AREA);al=im[...,3:];im[...,:3]=np.where(al>1e-4,im[...,:3]/np.maximum(al,1e-4),0)
    cv2.imwrite(os.path.join(QUI,'fue.webp'),(np.clip(im,0,1)*255+.5).astype(np.uint8)[...,[2,1,0,3]],[cv2.IMWRITE_WEBP_QUALITY,88])
    # negli elenchi è piccola: canna e fori più grossi del vero, altrimenti non si riconosce
    c45=math.sqrt(.5);c,a=canna((X+Y)*c45*.78,(Y-X)*c45*.78,36.,(N,N),1.55);finish(c,a,'shinobue.webp',720)
if __name__=='__main__':
    import sys
    for f in(sys.argv[1:] or['gong','rin','flauto','fue']):globals()[f]()
