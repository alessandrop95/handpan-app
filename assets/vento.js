'use strict';
// I flauti, le campane e il gong: suono, disegno e note. Accompagnano handpan e tamburi, e ognuno ha la sua parte da suonare.
// B shinobue, il flauto di traverso (numeri, dita e pagine sono in fue.js). F shakuhachi in Re. C un gong e quattro campane rin. T il gong da solo, quello appeso.
// Nel resto dell'app valgono come un tamburo in più: stessa stanza, stesse frasi, stesso lettore.
Object.assign(DR,{B:{n:'Shinobue',a:'lo shinobue',img:'shinobue',d:'Il flauto di traverso delle feste. Canta sopra tutti.',z:.92},F:{n:'Shakuhachi',a:'lo shakuhachi',img:'flauto',d:'Il flauto diritto dei monaci, caldo e pieno d\'aria.',z:.9},C:{n:'Campane',a:'le campane',img:'rin',d:'Un gong e quattro campane rin: aprono, chiudono, restano nell\'aria.',z:1},T:{n:'Gong',a:'il gong',img:'gong',d:'Appeso. Pochi colpi, che riempiono la sala.',z:1.05}});
// il flauto ha dodici note, dal Re grave al La acuto; le campane sono il gong (Re), poi Re Fa La Do. Una lettera a testa, fuori dall'alfabeto delle altre
const FLN=['D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5','A5'],FLC='0123456789AB',CAN=['D3','D5','F5','A5','C6'],FLT='αβγδεζηθικλμ',CAT='абвгд';
[...FLT].forEach((c,i)=>{TOK[c]='F.'+FLC[i];INV['F.'+FLC[i]]=c});[...CAT].forEach((c,i)=>{TOK[c]='C.'+i;INV['C.'+i]=c});
// lo shinobue ha sedici note, dal Do al Re due ottave sopra, sempre nella scala dell'handpan in Re minore. BLM: la stessa cosa in semitoni
const BLN=['C5','D5','E5','F5','G5','A5','B5','C6','D6','E6','F6','G6','A6','B6','C7','D7'],BLM=[72,74,76,77,79,81,82,84,86,88,89,91,93,94,96,98],BLC='0123456789ABCDEF',BLT='ежзийклмнопрстуф';
[...BLT].forEach((c,i)=>{TOK[c]='B.'+BLC[i];INV['B.'+BLC[i]]=c});
const eF=n=>n[1]==='.'&&(n[0]==='F'||n[0]==='B'),iV=n=>n[0]==='F'||n[0]==='B'?BLC.indexOf(n[2]):n[0]==='T'?0:+n[2],notaV=n=>n==='C.0'||n[0]==='T'?'gong':lab((n[0]==='F'?FLN:n[0]==='B'?BLN:CAN)[iV(n)]);

// ---- suono. Il flauto nasce da una nota vera di shakuhachi, rifatta a sei altezze (fiati.py): ogni nota è [inizio, giro da, giro a, durata] nel file.
// Il pezzo tra "giro da" e "giro a" si ripete senza che si senta, così una nota può durare quanto serve. Le altre sei si ricavano spostando le prime di uno o due semitoni
Object.assign(TS,{F:{f:'flauto',s:[[.03,1.02,2.72871,2.889],[2.9687,1.02,2.7259,2.886],[5.9046,1.02,2.72837,2.888],[8.843,1.02,2.71635,2.876],[11.7693,1.02,2.73029,2.89],[14.7096,1.02,2.72848,2.888]],q:[[0,0],[0,2],[1,0],[1,2],[2,0],[2,1],[3,0],[3,2],[4,0],[4,1],[5,0],[5,2]]},
 // lo shinobue viene da un flauto vero, registrato nota per nota (shinobue.py). BLS: quali note ci sono nel file; le altre nascono dalla più vicina
 B:{f:'shinobue',s:[[.03,1,2.20019,2.36],[2.44019,1,2.84054,3.001],[5.49073,.4,2.1004,2.26],[7.80112,.42,1.80019,1.96],[9.81131,.5,2.14033,2.3],[12.16165,.42,1.94046,2.1],[14.3121,1,2.50023,2.66],[17.02233,1,2.71965,2.88],[19.95198,.5,1.95998,2.12],[22.12196,.4,2.12023,2.28],[24.45219,1,2.88013,3.04],[27.54231,.82,2.08023,2.24],[29.83254,.62,1.96019,2.12],[32.00273,.64,1.95996,2.12]]},
 C:{f:'gong',s:[[.03,8.2],[8.29,7.2]]},T:{f:'gong',s:[[.03,8.2],[8.29,7.2]]}});
