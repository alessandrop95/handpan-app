'use strict';
// Aspetto e animazioni: come vedere la nota da suonare, con l'anteprima dal vivo; poi tema, movimenti e vibrazione. Le animazioni stanno in luci.js.
// La stessa scelta si apre anche nel lettore, da Strumenti: lì l'anteprima è lo strumento vero, con le note del brano che si sta suonando.
Object.assign(I,{luci:'<circle cx="12" cy="12" r="3.600"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800"/>'});

// un campione è una nota sola (due per la pallina, tre per il faro), che fa vedere un'animazione nel suo riquadro. o.pelle: la nota è la pelle di un tamburo
class Campione extends Vento{
 constructor(svg,gd,o={}){super(svg,o);this.gd=gd;this.uno=1;this.lar=230;this.pelle=o.pelle;this.draw()}
 draw(){const s=this.base();s.setAttribute('viewBox','-115 -80 230 160');
  ({palla:[[-58,32,35],[58,32,35]],faro:[[-74,24,33],[0,-22,33],[74,24,33]]}[this.gd]||[[0,0,50]]).forEach(([x,y,r],i)=>{const g=el('g',{class:'pad',transform:`translate(${x} ${y})`},s);el('circle',{r,cy:4,fill:'#000',opacity:.35},g);el('circle',{r,fill:this.pelle?'#efd9b0':'url(#gPad)',stroke:this.pelle?'#7a2a1c':'#93a1a7','stroke-width':this.pelle?6:2.5},g);
   const bl=el('circle',{r:r*1.7,opacity:0},g),fl=el('circle',{r,opacity:0},g),rg=el('circle',{r,fill:'none',opacity:0},g);this.F['c'+i]={x,y,rx:r,ry:r,bl,fl,rg,t0:-9e9,fino:0,hold:0,a:0,b:0}});this.onde(s)}
 hit(id,h){const f=this.F[id];if(!f)return;this.tinta(f,h);f.t0=performance.now();this.ripple(f.x,f.y,f.rx,col(h),.3)}
 frame(T,nxt){const c=this.corsa;if(c){const k=1-(T-c.t0)/750;if(k>0)nxt=this.gd==='palla'?{c1:[k,c.h]}:{[this.gd==='faro'?'c1':'c0']:[k,c.h]};else{nxt=null;if(!c.via){c.via=1;this.hit(this.gd==='palla'||this.gd==='faro'?'c1':'c0',c.h);if(c.f)c.f()}if(k<-1.3){this.corsa=null;return this.posa(c.h)}}}else if(this.fisso)return;super.frame(T,nxt)}
 // fermo a metà strada: così si capisce che cosa fa anche un'animazione che non è scelta
 posa(h='L'){this.clear();for(const q of this.rip){q.on=0;q.c.setAttribute('opacity',0)}this.corsa=null;this.fisso=0;const T=performance.now(),v=n=>super.frame(T,n);if(this.pl)viaPalla(this);if(this.gd==='palla'){v({c0:[0,h]});v({c1:[1,h]})}this.fisso=1;v(this.gd==='palla'?{c1:[.5,h]}:this.gd==='faro'?{c1:[.18,h]}:{c0:[{pieno:.36,luce:.22,giro:.34}[this.gd]||.5,h]})}
 parte(){if(!this.fisso)return;this.fisso=0;this.nxt=null;if(this.pl)viaPalla(this)}
 // una volta sola, dall'inizio al colpo; f: che cosa fare quando arriva
 una(h,f){this.fisso=0;if(this.gd==='palla')super.frame(performance.now(),{c0:[0,h]});this.corsa={t0:performance.now(),h,f}}}

