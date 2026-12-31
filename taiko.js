'use strict';
// Taiko: suono, mani e sillabe, tamburi disegnati, ascolto dei colpi e misura del tempo.

// ---- suono. Colpi di taiko registrati dal vero (autori in licenza-suoni.txt): colpi.js dice dove sta ognuno nel file del suo tamburo.
// Ogni file si legge la prima volta che serve; TB tiene i suoni pronti, TW quelli in arrivo, TNO quelli che non si sono aperti.
let TB={},TW={},TNO={};
// l'app usa ogg; nel browser web/ponte.js mette davanti il formato che quel telefono sa aprire
const FORM=window.SUONI||['ogg'],apri=(f,k=0)=>new Promise((ok,no)=>{const x=new XMLHttpRequest;x.open('GET',f+'.'+FORM[k]);x.responseType='arraybuffer';x.onerror=no;
 x.onload=()=>{if(!x.response||x.status>=400)return no();(ac||new OfflineAudioContext(1,1,48000)).decodeAudioData(x.response,ok,no)};x.send()}).catch(e=>{if(k+1<FORM.length)return apri(f,k+1);throw e});
// campane e gong usano lo stesso file: si apre una volta sola
const gemF=(o,p)=>Object.keys(o).find(q=>q!==p&&o[q]&&TS[q]&&TS[q].f===TS[p].f);
function tamLoad(ps){return Promise.all([...new Set([...ps].map(dk))].filter(p=>{if(!TS[p]||TB[p]||TNO[p])return false;const g=gemF(TB,p);if(g)TB[p]=TB[g];return !g}).map(p=>TW[p]||(TW[p]=((g=>g?TW[g].then(()=>TB[g]||Promise.reject()):apri(TS[p].f))(gemF(TW,p))).then(b=>{if(TW[p])TB[p]=b},()=>{if(!Object.keys(TNO).length)toast('I suoni registrati non si aprono: uso quelli di riserva');TNO[p]=1}).then(()=>{delete TW[p]}))))}
// i suoni di un brano: niente se sono già pronti, altrimenti una promessa che si chiude quando arrivano (o dopo un secondo e mezzo)
const drOf=l=>[...new Set([...(l.dr||''),...(l.acc||[]).map(a=>a.p)].map(dk))].filter(p=>TS[p]);
const prime=l=>{const p=drOf(l).filter(p=>!TB[p]&&!TNO[p]);return p.length?Promise.race([tamLoad(p),new Promise(r=>setTimeout(r,1500))]):null};
const tamFree=()=>{TB={};TW={}};
// Per ogni tamburo: forza [cuffie, altoparlante], quota di sala, posto davanti a chi ascolta, taglio dei bassi e risalto [Hz, dB] dall'altoparlante.
// Il telefono non riproduce quello che sta sotto i 200 Hz circa: lì si toglie il peso inutile e si alza il corpo del tamburo. In cuffia, o in un file, il suono passa intero.
const LOUD={N:[2.3,2.1],S:[1.9,1.45],O:[2.05,1.65],G:[2.9,3.3]},BORDO=[.72,.62],SALA={N:.1,S:.2,O:.16,G:.08},POSTO={S:-.42,O:.42,Q:.3,N:0,G:0},TAGLIO={N:[90,240,3],S:[160,700,0],O:[100,330,1],G:[140,320,7]};let postoOn=0;
// la sala: primi rimbalzi radi, poi una coda che perde gli acuti, come in una palestra di legno
function sala(c){const sr=c.sampleRate,n=sr*1.3|0,b=c.createBuffer(2,n,sr);for(let h=0;h<2;h++){const a=b.getChannelData(h);let l=0,s=0;for(let i=0;i<n;i++){const t=i/sr;l+=(1-Math.exp(-2*Math.PI*(800+5200*Math.exp(-t/.16))/sr))*(Math.random()*2-1-l);s+=.02*(l-s);a[i]=t<.02?0:(l-s)*Math.exp(-t/.17)*Math.min(1,(t-.02)/.03)}
  for(const[t,g]of[[.0113,.9],[.0171,-.7],[.0239,.62],[.0317,-.5],[.0431,.42],[.0567,-.34]])a[(t*(h?1.07:1)*sr)|0]+=g}return b}
