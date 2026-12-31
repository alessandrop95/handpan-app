'use strict';
// Suonare insieme: gli esercizi di gruppo, i brani composti qui, i ritmi inventati dall'app e il percorso.
// Tutti diventano brani come gli altri (songOf e insOf in tamburi.js): si aprono nel lettore, si dividono in frasi e si suonano nella stanza.

// ---- brani composti qui. Uno: {n, m metro, q unità al minuto, p strumenti, B battute, r quante volte, t quando}.
// Una battuta ha una riga per strumento: lettere per tamburi e gong ('D-dd----'), una lista per l'handpan (['D','','af',"d'"]: due lettere sono due note insieme, l'apostrofo vuol dire piano),
// per i flauti una nota per casella, con lo stesso segno che ha nell'app (BLC, vento.js): '7_-5____' è una nota da due caselle, un respiro, una nota da cinque. _ tiene la nota, anche da una battuta all'altra
// b: unità di q in una battuta. s: caselle in una battuta. a: le caselle che hanno il numero sopra, cioè come la battuta si divide. f: quante unità di q fanno un numero
// La velocità si conta in battute, come un metronomo che batte sull'1: a 120 l'1 torna 120 volte al minuto in ogni tempo, e quello che cambia è in quante parti si divide la battuta
const METRI={4:{n:'4/4',b:4,k:1,s:8,f:1,g:[4,4],a:[0,2,4,6]},3:{n:'3/4',b:3,k:1,s:6,f:1,g:[2,2,2],a:[0,2,4]},6:{n:'6/8',b:6,k:3,s:6,f:3,g:[3,3],a:[0,3]},7:{n:'7/8',b:7,k:1,s:7,f:2,g:[2,2,3],a:[0,2,4]}};
const VMIN=10,VMAX=208,velB=x=>x.q/METRI[x.m].b;
const BMAX=32,MB={},OSP={};// OSP: brani arrivati da un altro telefono nella stanza
function read_(k){try{const x=JSON.parse(localStorage.getItem(k));return x&&typeof x==='object'?x:{}}catch{return{}}}
const tieniMiei=()=>{try{localStorage.setItem('hp-g',JSON.stringify({...ROTTI,...MIEI}));if(mosso)mosso('hp-g');return true}catch{return false}};
const datiI=k=>MIEI[k]||(GEN&&GEN.i===k?GEN:null)||OSP[k]||null;
const vuota=(m,p)=>p==='H'?Array(METRI[m].s).fill(''):'-'.repeat(METRI[m].s),piena=x=>Array.isArray(x)?x.some(Boolean):/[^-]/.test(x||'');
const SEGNR={B:/^[0-9A-F_-]+$/,F:/^[0-9AB_-]+$/,T:/^[Dd-]+$/},rigaOk=(p,v,s)=>typeof v==='string'&&v.length===s&&(SEGNR[p]||/^[DdKk-]+$/).test(v);
// quello che non si riesce a leggere si salta: un brano rovinato non deve fermare gli altri. Se è l'app a sbagliare, il brano resta da parte com'è (ROTTI) e non si perde
let MIEI={},GEN={};const ROTTI={};{const a=read_('hp-g'),g=read_('hp-ge'),ok=k=>typeof k==='string'&&/^\w{2,20}$/.test(k),leggi_=x=>{try{return pulisci(x)}catch(e){console.error(e);return 0}};for(const k in a){const x=ok(k)&&leggi_(a[k]);if(x)MIEI[k]={...x,t:+a[k].t||0};else if(x===0)ROTTI[k]=a[k]}const x=ok(g.i)&&leggi_(g);if(x)GEN={...x,i:g.i}}
// una nota tenuta ha bisogno di una nota prima: senza, è silenzio
function legaI(x){for(const p of x.p)if(fiatoP(p)){let su=0;for(const b of x.B){if(!b[p]){su=0;continue}b[p]=[...b[p]].map(c=>c==='_'?su?c:'-':(su=c!=='-'?1:0,c)).join('');if(!piena(b[p]))delete b[p]}}return x}
// quanti colpi al secondo ha lo strumento più impegnato: da qui viene il livello
function livI(x){const T=x.B.length*METRI[x.m].b*60/x.q;let mx=0;for(const p of x.p){let n=0;for(const b of x.B)n+=p==='H'?(b.H||[]).filter(Boolean).length:(b[p]||'').replace(/[-_]/g,'').length;mx=Math.max(mx,n/T)}return mx<1?1:mx<2.1?2:mx<3.6?3:mx<5.4?4:5}
// il metronomo del lettore: se la battuta è breve batte solo l'1, e si parte dopo due o più battute contate (cn); se è lunga batte anche gli altri numeri
const battI=x=>{const M=METRI[x.m],s=60/velB(x),u=M.b/M.s;return s<1.501?{bt:[0],cn:M.b*(s<.48?8:Math.max(2,Math.min(4,Math.ceil(1.9/s))))}:M.g.every(z=>z===M.g[0])?{}:{bt:M.a.map(c=>c*u)}};
// la riga di un flauto diventa note con la loro durata
function rigaF(p,s,u){const o=[],zitto=c=>c==='-'||c==='_';for(let i=0,j;i<s.length;i=j){j=i+1;if(zitto(s[i])){while(j<s.length&&zitto(s[j]))j++;o.push('r'+r5((j-i)*u))}else{while(s[j]==='_')j++;o.push(INV[p+'.'+s[i]]+r5((j-i)*u))}}return'='+o.join(' ')}
// le sezioni sono di quattro battute, ma non si taglia in mezzo a una nota tenuta: allora la sezione ne prende altre quattro
function montaI(k,x){const M=METRI[x.m],u=M.b/M.s,ps=[...x.p].filter(p=>x.B.some(b=>piena(b[p]))),s=[],tg=[0];for(let a=4;a<x.B.length;a+=4)if(!ps.some(p=>fiatoP(p)&&(x.B[a][p]||'')[0]==='_'))tg.push(a);
 for(const[i,a]of tg.entries()){const B=x.B.slice(a,tg[i+1]),T=B.length*M.s,ev=[],d={};B.forEach((b,i)=>(b.H||[]).forEach((c,j)=>c&&ev.push([i*M.s+j,c])));
  const h=ev.length?(ev[0][0]?'r'+ev[0][0]*u+' ':'')+ev.map(([t,c],i)=>{const n=c.replace("'",''),z=(i<ev.length-1?ev[i+1][0]:T)-t;return(n.length>1?'['+n+']':n)+(c.includes("'")?"'":'')+z*u}).join(' '):'r'+T*u;
  for(const p of ps)if(p!=='H'){const r=B.map(b=>b[p]||vuota(x.m,p));d[p]=fiatoP(p)?rigaF(p,r.join(''),u):r.join('|')}s.push([x.B.length>4?`Battute ${a+1}-${a+B.length}`:'Brano',h,d])}
 const n=x.B.length,r=x.r||1;return{i:k,n:x.n||'Senza titolo',c:'',l:livI(x),b:M.b,k:M.k,q:x.q,...battI(x),t:'',s,f:s.map((_,i)=>String.fromCharCode(65+i)).join('').repeat(r),mio:1,tam:ps.filter(p=>p!=='H').join(''),noH:!ps.includes('H'),
  d:`${n===1?'Una battuta':n+' battute'} in ${M.n}${r>1?`, ripetut${n===1?'a':'e'} ${['','','due','tre','quattro','','','','otto'][r]} volte`:''}`}}
