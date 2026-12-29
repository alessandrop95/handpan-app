'use strict';
// Il flauto di bambù e le campane: suono, disegno e note. Accompagnano handpan e tamburi, e ognuno ha la sua parte da suonare.
// F flauto (shakuhachi in Re), C gong e quattro campane rin. Nel resto dell'app valgono come un tamburo in più: stessa stanza, stesse frasi, stesso lettore.
Object.assign(DR,{F:{n:'Flauto',a:'il flauto',img:'flauto',d:'Di bambù, si chiama shakuhachi. Canta sopra gli altri.',z:.9},C:{n:'Campane',a:'le campane',img:'gong',d:'Un gong e quattro campane rin: aprono, chiudono, restano nell\'aria.',z:1.05}});
// il flauto ha dodici note, dal Re grave al La acuto; le campane sono il gong (Re), poi Re Fa La Do. Una lettera a testa, fuori dall'alfabeto delle altre
const FLN=['D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5','A5'],FLC='0123456789AB',CAN=['D3','D5','F5','A5','C6'],FLT='αβγδεζηθικλμ',CAT='абвгд';
[...FLT].forEach((c,i)=>{TOK[c]='F.'+FLC[i];INV['F.'+FLC[i]]=c});[...CAT].forEach((c,i)=>{TOK[c]='C.'+i;INV['C.'+i]=c});
const eF=n=>n[1]==='.'&&n[0]==='F',eC=n=>n[1]==='.'&&n[0]==='C',iV=n=>n[0]==='F'?FLC.indexOf(n[2]):+n[2],notaV=n=>n==='C.0'?'gong':lab((n[0]==='F'?FLN:CAN)[iV(n)]);

// ---- suono. Il flauto nasce da una nota vera di shakuhachi, rifatta a sei altezze (fiati.py): ogni nota è [inizio, giro da, giro a, durata] nel file.
// Il pezzo tra "giro da" e "giro a" si ripete senza che si senta, così una nota può durare quanto serve. Le altre sei si ricavano spostando le prime di uno o due semitoni
Object.assign(TS,{F:{f:'flauto',s:[[.03,1.02,2.72871,2.889],[2.9687,1.02,2.7259,2.886],[5.9046,1.02,2.72837,2.888],[8.843,1.02,2.71635,2.876],[11.7693,1.02,2.73029,2.89],[14.7096,1.02,2.72848,2.888]],q:[[0,0],[0,2],[1,0],[1,2],[2,0],[2,1],[3,0],[3,2],[4,0],[4,1],[5,0],[5,2]]},
 C:{f:'gong',s:[[.03,8.2],[8.29,7.2]]}});
Object.assign(LOUD,{F:[2.9,2.7],C:[1.8,2.1]});Object.assign(SALA,{F:.42,C:.12});Object.assign(POSTO,{F:-.26,C:.22});Object.assign(TAGLIO,{F:[180,1400,1],C:[110,420,4]});
let FV=null,FA=[];// FV: l'ultima nota del flauto: se la prossima comincia dove finisce questa, si lega nello stesso respiro
// du negativo: la frase finisce qui, e la nota si spegne piano come il fiato
function fiato(n,t,v=1,du=.5,sp){const fine=du<0;du=Math.max(.05,Math.abs(du));const i=iV(n),b=TB.F,T=TS.F,[s,st]=T.q[i],[p,a,e]=T.s[s];if(!b)return fiatoS(FLN[i],t,v,du);
 const z=sp?sp.b:'F',x=ac.createBufferSource(),g=ac.createGain(),q=via(z),lega=FV&&FV.c===ac&&FV.z===z&&Math.abs(FV.f-t)<.045&&t>FV.t,A=v*(.96+Math.random()*.08),f=t+du,R=fine?Math.min(.4,.12+du*.25):Math.min(.17,.05+du*.3);if(sp&&q.px!==sp.px){q.px=sp.px;q.dove()}
 x.buffer=b;x.loop=true;x.loopStart=p+a;x.loopEnd=p+e;x.playbackRate.value=2**((st+(Math.random()-.5)*.07)/12);
 if(lega){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(A*.86,t+.05);g.gain.linearRampToValueAtTime(A,t+.2)}else g.gain.setValueAtTime(A,t);
 const u=Math.max(t+(lega?.21:.03),f-.03);if(fine&&du>.6){g.gain.setValueAtTime(A,Math.max(t+.22,f-Math.min(1,du*.45)));g.gain.linearRampToValueAtTime(A*.6,u)}else g.gain.setValueAtTime(A,u);g.gain.setTargetAtTime(0,u,R/3);x.connect(g);g.connect(q.g);x.start(t,p+(lega?.19:0));x.stop(u+R*2.2);
 // se intanto comincia un'altra nota, la prima si spegne subito: chi soffia ha un fiato solo
 if(FV&&FV.c===ac&&FV.z===z&&FV.f>t+.045&&FV.t<t){try{FV.g.gain.cancelScheduledValues(t);FV.g.gain.setTargetAtTime(0,t,.022);FV.x.stop(t+.2)}catch{}}
 FA=FA.filter(q=>q.c===ac&&q.f>ac.currentTime);FA.push(FV={c:ac,t,f,g,x,z});return FV}