// quella dei flauti: solo riverbero, senza i rimbalzi netti che vanno bene per un colpo. Su una nota tenuta, quei rimbalzi ne alzerebbero alcune e ne coprirebbero altre. Il caso qui parte sempre dallo stesso numero, scelto tra migliaia: quello con cui tutte le note suonano forti uguali
function salaF(c){const sr=c.sampleRate,n=sr*1.7|0,m=sr*1.15|0,b=c.createBuffer(2,m,sr);let z=sr===48000?28658862:16439845;for(let h=0;h<2;h++){const a=b.getChannelData(h);let l=0,s=0;for(let i=0;i<n;i++){const t=i/sr;z=z*16807%2147483647;l+=(1-Math.exp(-2*Math.PI*(700+4600*Math.exp(-t/.3))/sr))*(z/1073741823.5-1-l);s+=.03*(l-s);if(i<m)a[i]=t<.016?0:(l-s)*Math.exp(-t/.27)*Math.min(1,(t-.016)/.05,(m-i)/sr/.2)}}return b}
// i tamburi hanno la loro via: il compressore dell'handpan toglierebbe il colpo e allungherebbe la coda
function tamBus(c,d,sp){const i=c.createGain(),k=c.createDynamicsCompressor(),w=c.createGain(),v=c.createConvolver(),q=(p,x)=>p.value=x;v.buffer=sala(c);i.connect(k);w.connect(v);v.connect(i);const j=c.createGain();j.connect(d);/* flauto e campane non passano dal compressore dei tamburi: a ogni colpo di odaiko si abbasserebbero */
 // quando c'è un flauto, i colpi più forti si arrotondano qui, da soli. Se arrivassero tutti interi all'ultimo stadio, lì si arrotonderebbe anche la nota tenuta del flauto, e si sentirebbe gracchiare
 const jb=c.createGain(),li=c.createGain(),ro=c.createGain(),z=c.createWaveShaper(),C=new Float32Array(2049);for(let n=0;n<2049;n++){const x=(n-1024)/512,y=Math.abs(x);C[n]=y<.36?x:Math.sign(x)*(.36+.2*Math.tanh((y-.36)/.2))}z.curve=C;li.gain.value=FIATI?0:1;ro.gain.value=FIATI?.5:0;for(const x of[k,jb]){x.connect(li);x.connect(ro)}li.connect(d);ro.connect(z);z.connect(d);
 const B={i,j,jb,w,wf:null,fiati(on){li.gain.setTargetAtTime(on?0:1,c.currentTime,.01);ro.gain.setTargetAtTime(on?.5:0,c.currentTime,.01)},flauti(){if(!B.wf){const u=c.createConvolver();B.wf=c.createGain();u.buffer=salaF(c);B.wf.connect(u);u.connect(j)}return B.wf},s:{},set(x){B.sp=x;q(k.threshold,x?-18:-14);q(k.knee,12);q(k.ratio,x?3:2.5);q(k.attack,.004);q(k.release,.13);for(const y in B.s)B.s[y].eq()}};B.set(sp);return B}
// quello che esce dal telefono: INFO.fuori è vero con cuffie, Bluetooth o cavo
const cassa=()=>!(typeof INFO!=='undefined'&&INFO.fuori);
function tamMode(){if(out&&out.tam)out.tam.set(cassa())}
// FIATI: in quello che si suona adesso c'è un flauto. ALTO: quanto si abbassa tutto l'insieme; con flauto e tamburi serve spazio, perché su una nota tenuta ogni eccesso di volume si sente
let FIATI=0,ALTO=1;
function conFiati(p){const on=/[BF]/.test(p)?1:0,a=on&&/[GNOSQ]/.test(p)?.66:1;if(on!==FIATI){FIATI=on;if(out&&out.tam)out.tam.fiati(on)}if(a!==ALTO){ALTO=a;if(out&&out.fin)out.fin.gain.setTargetAtTime(.5*a,out.context.currentTime,.02)}}
function posti(l){conFiati((l.dr||'')+(l.acc||[]).map(a=>a.p).join(''));postoOn=drOf(l).length+(l.z?1:0)+((l.dr||'')+(l.acc||[]).map(a=>a.p).join('')).includes('Q')>1?1:0;if(out&&out.tam)for(const k in out.tam.s)out.tam.s[k].dove()}
function via(y){const m=out.tam||(out.tam=tamBus(ac,out.fin||out,!ac.startRendering&&cassa()));if(m.s[y])return m.s[y];const c=ac,p=dk(y[0]),g=c.createGain(),h=c.createBiquadFilter(),b=c.createBiquadFilter(),w=c.createGain(),n=c.createStereoPanner?c.createStereoPanner():null,e=n||b,T=TAGLIO[p],j=p==='F'||p==='B'?m.j:soloV(p)?m.jb:m.i;
 h.type='highpass';b.type='peaking';b.Q.value=.6;b.frequency.value=T[1];w.gain.value=SALA[p];g.connect(h);h.connect(b);if(n)b.connect(n);e.connect(j);e.connect(w);w.connect(p==='F'||p==='B'?m.flauti():m.w);
 const o=m.s[y]={g,eq(){h.frequency.value=m.sp?T[0]:24;b.gain.value=m.sp?T[2]:0;g.gain.value=LOUD[p][m.sp?1:0]},px:0,dove(){if(n)n.pan.value=y.length>1?o.px:postoOn?POSTO[y]:0}};o.eq();o.dove();return o}