const BLS=[72,74,76,77,79,81,84,86,88,89,91,93,96,98];
Object.assign(LOUD,{F:[2.9,2.7],B:[3.7,3.4],C:[1.8,2.1],T:[1.8,2.1]});Object.assign(SALA,{F:.28,B:.2,C:.12,T:.12});Object.assign(POSTO,{F:-.26,B:-.2,C:.22,T:.24});Object.assign(TAGLIO,{F:[180,1400,1],B:[300,2200,0],C:[110,420,4],T:[110,420,4]});
let FV={},FA=[];// FV: l'ultima voce di ogni flauto: se la prossima nota comincia dove finisce questa, si lega nello stesso respiro
// da quale nota registrata si parte, e di quanti semitoni la si sposta. Lo shinobue si può chiedere anche per altezza (un numero), senza passare dalla scala dell'handpan
function daCui(n){if(typeof n!=='number'&&n[0]==='F'){const[s,st]=TS.F.q[iV(n)];return[s,st+TRS]}const m=typeof n==='number'?n:BLM[iV(n)]+TRS;let s=0;BLS.forEach((b,i)=>{if(Math.abs(b-m)<Math.abs(BLS[s]-m))s=i});return[s,m-BLS[s]]}
// Un flauto ha un fiato solo: due note di seguito non si possono accavallare, altrimenti per un attimo le due onde si scontrano e si sente grattare. Quindi si danno il cambio in un centesimo di secondo, nello stesso punto dell'onda.
// Una voce: s la nota registrata, q da che punto del file legge, ts quando ha cominciato, r a che velocità, A la forza, e come cambia la forza nel tempo [istante, valore], u e k quando e quanto in fretta si spegne, vb l'ondeggiare, ub il nastro guadagnato o perso
const TF={};
// per ogni nota registrata: quante onde fa al secondo (f) e a che punto dell'onda comincia il giro che si ripete (c, in giri)
function onde(P){const b=TB[P];if(TF[P]&&TF[P].b===b)return TF[P];const a=b.getChannelData(0),sr=b.sampleRate,n=Math.round(.04*sr),o=TS[P].s.map(([p,g,e],s)=>{const f=Math.round((e-g)*(P==='B'?440*2**((BLS[s]-69)/12):hz(FLN[s*2])))/(e-g),i0=Math.round((p+g)*sr),w=2*Math.PI*f/sr;let x=0,y=0;for(let i=0;i<n;i++){const v=(a[i0+i]||0)*(1-Math.cos(2*Math.PI*i/n));x+=v*Math.cos(w*i);y-=v*Math.sin(w*i)}return{f,c:Math.atan2(y,x)/2/Math.PI-(i0/sr-p-g)*f}});o.b=b;return TF[P]=o}
// quanto nastro in più, o in meno, ha fatto scorrere l'ondeggiare fino a quell'istante
function scorso(v,t){if(!v||t<=v.t)return 0;const w=2*Math.PI*v.f,y=t-v.t,z=Math.min(y,.85);return v.d/.85*(Math.sin(w*z)/w/w-z*Math.cos(w*z)/w)+(y>.85?v.d*(Math.cos(w*.85)-Math.cos(w*y))/w:0)}
// a che punto dell'onda è una voce, e quanto è forte, in un certo istante
const punto=(h,t)=>{const o=onde(h.P)[h.s],[p,g]=TS[h.P].s[h.s];return o.c+o.f*(h.q+h.r*(t-h.ts)+h.ub+scorso(h.vb,t)-p-g)},
 quanto=(h,t)=>{const e=h.e;let v=e[e.length-1][1];if(t<=e[0][0])v=e[0][1];else for(let i=1;i<e.length;i++)if(t<e[i][0]){const[a,x]=e[i-1],[b,y]=e[i];v=x+(y-x)*(t-a)/(b-a||1);break}return t>h.u?v*Math.exp((h.u-t)/h.k):v};
