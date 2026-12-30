'use strict';
// La chat con l'AI, prima parte: parlare con Claude, tenere il conto della spesa, trasformare la risposta in musica. Le schermate stanno in chat.js.
// Il telefono chiama Claude direttamente, con la chiave di chi usa l'app: in mezzo non c'è nessun altro server.
// Per spendere poco: istruzioni fisse che Claude tiene in memoria (cache), lo spartito corto di spartito.js, solo il brano o le battute che servono e mai tutta la conversazione, un modello adatto a ogni lavoro.

// ---- modelli. Prezzi in dollari per milione di token, di dicembre 2026: [nome, entrata, uscita, lettura dalla memoria]. Scrivere in memoria costa un quarto più dell'entrata
const AIU='https://api.anthropic.com/v1/',CLA={haiku:['claude-haiku-5-5',.1,.5,.01],sonnet:['claude-sonnet-5-6',2,10,.1],opus:['claude-opus-5-6',4,20,.2]};
// i lavori: n un brano nuovo, p tutto un brano da cambiare (o strumenti da aggiungere), m un punto solo. Per ogni livello di spesa: modello, impegno, token in uscita che ci si aspetta
const LAV={n:'Un brano nuovo',p:'Strumenti in più, o tutto il brano',m:'Un punto del brano'},LIVA=['','Risparmio','Equilibrio','Massima'];
const PIANI=[0,{n:['sonnet','medium',6000],p:['sonnet','low',2600],m:['haiku','medium',1800]},{n:['opus','medium',7000],p:['sonnet','medium',4000],m:['sonnet','low',1000]},{n:['opus','high',12000],p:['opus','medium',5000],m:['opus','medium',1800]},{n:['opus','xhigh',19000],p:['opus','high',9000],m:['opus','high',3500]}];

// ---- quello che resta sul telefono: la chiave sta da sola, fuori dalle copie di sicurezza; AI tiene livello, limite del mese e spesa
const AI={lv:2,tetto:5,mesi:{},mod:{},med:{},ult:0,punti:0,mano:0};/* mano: si usa il proprio abbonamento, copiando la richiesta nell'app di Claude e riportando qui la risposta; punti: quante volte si è scelto un punto sul disegno, dopo le prime il suggerimento sparisce */{const a=read('hp-ai',null);if(a&&typeof a==='object')for(const k in AI)if(typeof a[k]===typeof AI[k]&&a[k]!==null)AI[k]=a[k];if(![1,2,3].includes(AI.lv))AI.lv=2}
const tieniAI=()=>put('hp-ai',AI),chiave=()=>{try{return localStorage.getItem('hp-chiave')||''}catch{return''}},mettiChiave=k=>{try{k?localStorage.setItem('hp-chiave',k):localStorage.removeItem('hp-chiave');return chiave()===k}catch{return false}};
const mese=()=>day().slice(0,7),speso=()=>(AI.mesi[mese()]||[0])[0];
const costo=(li,u)=>{const p=CLA[li];return((u.i||0)*p[1]+(u.w||0)*p[1]*1.25+(u.r||0)*p[3]+(u.o||0)*p[2])/1e6};
function segnaSpesa(usd,q){const m=mese(),a=AI.mesi[m]||[0,0];AI.mesi[m]=[+(a[0]+usd).toFixed(6),a[1]+1];const k=Object.keys(AI.mesi).sort();while(k.length>12)delete AI.mesi[k.shift()];if(q){const x=AI.med[q]||[0,0];AI.med[q]=x[1]>=12?[x[0]*11/12+usd,12]:[x[0]+usd,x[1]+1]}AI.ult=Date.now();tieniAI()}
const soldi=v=>v<.005?'meno di 1 centesimo':v<.995?(n=>n===1?'1 centesimo':n+' centesimi')(Math.round(v*100)):v.toFixed(2).replace('.',',')+' $';
const piano=(q,piu)=>PIANI[Math.min(4,AI.lv+(piu?1:0))][q];
// quanto costerà, più o meno: la media delle volte passate se ce ne sono almeno due, altrimenti un conto sui token
function stima(q,x,sel,piu){const m=AI.med[q+(AI.lv+(piu?1:0))];if(m&&m[1]>1)return m[0]/m[1];const[li,,o]=piano(q,piu),t=x?perAI(x,sel).length/2.4:0;return costo(li,{i:t+160,[Date.now()-AI.ult<28e4?'r':'w']:2300,o:q==='p'&&x?o*.45+t*1.6:o})}