const LR={};// ultimo colpo usato per ogni tipo: due uguali di fila non capitano mai
// sp: una copia sul palco, con il suo nome b, l'intonazione rit e il posto px
function drumHit(n,t,v=1,who,sp){const p=n[0],k=n[2],soft=k==='d'||k==='k',b=TB[p],z=sp?sp.b:who==='Q'?'Q':p;if(!b)return synHit(n,t,v);const a=TS[p][k],y=z+k;let i=Math.random()*a.length|0;if(i===LR[y])i=(i+1+(Math.random()*(a.length-1)|0))%a.length;LR[y]=i;
 const s=ac.createBufferSource(),g=ac.createGain(),q=via(z);if(sp&&q.px!==sp.px){q.px=sp.px;q.dove()}s.buffer=b;s.playbackRate.value=(sp?sp.rit:z==='Q'?.945:1)*(1+(Math.random()-.5)*.006);g.gain.value=TS[p].g*v*(soft?.36:1)*(k==='K'||k==='k'?BORDO[out.tam.sp?1:0]:1)*(.95+Math.random()*.1);s.connect(g);g.connect(q.g);s.start(t,a[i][0],a[i][1])}
// ---- suoni di riserva, calcolati: servono solo se un file non si apre
const SY={
 N:{D:{f:88,tau:.44,ex:.62,gl:.34,m:[[1,1],[1.59,.3],[2.14,.24],[2.3,.66],[2.65,.24],[2.92,.26],[3.6,.62],[4.23,.3],[4.9,.5],[6.2,.36],[7.6,.2]],n:[760,.036,.95],c:.2,sat:2.5},K:{w:[[790,.03,1],[1240,.02,.7],[1910,.013,.45]],c:.5}},
 S:{D:{f:318,tau:.085,ex:.85,gl:.07,m:[[1,1],[1.59,.5],[2.14,.35],[2.3,.5],[2.92,.3],[3.6,.25]],n:[2100,.012,.7],c:.4,sat:1.5},K:{w:[[1480,.016,1],[2350,.011,.7],[3500,.007,.4]],c:.5}},
 O:{D:{f:122,tau:.25,ex:.7,gl:.22,m:[[1,1],[1.59,.42],[2.14,.34],[2.3,.6],[2.65,.3],[2.92,.3],[3.6,.52],[4.9,.38],[6.2,.22]],n:[1000,.03,.85],c:.26,sat:2.1},K:{w:[[930,.022,1],[1520,.015,.7],[2280,.01,.4]],c:.5}},
 G:{D:{f:56,tau:.92,ex:.6,gl:.28,m:[[1,1],[1.59,.34],[2.14,.3],[2.3,.8],[2.92,.4],[3.6,.72],[4.9,.66],[6.2,.6],[7.6,.44],[9.1,.34],[11,.22]],n:[620,.055,1],c:.13,sat:3},K:{w:[[510,.045,1],[860,.03,.7],[1330,.018,.45]],c:.45}}};