// il soffio che ondeggia sulle note lunghe: comincia dopo quasi mezzo secondo, e cresce
function ondeggia(h,t,f){if(h.P!=='B'||f-t<.8)return;const o=ac.createOscillator(),k=ac.createGain(),g=ac.createGain(),v=h.vb={o,k,g,f:4.7+Math.random()*.7,d:h.r*.0056,t:t+.4};o.frequency.value=v.f;for(const[n,d]of[[k,v.d],[g,.05]]){n.gain.value=0;n.gain.setValueAtTime(0,v.t);n.gain.linearRampToValueAtTime(d,v.t+.85);o.connect(n)}k.connect(h.x.playbackRate);g.connect(h.w.gain);o.start(v.t);o.stop(f+.5)}
// scrive come cambia la forza, dal punto in cui siamo
function forma(h,punti){const g=h.g.gain,t=punti[0][0];g.cancelScheduledValues(t);g.setValueAtTime(punti[0][1],t);for(const[x,y]of punti.slice(1))g.linearRampToValueAtTime(y,x);h.e=punti;h.u=1e9;h.k=1}
// come finisce la nota: se poi si riprende fiato si spegne piano; se ne segue un'altra tiene, perché sarà quella a prendere il suo posto. Se non arriva, si spegne da sola
function coda(h,da,f,du,fine){const g=h.g.gain;let v=h.A;h.f=f;h.fine=fine;if(fine){const R=Math.min(.4,.12+du*.25);h.u=Math.max(da+.02,f-.03);h.k=R/3;if(du>.6){const i=Math.max(da,f-Math.min(1,du*.45));v*=.6;g.setValueAtTime(h.A,i);g.linearRampToValueAtTime(v,h.u);h.e.push([i,h.A],[h.u,v])}else g.setValueAtTime(v,h.u);h.x.stop(h.u+R*2.2)}else{h.u=f+.05;h.k=.04;g.setValueAtTime(v,h.u);h.x.stop(h.u+.3)}g.setTargetAtTime(0,h.u,h.k)}
// du negativo: la frase finisce qui. lg: si lega comunque alla nota di prima, anche se quella non era finita (il dito che scivola)
function fiato(n,t,v=1,du=.5,sp,lg){const fine=du<0;du=Math.max(.05,Math.abs(du));const P=typeof n==='number'?'B':n[0],b=TB[P];if(!b)return fiatoS(typeof n==='number'?440*2**((n-69)/12):hz((P==='F'?FLN:BLN)[iV(n)])*2**(TRS/12),t,v,du);
 const[s,st]=daCui(n),[p,a,e]=TS[P].s[s],z=sp?sp.b:P,q=via(z),ora=ac.currentTime,A=v*(.96+Math.random()*.08),r=2**(st/12),m=P==='B'?BLS[s]+st:s*99+st;t=Math.max(t,ora);const f=t+du,pv=FV[z]&&FV[z].c===ac?FV[z]:null,lega=pv&&!pv.fine&&t>pv.t&&(lg||t>pv.f-.03&&t<pv.f+.25);/* anche se il telefono è in ritardo, la nota attesa si lega */if(sp&&q.px!==sp.px){q.px=sp.px;q.dove()}FA=FA.filter(q=>q.c===ac&&q.f>ora-.5);
 if(lega&&pv.m===m){ribatti(pv,t,A,f,du,fine);return pv}
 const x=ac.createBufferSource(),w=ac.createGain(),g=ac.createGain(),h={c:ac,P,s,m,z,x,w,g,r,A,t,ts:t,q:p,ub:0,vb:null,e:[[t,A]],u:1e9,k:1};x.buffer=b;x.loop=true;x.loopStart=p+a;x.loopEnd=p+e;x.playbackRate.value=r;x.connect(w);w.connect(g);g.connect(q.g);let da=t;
 if(lega){const X=P==='B'?.012:.022,i=Math.max(ora+.008,t-X*.4),o=onde(P)[s],c=i+X/2,k=punto(pv,c)-o.c-o.f*r*(c-i),L=Math.max(1,(e-a-.1)*o.f|0);h.ts=i;h.q=p+a+(k-Math.floor(k)+(Math.random()*L|0))/o.f;
  forma(pv,[[i,quanto(pv,i)],[i+X,0]]);pv.x.stop(i+X+.01);if(pv.vb)pv.vb.o.stop(i+X+.01);pv.f=Math.min(pv.f,i);pv.fine=true;
  g.gain.value=0;if(du>.12){da=i+.075;forma(h,[[i,0],[i+X,A*.88],[da,A]])}else{da=i+X;forma(h,[[i,0],[da,A]])}x.start(i,h.q)}
 else{if(pv&&pv.u+pv.k*5>t)spegni(pv,t,.012,.1);g.gain.setValueAtTime(A,t);x.start(t,p)}
 ondeggia(h,t,f);coda(h,da,f,du,fine);FA.push(h);return FV[z]=h}