// quello che i brani già pronti tengono in memoria si butta quando un brano cambia
function dimentica(k){delete MB[k];for(const c of[vCache,rphC,FM,PHC,VSC,pick1])for(const i in c)if(i===k||i.startsWith('z:'+k+':')||i==='z:'+k)delete c[i];if(MIEI[k]&&MIEI[k].v!==4)rinfresca(k)}
// un brano della griglia per la chat. Quando le battute sono brevi, sullo spartito ognuna diventa un battito: a 120 si legge 120, e chi lo cambia lo vede scritto come si sente
function spartI(x){const M=METRI[x.m],v=velB(x);if(v<48||M.s===7)return null;const n=x.B.length,r=x.r||1,g=[4,3,2].find(g=>n%g===0)||[4,3,2].find(g=>n*r%g===0)||4,intero=n%g===0,B=intero?x.B:Array(r).fill(x.B).flat(),Z=[],nb=Math.ceil(B.length/g);
 for(let a=0;a<nb;a+=4){const T={};for(const p of x.p)T[p]=[...Array(Math.min(4,nb-a))].map((_,i)=>[...Array(g)].map((_,j)=>{const b=(B[(a+i)*g+j]||{})[p];return p==='H'?(b||[]).map(c=>!c?'-':c.replace("'",'').length>1?'['+c.replace("'",'')+']'+(c.includes("'")?"'":''):c).join('')||'-':fiatoP(p)?b||vuota(x.m,p):b||'-'}).join(' ')).join(' | ');Z.push([nb>4?`Parte ${a/4+1}`:'Brano',1,T])}
 // sullo spartito dei flauti la nota va avanti da sola, e il silenzio si scrive con un punto
 for(const p of x.p)if(fiatoP(p)){const L=p==='B'?SEB:SEF,no=Object.fromEntries(Object.entries(L).map(([c,i])=>[BLC[i],c]));for(const z of Z){let su=0;z[2][p]=z[2][p].replace(/[^ |]/g,c=>c==='_'?'-':c==='-'?su?(su=0,'.'):'-':(su=1,no[c]))}}
 return{g,x:{v:2,n:x.n||'Senza titolo',d:'',m:[g,1],q:v,p:x.p,Z,f:Array(intero?r:1).fill(Z.map((_,i)=>i)).flat(),fin:'c'}}}