// ---- quando qualcosa va storto: k dice che cosa, il testo dice cosa fare
class Guaio extends Error{constructor(k,t){super(t||GUAI[k]||'');this.k=k}}
const GUAI={chiave:'La chiave non funziona più: forse è stata cancellata dalla console.',credito:'Il credito sul tuo conto è finito.',limite:'Hai raggiunto il limite di spesa impostato nella console di Anthropic.',rete:'Non riesco a collegarmi. Controlla internet e riprova.',fretta:'Troppe richieste in poco tempo. Aspetta un minuto e riprova.',occupato:'In questo momento Claude è molto richiesto. Riprova tra poco: per questa volta non hai speso niente.',lunga:'È troppo lungo da mandare tutto insieme: tocca il disegno del brano, scegli un punto e riprova.',vuoto:'La risposta è arrivata senza musica. Riprova, magari con parole diverse.',taglio:'La risposta si è interrotta a metà. Riprova.',ferma:'Fermato.',rifiuto:'Su questo non posso aiutarti. Prova a chiedere in un altro modo.',cors:'Questo conto Anthropic non accetta richieste dalle app: succede con alcuni conti aziendali. Creane uno personale e usa la sua chiave.',strano:'Qualcosa non ha funzionato. Riprova.'};
function guaioDi(st,d){const e=d&&d.error||{},t=String(e.type||''),m=String(e.message||'');
 if(/credit balance|billing|purchase credits/i.test(m)||t==='billing_error'||st===402)return new Guaio('credito');
 if(/usage limit|spend(ing)? limit|regain access/i.test(m))return new Guaio('limite');
 if(/\bCORS\b/.test(m))return new Guaio('cors');if(st===401||st===403&&/key|permission/i.test(m+t))return new Guaio('chiave');if(st===404)return new Guaio('modello');
 if(st===413||/too long|too many tokens|maximum context/i.test(m))return new Guaio('lunga');if(st===429||t==='rate_limit_error')return new Guaio('fretta');if(st>=500||t==='overloaded_error'||t==='api_error')return new Guaio('occupato');
 return new Guaio('strano',GUAI.strano+(m?` (${m.slice(0,140)})`:''))}