// chi ferma il brano ferma anche il fiato: una nota lunga, altrimenti, andrebbe avanti da sola
function taci(){for(const h of FA)if(h.c===ac){const t=ac.currentTime;try{h.g.gain.cancelScheduledValues(t);h.g.gain.setTargetAtTime(0,t,.04);h.x.stop(t+.3)}catch{}}FA=[];FV=null}
// una nota tenuta col dito: suona finché non la si lascia
function fiatoTieni(n,v=.95,sp){audio();const h=fiato(n,ac.currentTime+.003,v,30,sp);return()=>{if(!h||h.c!==ac)return;const t=ac.currentTime;h.f=t;try{h.g.gain.cancelScheduledValues(t);h.g.gain.setTargetAtTime(0,t+.01,.05);h.x.stop(t+.4)}catch{}}}
// di riserva, se il file non si apre: un flauto semplice
function fiatoS(n,t,v,du){const f=hz(n);for(const[m,g]of[[1,.2],[2,.045],[3,.03]])osc(f*m,t,g*v,Math.max(.25,du+.15),.05);noise(t,1800,.25*v,.06)}
// le campane rin si calcolano: ogni modo di vibrare è una coppia di suoni vicinissimi, e dalla loro differenza nasce il battito lento "uon, uon"
const RIN={},MODI=[[1,.95,3.4,.55],[2.78,.5,1.75,1],[5.18,.24,.8,1.7],[8.2,.11,.36,2.4],[11.7,.05,.17,3.1]];
function rinB(i){const sr=ac.sampleRate,k=i+'.'+sr;if(RIN[k])return RIN[k];const f0=hz(CAN[i]),T=[0,6.4,5.8,5.2,4.6][i],n=sr*T|0,b=ac.createBuffer(1,n,sr),a=b.getChannelData(0),cal=(587/f0)**.6;let s=i*97+13;const rnd=()=>(s=s*16807%2147483647)/1073741823.5-1;
 for(const[r,g,tau,bt]of MODI)for(const[d,q]of[[-.5,1],[.5,.62]]){const f=f0*r+d*bt*(1+i*.12);if(f>sr*.45)continue;
  const w=2*Math.PI*f/sr,c=2*Math.cos(w)*Math.exp(-1/(sr*tau*cal)),e=Math.exp(-2/(sr*tau*cal));let y1=0,y2=0;const x0=Math.sin(w)*g*q;for(let j=0;j<n;j++){const y=j?c*y1-e*y2:0;const o=j===1?x0:y;a[j]+=o;y2=y1;y1=o;if(j>sr&&Math.abs(y1)+Math.abs(y2)<2e-5)break}}
 // il tocco del battente di legno, e l'attacco un poco arrotondato
 let l=0;const al=1-Math.exp(-2*Math.PI*2600/sr);for(let j=0;j<sr*.02;j++){l+=al*(rnd()-l);a[j]+=l*.5*Math.exp(-j/sr/.0028)}
 let m=0;for(let j=0;j<n;j++)m=Math.max(m,Math.abs(a[j]));const at=sr*.0016,fi=sr*1.4;for(let j=0;j<n;j++)a[j]*=.36/m*Math.min(1,(j+1)/at)*Math.min(1,(n-j)/fi)**1.4;return RIN[k]=b}
function campana(n,t,v=1,sp,lu=1){const i=iV(n),x=ac.createBufferSource(),g=ac.createGain(),z=sp?sp.b:'C',q=via(z);if(sp&&q.px!==sp.px){q.px=sp.px;q.dove()}
 if(i){x.buffer=rinB(i);x.playbackRate.value=1+(Math.random()-.5)*.0012;g.gain.value=v*(.95+Math.random()*.1);x.connect(g);g.connect(q.g);x.start(t);return}
 if(!TB.C){for(const[m,k,d]of[[1,.4,5],[2,.3,4],[2.41,.2,3],[2.9,.18,2.6],[3.94,.12,2]])osc(146.8*m,t,k*v,d*lu,.012);noise(t,500,.3*v,.1);return}
 const p=v<.75,s=TS.C.s[p?1:0];x.buffer=TB.C;x.playbackRate.value=1+(Math.random()-.5)*.003;g.gain.value=v*(p?1.6:1);x.connect(g);g.connect(q.g);x.start(t,s[0],s[1])}