// la stessa nota un'altra volta, nello stesso fiato. Sullo shinobue non si stacca con la lingua: un dito batte su un foro e per un attimo la nota scende. Lo shakuhachi dà un colpo di fiato
function ribatti(h,t,A,f,du,fine){t=Math.max(t,ac.currentTime+.004);const v=quanto(h,t),r=h.x.playbackRate;let da=t+.05;if(h.vb){const b=h.vb,x=Math.max(0,Math.min(1,(t-b.t)/.85));h.ub+=scorso(b,t);for(const[n,d]of[[b.k,b.d],[b.g,.05]]){n.gain.cancelScheduledValues(t);n.gain.setValueAtTime(d*x,t);n.gain.linearRampToValueAtTime(0,t+.02)}b.o.stop(t+.03);h.vb=null}
 if(h.P==='B'){r.setValueAtTime(h.r,t);r.linearRampToValueAtTime(h.r*.885,t+.008);r.setValueAtTime(h.r*.885,t+.03);r.linearRampToValueAtTime(h.r,t+.042);h.ub-=h.r*.115*.032;forma(h,[[t,v],[t+.012,v*.72],[da,A]])}else{da=t+.085;forma(h,[[t,v],[t+.03,v*.32],[da,A]])}
 h.A=A;h.t=t;ondeggia(h,t,f);coda(h,da,f,du,fine)}