const LSYN={N:.5,S:.5,O:.46,G:.6},DB={};
function dbuf(p,k){const sr=ac.sampleRate,key=p+k+sr;if(DB[key])return DB[key];const y=SY[p][k],T=k==='D'?Math.min(3.2,y.tau*5.5):.3,n=sr*T|0,b=ac.createBuffer(1,n,sr),a=b.getChannelData(0),dt=1/sr;let seed=p.charCodeAt(0)*7+k.charCodeAt(0);const rnd=()=>{seed=(seed*16807)%2147483647;return seed/1073741823.5-1};
 if(k==='D'){for(const[r,g]of y.m){let ph=0;const tau=y.tau/Math.pow(r,y.ex),w=2*Math.PI*y.f*r*dt,e=Math.exp(-dt/tau),q=Math.exp(-dt/.024);let am=g,gl=y.gl;for(let i=0;i<n;i++){ph+=w*(1+gl);a[i]+=am*Math.sin(ph);am*=e;gl*=q;if(am<2e-4)break}}
  const[f,tn,gn]=y.n,al=1-Math.exp(-2*Math.PI*f*dt);let l1=0,l2=0;for(let i=0;i<n&&i*dt<tn*7;i++){const x=rnd();l1+=al*(x-l1);l2+=al*(l1-l2);a[i]+=(l1*1.6+l2)*gn*2.6*Math.exp(-i*dt/tn)}}
 else for(const[f,tau,g]of y.w){const w=2*Math.PI*f*dt;for(let i=0;i<n;i++){const am=Math.exp(-i*dt/tau);if(am<2e-4)break;a[i]+=g*am*Math.sin(w*i)}}
 let pv=0;for(let i=0;i<n&&i*dt<.03;i++){const x=rnd(),h=x-pv;pv=x;a[i]+=h*y.c*Math.exp(-i*dt/.0035)}
 let mx=0;const s=y.sat||1.2;for(let i=0;i<n;i++){a[i]=Math.tanh(a[i]*s/1.6);mx=Math.max(mx,Math.abs(a[i]))}const at=Math.round(sr*.0012),rl=Math.round(sr*.02);for(let i=0;i<n;i++)a[i]*=.92/mx*Math.min(1,(i+1)/at)*Math.min(1,(n-i)/rl);return DB[key]=b}
function synHit(n,t,v=1){const p=n[0],k=n[2],soft=k==='d'||k==='k',s=ac.createBufferSource(),g=ac.createGain();s.buffer=dbuf(p,k.toUpperCase());s.playbackRate.value=1+(Math.random()-.5)*.018;g.gain.value=LSYN[p]*v*(soft?.36:1)*(k==='K'||k==='k'?1.1:1);
 if(soft){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value={N:700,O:900,G:420,S:3200}[p]*(k==='k'?3:1);s.connect(f);f.connect(g)}else s.connect(g);g.connect(out);s.start(t)}

// ---- mani e sillabe. La destra sta sui battiti, la sinistra in mezzo; se ci sono solo battiti, o gruppi di tre, le mani si alternano
// poi: quando torna ogni tamburo dopo l'ultimo colpo, se il ritmo non finisce qui
function dhands(ev,L,poi){if(L.mz)return maniZ(ev,L);let u=9;for(let i=1;i<ev.length;i++)u=Math.min(u,ev[i].t-ev[i-1].t||9);const alt=u>=L.k-1e-6||L.k===3||L.b%2===1&&L.k===1;let h='L',pt=-9;
 for(const e of ev){const gap=e.t-pt;if(e.h)h=e.h;else if(alt)h=gap>=2*L.k-1e-6?'R':other(h);else h=Math.round(e.t/u)%2?'L':'R';e.o=e.o.map((q,i)=>({...q,v:1,h:i?other(h):h}));pt=e.t}
 // sillabe, tamburo per tamburo
 const by={};ev.forEach(e=>e.o.forEach(q=>(by[q.n[0]]=by[q.n[0]]||[]).push([e.t,q])));const sh=L.k===3?1:L.k/2;
 for(const p in by)by[p].forEach(([t,q],i,a)=>{const g=(i<a.length-1?a[i+1][0]:poi&&poi[p]||t+4)-t,b=i?t-a[i-1][0]:9,s=g<=sh+1e-6,l=q.h==='L'&&b<=sh+1e-6,k=q.n[2];q.y=k==='D'?p==='S'?l?'ke':s?'te':'ten':l?s?'ko':'kon':s?'do':'don':k==='d'?q.h==='L'?'ku':'tsu':l?'ra':'ka'});return ev}