const suonaV=(n,t,v,du,sp,lu)=>n[0]==='F'?fiato(n,t,v,du,sp):campana(n,t,v,sp,lu);

// ---- da che parte sta ogni nota: a sinistra le foglie dispari e le campane grandi. y: che cosa si legge quando suona
const latoV=n=>n[0]==='F'?iV(n)%2?'R':'L':n==='C.0'||iV(n)>2?'R':'L';
function maniV(ev){ev.forEach((e,i)=>{if(e.o[0].n[0]==='F')e.fr=i===ev.length-1||ev[i+1].t>e.t+e.d+1e-3});for(const e of ev)e.o=e.o.map(q=>({...q,v:q.v||1,h:latoV(q.n),y:notaV(q.n)}));return ev}
// la diteggiatura dello shakuhachi, dal foro in basso a quello in alto: 1 chiuso, 0 aperto, .5 mezzo. Il pollice, dietro, resta sempre chiuso; dal Re acuto in su le dita si ripetono e cambia il soffio
const DITA=[[1,1,1,1],[.5,1,1,1],[0,1,1,1],[0,0,1,1],[0,0,0,1],[1,1,1,0],[1,1,0,0],[1,1,1,1],[.5,1,1,1],[0,1,1,1],[0,0,1,1],[0,0,0,1]];

