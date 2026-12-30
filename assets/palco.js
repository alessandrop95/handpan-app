'use strict';
// Allenamento: il palco. Si scelgono gli strumenti, anche più copie dello stesso tamburo, e si suona liberamente a tutto schermo.
// Metronomo, basi da accompagnare e registrazioni usano lo stesso orologio audio dei brani.
Object.assign(I,{rec:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500" fill="currentColor" stroke="none"/>',piu:'<path d="M12 6v12M6 12h12"/>',meno:'<path d="M6 12h12"/>',altro:'<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="3.600"/>',base:'<path d="M3 13h3l2-6 3.500 12L15 9l1.800 4H21"/>'});
AREE.a=['Allenamento','Scegli gli strumenti e suona libero'];
TABSET.a=[['palco','Suona','drum'],['prese','Registrazioni','rec'],['profilo','Profilo','profilo']];

// ---- posti sul palco: si provano tutte le file e le colonne; le sei più larghe si completano lasciando crescere ogni strumento nello spazio che resta, e vince la migliore
const PESO={H:1.72,G:1.2,T:1.2,C:1.12,N:1,O:.95,S:.84},COPIE={1:[1],2:[1.05,.93],3:[1.09,.98,.88]},FILA='GTNOSCH',conta=(s,p)=>[...s].filter(x=>x===p).length;
function disponi(W,H,set,m=8,g=9){
 const n={},A=[...set].sort((a,b)=>FILA.indexOf(a)-FILA.indexOf(b)).map(p=>{const c=conta(set,p),k=n[p]=(n[p]===undefined?-1:n[p])+1;return{p,k,c,w:PESO[p]*COPIE[c][k]}});
 if(!A.length)return[];const h=A.find(a=>a.p==='H'),D=A.filter(a=>a!==h),q=D.length>>1,seq=h?[[...D,h],[...D.slice(0,q),h,...D.slice(q)],[h,...D]]:[A],C=[];
 for(let c=0;c<2;c++){const X=c?H:W,Y=c?W:H;seq.forEach((S,z)=>{for(let b=0;b<1<<S.length-1;b++){const F=[[S[0]]];for(let i=1;i<S.length;i++)b>>i-1&1?F.push([S[i]]):F[F.length-1].push(S[i]);
   let s=(Y-2*m-(F.length-1)*g)/F.reduce((a,f)=>a+2*Math.max(...f.map(x=>x.w)),0);for(const f of F)s=Math.min(s,(X-2*m-(f.length-1)*g)/f.reduce((a,x)=>a+2*x.w,0));C.push({s:s*(h?[1.02,1.04,1][z]:1),F,c})}})}
 C.sort((a,b)=>b.s-a.s);let best=null;for(const{F,c}of C.slice(0,6)){const L=cresci(W,H,F,c,m,g);if(!best||L.v>best.v+1e-3)best=L}
 // tra le copie dello stesso tamburo la più grande è sempre la più grave
 for(const p of'NOS'){const L=best.filter(o=>o.p===p).sort((a,b)=>b.r-a.r);L.forEach((o,k)=>o.k=k)}return best}
function cresci(W,H,F,c,m,g){
 const X=c?H:W,Y=c?W:H;let s=(Y-2*m-(F.length-1)*g)/F.reduce((a,f)=>a+2*Math.max(...f.map(x=>x.w)),0);for(const f of F)s=Math.min(s,(X-2*m-(f.length-1)*g)/f.reduce((a,x)=>a+2*x.w,0));s*=.97;
 const alt=F.map(f=>2*s*Math.max(...f.map(x=>x.w))),vy=(Y-alt.reduce((a,b)=>a+b,0))/(F.length+1),L=[];let y=0;
 F.forEach((f,i)=>{y+=vy;const vx=(X-f.reduce((a,x)=>a+2*s*x.w,0))/(f.length+1);let x=0;f.forEach(q=>{x+=vx+s*q.w;const o={...q,r:s*q.w};o.x=c?y+alt[i]/2:x;o.y=c?x:y+alt[i]/2;L.push(o);x+=s*q.w});y+=alt[i]});
 const R=Math.min(W,H)/2-m,N=L.length,via=new Set(L.map((_,i)=>i));
 const assesta=n=>{let p=0;for(let k=0;k<n;k++){p=0;for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=L[i],b=L[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,v=a.r+b.r+g-d;if(v>0){const u=v/2/d;a.x-=dx*u;a.y-=dy*u;b.x+=dx*u;b.y+=dy*u;if(v>p)p=v}}for(const o of L){o.x=Math.max(m+o.r,Math.min(W-m-o.r,o.x));o.y=Math.max(m+o.r,Math.min(H-m-o.r,o.y))}if(p<.25)break}return p};
 for(let t=0;t<40&&via.size;t++)for(const i of[...via].sort((a,b)=>L[a].r/L[a].w-L[b].r/L[b].w)){const o=L[i],old=L.map(a=>[a.x,a.y]),r=o.r;o.r=Math.min(R,r*1.02);if(assesta(30)>=.25){o.r=r;L.forEach((a,j)=>[a.x,a.y]=old[j]);via.delete(i)}else if(o.r>=R||o.r>s*o.w*1.75)via.delete(i)}
 const l=L.map(o=>Math.log(o.r/o.w));L.v=l.reduce((a,b)=>a+b,0)/N+Math.min(...l)*.8;return L}

// i flauti non sono tondi: hanno un riquadro loro, sotto gli altri o di fianco se il telefono è girato. mini: l'anteprima, dove si vede solo la canna
function zone(W,H,fl,tondi,mini){const n=fl.length,R=[],c={x:0,y:0,w:W,h:H};if(!n)return{R,c};
 if(mini){const h=Math.min(46,W*.13),y0=tondi?H-n*h:(H-n*h*1.5)/2;fl.forEach((p,i)=>R.push({x:W*.07,y:y0+i*h*(tondi?1:1.5),w:W*.86,h}));if(tondi)c.h=H-n*h-4;return{R,c}}
 if(W>H*1.08){const k=tondi?n===1?.5:.34:1/n,w=W*k;if(tondi)c.w=W-w*n;fl.forEach((p,i)=>R.push({x:c.w*(tondi?1:0)+i*w+4,y:4,w:w-8,h:H-8}));return{R,c}}
 const h=tondi?Math.min(n===1?H*.47:H*.31,n===1?400:270):H/n;if(tondi)c.h=H-h*n;fl.forEach((p,i)=>R.push({x:6,y:(tondi?c.h:0)+i*h+4,w:W-12,h:h-8}));return{R,c}}
// le quattro campane rin stanno insieme: dove, e quanto sono grandi
const RINP=[[-.47,-.5,.49],[.5,-.46,.46],[-.45,.5,.43],[.48,.5,.4]];

// ---- gli strumenti in scena. Le figure stanno ferme; lampi e onde si muovono sopra, solo con trasformazioni e trasparenza: così restano fluidi anche su telefoni lenti
const RIT={1:[1],2:[.9,1.15],3:[.82,1,1.22]},TONO={1:[''],2:[' grave',' acuto'],3:[' grave',' medio',' acuto']},BOX=400,RIM=243;
const nomi=()=>{return `<svg viewBox="-262 -262 524 524" aria-hidden="true">${[DING,...layout()].map(p=>{const d=p.id==='D3',t=(s,y,k,o)=>{const l=LETT[s];return l?`<path d="${l}" transform="translate(${p.x} ${p.y+y}) scale(${k/100})" fill="#f3f6f6" opacity="${o}"/>`:''};return t(lab(p.id),d?5:3,d?31:26,1)+t(String(d?'ding':p.num),d?26:23,16,.8)}).join('')}</svg>`};
class Palco{
 constructor(el,o={}){this.el=el;this.o=o;this.L=[];this.nd={};this.set='';this.i={l:0,a:0,o:0,s:0};el.innerHTML=`<div class="str"></div><div class="fx" aria-hidden="true">${'<i class="lp"></i>'.repeat(10)}${'<i class="al"></i>'.repeat(10)}${'<i class="od"></i>'.repeat(8)}${'<b class="sy"></b>'.repeat(6)}</div>`;
  this.str=el.firstChild;this.P=[];const q=c=>[...el.lastChild.querySelectorAll(c)];this.pz={l:q('.lp'),a:q('.al'),o:q('.od'),s:q('.sy')};
  el.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('.pf'))return;e.preventDefault();const b=el.getBoundingClientRect(),z=this.trova(e.clientX-b.left,e.clientY-b.top);if(z)this.suona(z)});
  el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('keydown',e=>{const k=e.target.dataset&&e.target.dataset.k,o=k&&this.di(k);if(o&&(e.key==='Enter'||e.key===' ')){e.preventDefault();this.suona({o,z:o.p==='C'?'1':'D',x:0,y:0})}});
  if(window.ResizeObserver){this.ro=new ResizeObserver(()=>this.posa());this.ro.observe(el)}}
 chiudi(){if(this.ro)this.ro.disconnect();for(const o of this.P)if(o.fl)o.fl.chiudi();this.el.innerHTML='';this.L=[];this.P=[];this.nd={}}
 di(k){return this.L.find(o=>o.p+o.k===k)||this.P.find(o=>o.p+o.k===k)}
 monta(set){this.set=set;this.posa(1)}
 posa(nuovo){const W=this.el.clientWidth,H=this.el.clientHeight;if(!W||!H)return;const key=[W,H,this.set,S.scale,S.mirror,S.names,TRS,S.shn,S.shk].join();if(key===this.key)return;this.key=key;const fl=[...'BF'].filter(p=>this.set.includes(p)),tondi=this.set.replace(/[BF]/g,''),Z=zone(W,H,fl,tondi,this.o.mini);this.L=tondi?disponi(Z.c.w,Z.c.h,tondi,this.o.m,this.o.g).map(o=>({...o,x:o.x+Z.c.x,y:o.y+Z.c.y})):[];this.flauti(fl,Z.R,W);const vivi=new Set;
  for(const o of this.L){const k=o.p+o.k;vivi.add(k);o.px=this.L.length>1?(o.x/W*2-1)*.55:0;o.rit=RIT[o.c][o.k];const T=`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) scale(${(o.r/(BOX/2)).toFixed(4)})`;let d=this.nd[k];
   if(!d){d=this.nd[k]=document.createElement('div');d.className='st';d.dataset.k=k;d.tabIndex=0;d.setAttribute('role','button');d.style.transform=`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) scale(0)`;d.innerHTML=o.p==='C'?`<i hidden></i><div class="cp">${RINP.map(([x,y,r])=>`<img class="rn" src="rin.webp" alt="" draggable="false" style="left:${((x-r+1)*50).toFixed(1)}%;top:${((y-r+1)*50).toFixed(1)}%;width:${(r*100).toFixed(1)}%;height:${(r*100).toFixed(1)}%">`).join('')}</div>`:`<i></i><div class="cp"><img src="${o.p==='H'?'pan-'+SC[S.scale].length:DR[o.p].img}.webp" alt="" draggable="false"${o.p==='H'&&S.mirror==='l'?' style="transform:scaleX(-1)"':''}></div>`;this.str.append(d);if(!still())void d.offsetWidth;d.style.opacity=1}
   d.setAttribute('aria-label',DR[o.p].n+TONO[o.c][o.k]);if(o.p==='H'){const s=S.scale+S.mirror+S.names;if(d.dataset.s!==s){d.dataset.s=s;const v=d.querySelector('svg');if(v)v.remove();d.querySelector('.cp').insertAdjacentHTML('beforeend',nomi());const im=d.querySelector('img');im.src=`pan-${SC[S.scale].length}.webp`;im.style.transform=S.mirror==='l'?'scaleX(-1)':''}}
   d.style.transform=T}
  for(const k in this.nd)if(!vivi.has(k)){const d=this.nd[k];delete this.nd[k];d.style.transform=d.style.transform.replace(/scale\([^)]*\)/,'scale(0)');d.style.opacity=0;setTimeout(()=>d.remove(),still()?0:260)}}
 // i riquadri dei flauti: le note come nel lettore, da tenere premute e da scivolare
 flauti(fl,R,W){for(const o of[...this.P])if(!fl.includes(o.p)){if(o.fl)o.fl.chiudi();o.nd.remove();this.P=this.P.filter(x=>x!==o)}
  fl.forEach((p,i)=>{const r=R[i];let o=this.P.find(x=>x.p===p);if(!o){o={p,k:0,c:1,rit:1,px:0,nd:document.createElement('div')};o.nd.className='pf';if(this.o.mini)o.nd.innerHTML=`<img src="${p==='B'?'fue':'flauto'}.webp" alt="" class="p${p}">`;else{o.nd.innerHTML='<svg role="group"></svg>';o.nd.firstChild.setAttribute('aria-label',DR[p].n)}this.el.insertBefore(o.nd,this.el.lastChild);this.P.push(o)}
   Object.assign(o.nd.style,{left:r.x.toFixed(1)+'px',top:r.y.toFixed(1)+'px',width:r.w.toFixed(1)+'px',height:r.h.toFixed(1)+'px'});o.px=this.L.length+fl.length>1?(i?.3:-.3):0;if(this.o.mini)return;if(o.fl)o.fl.chiudi();
   const c=(n,_,e,nt)=>{const q=this.o.colpo&&this.o.colpo({o,z:n[2],x:0,y:0},nt?nt.t:ac.currentTime);if(nt)nt.e=q;else if(q)q[5]=500};o.fl=new Strisce(o.nd.firstChild,{W:Math.round(r.w),H:Math.round(r.h),sp:{b:p+'0',px:o.px},tap:c,su:(n,a,sci)=>{if(a.e){a.e[5]=Math.max(60,Math.round((ac.currentTime-a.t)*1000));if(sci)a.e[6]=1}}});o.fl.draw(p)})}
 // chi è stato toccato, e dove. Il bordo vale anche poco fuori dal disegno; tra due note dell'handpan vince la più vicina
 trova(x,y){let m=null;for(const o of this.L){const dx=(x-o.x)/o.r,dy=(y-o.y)/o.r,d=Math.hypot(dx,dy),f=(d-1)*o.r;if(f<Math.min(44,o.r*.42)&&(!m||f<m.f))m={o,f,d,x:dx,y:dy}}if(!m)return null;const{o,d}=m;
  if(o.p==='T')return{o,z:d<.66?'D':'d',x:m.x,y:m.y};if(o.p==='C'){let j=0,w=9;RINP.forEach(([a,b,r],i)=>{const q=Math.hypot(m.x-a,m.y-b)/r;if(q<w){w=q;j=i}});return{o,z:String(j+1),x:RINP[j][0],y:RINP[j][1]}}
  if(o.p!=='H')return{o,z:d<.75?'D':'K',x:m.x,y:m.y};
  const u=m.x*RIM,v=m.y*RIM;let b=null;for(const p of[DING,...layout()]){const a=-p.rot*Math.PI/180,X=u-p.x,Y=v-p.y,q=Math.hypot((X*Math.cos(a)-Y*Math.sin(a))/p.rx,(X*Math.sin(a)+Y*Math.cos(a))/p.ry);if(!b||q<b.q)b={q,p}}
  return b.q<(d>.8?2.4:1.3)?{o,z:INV[b.p.id],x:b.p.x/RIM,y:b.p.y/RIM}:{o,z:'x',x:m.x,y:m.y}}
 suona(z){audio();const t=ac.currentTime+.003;this.voce(z,t,.95);this.mostra(z);if(this.o.colpo)this.o.colpo(z,t)}
 voce(z,t,v){vocePalco(z.o,z.z,t,v,z.du)}
 pezzo(t){const a=this.pz[t],e=a[this.i[t]=(this.i[t]+1)%a.length];if(e._a)e._a.cancel();return e}
 anima(e,da,a,ms,o={}){e._a=e.animate([{...da},{...a}],{duration:ms,easing:'cubic-bezier(.2,.6,.25,1)',fill:'none',...o})}
 mostra(z,piano){const{o}=z;if(o.nd&&o.fl){const id=o.p+z.z,f=o.fl.F[id];if(f)o.fl.hit(id,f.h,0,'',Math.abs(z.du||.3));return}if(o.nd)return void(still()||o.nd.animate([{transform:'scale(1.05)'},{transform:'none'}],{duration:320,easing:'ease-out'}));const h=z.x<-.02?'L':z.x>.02?'R':'N',X=o.x+z.x*o.r,Y=o.y+z.y*o.r,fermo=still(),q=(e,sx,sy,r=0)=>`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${r}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`,d=this.nd[o.p+o.k];let rx,ry,rot=0;
  if(o.p==='H'){const p=z.z==='x'?null:[DING,...layout()].find(p=>INV[p.id]===z.z);rx=p?p.rx/RIM*o.r:o.r*.075;ry=p?p.ry/RIM*o.r:o.r*.075;rot=p?p.rot:0}else if(o.p==='C')rx=ry=o.r*RINP[z.z-1][2]*.6;else{const c=z.z==='K'||z.z==='k'||o.p==='T'&&z.z==='d';rx=ry=o.r*(c?.2:.36)}
  const sx=rx/100,sy=ry/100,l=this.pezzo('l');l.className='lp '+h;this.anima(l,{transform:q(l,sx*(fermo?1:.86),sy*(fermo?1:.86),rot),opacity:piano?.6:1},{transform:q(l,sx*(fermo?1:1.06),sy*(fermo?1:1.06),rot),opacity:0},o.p==='H'?640:520,{easing:'cubic-bezier(.3,.1,.6,1)'});
  if(o.p!=='H'){const s=this.pezzo('s'),k=z.z==='K'||z.z==='k';s.textContent=o.p==='T'?'GONG':o.p==='C'?lab(CAN[z.z]).toUpperCase():k?'KA':o.p==='S'?'TEN':'DON';const g=Math.max(.55,Math.min(1.5,rx/(k?26:54)));this.anima(s,{transform:q(s,g,g),opacity:1},{transform:q(s,g,g),opacity:0},480,{easing:'cubic-bezier(.6,0,.9,.6)'})}
  if(fermo)return;
  const a=this.pezzo('a');a.className='al '+h;this.anima(a,{transform:q(a,sx*1.75,sy*1.75,rot),opacity:piano?.4:.8},{transform:q(a,sx*2.1,sy*2.1,rot),opacity:0},760);
  if(!piano){const w=this.pezzo('o'),f=o.p==='H'?1.35:1.8;w.className='od '+h;this.anima(w,{transform:q(w,sx,sy,rot),opacity:.6},{transform:q(w,sx*f+.5,sy*f+.5,rot),opacity:0},820)}
  if(o.p==='H'&&z.z!=='x'){const n=TOK[z.z];layout().forEach(p=>{if(p.id!==n&&kin(n,p.id)){const e=this.pezzo('a'),x=o.x+p.x/RIM*o.r,y=o.y+p.y/RIM*o.r,T=k=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${p.rot}deg) scale(${(p.rx/RIM*o.r/100*k).toFixed(3)},${(p.ry/RIM*o.r/100*k).toFixed(3)})`;e.className='al N';this.anima(e,{transform:T(1.5),opacity:.34},{transform:T(1.7),opacity:0},1200,{delay:80})}})}
  if(d){const c=d.children[1];if(c._a)c._a.cancel();c._a=c.animate(o.p==='H'?[{transform:`perspective(900px) rotateX(${(-z.y*4).toFixed(2)}deg) rotateY(${(z.x*4).toFixed(2)}deg)`},{transform:'none'}]:[{transform:'scale(.975)'},{transform:'scale(1)'}],{duration:o.p==='H'?420:210,easing:'cubic-bezier(.2,.8,.3,1.2)'})}}}
// il suono di uno strumento del palco: ogni copia ha la sua intonazione e il suo posto da sinistra a destra
// du: quanto dura una nota di flauto, in secondi; negativo se poi si riprende fiato
function vocePalco(o,z,t,v,du){const sp={b:o.p+o.k,rit:1,px:o.px};if(o.p==='H')hit(z==='x'?'x':TOK[z],t,v);else if(o.p==='B'||o.p==='F')fiato(o.p+'.'+z,t,v,du||-.5,sp);else if(o.p==='T')campana('T.'+z,t,v,sp);else if(o.p==='C')campana('C.'+z,t,v,sp);else drumHit(o.p+'.'+z,t,v,null,{b:o.p+o.k,rit:o.rit,px:o.px})}

// ---- basi da accompagnare. b: battute in quarti; v: volume; s: passi per quarto; ck: dove batte il metronomo; ogni lettera è un passo (D centro, d leggero, K bordo, k bordo leggero; per l'handpan le note)
const BASI=[
{i:'dritta',n:'Doko doko',d:'Dritta e regolare, per allenare le mani',q:92,b:4,s:4,G:'D-------d-------|D-------d---D---|D-------d-------|D-------D-D-D---',S:'D-ddD-ddD-ddD-dd|D-ddD-ddD-ddD-dd|D-ddD-ddD-ddD-dd|D-ddD-ddDdddD-D-'},
{i:'classica',n:'Don doko',d:'Il passo classico del taiko',q:104,b:4,s:2,G:'D-------|----D---|D-------|D---D---',N:'D-ddD-dd|D-ddD-D-|D-ddD-dd|D-DDD-K-',S:'D-d-D-d-|D-d-D-dd|D-d-D-d-|D-d-D-d-'},
{i:'matsuri',v:.92,n:'Matsuri',d:'Aria di festa, con il tempo che saltella',q:112,b:4,s:3,G:'D-----------|------D-----|D-----------|------D--D--',N:'D--D-dD-----|D--D-dD--D--|D--D-dD-----|D-dD-dD--K--',S:'D-dD-dD-dD-d|D-dD-dD-dD-d|D-dD-dD-dD-d|D-dD-dDddD-d'},
{i:'uma',v:.88,n:'Uma',d:'Il galoppo di un cavallo',q:108,b:4,s:4,O:'D-DDD-DDD-DDD---|D-DDD-DDD-D-D---|D-DDD-DDD-DDD---|D-DDD-DDDDDDD---',S:'K---k---K---k---|K---k---K-k-K---|K---k---K---k---|K---k---K-k-K-k-',G:'D---------------|--------D-------|D---------------|--------D---D---'},
{i:'nami',n:'Nami',d:'Onde in sei, da lasciarsi portare',q:88,b:3,s:4,ck:[0,1.5],G:'D-----------|------D-----|D-----------|------D---D-',O:'D-----d-d---|D-d---D-----|D-----d-d---|D-d-D-D-----',S:'k-k-k-K-k-k-|k-k-k-K-k-k-|k-k-k-K-k-k-|k-k-k-K-kkk-'},
{i:'nana',v:.74,n:'Nana',d:'Sette tempi: due, due e tre',q:104,b:3.5,s:4,ck:[0,1,2],G:'D-------D-----|D-------D-----|D-------D-----|D---D---D---D-',N:'D-d-D-d-D-d-d-|D-d-D-d-D-DdD-|D-d-D-d-D-d-d-|D-d-D-d-D-K-K-',S:'K---K---K-k-k-|K---K---K-k-k-|K---K---K-k-k-|K-k-K-k-K-k-k-'},
{i:'shizuka',v:1.35,n:'Shizuka',d:'Lenta: pochi colpi e molto silenzio',q:60,b:4,s:2,G:'D-------|----d---|D-------|------d-',S:'----k---|--------|----k---|------kk',O:'--------|------d-|--------|--d-----'},
{i:'kiri',v:1.15,n:'Kiri',d:'Nebbia: un arpeggio lento in Re minore',q:66,b:4,s:2,H:'D-a-d-f-|D-a-d-e-|b-d-f-d-|a-c-e-c-'},
{i:'kawa',v:.92,n:'Kawa',d:'Un fiume: Re minore, Si♭, Fa, Do',q:84,b:4,s:2,H:'D-adfadf|b-dfAfdf|a-cfAfcf|c-egcege',L:'--------|D-------|--------|--------'},
{i:'yoru',n:'Yoru',d:'Notte, in tre',q:80,b:3,s:2,H:'D-dfA-|b-dgd-|a-cfc-|a-cec-',L:'------|------|------|------'}];
const FB_={G:.86,N:.62,O:.66,S:.44,H:.62,L:.5};
for(const B of BASI){B.ck=B.ck||[...Array(B.b)].map((_,i)=>i);const m={};for(const p of'GNOSHL')if(B[p]){const r=B[p].split('|');B.C=r.length*B.b;r.forEach((x,j)=>[...x].forEach((c,i)=>{if(c==='-')return;const u=+(j*B.b+i/B.s).toFixed(4);(m[u]=m[u]||{u,o:[]}).o.push([p==='L'?'H':p,c,(B.v||1)*FB_[p]*(p==='H'||p==='L'?i%(B.s*(B.b===3?1:2))?.8:1:1)])}))}B.ev=Object.values(m).sort((a,b)=>a.u-b.u)}
const baseDi=i=>BASI.find(b=>b.i===i)||null,VOLB=[.4,.62,.88];
function suonaBase(e,t){const v=VOLB[S.bv];for(const[p,c,g]of e.o)p==='H'?hit(avail(TOK[c]),t,g*v):drumHit(p+'.'+c,t,g*v,null,{b:p+'b',rit:1,px:{G:0,N:-.3,O:.3,S:.45}[p]})}

// ---- il tempo: una posizione in quarti che scorre sull'orologio audio. Metronomo e base partono insieme e restano insieme anche se si cambia velocità
const TM={met:0,base:null,u0:0,t0:0,bu:0,lim:0,k:0,n:0,bt:[]},dopo=(a,per,u)=>{let c=Math.floor(u/per),n=Math.max(0,c*a.length);while(Math.floor(n/a.length)*per+a[n%a.length]<u-1e-6)n++;return n};
const tU=t=>TM.u0+(t-TM.t0)*S.bpm/60,tT=u=>TM.t0+(u-TM.u0)*60/S.bpm,colpiM=()=>TM.base?[TM.base.ck,TM.base.b]:[[0,1,2,3],4],inMoto=()=>TM.met||TM.base;
function tParti(){if(inMoto())return;audio();TM.t0=ac.currentTime+.12;TM.u0=TM.bu=0;TM.lim=ac.currentTime;TM.k=TM.n=0;TM.bt=[]}
function tRiprendi(){const u=tU(Math.max(TM.lim,ac.currentTime))-TM.bu,[c,b]=colpiM();TM.k=dopo(c,b,Math.max(0,u));if(TM.base)TM.n=dopo(TM.base.us,TM.base.C,Math.max(0,u))}
for(const B of BASI)B.us=B.ev.map(e=>e.u);
function tVel(v){v=Math.max(40,Math.min(220,Math.round(v)));if(v===S.bpm)return;if(inMoto()){const t=Math.max(TM.lim,ac.currentTime),u=tU(t);TM.u0=u;TM.t0=t}S.bpm=v;save();annota();barra()}
function tMetro(on){if(on){tParti();TM.met=1;tRiprendi()}else TM.met=0;barra()}
function tBase(B){if(!B){TM.base=null;if(TM.met)tRiprendi();annota();barra();return}const era=inMoto();if(!era){S.bpm=B.q;tParti()}else{const u=tU(Math.max(TM.lim,ac.currentTime)+.05);if(S.bpm!==B.q){const t=Math.max(TM.lim,ac.currentTime);TM.u0=tU(t);TM.t0=t;S.bpm=B.q}TM.bu=Math.ceil(u-1e-6)}TM.base=B;save();tamLoad([...'GNOS'].filter(p=>B[p]).join(''));tRiprendi();annota();barra()}
function tBatti(){if(!inMoto()||!ac)return;const lim=ac.currentTime+.15,ora=ac.currentTime;if(ora-TM.lim>.6){TM.lim=ora;tRiprendi()}
 if(TM.met||TM.base){const[c,b]=colpiM();for(;;){const j=TM.k%c.length,t=tT(TM.bu+Math.floor(TM.k/c.length)*b+c[j]);if(t>=lim)break;if(TM.met)click(Math.max(t,ora),j===0);TM.bt.push([t,j===0]);TM.k++}}
 if(TM.base){const B=TM.base;for(;;){const e=B.ev[TM.n%B.ev.length],t=tT(TM.bu+Math.floor(TM.n/B.ev.length)*B.C+e.u);if(t>=lim)break;suonaBase(e,Math.max(t,ora));TM.n++}}
 TM.lim=lim}

// ---- registrazioni: si salvano i colpi, non l'audio. e: [ms, strumento, zona, x, y], e per i flauti anche quanto dura la nota e se si lega alla prossima; tr: di quanti semitoni l'app era accordata al flauto; c: ogni cambio della base [ms, base, battiti, posizione, inizio]
let PRESE=read('hp-a',[]);if(!Array.isArray(PRESE))PRESE=[];
let RG=null,SU=null,PL=null,pTk=0;// RG: registrazione in corso; SU: riascolto; PL: il palco aperto
const DURMAX=600,tieniPrese=()=>{try{localStorage.setItem('hp-a',JSON.stringify(PRESE));return true}catch{return false}};
function annota(){if(!RG)return;const t=Math.max(TM.lim,ac.currentTime);RG.c.push([Math.max(0,Math.round((t-RG.t0)*1000)),TM.base?TM.base.i:'',S.bpm,+tU(t).toFixed(4),TM.bu])}
function regParti(){audio();if(SU)riFerma();RG={t0:ac.currentTime,e:[],c:[],set:PL.set,scale:S.scale,tr:TRS};if(TM.base)annota();barra()}
// torna la riga scritta: chi suona il flauto ci aggiunge la durata quando lascia la nota
function regColpo(z,t){if(!RG)return;const e=[Math.max(0,Math.round((t-RG.t0)*1000)),z.o.p+z.o.k,z.z,Math.round(z.x*100),Math.round(z.y*100)];RG.e.push(e);if(RG.e.length>9000)regFine();return e}
function regFine(muto){const r=RG;if(!r)return;RG=null;const d=Math.round((ac.currentTime-r.t0)*1000);barra();if(!r.e.length){if(!muto)toast('Non hai suonato niente: non l\'ho salvata');return}
 // senza base si toglie l'attesa prima del primo colpo
 for(const e of r.e)if((e[1][0]==='B'||e[1][0]==='F')&&!e[5])e[5]=Math.max(60,d-e[0]);
 const s=r.c.length?0:Math.max(0,r.e[0][0]-250);r.e.forEach(e=>e[0]-=s);const o=new Date(),p={i:'a'+Date.now().toString(36),n:o.toLocaleDateString('it-IT',{day:'numeric',month:'long'})+', '+o.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),t:Date.now(),s:r.set,sc:r.scale,d:Math.max(r.e[r.e.length-1][0]+600,Math.min(d-s,r.e[r.e.length-1][0]+(r.e[r.e.length-1][5]||0)+2500)),e:r.e,c:r.c,...(r.tr&&{tr:r.tr})};
 PRESE.unshift(p);if(!tieniPrese()){PRESE.shift();toast('Memoria piena: elimina qualche registrazione e riprova');return}if(!muto)presaFoglio(p,1)}
const presaDi=i=>PRESE.find(p=>p.i===i);
// tutti i suoni di una registrazione, in ordine: i colpi e la base com'era in quel momento
function sequenza(p){const o=p.e.map(e=>({t:e[0]/1000,k:e[1],z:e[2],x:e[3]/100,y:e[4]/100,...(e[5]&&{du:e[5]/(e[6]?1000:-1000)})}));p.c.forEach((c,i)=>{const[ms,id,q,u,bu]=c,B=baseDi(id),fine=(i<p.c.length-1?p.c[i+1][0]:p.d)/1000,a=ms/1000;if(!B)return;for(let n=dopo(B.us,B.C,Math.max(0,u-bu));;n++){const t=a+(bu+Math.floor(n/B.ev.length)*B.C+B.us[n%B.ev.length]-u)*60/q;if(t>=fine-1e-6)break;o.push({t,b:B.ev[n%B.ev.length]})}});return o.sort((a,b)=>a.t-b.t)}
const fintaCopia=(k,s)=>{const p=k[0],c=Math.max(1,conta(s,p)),n=Math.min(+k[1]||0,c-1);return{p,k:n,c,rit:RIT[c][n],px:0}};
function riParti(p){audio();if(RG)regFine(1);riFerma();if(inMoto()){TM.met=0;TM.base=null}TRS=p.tr||0;PL.monta(p.s);SU={p,l:sequenza(p),i:0,t0:ac.currentTime+.35,q:[]};tamLoad(drPresa(p));barra()}
const drPresa=p=>[...new Set([...p.s.replace('H',''),...p.c.flatMap(c=>{const B=baseDi(c[1]);return B?[...'GNOS'].filter(x=>B[x]):[]})])].join('');
function riFerma(){SU=null;barra()}
function riBatti(){if(!SU)return;const lim=ac.currentTime+.15;while(SU.i<SU.l.length&&SU.t0+SU.l[SU.i].t<lim){const e=SU.l[SU.i++],t=Math.max(ac.currentTime,SU.t0+e.t);if(e.b)suonaBase(e.b,t);else{const o=PL.di(e.k)||fintaCopia(e.k,SU.p.s);vocePalco(o,e.z,t,.95,e.du);SU.q.push([t,e])}}
 if(ac.currentTime>SU.t0+SU.p.d/1000+.5){const p=SU.p;riFerma();presaFoglio(p)}}
// l'audio da salvare: si suona tutto in silenzio, più in fretta che dal vero
async function presaWav(p,dico){conFiati(p.s);await tamLoad(drPresa(p));const sr=44100,ev=[];for(const e of sequenza(p))ev.push([.1+e.t,t=>{const k=TRS;TRS=p.tr||0;if(e.b)suonaBase(e.b,t);else vocePalco(fintaCopia(e.k,p.s),e.z,t,.95,e.du);TRS=k}]);return wavDi(await finestre(p.d/1000+3,sr,ev,1,dico),sr)}

// ---- il palco a tutto schermo
const PC=document.createElement('section');PC.id='palco';PC.hidden=true;PC.setAttribute('aria-label','Allenamento');PC.innerHTML=`<div class="pbar"><button class="ib" data-act="pchiudi" aria-label="Chiudi">${ic('down')}</button><div class="ptm" role="group" aria-label="Metronomo"><button data-vel="-2" aria-label="Più lento">${ic('meno')}</button><button data-act="pmetro" id="pmetro" aria-pressed="false">${ic('tempo')}<b id="pbpm"></b></button><button data-vel="2" aria-label="Più veloce">${ic('piu')}</button></div><button class="pbs" data-act="pbase" id="pbase" aria-pressed="false">${ic('base')}<span></span></button><button class="prc" data-act="prec" id="prec" aria-pressed="false"><i></i><b></b></button><div class="psu"><span><b></b><i><em></em></i></span><button data-act="pferma">${ic('pause')}Ferma</button></div></div><div class="tav" id="tav"></div>`;
$('player').after(PC);
// − e + ripetono finché si tengono premuti
{let iv=0;const via=()=>{clearInterval(iv);iv=0};PC.querySelectorAll('[data-vel]').forEach(b=>{b.addEventListener('pointerdown',()=>{const d=+b.dataset.vel;tVel(S.bpm+d);let n=0;via();iv=setInterval(()=>{if(++n>3)tVel(S.bpm+d)},110)});for(const e of['pointerup','pointercancel','pointerleave'])b.addEventListener(e,via);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')tVel(S.bpm+ +b.dataset.vel)})})}
function barra(){if(PC.hidden)return;const r=PC.classList;r.toggle('reg',!!RG);r.toggle('su',!!SU);$('pbpm').textContent=S.bpm;$('pmetro').setAttribute('aria-pressed',!!TM.met);$('pmetro').setAttribute('aria-label',`${TM.met?'Ferma':'Avvia'} il metronomo, ${S.bpm} battiti al minuto`);const b=$('pbase');b.setAttribute('aria-pressed',!!TM.base);b.lastChild.textContent=TM.base?TM.base.n:'Base';b.setAttribute('aria-label',TM.base?'Base '+TM.base.n:'Scegli una base');$('prec').setAttribute('aria-pressed',!!RG);$('prec').setAttribute('aria-label',RG?'Ferma la registrazione':'Registra');if(SU)PC.querySelector('.psu span b').textContent=SU.p.n;if(!RG)$('prec').lastChild.textContent=''}
let ultimoSec=-1;function palcoFrame(){if(!PL||!ac)return;const t=ac.currentTime-(ac.outputLatency||0);
 while(TM.bt.length&&TM.bt[0][0]<=t){const[,f]=TM.bt.shift();if(!still()&&inMoto())$('pmetro').animate([{boxShadow:`inset 0 0 0 ${f?3:2}px #ecc45c${f?'':'aa'}`},{boxShadow:'inset 0 0 0 2px #ecc45c00'}],{duration:f?300:190})}
 if(RG){const s=ac.currentTime-RG.t0|0;if(s!==ultimoSec){ultimoSec=s;$('prec').lastChild.textContent=mmss(s);if(s>=DURMAX)regFine()}}
 if(SU){while(SU.q.length&&SU.q[0][0]<=t){const e=SU.q.shift()[1],o=PL.di(e.k);if(o)PL.mostra({o,z:e.z,x:e.x,y:e.y,du:e.du})}PC.querySelector('.psu em').style.transform=`scaleX(${Math.max(0,Math.min(1,(t-SU.t0)/(SU.p.d/1000))).toFixed(4)})`}}
let ultimoColpo=0;
function palcoApri(set,e,p){audio();conFiati(set);TRS=set.includes('B')&&S.sha?S.shn-8:0;tamLoad(set.replace('H','')||'');PC.hidden=false;body.classList.add('sulpalco');const el=$('tav');if(!PL)PL=new Palco(el,{colpo:(z,t)=>{const e=regColpo(z,t),n=performance.now();tally(Math.min(1.4,(n-ultimoColpo)/1000));ultimoColpo=n;return e}});ultimoColpo=performance.now();
 if(N&&N.immerse)N.immerse(true);if(N)N.keepOn(true);PL.key='';PL.monta(set);onFrame=palcoFrame;clearInterval(pTk);pTk=setInterval(()=>{tBatti();riBatti()},25);barra();bars();
 const q=e||{x:innerWidth/2,y:innerHeight*.8};PC._x=q;if(!still())PC.animate([{clipPath:`circle(0px at ${q.x}px ${q.y}px)`},{clipPath:`circle(150% at ${q.x}px ${q.y}px)`}],{duration:460,easing:'cubic-bezier(.3,0,.15,1)'});
 if(p)setTimeout(()=>PL&&riParti(p),500);else if(/[GNOS]/.test(set)&&!S.pal){S.pal=1;save();toast('Al centro don, sul bordo ka')}else if(/[BF]/.test(set)&&!S.paf){S.paf=1;save();toast('Tieni premuta una nota, o scivola su un\'altra')}else if(set.includes('T')&&!S.pat){S.pat=1;save();toast('Al centro forte, sul bordo piano')}}
function palcoChiudi(){if(PC.hidden)return;if(RG){regFine(1);toast('Registrazione salvata')}SU=null;TM.met=0;TM.base=null;TM.bt=[];clearInterval(pTk);pTk=0;onFrame=null;TRS=0;conFiati('');taci();flush();body.classList.remove('sulpalco');if(N&&N.immerse)N.immerse(false);if(N)N.keepOn(false);const q=PC._x,fine=()=>{PC.hidden=true;if(PL){PL.chiudi();PL=null}};render();
 if(still())return fine();const a=PC.animate([{clipPath:`circle(150% at ${q.x}px ${q.y}px)`},{clipPath:`circle(0px at ${q.x}px ${q.y}px)`}],{duration:320,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'});a.onfinish=()=>{fine();a.cancel()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!PC.hidden){if(RG){regFine(1);toast('Registrazione salvata')}SU=null;TM.met=0;TM.base=null;barra()}});

// ---- scelta degli strumenti
const PMAX={H:1,B:1,F:1,G:1,N:3,O:3,S:3,T:1,C:1},PTOT=7,PORD='HBGNOSTFC',ordina=s=>[...s].sort((a,b)=>PORD.indexOf(a)-PORD.indexOf(b)).join('');
let MINI=null;
const riga=p=>{const n=conta(S.set,p),nome=DR[p].n,a=DR[p].a;return `<li data-p="${p}" class="${n?'':'z'}"><span class="im">${img(p,{H:54,G:56,N:48,O:46,S:38,B:52,F:50,T:50,C:44}[p])}</span><span><b>${nome}</b><small>${p==='H'?SCN[S.scale][0]:{G:'Il più grande',N:'Il corpo del ritmo',O:'Leggero, canta',S:'Acuto, tiene il tempo',B:mioFue(),F:'Il flauto dei monaci',T:'Pochi colpi, lunghi',C:'Quattro ciotole di bronzo'}[p]}</small></span><span class="cnt"><button data-act="pmen" data-v="${p}" aria-label="Togli ${a}" ${n?'':'disabled'}>${ic('meno')}</button><b aria-live="polite">${n}</b><button data-act="ppiu" data-v="${p}" aria-label="Aggiungi ${a}" ${n<PMAX[p]?'':'disabled'}>${ic('piu')}</button></span></li>`};
R.palco=()=>{S.va=1;return `<div class="pset"><div class="phero">${pillar()}<h1>Cosa vuoi suonare?</h1><div class="tav mini" id="mini"></div><p id="mvuoto">Aggiungi almeno uno strumento</p></div><div class="pdx">${upBar()}<ul class="scegli">${[...PORD].map(riga).join('')}</ul></div><div class="pgo"><button class="btn gold bg" data-act="pvia" id="pvia">${ic('play')}Suona a tutto schermo</button></div></div>`};
AFTER.palco=()=>{if(MINI)MINI.chiudi();MINI=new Palco($('mini'),{m:4,g:5,mini:1});scelti()};
function scelti(){const v=!S.set;$('pvia').disabled=v;$('mvuoto').classList.toggle('on',v);if(MINI)MINI.monta(S.set)}
function cambia(p,d){const n=conta(S.set,p);if(d>0){if(n>=PMAX[p])return;if(S.set.length>=PTOT)return toast('Sette strumenti sono il massimo: di più diventano troppo piccoli');S.set=ordina(S.set+p)}else{if(!n)return;S.set=S.set.replace(p,'')}save();const li=view.querySelector(`.scegli [data-p="${p}"]`);if(li)li.outerHTML=riga(p);scelti();
 if(d>0&&MINI){audio();const c=conta(S.set,p),o=MINI.di(p+(c-1));if(o){const t=()=>{if(!MINI||!MINI.di(p+(c-1)))return;const q={B:'4',F:'4',C:'2',T:'d'}[p]||'D',z={o,z:q,x:p==='C'?RINP[1][0]:0,y:p==='C'?RINP[1][1]:0};vocePalco(o,q,ac.currentTime+.01,.8,.9);MINI.mostra(z)};p==='H'||p==='C'||TB[p]?setTimeout(t,still()?0:220):tamLoad(p).then(t)}}}

// ---- pagina delle registrazioni
const presaMeta=p=>`${mmss(p.d/1000)}${(b=>b.length?', con '+b.join(' e '):'')([...new Set(p.c.map(c=>baseDi(c[1])).filter(Boolean).map(b=>b.n))])}`;
R.prese=()=>`<div class="w">${pillar()}<h1 class="big">Registrazioni</h1>${PRESE.length?`<ul class="rows prs">${PRESE.map(p=>`<li><button class="row" data-act="presa" data-i="${p.i}"><span class="pile">${[...new Set(p.s)].slice(0,3).map(x=>img(x,34)).join('')}</span><span><b>${esc(p.n)}</b><small>${esc(presaMeta(p))}</small></span></button><button class="ib" data-act="presaopt" data-i="${p.i}" aria-label="Altro su ${esc(p.n)}">${ic('altro')}</button></li>`).join('')}</ul><p class="sub sm" style="margin-top:14px">Sono salvate solo su questo telefono. La Copia di sicurezza del Profilo le comprende.</p>`:`<p class="sub">Qui trovi quello che registri. Apri il palco, tocca il cerchio rosso e suona.</p><div class="acts"><button class="btn" data-act="tab" data-n="palco">Scegli gli strumenti</button></div>`}</div>`;
function presaFoglio(p,nuova){sheet(`<h2>${esc(p.n)}</h2><p class="sub">${nuova?'Registrazione salvata, ':''}${esc(presaMeta(p))}</p><div class="acts"><button class="btn" data-act="presa" data-i="${p.i}">${ic('play')}${nuova?'Riascolta':'Ascolta'}</button><button class="btn alt" data-act="presanome" data-i="${p.i}">Cambia nome</button><button class="btn alt" data-act="presawav" data-i="${p.i}">${ic('dl')}Salva l'audio</button><button class="btn alt" data-act="presavia" data-i="${p.i}">Elimina</button></div>`)}
const presaAgg=()=>{if(stack[stack.length-1][0]==='prese'){const y=view.scrollTop;render();view.scrollTop=y}};

Object.assign(ACT,{
 ppiu:d=>cambia(d.v,1),pmen:d=>cambia(d.v,-1),pvia:(d,e)=>S.set&&palcoApri(S.set,xy(e)),pchiudi:()=>palcoChiudi(),pmetro:()=>tMetro(!TM.met),prec:()=>RG?regFine():regParti(),pferma:()=>riFerma(),
 pbase:()=>{const o=b=>`<button class="opt" data-act="pb" data-v="${b.i}" aria-pressed="${TM.base===b}"><span><b>${b.n}</b><small>${b.d}</small></span>${ic('ok')}</button>`;sheet(`<h2>Base da accompagnare</h2><p class="sub" style="margin-bottom:12px">L'app suona, tu ci suoni sopra.</p>${TM.base?'<div class="acts" style="margin:0 0 14px"><button class="btn" data-act="pb" data-v="">Ferma la base</button></div>':''}${seg('pvol',[['0','Piano'],['1','Media'],['2','Forte']],S.bv)}<p class="psec">Con i tamburi</p>${BASI.filter(b=>!b.H).map(o).join('')}<p class="psec">Con l'handpan</p>${BASI.filter(b=>b.H).map(o).join('')}`)},
 pvol:(d,e,b)=>{S.bv=+d.v;save();segSet(b)},pb:d=>{closeSheet();tBase(baseDi(d.v))},
 presa:(d,e)=>{const p=presaDi(d.i);if(!p)return;closeSheet();if(PC.hidden)palcoApri(p.s,xy(e),p);else riParti(p)},presaopt:d=>{const p=presaDi(d.i);if(p)presaFoglio(p)},
 presanome:d=>{const p=presaDi(d.i);if(!p)return;sheet(`<h2>Cambia nome</h2><input class="field" id="prn" maxlength="40" aria-label="Nome della registrazione" value="${esc(p.n)}"><div class="acts"><button class="btn" data-act="presaok" data-i="${p.i}">Salva</button></div>`);setTimeout(()=>{const i=$('prn');if(i){i.focus();i.select()}},350)},
 presaok:d=>{const p=presaDi(d.i),v=$('prn').value.trim();if(p&&v){p.n=v;tieniPrese()}document.activeElement&&document.activeElement.blur();closeSheet();presaAgg()},
 presawav:async d=>{const p=presaDi(d.i);if(!p)return;closeSheet();toast('Preparo l\'audio…');try{const u=await presaWav(p,k=>k<100&&toast(`Preparo l'audio… ${k}%`));saveFile('Ensō, '+p.n.replace(/[^\p{L}\d ]/gu,'')+'.wav','audio/x-wav',u)}catch{toast('Audio non riuscito')}},
 presavia:d=>{const p=presaDi(d.i);if(p)sheet(`<h2>Eliminare "${esc(p.n)}"?</h2><p class="sub">Non si può recuperare.</p><div class="acts"><button class="btn" data-act="presavia2" data-i="${p.i}">Elimina</button><button class="btn alt" data-act="closesheet">Tienila</button></div>`)},
 presavia2:d=>{PRESE=PRESE.filter(p=>p.i!==d.i);tieniPrese();closeSheet();presaAgg();toast('Eliminata')}});

boot();setTimeout(tamArea,200);