const SAY=q=>soloV(q.n[0])?q.y:q.n[2]==='D'?/^(don|ten|kon)$/.test(q.y)?q.y.toUpperCase():q.y:q.n[2]==='K'?q.y.toUpperCase():q.y;
// le parti che suona l'app
const mkAcc=L=>(L.acc||[]).flatMap((a,_,A)=>{let e,g;if(a.p==='H'){const l=songOf(L.zp||L.z);e=hands(arrange(expand(l),l,l.y?3:1).ev,l);g=1}else{const x=expand({...L,s:a.s,f:a.f}).ev;e=soloV(a.p)?maniV(x):dhands(x,L);g=(L.z?{S:.46,N:.72,O:.7,G:L.all==='HG'?1:.88,F:.92,B:/[GNOSQ]/.test((L.dr||'')+A.map(x=>x.p).join(''))?1.02:.9,C:.9,T:1.1}:{S:.6,N:.85,O:.85,G:.95,F:.95,B:.95,C:.95,T:1.15})[dk(a.p)]}return e.map(x=>({...x,p:a.p,g}))});

// ---- tamburi disegnati. Uno solo riempie la scena; più di uno si dispongono come davanti a chi suona
const SPOT={1:[[0,0,240]],2:[[52,48,186],[-142,-134,106]],3:[[0,88,162],[152,-136,106],[-156,-138,94]],4:[[0,-126,130],[0,130,128],[178,2,84],[-178,2,78]]};
class Drum{
 constructor(svg,o={}){this.svg=svg;this.o=o;this.set='';this.F={}}
 draw(set=this.set){this.set=set;const s=this.svg,P=[...set].map(dk).filter((p,i,a)=>a.indexOf(p)===i).sort((a,b)=>'GNOS'.indexOf(a)-'GNOS'.indexOf(b));s.setAttribute('viewBox','-262 -262 524 532');s.innerHTML='';s.classList.add('pan');this.F={};this.rip=[];this.D=[];
  const sp=SPOT[P.length]||SPOT[1];P.forEach((p,i)=>{let[x,y,r]=P.length===1?[0,0,{G:246,N:236,O:226,S:206}[p]]:sp[i];const k=r/242,g=el('g',{transform:`translate(${x} ${y})`},s);this.D.push({p,x,y,r,k});
   el('ellipse',{cx:0,cy:r*.1,rx:r*1.07,ry:r*1.05,fill:'url(#gSh)'},g);const im=el('image',{href:DR[p].img+'.webp',x:-262*k,y:-262*k,width:524*k,height:524*k,class:'skin'},g);im.setAttribute('preserveAspectRatio','xMidYMid');
   const pad=el('circle',{r,fill:'#0000',class:'pad',role:'button',tabindex:0,'aria-label':DR[p].n},g);
   pad.addEventListener('pointerdown',e=>{e.preventDefault();const b=pad.getBoundingClientRect(),dx=(e.clientX-b.left-b.width/2)/(b.width/2),dy=(e.clientY-b.top-b.height/2)/(b.height/2),ka=Math.hypot(dx,dy)>.8,h=dx<0?'L':'R';this.tap(p,ka?'K':'D',h,e)});
   pad.addEventListener('keydown',e=>{if(e.key==='Enter')this.tap(p,'D','R',e)});
   const many=P.length>1,q=el('g',{'pointer-events':'none'},g);for(const[id,cx,cy,rr]of[['DL',-54,14,many?66:50],['DR',54,14,many?66:50],['KL',-152,-152,30],['KR',152,-152,30]]){const G=el('g',{transform:`translate(${cx*k} ${cy*k})`},q),R=rr*k;this.F[p+id]={x:x+cx*k,y:y+cy*k,rx:R,ry:R,bl:el('circle',{r:R*1.7,opacity:0},G),fl:el('circle',{r:R,opacity:0},G),rg:el('circle',{r:R,fill:'none','stroke-width':5,opacity:0},G),t:el('text',{y:R*.17,class:'dn','font-size':Math.max(24,R*.62),opacity:0},G),t0:-9e9,hold:0,a:0,b:0}}});
  const rg=el('g',{'pointer-events':'none'},s);for(let i=0;i<10;i++)this.rip.push({c:el('circle',{r:1,fill:'none',opacity:0},rg),t0:-9e9,on:0});this.ri=0;
  this.B={};for(const h of['L','R']){const g=el('g',{'pointer-events':'none',class:'bachi',opacity:0},s),sh=el('g',{},g),b=el('g',{},g);el('rect',{x:0,y:-11,width:680,height:24,rx:12,fill:'#1b0503',opacity:.3},sh);el('rect',{x:-12,y:-13,width:690,height:26,rx:13,fill:'#d9b37a'},b);el('rect',{x:-7,y:-8,width:685,height:7,rx:3.5,fill:'#f3dcb0'},b);el('rect',{x:-12,y:-13,width:22,height:26,rx:11,fill:'#e8c892'},b);this.B[h]={g,sh,b,x:h==='L'?-150:150,y:150,z:1,t0:-9e9}}
  PANS.add(this)}
 tap(p,k,h,e){if(this.o.press&&this.o.press(p,k,h,e)===false)return;audio();drumHit(p+'.'+k,ac.currentTime+.002,.9);this.hit(p+k+h,h,0,k==='D'?p==='S'?'TEN':'DON':'KA')}
 ripple(x,y,r,c,big=1){Pan.prototype.ripple.call(this,x,y,r,c,big)}
 hit(id,h,soft,y){const f=this.F[id];if(!f)return;const k=glo(h);f.t0=performance.now();f.fl.setAttribute('fill',`url(#h${k})`);f.bl.setAttribute('fill',`url(#b${k})`);f.t.textContent=y||(id[1]==='K'?'KA':id[0]==='S'?'TEN':'DON');if(this===PP&&!still())E=Math.min(1,E+(soft?.12:id[0]==='G'?.6:.36));const b=this.B[h];if(b)b.t0=f.t0;if(!soft)this.ripple(f.x,f.y,f.rx,col(h),id[1]==='K'?.4:.9)}
 hold(id,h){const f=this.F[id];if(f){f.hold=h?1:0;if(h){f.fl.setAttribute('fill',`url(#h${glo(h)})`);f.bl.setAttribute('fill',`url(#b${glo(h)})`);f.t.textContent=id[1]==='K'?'KA':id[0]==='S'?'TEN':'DON'}}}
 lit(){} clear(){for(const k in this.F){this.F[k].hold=0;this.F[k].t0=-9e9}}
 frame(T,nxt){for(const k in this.F){const f=this.F[k],d=T-f.t0,a=f.hold?.94:d<520?.96*(1-d/520)**1.4:0;if(a!==f.a){f.fl.setAttribute('opacity',a.toFixed(2));f.t.setAttribute('opacity',Math.min(1,a*1.5).toFixed(2));f.a=a}
   const b=f.hold?.8:d<700?.95*(1-d/700)**2:0;if(b!==f.b){f.bl.setAttribute('opacity',b.toFixed(2));f.b=b}
   const n=nxt&&nxt[k];if(n){const g=still()?5:3+n[0]*n[0]*44;f.rg.setAttribute('opacity',(1-n[0]*.8).toFixed(2));f.rg.setAttribute('stroke',col(n[1]));f.rg.setAttribute('stroke-width',(3+3*(1-n[0])).toFixed(1));f.rg.setAttribute('r',(f.rx+g).toFixed(1));f.on=1}else if(f.on){f.rg.setAttribute('opacity',0);f.on=0}}
  for(const q of this.rip)if(q.on){const k=(T-q.t0)/900;if(k<0)continue;if(k>=1){q.on=0;q.c.setAttribute('opacity',0);continue}const e=1-(1-k)**2.2;q.c.setAttribute('r',(q.r+e*140*q.big).toFixed(1));q.c.setAttribute('stroke-width',(5*(1-k)+.5).toFixed(1));q.c.setAttribute('opacity',((1-k)*.5).toFixed(2))}
  // le bacchette si alzano verso il colpo che arriva, cadono e rimbalzano
  const show=this.o.sticks!==0&&!still()&&this.sticks?1:0;for(const h of['L','R']){const b=this.B[h];if(!b)continue;if(!show){if(b.on){b.g.setAttribute('opacity',0);b.on=0}continue}let best=null,u=2;for(const k in nxt||{})if(k[2]===h&&nxt[k][0]<u){u=nxt[k][0];best=this.F[k]}
   const d=T-b.t0,rx=h==='L'?-112:112,ry=118,since=Math.min(1,d/150),p=best?1-Math.min(1,u):0,m=best?p*p*(3-2*p):0,tx=best?rx+(best.x-rx)*Math.min(1,m*1.5):d<900?b.x:rx,ty=best?ry+(best.y-ry)*Math.min(1,m*1.5):d<900?b.y:ry,e=best&&u<.3?.5:.2;b.x+=(tx-b.x)*e;b.y+=(ty-b.y)*e;if(best&&u<.08){b.x=best.x;b.y=best.y}
   const z=Math.min(since,best?Math.min(1,u/.2):1)*(.35+.65*Math.min(1,d/240));b.z+=(z-b.z)*(z<b.z?.75:.35);const ex=h==='L'?-330:330,ey=300,an=Math.atan2(ey-b.y,ex-b.x)*180/Math.PI,lz=b.z*30;
   b.b.setAttribute('transform',`translate(${b.x.toFixed(1)} ${(b.y-lz).toFixed(1)}) rotate(${an.toFixed(1)}) scale(${(1+b.z*.1).toFixed(3)})`);b.sh.setAttribute('transform',`translate(${(b.x+lz*.5+4).toFixed(1)} ${(b.y+lz*.7+5).toFixed(1)}) rotate(${an.toFixed(1)})`);if(!b.on){b.g.setAttribute('opacity',1);b.on=1}}}}