// ---- disegno del flauto: la canna in mezzo, le note come foglie ai lati, che salgono a zig-zag
const FOGLIA='M34 10C58-28 112-44 158-36C196-29 230-14 254 8C226 26 186 40 146 40C104 40 60 34 34 10Z',FORIY=[134,83,32,-19],FORIX=[-5.4,-7.2,-8.2,-8.5];// dove cadono i fori sulla canna, che è appena curva
class Vento{// quello che flauto e campane hanno in comune
 constructor(svg,o={}){this.svg=svg;this.o=o;this.F={};this.tx=this.ty=0}
 base(){const s=this.svg;s.setAttribute('viewBox','-262 -262 524 532');s.innerHTML='';s.classList.add('pan');s.style.transform='';this.F={};this.rip=[];return s}
 onde(s){const rg=el('g',{'pointer-events':'none'},s);for(let i=0;i<10;i++)this.rip.push({c:el('circle',{r:1,fill:'none',opacity:0},rg),t0:-9e9,on:0});this.ri=0;PANS.add(this)}
 ripple(x,y,r,c,big=1){Pan.prototype.ripple.call(this,x,y,r,c,big)}
 hold(id,h){const f=this.F[id];if(f){f.hold=h?1:0;if(h)this.tinta(f,h)}}
 tinta(f,h){const k=glo(h);f.fl.setAttribute('fill',`url(#h${k})`);if(f.bl)f.bl.setAttribute('fill',`url(#b${k})`)}
 lit(){}chiudi(){PANS.delete(this);if(this.leva)for(const k of['pointerup','pointercancel'])window.removeEventListener(k,this.leva);this.leva=null}
 clear(){for(const k in this.F){const f=this.F[k];f.hold=0;f.t0=-9e9;f.fino=0}}
 frame(T,nxt){for(const k in this.F){const f=this.F[k],d=T-f.t0,tiene=f.fino>T,u=tiene?0:d-Math.max(0,f.fino-f.t0),a=f.hold?.94:tiene?.9:u<620?.92*(1-Math.max(0,u)/620)**1.5:0;if(a!==f.a){f.fl.setAttribute('opacity',a.toFixed(2));f.a=a;if(f.accende)f.accende(a)}
   if(f.bl){const b=f.hold?.7:tiene?.62:u<900?.7*(1-Math.max(0,u)/900)**2:0;if(b!==f.b){f.bl.setAttribute('opacity',b.toFixed(2));f.b=b}}
   const n=nxt&&nxt[k];if(n){this.anello(f,n[0]);f.rg.setAttribute('opacity',(1-n[0]*.8).toFixed(2));f.rg.setAttribute('stroke',col(n[1]));f.on=1}else if(f.on){f.rg.setAttribute('opacity',0);f.on=0}}
  for(const q of this.rip)if(q.on){const k=(T-q.t0)/900;if(k<0)continue;if(k>=1){q.on=0;q.c.setAttribute('opacity',0);continue}const e=1-(1-k)**2.2;q.c.setAttribute('r',(q.r+e*140*q.big).toFixed(1));q.c.setAttribute('stroke-width',(5*(1-k)+.5).toFixed(1));q.c.setAttribute('opacity',((1-k)*.5).toFixed(2))}
  if(this.dopo)this.dopo(T,nxt)}
}
class Flauto extends Vento{
 draw(){const s=this.base();el('ellipse',{cx:0,cy:262,rx:70,ry:12,fill:'#000',opacity:.18},s);const c=el('g',{transform:'translate(0 4) rotate(-45) scale(.85)'},s);el('image',{href:'flauto.webp',x:-262,y:-262,width:524,height:524},c);this.D=[];
  FLN.forEach((n,i)=>{const R=i%2,y=226-(i>>1)*84-(R?30:0),g=el('g',{class:'pad fog',transform:`translate(0 ${y})`,tabindex:0,role:'button','aria-label':`Nota ${i+1}, ${lab(n)}`},s),m=el('g',{transform:R?'':'scale(-1 1)'},g);
   el('rect',{x:28,y:-44,width:234,height:86,fill:'#0000'},m);el('path',{d:FOGLIA,class:'fo'},m);el('path',{d:'M40 9C96 2 176-2 246 7',class:'ner'},m);
   const bl=el('path',{d:FOGLIA,transform:'translate(-18 -.5) scale(1.12 1.35)',opacity:0,'pointer-events':'none'},m),fl=el('path',{d:FOGLIA,opacity:0,'pointer-events':'none'},m),rg=el('path',{d:FOGLIA,fill:'none','stroke-width':4,'vector-effect':'non-scaling-stroke',opacity:0,'pointer-events':'none'},m),q=el('g',{transform:`translate(${R?146:-146} 0)`},g);
   scritta(q,lab(n),7,30);scritta(q,String(i+1),27,16,.8);const id='F'+FLC[i];this.F[id]={i,id,x:R?146:-146,y,rx:60,ry:36,bl,fl,rg,m,R,t0:-9e9,fino:0,hold:0,a:0,b:0};
   g.addEventListener('pointerdown',e=>{e.preventDefault();this.giu(i,e)});g.addEventListener('keydown',e=>{if(e.key==='Enter'){this.suona(i,.5);if(this.o.tap)this.o.tap('F.'+FLC[i],this,e)}})});
  FORIY.forEach((y,j)=>{const g=el('g',{'pointer-events':'none'},s);this.D.push({c:el('circle',{cx:FORIX[j],cy:y,r:14,class:'dito'},g),m:el('path',{d:`M${FORIX[j]-14} ${y}a14 14 0 0 0 28 0Z`,class:'dito'},g),v:-1})});this.dita(0);this.onde(s);this.vivi=new Map;
  if(!this.leva){this.leva=e=>{const v=this.vivi&&this.vivi.get(e.pointerId);if(v){this.vivi.delete(e.pointerId);v()}};for(const k of['pointerup','pointercancel'])window.addEventListener(k,this.leva)}}
 // il dito resta giù, la nota resta su
 giu(i,e){const n='F.'+FLC[i],id='F'+FLC[i];if(this.o.press&&this.o.press(n,this)===false)return;for(const v of this.vivi.values())v();this.vivi.clear();const s=fiatoTieni(n);this.hit(id,latoV(n),0,'',40);this.vivi.set(e.pointerId,()=>{s();const f=this.F[id];if(f)f.fino=performance.now();if(this.o.su)this.o.su(n)});if(this.o.tap)this.o.tap(n,this,e)}
 suona(i,du){audio();fiato('F.'+FLC[i],ac.currentTime+.003,.95,du);this.hit('F'+FLC[i],i%2?'R':'L',0,'',du)}
 dita(i){this.di=i;DITA[i].forEach((v,j)=>{const d=this.D[j];if(d.v===v)return;d.v=v;d.c.style.opacity=v===1?1:0;d.m.style.opacity=v===.5?1:0})}
 hit(id,h,soft,y,du=0){const f=this.F[id];if(!f)return;const T=performance.now();for(const k in this.F)if(this.F[k].fino>T)this.F[k].fino=T;this.tinta(f,h);f.t0=T;f.fino=du>.25?T+du*1000-60:0;this.dita(f.i);if(this===PP&&!still())E=Math.min(1,E+(soft?.14:.3));if(!soft)this.ripple(f.x,f.y,34,col(h),.7)}
 anello(f,k){const z=still()?1.08:1.04+k*k*.42;f.rg.setAttribute('transform',`translate(${(146-146*z).toFixed(1)} 0) scale(${z.toFixed(3)})`)}
 // prima di una nota le dita si preparano
 dopo(T,nxt){if(!nxt)return;let b=null,m=.55;for(const k in nxt){const f=this.F[k];if(f&&nxt[k][0]<m){m=nxt[k][0];b=f}}if(b&&b.i!==this.di&&!Object.values(this.F).some(f=>f.fino>T||T-f.t0<120))this.dita(b.i)}}