// ---- la chiamata. La risposta arriva a pezzi: testo(tutto finora) a ogni pezzo, stato('pensa' | 'scrive' | 'aspetta') quando cambia fase
const testate=k=>({'content-type':'application/json','x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}),pausa=(ms,s)=>new Promise((ok,no)=>{const t=setTimeout(ok,ms);if(s)s.addEventListener('abort',()=>{clearTimeout(t);no(new Guaio('ferma'))},{once:true})});
const nomeMod=li=>AI.mod[li]||CLA[li][0];
// i modelli che la chiave può usare: serve a controllare la chiave, e a trovare quello nuovo quando uno va in pensione
async function modelli(k=chiave()){let r;try{r=await fetch(AIU+'models?limit=100',{headers:testate(k)})}catch{throw new Guaio('rete')}const d=await r.json().catch(()=>null);if(!r.ok)throw guaioDi(r.status,d);
 const a=d&&Array.isArray(d.data)?d.data:[];for(const li in CLA){const q=a.filter(x=>x&&typeof x.id==='string'&&(x.line===li||!x.line&&x.id.includes(li))).sort((x,y)=>String(y.created_at||'').localeCompare(String(x.created_at||'')));if(q.some(x=>x.id===CLA[li][0]))delete AI.mod[li];else if(q.length)AI.mod[li]=q[0].id}tieniAI();return a.length}
// una domanda da un token (non arriva a un millesimo di centesimo): dice se sul conto c'è credito
async function provaCredito(k){let r;try{r=await fetch(AIU+'messages',{method:'POST',headers:testate(k),body:JSON.stringify({model:nomeMod('haiku'),max_tokens:1,thinking:{type:'disabled'},messages:[{role:'user',content:'ok'}]})})}catch{throw new Guaio('rete')}if(r.ok)return true;const g=guaioDi(r.status,await r.json().catch(()=>null));if(g.k==='credito'||g.k==='limite'||g.k==='chiave')throw g;return true}
async function claude({sys,msg,li,ef,max,ferma,testo,stato}){const k=chiave();if(!k)throw new Guaio('chiave');const corpo={model:nomeMod(li),max_tokens:max,stream:true,system:[{type:'text',text:sys,cache_control:{type:'ephemeral'}}],messages:msg,output_config:{effort:ef}};let r,n=0,cercato=0;
 for(;;){try{r=await fetch(AIU+'messages',{method:'POST',signal:ferma,headers:testate(k),body:JSON.stringify(corpo)})}catch(e){throw new Guaio(ferma&&ferma.aborted?'ferma':'rete')}if(r.ok)break;
  const d=await r.json().catch(()=>null),m=String(d&&d.error&&d.error.message||''),g=guaioDi(r.status,d);
  if(r.status===400&&corpo.output_config&&/effort|output_config/i.test(m)){delete corpo.output_config;continue}
  if(g.k==='modello'&&!cercato){cercato=1;delete AI.mod[li];await modelli(k);if(nomeMod(li)!==corpo.model){corpo.model=nomeMod(li);continue}}
  const a=+(r.headers.get('retry-after')||0);if(n<2&&g.k==='occupato'||n<1&&g.k==='fretta'&&a<=20){n++;if(stato)stato('aspetta');await pausa(Math.max(a*1000,n*2200),ferma);continue}
  throw g.k==='modello'?new Guaio('strano'):g}
 const u={i:0,w:0,r:0,o:0},t0=Date.now(),R=r.body.getReader(),D=new TextDecoder;let b='',txt='',fine='',err=null,ult=Date.now(),muto=0;const guardia=setInterval(()=>{if(Date.now()-ult>8e4){muto=1;R.cancel().catch(()=>{})}},4e3);if(stato)stato('pensa');
 const leggi=q=>{if(q.type==='message_start'){const s=q.message&&q.message.usage||{};u.i=s.input_tokens||0;u.w=s.cache_creation_input_tokens||0;u.r=s.cache_read_input_tokens||0;u.o=s.output_tokens||0}else if(q.type==='content_block_start'){if(q.content_block&&q.content_block.type==='text'&&stato)stato('scrive')}else if(q.type==='content_block_delta'){if(q.delta&&q.delta.type==='text_delta'){txt+=q.delta.text;if(testo)testo(txt)}}
  else if(q.type==='message_delta'){if(q.usage&&q.usage.output_tokens)u.o=q.usage.output_tokens;if(q.delta&&q.delta.stop_reason)fine=q.delta.stop_reason}else if(q.type==='message_stop')fine=fine||'end_turn';else if(q.type==='error')err=guaioDi(0,q)};
 try{for(;;){const{done,value}=await R.read();if(done)break;ult=Date.now();b+=D.decode(value,{stream:true});let i;while((i=b.search(/\r?\n\r?\n/))>=0){const p=b.slice(0,i);b=b.slice(i).replace(/^\r?\n\r?\n/,'');const d=p.split(/\r?\n/).filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trim()).join('');if(d)try{leggi(JSON.parse(d))}catch(e){if(!(e instanceof SyntaxError))throw e}}if(err)break}}catch(e){fine=ferma&&ferma.aborted?'ferma':fine||'taglio'}finally{clearInterval(guardia)}
 if(err&&!txt)throw err;if(!fine||muto)fine='taglio';
 // una risposta fermata a metà si paga per quello che era già stato scritto: il conto esatto non arriva, si stima dal tempo
 if(fine==='ferma'||fine==='taglio')u.o=Math.max(u.o,Math.round(txt.length/2.6),Math.round((Date.now()-t0)/1000*65));
 return{txt,fine,u,li,usd:costo(li,u)}}

// ---- le istruzioni. In inglese perché costano meno token; la risposta è in italiano. Sono sempre uguali per lo stesso handpan, così restano in memoria e si pagano quasi niente
const NOTEI={k9:['D low ding, a A3, b B♭3, c C4, d D4, e E4, f F4, g G4, A A4','Dm = D + a d f A, F = a + c f A, B♭ = b + d f, C = c + e g, Am = a + c e A, Gm = b + d g. Typical: Dm B♭ C Am, Dm F C Gm, Dm C B♭ Am','use only D E F A B♭'],
 k10:['D low ding, a A3, b B♭3, c C4, d D4, e E4, f F4, g G4, A A4, C C5','Dm = D + a d f A, F = a + c f A C, B♭ = b + d f, C = c + e g C, Am = a + c e A C, Gm = b + d g. Typical: Dm B♭ C Am, Dm F C Gm, Dm C B♭ Am','use only D E F A B♭'],
 am:['D low ding, a A3, c C4, d D4, e E4, f F4, g G4, A A4, C C5 (there is no B♭ on this handpan)','Dm = D + a d f A, F = a + c f A C, C = c + e g C, Am = a + c e A C, G sus = d g. Typical: Dm F C Am, Dm C Am C, Dm Am F C','use only D F G A C']};
const istruzioni=(s=S.scale)=>{const[n,ac_,jp]=NOTEI[s]||NOTEI.k9;return `You write and edit music inside Ensō, an Italian app for people learning handpan and taiko. The app parses what you write, plays it with sampled instruments and lets the user practise it, so it must be beautiful, playable and exactly in the notation below.

# Answer
First 1-2 short, warm sentences in Italian, informal "tu": what you did and how it feels. No notation, lists or markdown there. Then one block, and nothing after it:
<brano>
...
</brano>
If something that really matters is unclear, ask one short question and write no block; otherwise decide yourself. You only make music for Ensō: for anything else say so in one sentence. Never write a recognisable melody from copyrighted songs, films, series or games, even if asked: say so and offer an original with that mood. Traditional and public-domain tunes are fine.

# Notation
Bars are separated by |, beats by spaces. The signs inside a beat split it evenly: D one note, Da two halves, D-a- four quarters, Daf a triplet. "-" nothing new (the last note rings on). ' after a sign: soft. [Da] together. A whole empty bar is just -
Metre: 4/4 has four beats per bar, 3/4 three, 2/4 two, 5/4 five. 6/8 has two beats of 3 signs each (Daf, D--, or 6 signs), 9/8 three, 12/8 four. 7/8 has three beats of 2, 2 and 3 signs.
One line per instrument:
H handpan: ${n}; x a dry tap. No other notes exist.
B shinobue, the bright transverse festival flute, one voice, an octave higher: c d e f g a b = C5 to B♭5, C D E F G A B = C6 to B♭6, X Y = C7 D7, "." a breath. Easiest d to a; b and B are awkward, avoid them in easy songs; X Y only at a climax.
F shakuhachi, the low breathy bamboo flute, one voice: d e f g a b c = D4 to C5 (b is B♭), D E F G A = D5 to A5, "." a breath. If they just say "flauto", use B.
T the big hanging gong alone: D full, d soft; a few strokes per song. C the gong as G (g soft) with four temple bells D F A C (d f a c soft). They ring for seconds.
G odaiko, huge and deep. N nagado, the main drum. O okedo, light. S shime, high, keeps time. All four: D centre, d soft centre, K rim, k soft rim.
The user may name notes in Italian: Do Re Mi Fa Sol La Si♭ = C D E F G A B♭.

# A new song
titolo: one or two Japanese words in rōmaji
significato: their meaning in Italian, a few words
metro: 4/4
tempo: beats per minute (the dotted beat in 6/8, 9/8, 12/8)
[A Nome | mf]     a letter, a name in Italian, volume pp p mp mf f ff or a change such as p>mf
H: ...
G: ...
forma: A A B C A     the order in which sections are played
finale: rallenta     or sfuma, risuona, netto
Sections have 4 or 8 bars. A line may be a shorter loop of 1, 2 or 4 bars, the app repeats it. Write each section once and bring it back with forma; for a varied return write a new section. Leave out silent instruments. Use only the instruments asked for (if none is named: handpan alone).

# Changing a song
You get the whole song, or only some bars with their numbers. Write only what changes; everything else stays as it is.
[B] followed by lines: new lines for those instruments in section B, everywhere it returns.
@9-12 followed by lines: only bars 9-12 as played.
A new section plus the complete new forma: to add, remove or move parts. "N: -" silences an instrument. tempo:, finale: or [B | p] alone change just that.
Only for a completely different song write it whole again, starting from titolo and metro.

# Music
- One idea: a singable motif of 1-2 bars with a clear rhythm, mostly steps and one leap. Repeat it, answer it, vary its ending, move it to another chord, thin it out, open it at the climax. No random runs, no endless equal notes without a melody on top.
- Phrases of 4 bars; the last one breathes (a long note or silence). Strong beats land on chord notes; phrases end on D, A or F.
- One or two chords per bar, bass on beat 1: ${ac_}, then home to Dm. Japanese colour: ${jp}, with much silence.
- Handpan: two hands, so at most 2 notes together (bass + melody). Average notes per second: "facile" under 2 and one note at a time, "medio" 2 to 3.5 (the default), "difficile" up to 5.5. Never faster than 7.
- Flutes: their own melody above the handpan, a breath at least every 7 seconds, silent at least a third of the time. F long singing notes; B may dance, repeating a note is fine. Gong only at important beginnings, one or two bells per phrase.
- Drums: odaiko few deep notes, mostly on beat 1; nagado speaks in the holes of the melody; shime steady and soft; okedo pushes. Bring them in one at a time, leave room when the melody is busy, a short fill before a new section. In pieces for drums alone they converse and have themes too.
- A whole song: 5-8 sections, 2-3 minutes unless asked otherwise. Check it: seconds = bars x beats x 60 / tempo, so 2-3 minutes are about 50 bars in 4/4 at 80, 75 in 3/4 at 100, 110 in 6/8 at 90; get there with returns in forma. Quiet beginning, theme, growth, contrast, climax, return. Density and volume change from section to section.
- Keep whatever the user gives: mood, length, level, instruments. A motif they played opens the song recognisably and is then developed; its bar lines are a guess, you may shift them or choose a better metre.
- Edits keep the style of the bars around them and join them smoothly.
Plan briefly (mood, motif, chords, forma), then write.

# Examples of the format, not of the style
Request: un brano breve per il tramonto, con flauto e tamburi
Ho scritto Yūgure: l'handpan scende piano come la luce, le rondini portano i tamburi, poi il flauto resta solo con la prima stella.
<brano>
titolo: Yūgure
significato: il crepuscolo
metro: 4/4
tempo: 76
[A Cielo rosa | p>mp]
H: Da df A gf | bd fg f d | ce g ec d | ae c a' -
[B Rondini | mf]
H: [DA]f gf d-ef -d | [bg]d fd g-fd b | [cg]e ce g-ec -e | [ac]e cb a -
B: - | d - f e | d - - . | -
G: D - - d | D - - - | D - - d | D - k k
N: - --dd - -d | - - --dd d | - --dd - -d | - -d Dd DDDd
[C Prima stella | p]
H: D - a' f' | - - d' - | b - f' d' | - - a' -
B: a - g - | f - - . | d - f - | e - - .
C: g - - - | - - - A | - | - - D -
forma: A B C B A
finale: rallenta
</brano>
Request: rendi più mosse le battute 13-16
Ora le rondini volano davvero: l'handpan corre a quartine e l'odaiko lo spinge in avanti.
<brano>
@13-16
H: Dafd Ad gfed -d | bdfb gd fdbd -b | cegc gc egec -c | aecb a - -
G: D - D -
</brano>`.replace(/^H: [^.].*$/gm,l=>s==='am'?l.replace(/b/g,'d'):l)};// negli esempi, su un handpan senza Si♭ il Re prende il suo posto

// ---- la domanda: il brano (o solo il punto da cambiare), il motivo, le ultime due battute della conversazione, la richiesta
const NUOVO=/\b(componi|componimi|comporre|crea|creami|inventa|inventami|scrivi|scrivimi|fammi|genera|generami|vorrei|voglio)\b(?=[^.!?]*\b(brano|canzone|pezzo|musica|composizione)\b)/i,PARTEN=/\b(part[ei]|sezion[ei]|finale|intro|inizio|punto|battut[ae]|aggiung\w*|questo|questa|questi|versione)\b/i;
const tipoR=(t,x,sel)=>!x||!sel&&NUOVO.test(t)&&!PARTEN.test(t)?'n':sel?'m':'p';
function richiesta({t,x,sel,mo,dial}){const o=[];if(dial&&dial.length)o.push('<prima>\n'+dial.map(([a,b])=>`utente: ${a}\ntu: ${b}`).join('\n')+'\n</prima>');if(x)o.push('<brano_attuale>\n'+perAI(x,sel)+'\n</brano_attuale>');if(mo)o.push(`<motivo>\n${mo.d}\nmetro: ${mo.m}\ntempo: ${mo.q}\n${mo.p}: ${mo.s}\n</motivo>`);o.push('<richiesta>\n'+t+'\n</richiesta>');return o.join('\n')}

// ---- la risposta: prima le parole, poi la musica
const RIGA0=/^[*`\s]*(titolo:|metro:|\[[A-Z]\d?[ |\]]|@\s*\d|[HBFCTGNOS]:\s*[\w[.-]|forma:|tempo:\s*\d|finale:)/im;
function spezza(txt){const i=txt.search(/<brano>/i);if(i>=0){const j=txt.search(/<\/brano>/i);return{dice:pulisciT(txt.slice(0,i)+(j>=0?' '+txt.slice(j+8):'')),b:txt.slice(i+7,j>=0?j:undefined),chiuso:j>=0}}
 const m=txt.match(RIGA0);if(m&&m.index!==undefined&&/\n[HBFCTGNOS]:/.test('\n'+txt.slice(m.index)))return{dice:pulisciT(txt.slice(0,m.index)),b:txt.slice(m.index),chiuso:true};return{dice:pulisciT(txt.replace(/<\/?b?r?a?n?o?>?$/i,'')),b:'',chiuso:false}}
const pulisciT=s=>s.replace(/```\w*/g,'').replace(/\*\*|__|^#+\s*/gm,'').replace(/<\/?\w+>/g,'').replace(/\s+/g,' ').trim();
// Troppo veloce per due mani: si rallenta tutto il brano di quel che serve. Solo per i brani nuovi
function limita(x){let m=0;const l=montaS('_l',x);for(const p of x.p){const e=p==='H'?expand(l).ev:expand({...l,...under(l,p)}).ev,k=p==='H'?.118:fiatoP(p)?.09:p==='T'?.4:.078;for(let i=1;i<e.length;i++){const d=(e[i].t-e[i-1].t)*60/x.q;if(d>1e-6)m=Math.max(m,k/d)}}return m>1.001?{...x,q:Math.max(30,Math.floor(x.q/Math.min(m,1.6)))}:x}
// da quello che ha scritto Claude al brano: {x, toc: battute cambiate, err, tot, nuovo}
function musica(x0,b){if(!b||!b.trim())return null;const o=righe(b),F=(o.h.f||'').match(/[A-Z]\d{0,2}/g)||[],qui=new Set(o.Z.filter(z=>Object.keys(z.T).length).map(z=>z.k)),tutto=!x0||o.h.m&&o.Z.length||o.h.n&&F.length&&F.every(k=>qui.has(k));
 if(tutto){const r=nuovoS(x0&&!o.h.m?`metro: ${nomeM(x0.m)}\n${b}`:b);return r&&{...r,x:limita(r.x),nuovo:1}}return cambiaS(x0,b)}
// cose semplici che sa fare l'app da sola, senza chiamare nessuno
function daSolo(t,x){if(!x)return null;const m=t.trim().toLowerCase().replace(/[.!?]+$/,'').match(/^(?:(?:falla|fallo|rendila|rendilo|mettila|mettilo|suonala|suonalo)\s+)?(?:(un po'?|un pochino|appena|molto|tanto)\s+)?(?:più|piu)\s+(lent[oa]|pian[oa] di tempo|veloc[ei]|rapid[oa])$/);if(!m)return null;const su=/^(v|r)/.test(m[2]),k=/molto|tanto/.test(m[1]||'')?.22:/un po|appena/.test(m[1]||'')?.06:.12,v=velS(...x.m),q=Math.round(Math.max(Math.min(36*v,x.q),Math.min(Math.max(190*v,x.q),x.q*(su?1+k:1-k))));if(q===x.q)return null;
 return{x:{...x,q},dice:`Fatto: ora va ${su?'più veloce':'più lento'} del ${Math.round(Math.abs(q/x.q-1)*100)}%. Questo lo fa l'app da sola, senza spendere niente.`}}