// ---- orecchio per i tamburi: trova il colpo, la sua forza e se è pelle (molti bassi) o legno (quasi solo acuti).
// Un tamburo grande risuona a lungo nei bassi: per non perdere i colpi fitti si guarda anche l'attacco sopra i 350 Hz,
// e dai bassi di ogni colpo si toglie quello che stava ancora suonando prima
class DrumEar{
 constructor(sr,cal,voce){this.sr=sr;this.cal=cal||null;this.gap=voce||.07;const lp=f=>1-Math.exp(-2*Math.PI*f/sr),tc=t=>1-Math.exp(-1/(sr*t));this.al=lp(420);this.ah=Math.exp(-2*Math.PI*1100/sr);this.am=lp(350);this.kf=tc(.0016);this.kr=tc(.006);this.ks=tc(.05);this.k2=tc(.03);this.n=0;this.lo=this.l2=this.hp=this.px=this.m1=this.m2=0;this.fast=this.slow=this.f2=this.s2=1e-7;this.le=0;this.last=-1e9;this.cap=null;this.floor=6e-6}
 // campioni e istante del primo campione; restituisce [{t, k:'D'|'K', r, lv}]
 push(x,t0){const o=[],sr=this.sr,W=sr*.032|0;for(let i=0;i<x.length;i++){const v=x[i];this.lo+=this.al*(v-this.lo);this.l2+=this.al*(this.lo-this.l2);this.hp=this.ah*(this.hp+v-this.px);this.px=v;const e=v*v,q=this.l2*this.l2;
   this.m1+=this.am*(v-this.m1);const a=v-this.m1;this.m2+=this.am*(a-this.m2);const b=a-this.m2,z=b*b;this.fast+=(e>this.fast?this.kf:this.kr)*(e-this.fast);this.f2+=(z>this.f2?this.kf:this.kr)*(z-this.f2);
   const c=this.cap;if(c){c.l+=q;c.h+=this.hp*this.hp;c.p=Math.max(c.p,Math.abs(v));if(++c.n>=W){const r=Math.log10((Math.max(c.l*.04,c.l-c.e*W*.9)+1e-9)/(c.h+1e-9));o.push({t:c.t,k:this.is(r),r,lv:c.p,h:c.h/W});this.cap=null}}
   else if(this.n>sr*.15&&this.n-this.last>sr*this.gap&&(this.fast>this.slow*5.5&&this.fast>this.floor||this.f2>this.s2*9&&this.f2>this.floor*.5&&this.f2>this.slow*.004)){this.last=this.n;this.cap={t:t0+i/sr-.0012,l:0,h:0,p:0,n:0,e:this.le}}
   this.slow+=this.ks*(Math.min(e,this.fast)-this.slow);this.s2+=this.k2*(Math.min(z,this.f2)-this.s2);if(!this.cap)this.le+=this.k2*(q-this.le);this.n++}return o}
 is(r){const c=this.cal;return c&&c.d!=null?Math.abs(r-c.d)<=Math.abs(r-c.k)?'D':'K':r>=.15?'D':'K'}}