// ---- l'anteprima. LU: il tempo comune, i campioni e lo strumento; un passo dura 0,8 secondi
let LU=null,LUA='';
const LUPS=[['H','Handpan'],['N','Tamburo'],['B','Shinobue']],PASSO=.8;
// che cosa suona ogni strumento: a ogni passo una nota, due insieme, o niente
function luPassi(p){if(p==='H'){const d=x=>layout().filter(q=>q.side===x).map(q=>q.id),l=d('L'),r=d('R'),q=(a,i)=>a[i%a.length];return[[['D3','R']],[[q(l,1),'L']],[[q(r,1),'R']],[[q(l,2),'L']],[[q(r,0),'R'],[q(l,1),'L']],0,[[q(r,2),'R']],[[q(r,2),'R']],[[q(l,0),'L']],0]}
 if(p==='B'){const c=(i,h)=>[['B'+BLC[i],h]];return[c(4,'R'),c(5,'R'),c(8,'L'),c(9,'L'),c(8,'L'),0,c(5,'R'),c(5,'R'),c(4,'R'),0]}
 const d=(k,h)=>[p+k+h,h];return[[d('D','R')],[d('D','L')],[d('D','R'),d('D','L')],0,[d('K','R')],[d('D','L')],[d('D','R')],[d('D','R')],[d('K','L')],0]}
const luCampo=(gd,i)=>gd==='palla'?['c'+(i&1),'L']:i&1?0:[gd==='faro'?'c'+[1,0,2][(i>>1)%3]:'c0','LR'[i>>1&1]];
// i riquadri: quello scelto si muove, gli altri stanno fermi a metà
const luFermi=()=>{for(const c of LU?LU.c:[])if(c.gd===stileG())c.parte();else c.posa()};
function luMonta(dove){for(const c of LU?LU.c:[])c.chiudi();LU={t0:performance.now()+900,i:0,c:[...dove.querySelectorAll('.lug button')].map(b=>new Campione(b.firstChild,b.dataset.v)),e:null};luFermi()}
function luStrum(){const s=$('lupan');if(!s)return;if(VP&&VP.chiudi)VP.chiudi();else if(VP)PANS.delete(VP);const p=LUA,e=luPassi(p);s.parentNode.dataset.p=p;if(p==='H')VP=new Pan(s,{});else{VP=disegna(s,p,p==='B'?{riempi:1,usa:[...new Set(e.flat().filter(Boolean).map(x=>x[0]))]}:{});VP.sticks=1;tamLoad(p)}LU.e=e}
// quello che arriva nei prossimi tre quarti di secondo, e i colpi quando è il momento
function luGiro(T){const z=LU;if(!z)return;let u=(T-z.t0)/1000/PASSO;if(u-z.i>3){/* il telefono era in secondo piano */z.t0+=(u-z.i)*1000*PASSO;u=z.i}
 const c=z.c.find(x=>!x.fisso),p=z.e&&VP,lead=.75/PASSO;for(;z.i<=u;z.i++){const a=p&&z.e[z.i%z.e.length];if(a)for(const[k,h]of a)p.hit(k,h,0,'',.6);const b=c&&luCampo(c.gd,z.i);if(b)c.hit(...b)}
 const x={},y={};for(let i=z.i;i<u+lead;i++){const k=(i-u)/lead,a=p&&z.e[i%z.e.length];if(a)for(const[q,h]of a)if(!x[q])x[q]=[k,h];const b=c&&luCampo(c.gd,i);if(b&&!y[b[0]])y[b[0]]=[k,b[1]]}if(p)p.nxt=x;if(c)c.nxt=y}

// ---- la pagina
const luScelte=()=>`<div class="lug" role="group" aria-label="Come vedere la nota da suonare">${Object.keys(GUIDE).map(k=>`<button data-act="lug" data-v="${k}" aria-pressed="${k===stileG()}"><svg aria-hidden="true"></svg><span>${GUIDE[k].n}</span></button>`).join('')}</div><p class="sub lud" id="lud" role="status">${GUIDE[stileG()].d}</p><h2 class="luh">Intensità</h2>${seg('lui',FORZE,forzaG())}`;
R.aspetto=()=>{if(!LUA)LUA=S.area==='t'?'N':'H';return`<div class="w asp">${top1('Aspetto e animazioni')}<div class="luw"><div class="lus" data-p="${LUA}"><svg id="lupan" role="group" aria-label="Anteprima"></svg><div class="lusc" role="group" aria-label="Dove vederla">${LUPS.map(([k,n])=>`<button data-act="lustr" data-v="${k}" aria-label="${n}" aria-pressed="${k===LUA}">${img(k,42)}</button>`).join('')}</div></div><div>${luScelte()}<div class="acts"><button class="btn alt" data-act="luprova">${ic('play')}Provala su un brano</button></div></div></div>
 <h2>Tema</h2>${seg('theme',[['auto','Automatico'],['light','Chiaro'],['dark','Scuro']],S.theme)}
 <h2>Il resto dell'app</h2>${sw('motion','Movimenti','Transizioni, onde e figure che si muovono')}${sw('hap','Vibrazione','Un tocco leggero quando prendi la nota giusta')}</div>`};
