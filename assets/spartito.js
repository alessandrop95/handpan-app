'use strict';
// Lo spartito: un modo corto di scrivere un brano, uguale per tutti gli strumenti. Lo legge e lo scrive l'AI (ai.js), e con questo si tengono i brani nati dalla chat.
// Una battuta è fatta di gruppi separati da spazi, uno per ogni battito; i segni di un gruppo lo dividono in parti uguali: "D" un colpo sul battito, "Da" due ottavi, "D-a-" sedicesimi, "Daf" terzina.
// Un brano: {v:2, n titolo, d descrizione, m [unità in una battuta, unità in un battito], q unità al minuto, p strumenti, Z sezioni [nome, volume, {strumento: battute}], f ordine delle sezioni, fin finale}

// ---- il tempo: quante unità ha ogni gruppo della battuta
const GRS={7:[2,2,3],8:[2,2,2,2],9:[2,2,2,3],10:[3,3,2,2],6:[2,2,2]};
const gruS=(b,k)=>k>1?Array(Math.round(b/k)).fill(k):b>5?GRS[b]||[b]:Array(b).fill(1),velS=(b,k)=>k>1?k:b>5?2:1;// velS: unità in un battito sentito, per dire la velocità
const METS={'4/4':[4,1],'3/4':[3,1],'2/4':[2,1],'5/4':[5,1],'6/8':[6,3],'9/8':[9,3],'12/8':[12,3],'7/8':[7,1]},nomeM=([b,k])=>Object.keys(METS).find(x=>METS[x][0]===b&&METS[x][1]===k)||(k===2?b/2+'/2':b>5?b+'/8':b+'/4');
const SUDD={1:[1,2,3,4,6,8,12],2:[1,2,4,6,8,3,12],3:[1,3,6,12,2,4,9]};// in quante parti si può dividere un gruppo di 1, 2 o 3 unità
// ---- i segni. Ogni strumento ha i suoi: dal segno alla nota dell'app, e ritorno
const SEH={D:'D',a:'a',b:'b',c:'c',d:'d',e:'e',f:'f',g:'g',A:'A',C:'C',x:'x'},SEF={d:0,e:1,f:2,g:3,a:4,b:5,c:6,D:7,E:8,F:9,G:10,A:11},SEC={G:0,D:1,F:2,A:3,C:4},SEB={c:0,d:1,e:2,f:3,g:4,a:5,b:6,C:7,D:8,E:9,F:10,G:11,A:12,B:13,X:14,Y:15},fiatoP=p=>p==='F'||p==='B';// SEB, lo shinobue: minuscole le note basse, maiuscole quelle alte, X e Y il Do e il Re acutissimi
const segni=p=>p==='H'?/^[DabcdefgACx]$/:p==='F'?/^[defgabcDEFGA]$/:p==='B'?/^[c-gabC-GABXY]$/:p==='C'?/^[GDFACgdfac]$/:p==='T'?/^[Dd]$/:/^[DdKk]$/;
// un gruppo diventa una lista di caselle: '' niente, '.' silenzio (conta per il flauto), {n: segni insieme, s: piano}
function caselleS(p,g){const o=[],re=/\[([^\]\s]*)\](['’]?)|([A-Za-z])(['’]?)|([-.])/g;let m,u=0,sporco=0;while((m=re.exec(g))){if(m.index>u)sporco+=m.index-u;u=re.lastIndex;if(m[5]){o.push(m[5]==='.'&&fiatoP(p)?'.':'');continue}
  let n=(m[1]!==undefined?[...m[1]]:[m[3]]).map(c=>p==='H'&&c==='X'?'x':c).filter(c=>segni(p).test(c)),s=!!(m[2]||m[4]);if(!n.length){if(/[rR]/.test(m[3]||m[1]||''))o.push(fiatoP(p)?'.':'');else{o.push('');sporco++}continue}
  n=[...new Set(n)];if(fiatoP(p))n=n.slice(-1);else if(p==='H'&&n.length>2){n.sort((a,b)=>hz2(a)-hz2(b));n=[n[0],n[n.length-1]]}else if(p==='C'){s=s||n.every(c=>/[a-z]/.test(c));n=[...new Set(n.map(c=>c.toUpperCase()))].slice(0,2)}else if(p!=='H')n=n.slice(0,1);o.push({n:n.join(''),s})}
 if(u<g.length)sporco+=g.length-u;return{o,sporco}}