// ---- a tempo: ogni colpo atteso aspetta il tuo, dal tocco sullo schermo o dal microfono
let J=null;const TOL=()=>[.06,.06,.048,.034][S.tl||1];
const outLat=()=>ac?(ac.outputLatency||ac.baseLatency||0):0;
const judging=()=>((!!L.dr&&!L.z&&!soloV(L.dr)||!!L.es)&&S.mode==='w'||voto())&&!room();
function jStart(era){J={q:[],res:[],extra:0,typ:0,lv:[],one:new Set([...(L.dr||'H')].map(dk)).size===1,ph:{},lat:0,tocco:0,tic:[],vo:[],vr:null};giroJ(era)}
function jAdd(t,e,dn){if(!J||guidata(e.t))return;const g=.42*Math.min(e.gp||9,2*L.k)/rate(),w=Math.max(.06,Math.min(.19,g));e.o.forEach(q=>{if(!giudica(q))return;const y=q.n[1]==='.',f=y&&eF(q.n);J.q.push({t,i:e.ix,p:y?q.n[0]:'H',k:y?f?q.n[2]:q.n[2].toUpperCase():q.n,h:q.h,w:f?Math.max(w,Math.min(.24,g*1.1)):w,dn,pi:pianoV(q)?1:0})})}
// t: istante del colpo sull'orologio dell'audio; p e k mancano quando non si possono sapere
function jHit(t,p,k,lv,h){if(!J||!playing)return;if(L.es&&!J.tocco){J.tocco=1;J.res=[];J.ph={};J.typ=J.extra=0}let b=null,bd=9;for(const x of J.q){const d=t-x.t;if(Math.abs(d)>x.w||p&&x.p!==p)continue;const c=Math.abs(d)+(k&&x.k!==k?.03:0)+(h&&x.h!==h?.012:0);if(c<bd){bd=c;b=x}}
 if(!b){if(lin()>from-.3*rate()&&!(J.mi&&/[TG]/.test(L.dr||''))){J.extra++;UI.jx&&UI.jx()}return null}J.q.splice(J.q.indexOf(b),1);const d=t-b.t,ok=!k||b.k===k,r={...b,d,ok,hit:1,lv:lv||0,got:k};jRes(r);return r}