AFTER.aspetto=()=>{luMonta(view);luStrum();onFrame=luGiro};
// il brano per provarla: l'ultimo aperto, se è per quello strumento
const luBrano=()=>{const l=byId(S.id),p=l&&!l.jam&&!l.es?l.dr||'H':'';return p===LUA?S.id:{H:'ode',N:'k:festa:N',B:'z:furin:B'}[LUA]};

// ---- nel lettore. LUV: chiamata a ogni fotogramma prima di disegnare lo strumento. A brano fermo fa vedere in silenzio le note che vengono dopo, e poi ricomincia
const luRiga=()=>`<button class="opt vai" data-act="luci"><span><b>Come vedere le note</b><small>${GUIDE[stileG()].n}, intensità ${FORZE[forzaG()][1].toLowerCase()}</small></span>${ic('next')}</button>`;
function luLettore(T){const z=LU,fine=!z||!body.classList.contains('open')||!body.classList.contains('sheet')||body.dataset.sh!=='luci';if(fine){LUV=null;if(z)for(const c of z.c)c.chiudi();LU=null;if(z&&z.fa&&PP&&!playing&&!waiting){wipe();PP.nxt={};if(z.ten>=0&&ev[z.ten])ev[z.ten].o.forEach(o=>PP.hold(key(o),o.h))}return}
 luGiro(T);if(playing||waiting||scrub||!ev.length){z.fa=0;return}
 const r=rate();if(!z.fa){z.fa=1;z.ten=Object.values(PP.F).some(f=>f.hold)?cur:-1;wipe();let i=lb(pos-1e-6);if(i>=ev.length||ev[i].t>=B)i=lb(A);z.da=i;z.p0=ev[i].t;z.p1=Math.min(B,z.p0+7*r);z.ora=T+900;z.k=i}
 const u=z.p0+(T-z.ora)/1000*r,lead=.75*r;while(z.k<ev.length&&ev[z.k].t<=u&&ev[z.k].t<z.p1-1e-6){const e=ev[z.k++];e.o.forEach(q=>PP.hit(key(q),q.h,(q.v||1)<=.5,q.y&&SAY(q),e.d/r))}
 if(u>z.p1+.5*r){z.ora=T+700;z.k=z.da}PP.nxt={};for(let i=z.k;i<ev.length&&ev[i].t<Math.min(z.p1-1e-6,u+lead);i++)for(const q of ev[i].o){const k=key(q);if(!PP.nxt[k])PP.nxt[k]=[(ev[i].t-u)/lead,q.h]}}

Object.assign(ACT,{
 lug:(d,e,b)=>{S.gd=d.v;save();b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));luFermi();const t=$('lud');t.textContent=GUIDE[d.v].d;if(!still())t.animate([{opacity:0,transform:'translate3d(0,6px,0)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})},
 lui:(d,e,b)=>{S.gi=+d.v;save();segSet(b);luFermi()},
 lustr:(d,e,b)=>{if(LUA===d.v)return;LUA=d.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));luStrum();if(!still())$('lupan').animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,1.1,.35,1)'})},
 luprova:(d,e)=>openPlayer(luBrano(),{go:1,...(e&&e.clientX?{x:e.clientX,y:e.clientY}:{flat:1})}),
 luci:()=>{sheet(`<h2>Come vedere le note</h2>${luScelte()}`,'luci');luMonta($('sbody'));LUV=luLettore}});