const hz2=c=>c==='x'?0:hz(TOK[c]);
// una battuta scritta diventa note con il loro istante. Quello che non torna si aggiusta, contando quante volte (err)
function battS(p,txt,M){const G=gruS(...M),b=M[0],ev=[];let err=0,t0=String(txt||'').replace(/[–—−_~]/g,'-').replace(/[()|"*]/g,' ').trim();if(!t0||/^[-.]+$/.test(t0)&&t0.length<G.length)return{ev:fiatoP(p)?[{t:0,n:''}]:[],err:0};
 let g=t0.split(/\s+/).map(x=>caselleS(p,x));for(const x of g)err+=x.sporco?1:0;g=g.map(x=>x.o).filter(x=>x.length);
 // gruppi in numero sbagliato: se tutti insieme si dividono bene si ridistribuiscono, altrimenti si taglia o si riempie
 if(g.length!==G.length){const c=g.flat(),r=[1,2,4,.5,3].find(r=>Math.abs(c.length*r-b)<1e-9||Math.abs(c.length/r-b)<1e-9),u=r&&(Math.abs(c.length/r-b)<1e-9?1/r:r);if(u&&G.every(n=>Math.abs(n/u-Math.round(n/u))<1e-9)){let i=0;g=G.map(n=>c.slice(i,i+=Math.round(n/u)))}else{err++;while(g.length<G.length)g.push(['']);g.length=G.length}}
 let t=0;G.forEach((U,i)=>{let c=g[i];const S=SUDD[U]||[1,2,3,4,6,8,12];if(!S.includes(c.length)||U===3&&(c.length===2||c.length===4)&&/* due o quattro segni in un gruppo da tre: quasi sempre ne manca uno */1){const m=[...S].filter(n=>!(U===3&&(n===2||n===4))).sort((a,b)=>Math.abs(a-c.length)-Math.abs(b-c.length)||b-a)[0];err++;c=[...c];while(c.length>m){const j=c.lastIndexOf('');c.splice(j<0?c.length-1:j,1)}while(c.length<m)c.push('')}
  c.forEach((x,j)=>{if(x)ev.push(x==='.'?{t:t+j*U/c.length,n:''}:{t:t+j*U/c.length,n:x.n,s:x.s})});t+=U});return{ev,err}}
// e il contrario: le note di una battuta scritte nel modo più corto. H tiene i silenzi solo per il flauto
function scriviB(p,ev,M){const G=gruS(...M);if(!ev.some(e=>e.n))return'-';let t=0;return G.map(U=>{const a=ev.filter(e=>e.t>=t-1e-6&&e.t<t+U-1e-6).map(e=>({...e,u:e.t-t}));t+=U;if(!a.length)return'-';const n=(SUDD[U]||[1,2,3,4,6,8,12]).slice().sort((x,y)=>x-y).filter(n=>!(U===3&&(n===2||n===4))).concat(16,24,48).find(n=>a.every(e=>Math.abs(e.u*n/U-Math.round(e.u*n/U))<1e-3))||12,c=Array(n).fill('-');
  for(const e of a){const i=Math.min(n-1,Math.round(e.u*n/U));c[i]=!e.n?'.':(e.n.length>1?'['+e.n+']':e.n)+(e.s&&p!=='C'?"'":'');if(p==='C'&&e.s)c[i]=c[i].toLowerCase()}return c.join('')}).join(' ')}
const barre=s=>String(s||'').split('|').map(x=>x.trim());

// ---- volume di una sezione, a parole
const DINA={pp:.42,p:.58,mp:.72,mf:.86,f:1,ff:1.12},volS=s=>{const a=String(s||'').toLowerCase().replace(/\s/g,'').split(/[>-]/).map(x=>DINA[x]||(+x>0?Math.max(.25,Math.min(1.15,+x)):0));return a.length>1&&a[0]&&a[1]?a[0]+'>'+a[1]:a[0]||1};
const dinS=v=>{const a=vol2(v)||[1,1],q=x=>Object.keys(DINA).reduce((m,k)=>Math.abs(DINA[k]-x)<Math.abs(DINA[m]-x)?k:m);return a[0]===a[1]?q(a[0]):q(a[0])+'>'+q(a[1])};
// come si chiude: TIPO in finali.js
const FINS={rallenta:'c',sfuma:'d',risuona:'a',netto:'n'};

// ---- dallo spartito all'app. Ogni sezione ha le sue battute; una riga più corta della sezione si ripete
const lungS=z=>Math.max(1,...Object.values(z[2]).map(s=>barre(s).length));
const notS=(p,s,n,M)=>{const B=barre(s),o=[];for(let i=0;i<n;i++)for(const e of battS(p,B[i%B.length],M).ev)o.push({...e,t:e.t+i*M[0]});return o};
const letS=(p,e)=>p==='H'?[...e.n].map(c=>SEH[c]):p==='F'?[FLT[SEF[e.n]]]:p==='B'?[BLT[SEB[e.n]]]:p==='C'?[...e.n].map(c=>CAT[SEC[c]]):[DT[p]['DdKk'.indexOf(e.n)]];
function rigaS(p,ev,T){const a=[...ev].sort((x,y)=>x.t-y.t).filter((e,i,z)=>e.n||fiatoP(p)&&i&&z[i-1].n);if(!a.some(e=>e.n))return'r'+T;let o=a[0].t>0?['r'+a[0].t]:[];a.forEach((e,i)=>{const d=(i<a.length-1?a[i+1].t:T)-e.t;if(d<=1e-9)return;if(!e.n)return o.push('r'+d);const l=letS(p,e);o.push((l.length>1?'['+l.join('')+']':l[0])+(e.s?"'":'')+d)});return o.join(' ')}
// quanti colpi al secondo ha lo strumento più impegnato
function livS(x){let mx=0;const T=x.f.reduce((s,i)=>s+lungS(x.Z[i]),0)*x.m[0]*60/x.q;for(const p of x.p){const c=x.Z.map(z=>z[2][p]?notS(p,z[2][p],lungS(z),x.m).filter(e=>e.n).length:0);mx=Math.max(mx,x.f.reduce((s,i)=>s+c[i],0)/T)}return mx<1?1:mx<2.1?2:mx<3.6?3:mx<5.4?4:5}
function montaS(k,x){const[b,kk]=x.m,ps=[...x.p].filter(p=>x.Z.some(z=>z[2][p]&&/[A-Za-z]/.test(z[2][p]))),s=x.Z.map(z=>{const n=lungS(z),T=n*b,d={};for(const p of ps)if(p!=='H')d[p]='='+rigaS(p,z[2][p]?notS(p,z[2][p],n,x.m):[],T);return[z[0],rigaS('H',z[2].H?notS('H',z[2].H,n,x.m):[],T),d,z[1]]});
 return{i:k,n:x.n||'Senza titolo',c:'',l:livS(x),b,k:kk,q:x.q,t:x.d?x.d[0].toUpperCase()+x.d.slice(1):'',s,f:x.f.map(i=>String.fromCharCode(65+i)).join(''),mio:1,ai:1,fin:x.fin,tam:ps.filter(p=>p!=='H').join(''),noH:!ps.includes('H'),d:x.d?x.d[0].toUpperCase()+x.d.slice(1):`${nomeM(x.m)}, ${plu(x.f.reduce((s,i)=>s+lungS(x.Z[i]),0),'battuta','battute')}`}}
// il brano per handpan solo si tiene come quelli composti a mano: note e basta
const soloH=(x)=>{const l=montaS('_',x);return{n:l.n,c:'',l:l.l,b:l.b,k:l.k,q:l.q,t:l.t||'Nato dalla chat.',s:l.s.map(z=>[z[0],z[1],0,z[3]]),f:l.f,ai:1,...(x.fin&&{fin:x.fin})}};

// ---- dall'app allo spartito: vale per ogni brano, anche per quelli già pronti. L: il brano; ver: la versione (melodia, bassi, arpeggi, completa)
function daBrano(L,ver){const z=L.z||(L.tam!==undefined?L.i:''),tk=!z&&L.base&&L.base[0]==='k',M=[L.b,L.k],E=1e-4,R={},base=z?songOf(z):L,rit=[];
 const metti=(p,x)=>{R[p]=x.map(e=>({t:e.t,n:e.o.map(q=>q.n),v:e.o.reduce((m,q)=>Math.max(m,q.v||1),0),d:e.d}))};
 if(z){if(!base.noH)metti('H',arrange(expand(base),base,base.y?ver||1:1).ev);for(const p of insOf(z)[1]){const u=under(pienoDi(z)===z?base:songOf(pienoDi(z)),p);metti(p,expand({...base,s:u.s,f:u.f}).ev)}}
 else if(tk)for(const p of new Set([...L.all].map(dk))){const l=virt(L.base+':'+p);metti(p,expand(l).ev)}else metti('H',arrange(expand(L),L,L.y?ver||1:1).ev);
 // le sezioni nell'ordine in cui si suonano; quelle identiche si scrivono una volta sola
 const B=tk?virt(L.base+':'+L.all):base,sc=sects(B),lun=c=>parse(sc[c.charCodeAt(0)-65][1]).reduce((a,k)=>a+k.d,0);let t=0;for(const c of B.f){const l=lun(c);rit.push([t,t+l,sc[c.charCodeAt(0)-65]]);t+=l}
 const nota=p=>n=>p==='H'?INV[n]:p==='F'?Object.keys(SEF).find(k=>SEF[k]===iV(n)):p==='B'?Object.keys(SEB).find(k=>SEB[k]===iV(n)):p==='C'?Object.keys(SEC).find(k=>SEC[k]===iV(n)):n[2],ps=sortP(Object.keys(R).join('')),Z=[],f=[],vis={};
 // i brani che non cominciano o non finiscono su una battuta intera si allineano alla battuta: conta dove cadono le note
 const nb=Math.max(1,Math.ceil(t/L.b-E)),tagli=[...new Set(rit.map(r=>Math.round(r[0]/L.b)))].filter(b=>b<nb);tagli.forEach((a,i)=>{const b=i<tagli.length-1?tagli[i+1]:nb,r=[...rit].reverse().find(r=>Math.round(r[0]/L.b)===a),T={};
  for(const p of ps){const o=[];for(let j=a;j<b;j++){const w=j*L.b,ev=[];for(const e of R[p]){if(e.t>=w-E&&e.t<w+L.b-E)ev.push({t:Math.max(0,e.t-w),n:e.n.map(nota(p)).join(''),s:e.v<=.5});else if(fiatoP(p)&&e.t+e.d>w+E&&e.t+e.d<w+L.b-E&&!R[p].some(q=>Math.abs(q.t-e.t-e.d)<E))ev.push({t:e.t+e.d-w,n:''});if(fiatoP(p)&&e.t>=w-E&&e.t+e.d<w+L.b-E&&!R[p].some(q=>Math.abs(q.t-e.t-e.d)<E))ev.push({t:e.t+e.d-w,n:''})}ev.sort((x,y)=>x.t-y.t);o.push(scriviB(p,ev,M))}if(o.some(x=>x!=='-'))T[p]=corto(o).join(' | ')}
  const k=JSON.stringify([T,r[2][3]||1,b-a]);if(!(k in vis)){vis[k]=Z.length;if(!Object.keys(T).length)T.H=Array(b-a).fill('-').join(' | ');else if(lungS([0,0,T])<b-a){const p=Object.keys(T)[0],B=barre(T[p]);T[p]=[...Array(b-a)].map((_,i)=>B[i%B.length]).join(' | ')}Z.push([r[2][0],r[2][3]||1,T])}f.push(vis[k])});
 return{v:2,n:B.n,d:'',m:M,q:L.q,p:ps,Z,f,fin:(FIN[pienoDi(L.i)]||{}).t||(tk?'a':'c')}}
// quattro battute uguali si scrivono una volta: la riga si ripete da sola. Vale solo se il giro sta un numero intero di volte
const corto=o=>{for(const n of[1,2,4])if(o.length>n&&o.length%n===0&&o.every((x,i)=>x===o[i%n]))return o.slice(0,n);return o};

// ---- quello che arriva da fuori (dalla chat, dalla stanza, da una copia) si controlla prima di usarlo
const PST=/^[HBFCTGNOS]{1,9}$/,SMAX=64,BATT=400;
function pulisciS(x){if(!x||typeof x!=='object'||x.v!==2||!Array.isArray(x.m)||!Array.isArray(x.Z)||!Array.isArray(x.f)||typeof x.p!=='string'||!PST.test(x.p))return null;const M=[+x.m[0],+x.m[1]];if(!(M[0]>=2&&M[0]<=12&&[1,2,3].includes(M[1])&&M[0]%M[1]===0&&M[0]===Math.round(M[0]))||!x.Z.length||x.Z.length>SMAX||!x.f.length||x.f.length>SMAX*2)return null;const p=sortP(x.p),Z=[];
 for(const z of x.Z){if(!Array.isArray(z)||!z[2]||typeof z[2]!=='object')return null;const T={};for(const i of p){const s=Object.prototype.hasOwnProperty.call(z[2],i)?z[2][i]:0;if(typeof s==='string'&&s.length<9000)T[i]=barre(s).slice(0,SMAX).map(b=>scriviB(i,battS(i,b,M).ev,M)).join(' | ')}if(!Object.keys(T).length)T[p[0]]='-';Z.push([String(z[0]||'').replace(/[<>]/g,'').slice(0,40),vol2(z[1])?z[1]:1,T])}
 const f=x.f.map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<Z.length);if(!f.length)return null;while(f.length>1&&f.reduce((s,i)=>s+lungS(Z[i]),0)>BATT)f.pop();
 return{v:2,n:String(x.n||'').replace(/[<>]/g,'').slice(0,60),d:String(x.d||'').replace(/[<>]/g,'').slice(0,160),m:M,q:Math.max(30,Math.min(1500,+x.q||90)),p,Z,f,...(['a','c','d','n'].includes(x.fin)&&{fin:x.fin})}}

// ---- leggere un brano scritto a parole. Una riga per cosa: titolo, metro, tempo, [A Nome | p>f], H: ..., forma: A A B, finale: rallenta
const CHIAVI={titolo:'n',title:'n',significato:'d',meaning:'d',nota:'d',metro:'m',meter:'m',tempo:'q',bpm:'q',forma:'f',form:'f',finale:'fin',ending:'fin'};
function righe(txt){const o={h:{},Z:[],mod:[],err:0,n:0};let z=null;
 for(let r of String(txt||'').split('\n')){r=r.trim().replace(/^[*`>#\s]+(?=[A-Za-z[@])/,'').replace(/\*\*/g,'');if(!r)continue;let m;
  if((m=r.match(/^\[\s*([^\]|]*?)\s*(?:\|\s*([^\]]*?)\s*)?\]$/))){const a=m[1].match(/^([A-Z]\d{0,2})\b[\s.:-]*(.*)$/);z={k:a?a[1]:m[1],n:a?a[2]:m[1],v:m[2]||'',T:{}};o.Z.push(z);continue}
  if((m=r.match(/^@\s*(\d+)\s*(?:[-–]\s*(\d+))?\s*:?$/))){z={a:+m[1],b:+(m[2]||m[1]),T:{}};o.mod.push(z);continue}
  if((m=r.match(/^([HBFCTGNOS])\s*[:=]\s*(.*)$/))&&z){const s=m[2].replace(/^\|+|\|+$/g,'').trim();z.T[m[1]]=z.T[m[1]]?z.T[m[1]]+' | '+s:s;o.n++;continue}
  if((m=r.match(/^([A-Za-zà-ù]+)\s*:\s*(.+)$/))&&CHIAVI[m[1].toLowerCase()]){o.h[CHIAVI[m[1].toLowerCase()]]=m[2].trim();continue}}
 if(o.h.f)o.h.f=o.h.f.replace(/\([\d\s–-]*\)/g,' ').replace(/([A-Z]\d{0,2})\s*[x×*]\s*(\d)\b/g,(_,a,n)=>(a+' ').repeat(Math.max(1,+n)))
 return o}
const conErr=(p,s,M,r)=>barre(s).map(b=>{const x=battS(p,b,M);r.tot++;if(x.err)r.err++;return scriviB(p,x.ev,M)}).join(' | ');
// un brano nuovo. Restituisce {x: il brano, err: battute aggiustate, tot} oppure null se non c'è niente da suonare
function nuovoS(txt){const o=righe(txt),M=METS[(o.h.m||'').replace(/\s/g,'')]||[4,1],r={err:0,tot:0},Z=[],ix={},ps=new Set;
 for(const z of o.Z){const T={};for(const p in z.T){T[p]=conErr(p,z.T[p],M,r);if(/[A-Za-z]/.test(T[p]))ps.add(p)}if(!Object.keys(T).length&&!(z.k in ix))continue;if(z.k in ix&&!Object.keys(T).length)continue;ix[z.k]=Z.length;Z.push([z.n||z.k,volS(z.v),T])}
 if(!Z.length||!ps.size)return null;const f=(o.h.f||'').match(/[A-Z]\d{0,2}/g)||[],F=f.map(k=>ix[k]).filter(i=>i!==undefined),q=parseFloat(o.h.q)||90,x=pulisciS({v:2,n:(o.h.n||'').replace(/^["«]|["»]$/g,''),d:o.h.d||'',m:M,q:Math.round(Math.max(36,Math.min(190,q))*velS(...M)),p:[...ps].join(''),Z,f:F.length?F:Z.map((_,i)=>i),fin:FINS[(o.h.fin||'').toLowerCase().split(/\W/)[0]]||'c'});return x&&{x,...r}}
// le battute in fila, come si suonano: serve per cambiare un punto preciso senza toccare le altre volte che la sezione torna
const mappaS=x=>{let b=1;return x.f.map((i,j)=>{const n=lungS(x.Z[i]),o={i,j,a:b,b:b+n-1};b+=n;return o})},battTot=x=>x.f.reduce((s,i)=>s+lungS(x.Z[i]),0);
const lettera=i=>i<26?String.fromCharCode(65+i):String.fromCharCode(65+i%26)+(i/26|0);
// una modifica: sezioni intere [A] (cambiano ogni volta che tornano) o battute @9-12 (solo lì). x non si tocca, torna un brano nuovo. toc: le battute cambiate
function cambiaS(x,txt){const o=righe(txt),y=JSON.parse(JSON.stringify(x)),M=x.m,r={err:0,tot:0},toc=new Set;let fatto=0;
 const mp0=mappaS(x),segnaZ=i=>mp0.forEach(m=>{if(m.i===i)for(let b=m.a;b<=m.b;b++)toc.add(b)});
 for(const z of o.Z){const i=x.Z.findIndex((_,j)=>lettera(j)===z.k);if(!Object.keys(z.T).length&&!z.v)continue;const T={};for(const p in z.T)T[p]=conErr(p,z.T[p],M,r);
  if(i<0){y.Z.push([z.n||z.k,volS(z.v),T]);z.i=y.Z.length-1;fatto++;continue}z.i=i;if(z.v)y.Z[i][1]=volS(z.v);const n0=lungS(x.Z[i]);for(const p in T){y.Z[i][2][p]=T[p];fatto++}const n1=Math.max(...Object.values(T).map(s=>barre(s).length),0);if(n1>0&&n1<n0&&lungS(y.Z[i])<n0&&!Object.keys(x.Z[i][2]).every(p=>p in T))tieniL(y.Z[i],n0);if(Object.keys(T).length)segnaZ(i)}
 // dalle ultime battute alle prime, così i numeri scritti dall'AI restano validi
 for(const m of o.mod.sort((a,b)=>b.a-a.a)){const T={};for(const p in m.T)T[p]=conErr(p,m.T[p],M,r);if(!Object.keys(T).length)continue;const mp=mappaS(y),a=Math.max(1,m.a),b=Math.min(battTot(y),Math.max(a,m.b));if(a>battTot(y)){y.Z.push(['Coda',y.Z[y.f[y.f.length-1]][1],T]);y.f.push(y.Z.length-1);const n=battTot(y);for(let j=n-lungS(y.Z[y.Z.length-1])+1;j<=n;j++)toc.add(j);fatto++;continue}const nn=Math.max(...Object.values(T).map(s=>barre(s).length)),tutti=Object.keys(T).length>=[...y.p].filter(p=>y.Z.some(z=>z[2][p]&&/[A-Za-z]/.test(z[2][p]))).length;let c=a;
  for(const g of mp){if(g.b<a||g.a>b)continue;const z=JSON.parse(JSON.stringify(y.Z[g.i])),n=lungS(z),da=Math.max(a,g.a),al=Math.min(b,g.b),ult=g.b>=b;for(const p of new Set([...Object.keys(z[2]),...Object.keys(T)])){const v=z[2][p]?barre(z[2][p]):['-'],w=[...Array(n)].map((_,i)=>v[i%v.length]);if(T[p]){const s=barre(T[p]);
      for(let j=da;j<=al;j++)w[j-g.a]=s[(j-a)%s.length];if(ult&&tutti&&nn>b-a+1)w.splice(al-g.a+1,0,...s.slice(b-a+1))}z[2][p]=w.join(' | ')}
   z[0]=z[0]||'';y.Z.push(z);y.f[g.j]=y.Z.length-1;c=al+1;for(let j=da;j<=al;j++)toc.add(j);if(ult&&tutti)for(let j=b+1;j<=a+nn-1;j++)toc.add(j);fatto++}}
 if(o.h.f){const f=(o.h.f.match(/[A-Z]\d{0,2}/g)||[]).map(k=>{const z=o.Z.find(z=>z.k===k&&z.i!==undefined);return z?z.i:x.Z.findIndex((_,j)=>lettera(j)===k)}).filter(i=>i>=0);if(f.length){y.f=f;fatto++}}
 if(o.h.q&&parseFloat(o.h.q)>0){y.q=Math.round(Math.max(36,Math.min(190,parseFloat(o.h.q)))*velS(...M));fatto++}if(o.h.fin){const v=FINS[o.h.fin.toLowerCase().split(/\W/)[0]];if(v){y.fin=v;fatto++}}if(o.h.n)y.n=o.h.n.replace(/^["«]|["»]$/g,'');if(o.h.d)y.d=o.h.d;
 if(!fatto)return null;const ps=new Set;y.Z.forEach(z=>{for(const p in z[2])if(/[A-Za-z]/.test(z[2][p]))ps.add(p)});y.p=[...ps].join('')||x.p;const z=pulisciS(ordinaS(y));return z&&{x:z,...r,toc:[...toc].sort((a,b)=>a-b)}}
const tieniL=(z,n)=>{const p=Object.keys(z[2])[0],B=barre(z[2][p]);z[2][p]=[...Array(n)].map((_,i)=>B[i%B.length]).join(' | ')};
// via le sezioni che non si suonano più, e quelle uguali diventano una sola
function ordinaS(x){const ix={},Z=[],f=[];for(const i of x.f){const z=x.Z[i];if(!z)continue;const n=lungS(z),k=JSON.stringify([z[0],z[1],n,Object.keys(z[2]).sort().map(p=>[p,corto(barre(z[2][p])).join('|')])]);if(!(k in ix)){ix[k]=Z.length;Z.push(z)}f.push(ix[k])}return{...x,Z,f}}

// ---- scrivere un brano per l'AI. sel: [prima battuta, ultima] se si cambia solo un punto: si manda quello e poco intorno, non tutto il resto
const testaS=x=>`titolo: ${x.n}\nmetro: ${nomeM(x.m)}\ntempo: ${Math.round(x.q/velS(...x.m))}`;
const formaS=x=>'forma: '+mappaS(x).map(m=>`${lettera(m.i)}(${m.a}${m.b>m.a?'-'+m.b:''})`).join(' '),sezS=(x,i)=>`[${lettera(i)} ${x.Z[i][0]} | ${dinS(x.Z[i][1])}]\n`+Object.keys(x.Z[i][2]).map(p=>`${p}: ${x.Z[i][2][p]}`).join('\n');
function perAI(x,sel){if(!sel)return[testaS(x),...x.Z.map((_,i)=>sezS(x,i)),formaS(x),'finale: '+(Object.keys(FINS).find(k=>FINS[k]===x.fin)||'rallenta')].join('\n');
 const[a,b]=sel,n=battTot(x),da=Math.max(1,a-2),al=Math.min(n,b+2),pz=(u,v)=>{const T={};for(const m of mappaS(x)){if(m.b<u||m.a>v)continue;const z=x.Z[m.i];for(const p of x.p){const B=z[2][p]?barre(z[2][p]):['-'];for(let j=Math.max(u,m.a);j<=Math.min(v,m.b);j++)(T[p]=T[p]||[]).push(B[(j-m.a)%B.length])}}return`@${u}${v>u?'-'+v:''}\n`+Object.keys(T).map(p=>`${p}: ${T[p].join(' | ')}`).join('\n')};
 return[testaS(x),'sezioni: '+x.Z.map((z,i)=>`${lettera(i)} ${z[0]} ${dinS(z[1])}`).join(', '),formaS(x),da<a?'prima:\n'+pz(da,a-1):'','da cambiare:\n'+pz(a,b),al>b?'dopo:\n'+pz(b+1,al):''].filter(Boolean).join('\n')}