function spegni(h,t,k,d){const v=quanto(h,t);h.f=Math.min(h.f,t);h.fine=true;try{if(h.ts>=t)h.x.stop(t);else{forma(h,[[t,v]]);h.g.gain.setTargetAtTime(0,t,k);h.u=t;h.k=k;h.x.stop(t+d)}if(h.vb)h.vb.o.stop(t+d)}catch{}}
// chi ferma il brano ferma anche il fiato: una nota lunga, altrimenti, andrebbe avanti da sola
function taci(){for(const h of FA)if(h.c===ac)spegni(h,ac.currentTime,.03,.25);FA=[];FV={}}
// una nota tenuta col dito: suona finché non la si lascia. lg: il dito è scivolato qui da un'altra nota
function fiatoTieni(n,v=.95,sp,lg){audio();const h=fiato(n,ac.currentTime+.003,v,30,sp,lg);return()=>{if(h&&h.c===ac)spegni(h,ac.currentTime+.01,.05,.4)}}
// di riserva, se il file non si apre: un flauto semplice
function fiatoS(f,t,v,du){for(const[m,g]of[[1,.2],[2,.045],[3,.03]])osc(f*m,t,g*v,Math.max(.25,du+.15),.05);noise(t,1800,.25*v,.06)}
// le campane rin si calcolano: ogni modo di vibrare è una coppia di suoni vicinissimi, e dalla loro differenza nasce il battito lento "uon, uon"
const RIN={},MODI=[[1,.95,3.4,.55],[2.78,.5,1.75,1],[5.18,.24,.8,1.7],[8.2,.11,.36,2.4],[11.7,.05,.17,3.1]];
function rinB(i){const sr=ac.sampleRate,k=i+'.'+sr;if(RIN[k])return RIN[k];const f0=hz(CAN[i]),T=[0,6.4,5.8,5.2,4.6][i],n=sr*T|0,b=ac.createBuffer(1,n,sr),a=b.getChannelData(0),cal=(587/f0)**.6;let s=i*97+13;const rnd=()=>(s=s*16807%2147483647)/1073741823.5-1;
 for(const[r,g,tau,bt]of MODI)for(const[d,q]of[[-.5,1],[.5,.62]]){const f=f0*r+d*bt*(1+i*.12);if(f>sr*.45)continue;
  const w=2*Math.PI*f/sr,c=2*Math.cos(w)*Math.exp(-1/(sr*tau*cal)),e=Math.exp(-2/(sr*tau*cal));let y1=0,y2=0;const x0=Math.sin(w)*g*q;for(let j=0;j<n;j++){const y=j?c*y1-e*y2:0;const o=j===1?x0:y;a[j]+=o;y2=y1;y1=o;if(j>sr&&Math.abs(y1)+Math.abs(y2)<2e-5)break}}
 // il tocco del battente di legno, e l'attacco un poco arrotondato
 let l=0;const al=1-Math.exp(-2*Math.PI*2600/sr);for(let j=0;j<sr*.02;j++){l+=al*(rnd()-l);a[j]+=l*.5*Math.exp(-j/sr/.0028)}
 let m=0;for(let j=0;j<n;j++)m=Math.max(m,Math.abs(a[j]));const at=sr*.0016,fi=sr*1.4;for(let j=0;j<n;j++)a[j]*=.36/m*Math.min(1,(j+1)/at)*Math.min(1,(n-j)/fi)**1.4;return RIN[k]=b}
function campana(n,t,v=1,sp,lu=1){const P=n[0],i=iV(n),x=ac.createBufferSource(),g=ac.createGain(),z=sp?sp.b:P,q=via(z),tr=2**(TRS/12);if(n==='T.d'&&v>.7)v*=.5;/* nei brani il colpo piano arriva già a metà forza */if(sp&&q.px!==sp.px){q.px=sp.px;q.dove()}
 if(i){x.buffer=rinB(i);x.playbackRate.value=tr*(1+(Math.random()-.5)*.0012);g.gain.value=v*(.95+Math.random()*.1);x.connect(g);g.connect(q.g);x.start(t);return}
 if(!TB[P]){for(const[m,k,d]of[[1,.4,5],[2,.3,4],[2.41,.2,3],[2.9,.18,2.6],[3.94,.12,2]])osc(146.8*m*tr,t,k*v,d*lu,.012);noise(t,500,.3*v,.1);return}
 const p=P==='T'?n==='T.d':v<.75,s=TS[P].s[p?1:0];x.buffer=TB[P];x.playbackRate.value=tr*(1+(Math.random()-.5)*.003);g.gain.value=v*(p?P==='T'?2.2:1.6:1);x.connect(g);g.connect(q.g);x.start(t,s[0],s[1])}
const suonaV=(n,t,v,du,sp,lu)=>eF(n)?fiato(n,t,v,du,sp):campana(n,t,v,sp,lu);