// il gong in alto, le quattro campane davanti, dalla più grande alla più piccola
const CAP=[[0,-74,180],[-187,194,69],[-42,200,62],[88,205,55],[205,209,49]];
class Campane extends Vento{
 draw(){const s=this.base();CAP.forEach(([x,y,r],i)=>{const g=el('g',{transform:`translate(${x} ${y})`},s),k=r/242;el('ellipse',{cx:0,cy:r*.1,rx:r*1.07,ry:r*1.05,fill:'url(#gSh)'},g);const im=el('image',{href:(i?'rin':'gong')+'.webp',x:-262*k,y:-262*k,width:524*k,height:524*k,class:'skin'},g);
   const p=el('circle',{r:r*(i?1.08:1),fill:'#0000',class:'pad',role:'button',tabindex:0,'aria-label':i?'Campana, '+lab(CAN[i]):'Gong'},g),R=i?r*.58:r*.42,q=el('g',{'pointer-events':'none'},g),bl=el('circle',{r:R*1.75,opacity:0},q),fl=el('circle',{r:R,opacity:0},q),rg=el('circle',{r:R,fill:'none','stroke-width':5,opacity:0},q);
   const f=this.F['C'+i]={i,x,y,rx:R,ry:R,r,bl,fl,rg,im,t0:-9e9,fino:0,hold:0,a:0,b:0};if(i)scritta(q,lab(CAN[i]),r*.13,Math.max(24,r*.42));else{const t=el('text',{y:10,class:'dn','font-size':40,opacity:0},q);t.textContent='GONG';f.accende=a=>t.setAttribute('opacity',Math.min(1,a*1.4).toFixed(2))}
   const v=e=>{if(i||!e.clientX)return 1;const b=p.getBoundingClientRect();return Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)/(b.width/2)>.62?.5:1},tap=e=>{e.preventDefault();const n='C.'+i,z=v(e);if(this.o.press&&this.o.press(n,this,z)===false)return;audio();const w=!i&&!TB.C&&!TNO.C&&tamLoad('C'),go=()=>campana(n,ac.currentTime+.003,z);w?w.then(go):go();this.hit('C'+i,latoV(n),z<1);if(this.o.tap)this.o.tap(n,this,e,z)};
   p.addEventListener('pointerdown',tap);p.addEventListener('keydown',e=>{if(e.key==='Enter')tap(e)})});this.onde(s)}
 hit(id,h,soft){const f=this.F[id];if(!f)return;this.tinta(f,h);f.t0=performance.now();if(this===PP&&!still())E=Math.min(1,E+(f.i?.24:.7));this.ripple(f.x,f.y,f.rx,col(h),f.i?.55:1.3);if(!soft&&!f.i)setTimeout(()=>this.F[id]===f&&this.ripple(f.x,f.y,f.rx,col(h),1.7),420);
  if(!still()&&f.im.animate)f.im.animate(f.i?[{transform:'scale(.97)'},{transform:'none'}]:[{transform:'none'},{transform:`scale(${soft?.992:.978}) rotate(.5deg)`,offset:.08},{transform:'rotate(-.4deg)',offset:.35},{transform:'rotate(.2deg)',offset:.65},{transform:'none'}],{duration:f.i?320:1900,easing:'ease-out'})}
 anello(f,k){const g=still()?5:3+k*k*44;f.rg.setAttribute('stroke-width',(3+3*(1-k)).toFixed(1));f.rg.setAttribute('r',(f.rx+g).toFixed(1))}}
// lo strumento da disegnare per una parte che non è l'handpan
const disegna=(svg,ps,o)=>{const d=ps==='F'?new Flauto(svg,o):ps==='C'?new Campane(svg,o):new Drum(svg,o);d.draw(ps);return d},soloV=ps=>ps==='F'||ps==='C';