function jRes(r){J.res.push(r);if(!r.hit&&r.pi&&J.mi)return;if(r.hit&&!r.ok)J.typ++;const i=r.i,k=UI.kOf?UI.kOf(i):0,z=J.ph[k]||(J.ph[k]={n:0,g:0});z.n++;if(r.hit&&r.ok&&Math.abs(r.d)<=TOL())z.g++;UI.judge&&UI.judge(r)}
function jTick(){if(!J)return;const n=ac.currentTime-J.lat;const m=margine();while(J.q.length&&J.q[0].t+J.q[0].w<n-m)jRes({...J.q.shift(),hit:0,ok:0,d:0})}
// quanto ritardo c'è tra quando un suono parte dal telefono e quando il microfono lo sente: misurato nella taratura, altrimenti stimato
const micLat=()=>S.rt||outLat()+.035;
function drumHeard(o){if(onEar)return onEar(o);if(UI.dheard)UI.dheard(o);if(J)sentito(o.t,J.one?dk(L.dr[0]):null,J.one&&S.tc[dk(L.dr[0])]&&L.dr!=='T'?o.k:null,o.lv)}
// il tocco sullo schermo: si usa l'istante vero del dito
const touchT=e=>ac.currentTime-Math.max(0,Math.min(.2,(performance.now()-(e&&e.timeStamp||performance.now()))/1000))-outLat();

// ---- riepilogo di una prova
function jSum(){const r=J.res,h=x=>{const a=r.filter(z=>z.h===x&&z.hit),m=a.length?a.reduce((s,z)=>s+z.d,0)/a.length:0,b={};a.forEach(z=>{const k=Math.max(-6,Math.min(6,Math.round(z.d/.012)));b[k]=(b[k]||0)+1});return{n:a.length,m,b,sd:a.length?Math.sqrt(a.reduce((s,z)=>s+(z.d-m)**2,0)/a.length):0,lv:a.length?a.reduce((s,z)=>s+z.lv,0)/a.length:0}},hit=r.filter(z=>z.hit).length,good=r.filter(z=>z.hit&&z.ok&&Math.abs(z.d)<=TOL()).length;return{tot:r.length,hit,good,typ:J.typ,extra:J.extra,L:h('L'),R:h('R'),pc:r.length?Math.round(good/r.length*100):0}}