// ---- il colore di ogni nota. Nei flauti dice come si soffia: rosso (R, in basso) le note gravi, con aria calda e larga; blu (L, in alto) quelle acute, con aria fredda e stretta.
// Le campane grandi stanno a sinistra, il gong è della destra. y: che cosa si legge quando suona
const latoV=n=>n[0]==='F'?iV(n)<7?'R':'L':n[0]==='B'?numN(n).r?'L':'R':n[0]==='T'||n==='C.0'||iV(n)>2?'R':'L';
function maniV(ev){ev.forEach((e,i)=>{if(eF(e.o[0].n))e.fr=i===ev.length-1||ev[i+1].t>e.t+e.d+1e-3});for(const e of ev)e.o=e.o.map(q=>({...q,v:(q.v||1)*(q.n==='T.d'?.5:1),h:latoV(q.n),y:notaV(q.n)}));return ev}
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
 P='C';dove=CAP;nota(i){return'C.'+i}
 draw(){const s=this.base(),P=this.P;this.dove.forEach(([x,y,r],i)=>{const g=el('g',{transform:`translate(${x} ${y})`},s),k=r/242;el('ellipse',{cx:0,cy:r*.1,rx:r*1.07,ry:r*1.05,fill:'url(#gSh)'},g);const im=el('image',{href:(i?'rin':'gong')+'.webp',x:-262*k,y:-262*k,width:524*k,height:524*k,class:'skin'},g);
   const p=el('circle',{r:r*(i?1.08:1),fill:'#0000',class:'pad',role:'button',tabindex:0,'aria-label':i?'Campana, '+lab(CAN[i]):'Gong'},g),R=i?r*.58:r*.42,q=el('g',{'pointer-events':'none'},g),bl=el('circle',{r:R*1.75,opacity:0},q),fl=el('circle',{r:R,opacity:0},q),rg=el('circle',{r:R,fill:'none','stroke-width':5,opacity:0},q);
   const f=this.F[P+i]={i,x,y,rx:R,ry:R,r,bl,fl,rg,im,t0:-9e9,fino:0,hold:0,a:0,b:0};if(i)scritta(q,lab(CAN[i]),r*.13,Math.max(24,r*.42));else{const t=el('text',{y:10,class:'dn','font-size':40,opacity:0},q);t.textContent='GONG';f.accende=a=>t.setAttribute('opacity',Math.min(1,a*1.4).toFixed(2))}
   const v=e=>{if(i||!e.clientX)return 1;const b=p.getBoundingClientRect();return Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)/(b.width/2)>.62?.5:1},tap=e=>{e.preventDefault();const z=v(e),n=this.nota(i,z);if(this.o.press&&this.o.press(n,this,z)===false)return;audio();const w=!i&&!TB[P]&&!TNO[P]&&tamLoad(P),go=()=>campana(n,ac.currentTime+.003,P==='T'?1:z);w?w.then(go):go();this.hit(P+i,latoV(n),z<1);if(this.o.tap)this.o.tap(n,this,e,z)};
   p.addEventListener('pointerdown',tap);p.addEventListener('keydown',e=>{if(e.key==='Enter')tap(e)})});this.onde(s)}
 hit(id,h,soft){const f=this.F[id];if(!f)return;this.tinta(f,h);f.t0=performance.now();if(this===PP&&!still())E=Math.min(1,E+(f.i?.24:.7));this.ripple(f.x,f.y,f.rx,col(h),f.i?.55:1.3);if(!soft&&!f.i)setTimeout(()=>this.F[id]===f&&this.ripple(f.x,f.y,f.rx,col(h),1.7),420);
  if(!still()&&f.im.animate)f.im.animate(f.i?[{transform:'scale(.97)'},{transform:'none'}]:[{transform:'none'},{transform:`scale(${soft?.992:.978}) rotate(.5deg)`,offset:.08},{transform:'rotate(-.4deg)',offset:.35},{transform:'rotate(.2deg)',offset:.65},{transform:'none'}],{duration:f.i?320:1900,easing:'ease-out'})}
 anello(f,k){const g=still()?5:3+k*k*44;f.rg.setAttribute('stroke-width',(3+3*(1-k)).toFixed(1));f.rg.setAttribute('r',(f.rx+g).toFixed(1))}}
// il gong appeso, da solo: al centro forte, sul bordo piano
class Gong extends Campane{P='T';dove=[[0,2,238]];nota(i,z){return z<1?'T.d':'T.D'}}
// lo strumento da disegnare per una parte che non è l'handpan (Strisce, lo shinobue, è in fue.js)
const disegna=(svg,ps,o)=>{const d=ps==='F'?new Flauto(svg,o):ps==='B'?new Strisce(svg,o):ps==='C'?new Campane(svg,o):ps==='T'?new Gong(svg,o):new Drum(svg,o);d.draw(ps);return d},soloV=ps=>!!ps&&ps.length===1&&'FCBT'.includes(ps);