// un brano che arriva dalla rete si controlla lettera per lettera prima di usarlo
function pulisci(x){if(x&&x.v===4)return pulisciZ(typeof x.z==='string'?svolgi(x.z):x);/* le canzoni, canzoni.js */if(x&&(x.v===2||x.v===3))return pulisciS({...x,v:2});/* i brani scritti con lo spartito, dalla chat */if(x&&+x.m>10)x={...x,m:x.m-10};if(!x||typeof x!=='object'||![4,3,6,7].includes(+x.m)||!Array.isArray(x.B)||!x.B.length||x.B.length>BMAX||typeof x.p!=='string'||!/^[HBFTGNOS]{1,8}$/.test(x.p))return null;const s=METRI[x.m].s,p=sortP(x.p);
 return legaI({n:String(x.n||'').slice(0,40),m:+x.m,q:Math.max(30,Math.min(VMAX*METRI[x.m].b,+x.q||90)),p,r:[1,2,4,8].includes(x.r)?x.r:1,B:x.B.map(b=>{const o={};for(const i of p){const v=b&&b[i];if(i==='H'){if(Array.isArray(v))o.H=Array.from({length:s},(_,j)=>typeof v[j]==='string'&&/^[DabcdefgACx]{1,2}'?$/.test(v[j])?v[j]:'')}else if(rigaOk(i,v,s))o[i]=v}return o})})}
// come un brano viaggia nella stanza. Fino alla 4.0 i telefoni non andavano oltre una certa velocità: i brani più svelti partono con un segno che loro non leggono, così chiedono di aggiornare invece di suonare fuori tempo
const perRete=x=>{const y=pulisci(x);return!y?y:y.v===4?{v:4,z:riduci(y)}:y.v===2?y.q>600?{...y,v:3}:y:y.q>480?{...y,m:y.m+10}:y};
function accogliI(song,x){const k=String(song).slice(2);if(MIEI[k]||GEN&&GEN.i===k)return;const y=pulisci(x);if(!y)return;const s=JSON.stringify(y);if(OSP[k]&&JSON.stringify(OSP[k])===s)return;OSP[k]=y;dimentica(k)}

// ---- esercizi. Il nome dice tutto: 'er2N' è il secondo livello di «Tieni il ritmo» per il nagado, 'ee' le Entrate, 'ej' le basi per improvvisare
const CHI={H:'SNG',N:'SHG',S:'NHG',O:'SNG',G:'SNH'};// chi entra, e in che ordine, secondo lo strumento che suoni tu
// io: il ritmo da tenere, uguale in ogni battuta. va, vb: quello che fanno gli altri, prima e dopo il cambio
const TIENI=[0,
{n:'Stesso passo',d:'Loro camminano con te',l:1,q:84,io:{H:'D a d a',N:'D-D-',S:'D-dd',O:'D-K-',G:'D-D-'},
 va:{H:'f2 e2|d2 c2|f2 g2|e4',N:'D---|D-D-',S:'D-D-',G:'D---'},vb:{H:'f e d e|f g f2|e d c d|e2 a2',N:'D-DD',S:'DDDD',G:'D---|D-D-'}},
{n:'In levare',d:'Loro suonano tra un tuo colpo e l\'altro',l:2,q:84,io:{H:'D1 a.5 d.5 D1 a1',N:'D-DDD---',S:'D-ddD-dd',O:'D-KKD-K-',G:'D-D-'},
 va:{H:'%.5 r f r f r e r e|%.5 r d r d r e r e',N:'-D-D',S:'-D-D-D-D',G:'--D-'},vb:{H:'%.5 r f d f r e c e|%.5 r d a d r e c e',N:'--D---DD',S:'-DDD-DDD',G:'---D---D'}},
{n:'Fitto intorno',d:'Loro corrono, tu resti largo',l:3,q:76,io:{H:'D1 d.5 a.5 c1 a1',N:'D-DDD-D-',S:'D-d-D-D-',O:'D-DDK-K-',G:'D--DD---'},
 va:{H:'%.5 d f A f d f A f|%.5 c e g e c e g e',N:'D-ddD-ddD-ddD-dd',S:'DdddDdddDdddDddd',G:'D-D-|D-DD'},vb:{H:'%.5 A f d A f d A f|%.5 g e c g e c g e',N:'D--D--D-D--D--D-',S:'DddDddDddDddDddd',G:'D--D--D-'}},
{n:'Tre contro due',d:'Loro contano a tre, tu a due',l:4,q:72,io:{H:'%.5 D a d a D a d a',N:'D-DDD-DD',S:'DdDdDdDd',O:'D-KKD-KK',G:'D-D-'},
 va:{H:'f2 e2|d2 e2',N:'D-dD-dD-dD-d',S:'DddDddDddDdd',G:'D-----D--D--'},vb:{H:'f g f e|d e f a',N:'D-DD-DD-DD-D',S:'DDdDDdDDdDDd',G:'D--D--D-----'}},
{n:'Il vuoto',d:'Loro spariscono e tornano, tu non ti fermi',l:5,q:88,io:{H:'%.5 D a d D a d D a',N:'D-DD-DD-',S:'DddDddDd',O:'D-KD-KD-',G:'D--D--D-'},
 va:{H:'f2 e2|d2 c2|f2 g2|e4',N:'D-D-|D-DDD---',S:'D-ddD-dd',G:'D---|D-D-'},vb:{H:'f e d e|f g f2|e d c d|e2 a2',N:'D-DDD-D-',S:'DdddDddd',G:'D-D-'}}];
// g: quante battute di silenzio prima di ogni entrata. co: quanto aiuta il conto (2 tutto, 0 niente)
const ENTRA=[0,
{n:'Una battuta',d:'Taci per una battuta, poi rientra',l:1,q:84,g:[1,1,1,1,1,1,1,1],co:2,av:1},
{n:'Tre battute',d:'Una pausa più lunga, contata con te',l:2,q:88,g:[3,3,3,3,3],co:2,av:1},
{n:'A sorpresa',d:'Ogni pausa ha una durata diversa',l:3,q:92,g:[1,3,2,1,4,2],co:2},
{n:'Dentro la battuta',d:'Entri sul due, sul tre o in levare',l:4,q:84,g:[1,2,1,2,1,2],co:2,su:[4,2,7,4,3,7]},
{n:'Nella testa',d:'Niente conto e niente note: la frase è sempre uguale',l:5,q:92,g:[3,7,3,5],co:0}];
const FRASI={H:['%.5 D d f A g f d1','%.5 c e g A g e c1','%.5 b d f g f d b1','%.5 a c e g e c a1'],N:['D-DDD-D-','DDD-D-D-','D-D-DDD-','D-DDDDD-'],S:['D-ddD-D-','DdddD-D-','D-D-DdDd','DDDDD-D-'],O:['D-KKD-D-','D-DDK-K-','DKDKD-D-','D-KKDDD-'],G:['D-D-D---','D---D-D-','D-DDD---','D-D-DDD-']};
// entrate a metà battuta: per ogni punto di partenza (in ottavi) quello che si suona fino alla battuta dopo
const DENTRO={2:{H:'r1 d1 f1 g1',N:'--D-D-D-',S:'--D-DdD-',O:'--D-K-K-',G:'--D---D-'},4:{H:'r2 f1 g.5 A.5',N:'----D-DD',S:'----DdDd',O:'----D-KK',G:'----D-D-'},7:{H:'r3.5 A.5',N:'-------D',S:'-------D',O:'-------D',G:'-------D'},3:{H:'r1.5 d.5 f1 g1',N:'---DD-D-',S:'---DD-Dd',O:'---DK-K-',G:'---DD---'}};
const GIRO={H:'D a d a|c g e c|b f d b|a e c a',N:'D-D-|D-DDD---',S:'D-ddD-dd',G:'D---|D---|D---|D-D-'},POCO={H:'D4|c4|b4|a4',N:'D---',S:'D-d-',G:'D---'};
// una base sotto le dita: gli accordi di ogni battuta (jam) e i tamburi che la reggono
const JAMT=[0,
{n:'Luna bassa',d:'Lenta, con tanto spazio',l:5,b:4,k:1,q:58,jam:['Dm','C','Bb','Am'],h:'D4|c4|b4|a4',T:{G:'D---|D---|D---|D-d-',S:'--d-|--dd'}},
{n:'In cammino',d:'Un passo regolare che non si ferma',l:1,b:4,k:1,q:84,jam:['F','C','Dm','Bb'],h:'a4|c4|D4|b4',T:{G:'D---|D---',N:'D-ddD-d-|D-ddD-dd',S:'D-ddD-dd'}},
{n:'Onde larghe',d:'In sei, da lasciarsi portare',l:4,b:6,k:3,q:168,jam:['Dm','Gm','Bb','Am'],h:'D6|b6|b6|a6',T:{G:'D-----',O:'D-kD-k|D-DD-k',S:'D-dD-d'}},
{n:'Sera di festa',d:'Il tempo saltella, le frasi sono corte',l:2,b:4,k:1,q:104,jam:['Dm','F','C','Dm'],h:'D4|a4|c4|D4',T:{G:'D-----------|D-----D-----',N:'D--D-dD-----|D--D-dD--D--',S:'D-dD-dD-dD-d'}}];
const ELENCHI={r:TIENI,e:ENTRA,j:JAMT},ESN={r:'Tieni il ritmo',e:'Entrate',j:'Improvvisa sui tamburi'},EXC={};
const batt=(s,i)=>{const a=s.split('|');return a[i%a.length]},nota1=x=>x[0]==='%'?x:'%1 '+x;
function eserc(t,lv,P,k){const x=ELENCHI[t][lv];if(!x||t==='j'&&P!=='H')return null;const L={i:k,n:x.n,d:x.d,t:'',c:t==='j'?'j':'e',l:x.l,b:x.b||4,k:x.k||1,q:x.q,lv,es:t==='j'?0:t,P,f:''},s=[];
 if(t==='j')return{...L,jam:x.jam,s:[['Giro',x.h,x.T]],f:'AAAAAAAA',tam:sortP(Object.keys(x.T).join(''))};
 const al=[...CHI[P]];let g=0;const io=(o,i,h)=>{for(let j=0;j<i;j++)o.push(h)};
 // sez: nome, le mie battute, quelle degli altri (una funzione per strumento e battuta)
 const sez=(n,mie,altri)=>{const d={},N=mie.length,H=[];for(const p of new Set([P,...al])){const r=[...Array(N)].map((_,i)=>p===P?mie[i]:altri(p,i,g+i)||(p==='H'?'r4':'----'));if(p==='H')H.push(...r.map(nota1));else d[p]=r.join('|')}s.push([n,H.length?H.join(' | '):'r'+4*N,d]);g+=N};
 const zero=P==='H'?'r4':'----',fine=()=>sez('Ultimo colpo',[P==='H'?'D4':'D---'],p=>p==='H'?'D4':'D---');
 if(t==='r'){const m=(n)=>Array(n).fill(x.io[P]),chi=(n,v)=>(p,i)=>al.indexOf(p)<n?batt(x[v][p],i):'',en=i=>'Entra '+DR[al[i]].a;
  sez('Il tuo ritmo',m(4),()=>'');sez(en(0),m(4),chi(1,'va'));sez(en(1),m(4),chi(2,'va'));if(lv<5)sez('Cambiano ritmo',m(4),chi(2,'vb'));sez('Solo tu',m(2),()=>'');sez('Tornano tutti',m(4),chi(3,'vb'));if(lv===5){sez('Solo tu',m(4),()=>'');sez('Tornano tutti',m(4),chi(3,'vb'))}fine();L.gd=8}
 else{x.g.forEach((r,j)=>{const mie=Array(r).fill(zero),su=x.su&&x.su[j];if(su)mie.push(DENTRO[su][P],P==='H'?'d4':'D---');else mie.push(x.co?FRASI[P][j%4]:P==='H'?'%1 D a d f':FRASI[P][0]);/* senza note in vista la frase resta la stessa */
   sez('Entrata '+(j+1),mie,(p,i,z)=>i>=r?batt(POCO[p],z):x.av&&i===r-1&&p===al[0]?'D-D-DDDD':batt(GIRO[p],z));if(!j)L.gd=4*mie.length});fine();L.co=x.co;L.buio=x.co?0:1}
 const u={};s.forEach(z=>{const q=z.slice(1).map(y=>JSON.stringify(y)).join();if(!(q+z[0] in u))u[q+z[0]]=Object.keys(u).length;L.f+=String.fromCharCode(65+u[q+z[0]])});const v=[];s.forEach(z=>{const i=u[z.slice(1).map(y=>JSON.stringify(y)).join()+z[0]];v[i]=z});
 return{...L,s:v,tam:sortP([P,...al].filter(p=>p!=='H').join(''))}}
// tutto quello che non sta negli elenchi fissi: brani miei, ritmi inventati, brani degli ospiti, esercizi
function altroI(k){if(typeof k!=='string')return null;const z=SOFFI.find(l=>l.i===k);if(z)return z;const x=datiI(k);if(x)return MB[k]||(MB[k]=x.v===4?montaZ(k,x):x.v===2?montaS(k,x):montaI(k,x));const m=/^e([rej])(\d)([HNSOG])$/.exec(k);return m?EXC[k]||(EXC[k]=eserc(m[1],+m[2],m[3],k)):null}
const altroIns=k=>{const l=altroI(k);return l?[k,l.tam,l.d,l.noH?1:0]:null};
const idE=(t,lv,P)=>`z:e${t}${lv}${P}:${P}`;

// ---- percorso di Insieme. Ogni prova ha due versi: per chi suona l'handpan e per chi suona i tamburi. [brano o esercizio, tamburo, velocità, versione dell'handpan]
const IPATH=[
{n:'Un tempo in due',d:'Suonare insieme comincia dall\'ascolto.',l:1,g:'G',t:[['er1','N',100],['alba','G',80],['kodama~','G',80]]},
{n:'Il tuo ritmo resta',d:'Gli altri cambiano, tu no.',l:2,g:'N',t:[['er2','N',100],['orbita','O',80],['primavera','N',70],['sakura','G',80]]},
{n:'Contare le pause',d:'Taci, conta e rientra sul primo battito.',l:2,g:'S',t:[['ee1','S',100],['ee2','N',100],['iwato~','G',80]]},
{n:'Cullare il tempo',d:'Due onde da tre in ogni battuta.',l:3,g:'O',t:[['skye','O',70],['mattino','S',70],['moldava','N',70]]},
{n:'Handpan e odaiko',d:'Uno canta, l\'altro è la terra sotto.',l:3,g:'G',t:[['tanuki~','G',80],['takinobori~','G',80],['cuore~','G',70]]},
{n:'Più voci',d:'Ognuno al suo posto, nessuno si copre.',l:3,g:'O',t:[['er3','S',100],['saints','N',70],['treno','S',70],['sailor','O',70]]},
{n:'Passi dispari',d:'Cinque e sette: contate insieme le prime battute.',l:4,g:'S',t:[['petali','O',70],['lanterne','S',70],['er4','N',100]]},
{n:'Nella testa',d:'Ascolti il gruppo e sai quando rientrare.',l:4,g:'N',t:[['ee3','O',100],['ee4','N',100],['korob','N',70],['ee5','S',100]]},
{n:'Storie più ricche',d:'Melodia e bassi, colpi e silenzi.',l:4,g:'G',t:[['iwato','G',80],['cuore~~','G',80],['neve','N',70]]},
{n:'Il concerto',d:'Un racconto intero, dall\'inizio alla fine.',l:5,g:'G',t:[['er5','G',100],['agosto','N',70],['cavalli','O',60],['benkei','G',70]]}];
const IPC={},verso=()=>S.ip==='T'?'T':'H';
const ipath=()=>{const v=verso();return IPC[v]||(IPC[v]=IPATH.map(p=>({...p,t:p.t.map(([k,t,s,y])=>{const P=v==='H'?'H':t;return[/^e[re]\d$/.test(k)?idE(k[1],k[2],P):`z:${k}:${P}`,y||1,s]})})))};

// ---- ritmi inventati. Ogni strumento ha un ruolo e le sue cellule, dalla più rada alla più fitta; le battute si ripetono e cambiano come in un brano: a b a c
const CELL={
4:{G:['D--- D--- D-D- ----','D--- D-D- D--D --D-','D--D D-D- -D-D D-DD'],N:['D-D- D--- D-DD','D-DD DDD- D--D D-D- D-K- -DD-','D-DD DDDD D--D -DDD DKKD D-KK DD-D KKD-'],S:['D-d- D-dd','D-dd D-dd Dddd D-dD','Dddd DdDd DddD D-Dd'],O:['K--- D-K- --K-','D-KK K-K- -K-K D-K- K-DK','DKKD DKDK DDKK -KDK K-KK']},
3:{G:['D-- D-- ---','D-- D-D D--','D-D DD- D--'],N:['D-- D-D','D-D DD- D-- D-D','DDD D-D -DD DKK'],S:['D-d D--','D-d Ddd D-d','Ddd DdD Ddd'],O:['K-- D--','D-K K-K K--','DKK -KK DDK KKK']},
2:{G:['D- -- D-','D- -- D-','D- -D D-'],N:['D- D-','D- DD -D','DD -D DK D-'],S:['D- d-','Dd dd D-','Dd dd DD'],O:['K- -- D-','D- KK K-','DK KK -K']}};
const caso=a=>a[Math.random()*a.length|0],GIRI4=[['Dm','C','Bb','Am'],['Dm','Bb','F','C'],['Dm','Am','Bb','C'],['Dm','F','C','Gm'],['Dm','Gm','Am','Dm'],['F','C','Dm','Bb']];
function battutaT(p,m,g){let s='';METRI[m].g.forEach((n,i)=>{const a=CELL[n][p][g].split(' ');let c=caso(a);if(!i&&p!=='O')for(let j=0;j<9&&c[0]!=='D';j++)c=caso(a);s+=!i&&p!=='O'&&c[0]!=='D'?'D'+c.slice(1):c});return s}
// l'ultima battuta di una frase si riempie, per portare alla prossima
function ponteT(p,m,g){const M=METRI[m],z=M.g[M.g.length-1],s=battutaT(p,m,g).slice(0,M.s-z),r={G:'D-DD',N:'DDDD',S:'DDDD',O:'DDKK'}[p];return s+(g?r.slice(0,z):r.slice(0,z).replace(/(.)(.)/g,'$1-').slice(0,z))}
// handpan: il basso dell'accordo sul primo battito, poi note dello stesso accordo, senza ripetere due volte la stessa
function battutaH(m,g,ch){const M=METRI[m],c=CH[ch],o=[];let u='';const forti=new Set;let q=0;for(const n of M.g){forti.add(q);if(n===4)forti.add(q+2);q+=n}
 for(let i=0;i<M.s;i++){const w=i===0?1:forti.has(i)?[.8,.85,.9][g]:[.12,.5,.8][g];if(Math.random()>w){o.push('');continue}if(!i){o.push(g>1&&Math.random()<.5?c.b+c.t[c.t.length-1]:c.b);u=c.b;continue}const n=caso([...c.t].filter(z=>z!==u&&TOK[z]!==TOK[u]));u=n;o.push(n+(forti.has(i)?'':"'"))}return o}
// i flauti cantano: ogni battuta ha un ritmo (quante caselle dura ogni nota, dal più disteso al più mosso), comincia da una nota dell'accordo vicina a dove si era arrivati e poi cammina di grado
const CANTO={4:[['44','422','224','62'],['2222','3122','4112','2114'],['112112','31112','211211','11114']],3:[['6','42','24'],['222','312','411'],['11112','2112','3111']],6:[['6','33'],['321','213','2121'],['1113','21111','11121']],7:[['43','7','223'],['2221','313','2212'],['11212','21121','11113']]},LUNGA={4:6,3:4,6:4,7:5},
 PCA={Dm:[2,5,9],C:[0,4,7],Bb:[10,2,5],Am:[9,0,4],F:[5,9,0],Gm:[7,10,2]},FLM=[62,64,65,67,69,70,72,74,76,77,79,81],altoF=(p,i)=>(p==='B'?BLM:FLM)[i];
// da: la nota di prima. fine: l'ultima battuta di una frase, una nota lunga e un respiro
function battutaF(p,m,g,ch,da,fine,rit){const lo=p==='B'?1:0,hi=p==='B'?[9,12,13][g]:[8,10,11][g],pc=PCA[ch],r=fine?String(LUNGA[m]):rit||caso(CANTO[m][g]),acc=[];for(let i=lo;i<=hi;i++)if(pc.includes(altoF(p,i)%12))acc.push(i);
 const vic=[...acc].sort((a,b)=>Math.abs(a-da)-Math.abs(b-da));let i=fine===2&&acc.some(a=>altoF(p,a)%12===2)?vic.find(a=>altoF(p,a)%12===2):caso(vic.slice(0,g?3:2)),v=i<(lo+hi)/2?1:-1,o='';
 [...r].forEach((d,j)=>{if(j){if(Math.random()<.35)v=-v;let n=i+v*(g>1&&Math.random()<.25?2:1);if(n>hi||n<lo){v=-v;n=i+v}/* la nota lunga in fondo alla battuta sta meglio nell'accordo */if(j===r.length-1&&+d>1&&!acc.includes(n)&&acc.includes(n+v))n+=v;i=Math.max(lo,Math.min(hi,n))}o+=BLC[i]+'_'.repeat(+d-1)});
 return o.padEnd(METRI[m].s,'-')}
const ultF=s=>{const n=(s||'').replace(/[-_]/g,'');return n?BLC.indexOf(n[n.length-1]):-1},respira=s=>/_$/.test(s)?s.slice(0,-1)+'-':s;
function inventa(ps,g,m){const M=METRI[m],B=[...Array(8)].map(()=>({})),gi=caso(GIRI4);
 for(const p of ps){if(p==='T'){B[0].T='D'.padEnd(M.s,'-');B[4].T='d'.padEnd(M.s,'-');continue}
  if(fiatoP(p)){/* lo shakuhachi sotto lo shinobue tiene note lunghe */const y=p==='F'&&ps.includes('B')?0:g,rit=caso(CANTO[m][y]);let da=4,x;const giu=(ch,f,r)=>{x=battutaF(p,m,y,ch,da,f,r);da=ultF(x);return x},a=giu(gi[0],0,rit),b=respira(giu(gi[1],0));[a,b,giu(gi[2],0,rit),giu(gi[3],1),a,b].forEach((v,i)=>B[i][p]=v);da=ultF(b);B[6][p]=giu(gi[2],0);B[7][p]=giu(gi[3],2);continue}
  if(p==='H'){const a=gi.map(c=>battutaH(m,g,c)),b=battutaH(m,g,gi[3]);for(let i=0;i<8;i++)B[i].H=i===7?b:[...a[i%4]];continue}
  const a=battutaT(p,m,g),b=p==='S'?a:battutaT(p,m,g),c=ponteT(p,m,g),e=battutaT(p,m,g);[a,b,a,c,a,p==='S'?a:e,a,ponteT(p,m,Math.min(2,g+(p==='G'?0:1)))].forEach((v,i)=>B[i][p]=v)}
 const v=(m===6?[58,70,82]:m===7?[80,96,112]:[80,96,114])[g]+(Math.random()*9|0)-4;return{i:'g'+Date.now().toString(36),n:'Ritmo in '+M.n,m,q:v*M.f,p:sortP(ps),B,r:2}}
