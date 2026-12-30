// L'elenco dei brani dell'app, per le paginette dei link (sito.py): indirizzo, titolo, strumenti, durata. Legge gli stessi file delle schermate in un contesto senza schermo.
// Uso: node web/elenco.js
const fs=require('fs'),vm=require('vm'),A=__dirname+'/../assets/';
const F=['songs','tamburi','concerti','soli','samurai','facili','duetti','flauti','finali','racconti','colpi','engine','taiko','vento','spartito','rete','canzoni','gruppo','fue'];
const finto=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='length'?0:k===Symbol.iterator?function*(){}:finto(),set:()=>true,apply:()=>finto(),construct:()=>finto()});
const c={console,performance,Math,Date,JSON,TextEncoder,TextDecoder,setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame(){},navigator:{},location:{hash:''},innerWidth:400,innerHeight:800,matchMedia:()=>({matches:false,addEventListener(){}}),localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},document:{getElementById:finto,querySelector:finto,querySelectorAll:()=>[],createElement:finto,createElementNS:finto,addEventListener(){},body:finto(),documentElement:finto()}};
c.window=c.globalThis=c;for(const k of['R','ACT','AFTER','I','ART','PHC','VSC','pick1'])c[k]={};c.plu=(n,a,b)=>n+' '+(n===1?a:b);c.tSegni=c.pillar=()=>'';vm.createContext(c);
vm.runInContext(F.map(f=>fs.readFileSync(A+f+'.js','utf8').replace(/^'use strict';/,'')).join('\n;\n')+`
;{const o=[],chi=ps=>[...ps].map(p=>DR[p].n.toLowerCase()).join(', ').replace(/, ([^,]*)$/,' e $1'),d=l=>mmss(secs(l)),metti=(b,n,ps,l)=>o.push([b,n,chi(ps),d(l)]);
for(const l of LES)if(!l.jam&&!/^e/.test(l.c||''))metti(l.i,l.n,'H',l);
for(const x of INS){const l=songOf(x[0]);if(l)metti('insieme-'+x[0],l.n,'H'+sortP(x[1]),l)}
for(const t of TK){if(t.i==='prova')continue;const ps=[...new Set([...t.p].map(dk))].join('');metti('taiko-'+t.i,t.n,ps,virt('k:'+t.i+':'+t.p[0]))}
globalThis.ELENCO=JSON.stringify(o)}`,c,{filename:'elenco'});
process.stdout.write(c.ELENCO);
