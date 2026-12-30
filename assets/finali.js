'use strict';
// Come finisce ogni brano.
// c calando: il tempo rallenta, il volume scende, l'ultima nota resta a suonare (è il finale di chi non compare qui)
// a allargando: rallenta poco e resta forte, per i finali solenni
// d dissolvenza: le ultime battute si allontanano fino a sparire
// n netto: resta com'è, perché il brano vive di quel colpo. Anche qui però il suono si spegne da solo
// Si può correggere ogni valore: l quante volte più a lungo suona l'ultima nota, coda secondi prima di chiudere, s secondi di rallentando, w velocità a cui si arriva, g volume a cui si arriva, z: il volume cala lungo le ultime z sezioni, non solo mentre si rallenta.
// fine: battute nuove in coda. Molti brani giravano su quattro accordi e si fermavano sull'ultimo, che resta sospeso: qui tornano a casa
const TIPO={c:{s:3.8,w:.52,g:.5,l:1.8,coda:3.8},a:{s:2.6,w:.64,g:.94,l:1.7,coda:3.6},d:{s:1.8,w:.72,g:.07,z:1,l:1.5,coda:2.6},n:{s:0,w:1,g:1,l:1.3,coda:2.6}};
const FIN={
// ---- handpan
passi:{fine:['Arrivo','D x a x|D2 a2|D4']},
respiro:{fine:['Ultimo respiro','d3|D3']},
ninna:{fine:['Dorme','D2 a|d3|D3']},
sassi:{fine:['L\'acqua si ferma','D2 a2|d4']},
rami:{w:.66},orbita:{w:.66,fine:['Atterraggio','d4|D4']},
pioggia:{fine:['L\'ultima goccia','[DA]2 f2|d2 a2|D4']},
brezza:{fine:['Porto','D3 a3|d6|D6']},
lucciole:{fine:['Si spengono','[Df]2 A2|[Dd]4']},
carovana:{t:'d',fine:['Oltre le dune','%.5 a x e x a x e x|b x f x b x f x|a x e x a x e x|a4']},
skye:{fine:['A riva','[cA]3 f3|[cf]6']},
patapan:{t:'d',fine:['Si allontanano','D2 x x D2 x2|D2 x x D2 x2|D2 x x D2 x2|D8']},
onda:{fine:['Risacca','D a d f A f|d3 a3|[Dd]6']},
notturno:{fine:['Notte fonda','%.5 D a d f A2|[Dd]4']},
bosco:{t:'d',fine:['Oltre gli alberi','%.5 D a d x D a f x|D a g x D a A x|D a d x D1 a1|D4']},
spia:{w:.6,fine:['Nell\'ombra','%.5 D x a x x D c x|D x a x r2|[De]4']},
nebbia:{t:'d',fine:['Verso il mare','%.25 D a d f A f d a D a d f A f d a|D a d f A f d a D a d f A f d a|D2 a2|D4']},
petali:{fine:['L\'ultimo petalo','D x a d x|D2 a3|[Dd]5']},
treno:{s:7.5,w:.3,g:.6,fine:['In stazione','%.5 D x a x D x a x|D x a x D x a x|D x a x D x x x|D1 x1 D1 x1|D4']},
marea:{fine:['Riva','[Df] a d f A f|d3 a3|D6']},
lanterne:{fine:['L\'ultima lanterna','D x f x A g f|D2 [ad]2 A3|[Dd]7']},
nodi:{w:.58,g:.65,fine:['Si scioglie','%.5 D x a D x d a x|[DA]1.5 [Df]1.5 [De]1|[Dd]4']},
vento:{fine:['Cielo aperto','[DA]2 f d|[Dd]4']},
bazar:{w:.58,g:.6,fine:['Si chiude','D x a x d x f d a|[DA]2 [Dg]2 [Df]2 [De]3|[Dd]9']},
gemelle:{fine:['Una voce sola','[df]1.5 [ce].5 [ad]2|[Dd]4']},
scintille:{fine:['Ultima scintilla','D [dA] D [dg]|[Df]2 [ad]2|[Dd]4']},
meteore:{fine:['Silenzio','[Df]6 [DA]6|[Dd]12']},
labirinto:{fine:['L\'uscita','D x a x D x a|[DA]4 [ad]3|[Dd]7']},
cascata:{fine:['Il lago','[Dd].5 A.5 f.5 d.5 [Df]2|[Dd]4']},
fuoco:{fine:['Un filo di fumo','D2 [ad]2|[Dd]4']},
johnny:{t:'d',g:.1,fine:['Si allontana','D2 x x x x|D2 x x x x|D2 x x x x|D6']},
dies:{g:.3,z:2,fine:['L\'ultimo rintocco','D2 a2|D4']},
martino:{g:.32},carol:{g:.36},frontiera:{g:.36},chopin:{g:.36,w:.6},titoli:{g:.36},debussy:{w:.46,g:.4},luna:{w:.46,g:.4},moldava:{g:.4},
// finali solenni
nozze:{t:'a',w:.6},ode:{t:'a'},saints:{t:'a',w:.58},tedeum:{t:'a',w:.58},zara:{t:'a',w:.5,s:3.4,g:1},valchirie:{t:'a',w:.56,g:1},toccata:{t:'a',w:.46,s:3.6,g:1},cigni:{t:'a',w:.62,s:3.4},regno:{t:'a',w:.68,s:3.6},joshua:{t:'a'},
fattoria:{t:'a',w:.6},jingle:{t:'a',w:.62},toreador:{t:'a',w:.72,g:1},primavera:{t:'a',w:.7},blow:{t:'a'},sailor:{t:'a',w:.7},isole:{t:'a'},
// finali netti, da lasciare così
cancan:{t:'n'},kalinka:{t:'n'},korob:{t:'n'},tarantella:{t:'n'},turkey:{t:'n'},cucaracha:{t:'n'},donnola:{t:'n'},sinfonia:{t:'n'},
montagna:{t:'n',fine:['Crollo','%.5 d e f g A f A1|[Dd]1 r1 [DA]1 r1|[Dd]4']},
tell:{t:'n',fine:['Traguardo','%.25 f c f c f.5 c.5|[cf].5 r.5 [cA].5 r.5|[cf]2']},
// ---- racconti e concerti
cuore:{s:6.5,w:.42,g:.42},farfalla:{s:2.4,w:.7,g:.6},agosto:{z:1,g:.4},cavalli:{z:1,g:.35},neve:{g:.45},takinobori:{g:.75},iwato:{g:.7},tanuki:{w:.6,g:.6},kodama:{g:.7},isola:{t:'n'},tarantamburi:{t:'n'},
// questi sono già scritti in diminuendo: qui si aggiunge solo il rallentando. Kawanaka tace prima dell'ultimo accordo, Usagi finisce con un saltello: il tempo resta quello
benkei:{g:.9,w:.6},kawanaka:{w:1,g:1},ako:{g:.9,w:.6},atsumori:{g:.9},natsukusa:{g:1},tomoe:{g:1},urashima:{g:.9},tsuru:{g:.8},kaguya:{g:.85},hoichi:{g:.8},usagi:{t:'n'},hanasaka:{g:.7},issun:{g:.7},nezumi:{t:'a',w:.66,g:.8},
// ---- esercizi per lo shinobue: tempo fermo fino in fondo
sf1:{t:'n',l:1.6},sf2:{t:'n',l:1.6},sf3:{t:'n',l:1.6},sf4:{t:'n',l:1.6},sf5:{t:'n',l:1.6},sf6:{t:'n',l:1.6},
// ---- con lo shinobue: quasi tutti si allontanano piano, i canti di lavoro e di marcia restano forti
tanabata:{g:.4},suzume:{s:3},sakurafue:{g:.4},fuefuki:{t:'d',z:1,g:.12},joruri:{g:.4},hafutatsu:{g:.45},yukionna:{g:.4},
furin:{g:.4},taue:{g:.42},kitsune:{g:.45},awaodori:{t:'a',w:.68},hagoromo:{s:5,g:.45},shiratori:{s:5,g:.45},kurama:{s:6,w:.6,g:.5},orochi:{s:5,g:.45},
momotaro:{t:'a',w:.68},soran:{t:'a',w:.7},yoimiya:{g:.4},hikizurigane:{g:.6},gion:{s:5,g:.45},shishimai:{g:.4},amagoi:{g:.4},kiyohime:{g:.4},
'k:carri':{t:'n'},'k:rane':{t:'n'},'k:ferro':{t:'n'},'k:drago':{t:'c',w:.6,g:.7},'k:scoppi':{t:'c'},
// ---- taiko: di solito il gruppo si allarga e chiude con un colpo solo
'k:goccia':{t:'c'},'k:grilli':{t:'c',g:.4},'k:respirone':{t:'c',w:.76},'k:mareanera':{t:'c'},'k:onde':{t:'c'},'k:barche':{t:'c',z:2,g:.4},'k:lontano':{t:'c',z:2,g:.35},'k:temporale':{t:'c',z:2,g:.35},'k:lanternefila':{t:'c',g:.4},'k:carretto':{t:'d',z:2,g:.12},'k:passeggiata':{t:'c'}};
// le battute nuove entrano nei brani come ultima sezione
for(const k in FIN){const x=FIN[k].fine,l=x&&LES.find(l=>l.i===k);if(l){l.f+=String.fromCharCode(65+l.s.length);l.s=[...l.s,x]}}
// ogni brano di tamburi, tranne gli esercizi e i concerti, chiude con un colpo di tutti che resta nell'aria
for(const t of TK)if(t.c!=='e'&&!t.m){t.f+=String.fromCharCode(65+t.s.length);t.s=[...t.s,['L\'ultimo colpo',1,Object.fromEntries([...t.p].map(p=>[p,'D']))]]}
