'use strict';
// Concerti: brani lunghi composti per esteso, con una parte vera per ogni strumento. m: a allegro, g stile giapponese, d duetto.
// ---- concerti per soli tamburi. Ogni sezione è scritta per esteso: nessun giro automatico
const Jt='D-ddD-ddD-ddD-dd',J4='DdddDdddDdddDddd',X3='D--D--D--D--D-D-',X3s='DddDddDddDddDdDd';
const TK2=[
{i:'carri',d:'Una gara in discesa tra due nagado',n:'Corsa dei carri',p:'GNQOS',m:'a',l:4,q:126,t:'Festa di paese: i carri scendono di corsa, si fermano in curva, ripartono a spinta. I due nagado si rubano la scena.',s:[
['Tutti ai posti',8,{
S:Jt+'*7|DddDddDddDddDDDD',
O:'-*2|K---K-K-K---K-K-|K---K-K-K-KKK-K-|K-K-K-KKK-K-K-KK*2|D-------KKKKKKKK|kkkkkkkkKKKKKKKK',
N:'-*4|K-K-K-----------|K-KKK-K---------|D---------------|ddddddddDDDDDDDD',
Q:'-*4|--------K-K-K---|--------K-KKK-K-|D---------------|ddddddddDDDDDDDD',
G:'-*6|D-------D-------|--------D-D-D-D-'}],
['Discesa',8,{
N:'D---D---D-D-D---|K-K-K---D-D-D---|D---D---D-DDD-D-|D--D--D---K-K-K-|D-DDD-D-D-DDD-D-|K-KKK-K-D-D-D---|'+X3+'|DDDDDDDDD---K-K-',
Q:'----K-K-----K-K-|D-D-D---K-K-K---|----K-K-----K-K-|D--D--D---D-D-D-|K-----K-K-----K-|D-DDD-D-K-K-K---|'+X3+'|--------D---D-D-',
O:'D-KKD-KKD-KKD-KK|D-KKD-KKK-KKK---|D-KKD-KKD-KKD-KK|D--D--D-KKKKKKKK|D-KKD-KKD-KKD-KK|D-KKD-KKK-KKK---|'+X3+'|KKKKKKKKD---D-D-',
S:Jt+'*3|D--D--D-DdddDddd|'+Jt+'*2|'+X3s+'|DdddDdddD---D-D-',
G:'D-------D-------|D-------D---D---|D-------D-------|D--D--D---------|D-------D-------|D-------D---D---|'+X3+'|D-------D---D---'}],
['La curva',4,{
G:'D---------------|------------D---|------D-------D-|'+X3,
N:'----DDD---------|--------DDD-----|DD------DD------|'+X3,
Q:'--------DDD-----|----DDD---------|--DD------DD----|'+X3,
O:'------------DDD-|DDD-------------|----DD------DD--|K--K--K--K--K-K-',
S:'d-d-d-d-d-d-d-d-*2|DdDdDdDdDdDdDdDd|DddDddDddDddDDDD'}],
['Botta e risposta',8,{
N:'D-DDD-DDD-D-K-K-|D--DD--DD-DDK---|-|------------D-D-|DDDDD-D---------|D-DDK-K---------|DDD-----DDD-----|D-D-D-D-DDDDDDDD',
Q:'-|------------D-D-|K-KKK-KKK-K-D-D-|K--KK--KK-KKD---|--------DDDDD-D-|--------D-DDK-K-|----DDD-----DDD-|D-D-D-D-DDDDDDDD',
O:'k-K-k-K-k-K-k-K-*6|K-K-K-K-K-K-K-K-|K-K-K-K-KKKKKKKK',
S:Jt+'*7|DddDddDddDddDDDD',
G:'D---|-|D---|-|D-------D-------*3|D---D---D-D-D-D-'}],
['Fermi tutti',4,{
G:'D---------------|D-------D-------|D---D---D---D---|D-D-D-D-DDDDDDDD',
S:'-|d-------d-------|d---d---d---d---|d-d-d-d-dddddddd',
N:'-*3|--------DDDDDDDD',Q:'-*3|--------DDDDDDDD',
O:'K---------------|-|K-------K-------|K-K-K-K-KKKKKKKK'}],
['Okedo in testa',8,{
O:'D-KKD-KKDDKKDDK-|D-DDK-DDK-DDK-K-|DDKDDKDDKDDKDDKK|D---D---KKKKD---|D-KKDDKKD-KKDDKK|DKDKDKDKDDKKDDKK|DDDDKKKKDDDDKKKK|D--K--D--K--D-K-',
N:'----K-------K---*3|----K---K-K-K---|----K-------K---*2|----K---K-K-K-K-|'+X3,
Q:'----------------*7|'+X3,
S:Jt+'*7|'+X3s,
G:'D---------------*3|D---D-----------|D---------------*3|'+X3}],
['A spinta',4,{
N:'d-d-d-d-d-d-d-d-|D-d-D-d-D-d-D-d-|D-ddD-ddDdddDddd|DdDdDdDdDDDDDDDD',
Q:'D-------D-------|D---D---D---D---|D-D-D-D-D-D-D-D-|DDDDDDDDDDDDDDDD',
O:'K--K--K-K--K--K-*2|KKDKKDKKDKKDKKDD|DDDDDDDDDDDDDDDD',
S:'d-d-d-d-d-d-d-d-|D-d-D-d-D-d-D-d-|DdDdDdDdDdDdDdDd|DdddDdddDDDDDDDD',
G:'D---------------|D-------D-------|D---D---D---D---|D-D-D-D-D-D-D-D-'}],
['Arrivo',8,{
N:'D-DDD-D-D-DDD-D-|K-KKK-K-D-DDD---|D--DD--DD-DDD-D-|D--D--D-K-KKK-K-|D-DDD-D-D-DDD-D-|K-KKK-K-D-DDD---|DDDDD-D-DDDDD-D-|D--D--D-DDDDDDDD',
Q:'D-DDD-D-K-KKK-K-|D-DDD-D-K-KKK---|D--DD--DK-KKK-K-|D--D--D-D-DDD-D-|D-DDD-D-K-KKK-K-|D-DDD-D-K-KKK---|K-K-K-K-DDDDD-D-|D--D--D-DDDDDDDD',
O:'DDKKDDKKDDKKDDKK*3|D--D--D-KKKKKKKK|DDKKDDKKDDKKDDKK*3|D--D--D-KKKKDDDD',
S:J4+'*3|D--D--D-DdddDddd|'+J4+'*3|D--D--D-DDDDDDDD',
G:'D-------D---D---*3|D--D--D---------|D-------D---D---*3|D--D--D-D-D-D-D-'}],
['Traguardo',4,{
N:'D---D---D-D-D---|k---k---k-k-k---|'+X3+'|D-------D-------',
Q:'D---D---D-D-D---|k---k---k-k-k---|'+X3+'|D-------D-------',
O:'D---D---D-D-D---|k---k---k-k-k---|'+X3+'|D-------D-------',
S:'D---D---D-D-D---|d---d---d-d-d---|'+X3s+'|D-------D-------',
G:'D---D---D-D-D---|-|'+X3+'|D-------D-------'}]],
f:'ABCBDEFCGHHI'},

{i:'rane',d:'Uno scherzo sotto l\'acquazzone',n:'Rane sotto la pioggia',p:'NOS',m:'a',l:3,b:12,k:3,q:384,t:'Uno scherzo saltellante: l\'okedo gracida sul bordo, il nagado gli fa il verso, lo shime è la pioggia. Tieni il passo dondolante.',s:[
['Prime gocce',4,{
S:'d--------d--|---d-----d-d|d-dd--d-dd--|d-dd-dd-dd-d',
O:'------k-----|---------k-k|------k-kk--|K-KK-KK-----',
N:'-*3|---------D-D'}],
['Gracidio',8,{
N:'D--D-DD-----|K-KK-KK-----|D--D-DD-DD--|D-DK-KD-----|D--D-DD-----|K-KK-KK-----|D-DD-DK-KK-K|D--D--D-----',
O:'------K-KK--|------D-DD--|---------K-K|------K-KK-K|------K-KK--|------D-DD--|K-KK-KD-DD-D|K--K--K--K-K',
S:'D-dD-dD-dD-d*7|D-dD-dD-DDDD'}],
['Salti',4,{
N:'D-K-D-K-D-K-|D-K-D-K-D---|D-KD-KD-KD-K|D--D--DDDD--',
O:'K--K--K--K--|K--K--K--K-K|K--K--K--K--|K--K--KKKK--',
S:'D-dD-dD-dD-d*3|D-dD-dDDDD--'}],
['Una rana sola',4,{
O:'K-KK--------|------D-----|K-KK-KK-----|---------D-D',
N:'------D-----|---------D--|------D-DD--|D-DD-DD-----',
S:'d-----------|d-----------|d--d--------|--------DDDD'}],
['Acquazzone',8,{
N:'DddDddDddDdd|DddDddDDDDDD|D--D--D-DD-D|K-KK-KK-KK-K|DddDddDddDdd|DddDddDDDDDD|D-DD-DD-DD-D|DDDDDDD-----',
O:'K-KK-KD-DD-D*2|D--D--D-DD-D|D--D--D--D--|D-KD-KD-KD-K*2|K-KK-KK-KK-K|DDDDDDD-----',
S:'DddDddDddDdd*3|DddDddDDDDDD|DddDddDddDdd*3|DDDDDDD--dDD'}],
['Pozzanghere',8,{
O:'D-KKD-KD-KKD|D-KKD-KD----|D-KKD-KD-KKD|DDDKKKD-----|D-KKD-KD-KKD|D-KKD-KD----|DDDKKKDDDKKK|D--D--D--K-K',
N:'D-----------|------K-KK--|D-----------|------K-KK-K|D-----D-----|------K-KK--|D--D--D--D--|D--D--D-----',
S:'D-dd-dD-dd-d*7|D--D--D-DD-D'}],
['Coro',8,{
N:'D--D-DD-DD--|K-KK-KD-DD--|D--D-DD-DD--|K-KK-KD--D-D|D--D-DD-DD--|K-KK-KD-DD--|D-KD-KD-KD-K|DDDDDDD--D--',
O:'K-KK-KD-DD--|D--D-DK-KK--|K-KK-KD-DD--|D--D-DK--K-K|K-KK-KD-DD--|D--D-DK-KK--|D-KD-KD-KD-K|DDDDDDD--D--',
S:'DddDddDddDdd*7|DddDddD--D--'}],
['Tuffo',4,{
N:'D-DD-DD-----|K-KK-KK-----|DDDDDDDDDDDD|D-----K-----',
O:'K-KK-KK-----|D-DD-DD-----|DDDDDDDDDDDD|D-----K-----',
S:'d-dd-dd-----|d-dd-dd-----|ddddddDDDDDD|D-----K-----'}]],
f:'ABCBDEFCBDEGGH'},

{i:'girandole',d:'Dieci tempi che girano in tondo',n:'Girandole',p:'GNOS',m:'a',l:4,b:10,k:1,q:304,t:'Dieci tempi che girano: tre, tre, due, due. Conta le prime battute, poi lascia che sia il corpo a girare.',s:[
['Primo soffio',4,{
S:'d--d--d-d-|d--d--d-d-|DddDddDdDd|DddDddDDDD',
O:'-|K--K--K-K-|K-KK-KK-K-|K-KK-KKKKK',
G:'-*2|D---------|D-----D-D-',N:'-*3|------DDDD'}],
['Girandola',8,{
N:'D--D--D-D-|D--DDDD-K-|D-KD-KD-D-|DDDDDDK-K-|D--D--D-D-|D--DDDD-K-|D-DD-DDDDD|D--D--D---',
O:'K-DK-DK-K-|K-DK-DD-K-|K--K--K-K-|K--K--KKKK|K-DK-DK-K-|K-DK-DD-K-|K-KK-KKKKK|D--D--D-KK',
S:'DddDddDdDd*7|D--D--DDDD',
G:'D-----D---|D---------|D-----D---|D-----D-D-|D-----D---|D---------|D--D--D-D-|D--D--D---'}],
['Carta colorata',4,{
O:'DKKDKKDKDK|DDKDDKDDKK|DKKDKKDKDK|DDDKKKDDKK',
N:'D-----D---|D-----D-D-|D-----D---|D--D--D-D-',
S:'D-dD-dDdDd*4',G:'D---------|-|D---------|------D-D-'}],
['Contro vento',4,{
N:'D-D-D--D--|D-D-DDDDDD|D-D-D--D--|DDDDD--D--',
O:'D-D-D--D--|K-K-KKKKKK|D-D-D--D--|KKKKD--D--',
S:'DdDdDddDdd*3|DDDDD--D--',G:'D---D--D--|D---D-----|D---D--D--|D---D--D--'}],
['Vento che cala',8,{
S:'d--d--d-d-*4|D--d--D-d-*2|DddDddDdDd|DddDddDDDD',
G:'D---------|-|D-----D---|-|D--D--D-D-|D---------|D--D--D-D-|D--D--DDDD',
N:'-*2|------k-k-|k--k--k-k-|-|------D-D-|K--K--K-K-|K--K--DDDD',
O:'-|---k--k---|-|---k--k-k-|K--K--K-K-|K-KK-KK-K-|K-KK-KK-K-|KKKKKKKKKK'}],
['Mille colori',8,{
N:'D-DD-DD-D-|D-DDDDK-K-|D-DD-DD-D-|K-KKKKD-D-|D-KD-KD-K-|DDDDDDK-K-|D-DDDDD-DD|D--D--D-DD',
O:'DKKDKKDKDK*2|KDDKDDKDKD*2|DKKDKKDKDK*2|KKDKKDKDKD|D--D--D-DD',
S:'DddDddDdDd*6|DDdDDdDdDd|D--D--DDDD',
G:'D-----D---|D-----D---|D-----D---|D-----D-D-|D--D--D---|D--D--D-D-|D--D--D-D-|D--D--D---'}],
['Ultimo giro',4,{
N:'D--D--D-D-|K--K--K-K-|DDDDDDDDDD|D---------',O:'D--D--D-D-|K--K--K-K-|KKKKKKDDDD|D---------',
S:'D--D--D-D-|D--D--D-D-|DddDddDDDD|D---------',G:'D--D--D-D-|-|D--D--D-D-|D---------'}]],
f:'ABCBDCEBDFFG'},

{i:'drago',d:'Lento e solenne, poi spicca il volo',n:'Il passo del drago',p:'GNQS',m:'g',l:4,q:88,t:'Serio e pesante: ginocchia piegate, bacchette che cadono dall\'alto. I vuoti contano quanto i colpi, non riempirli.',s:[
['La grotta',4,{
G:'D---------------|-|D---------------|------------D-D-',
N:'-|----k-------k---|-|k--k----k-------',Q:'-|--------k-------|----k-----------|--------k--k----',
S:'-*3|dddddddddddddddd'}],
['Passi',8,{
N:'D-----DDD-------|D-----DDD---D---|D-----DDD-------|D--D--D-DDDDD---|D-----DDD-------|D-----DDD---D-D-|D-DDD-D-D-DDD-D-|D---D---DDDDDDDD',
Q:'D-----DDD-K-K---|D-----DDD-K---K-|D-----DDD-K-K---|D--D--D-K-K-K---|D-----DDD-K-K---|D-----DDD-K---K-|K-KKK-K-D-DDD-D-|D---D---DDDDDDDD',
G:'D---------------|D-------------D-|D---------------|D--D--D---------|D---------------|D-------------D-|D-------D-------|D---D---D-D-D-D-',
S:'D---d-d-D---d-d-*3|D--D--D-dddddddd|D---d-d-D---d-d-*2|D-d-D-d-D-d-D-d-|D-d-D-d-DdDdDdDd'}],
['Passi più vicini',8,{
N:'D-----DDD-D-D---|D-----DDD-DDD---|D--D--D-D-DDD-D-|D--D--D-DDDDD---|D-----DDD-D-D---|D-----DDD-DDD---|D-DDD-DDD-DDD-DD|D---D---DDDDDDDD',
Q:'D-----DDD-K-KKK-|D-----DDD-K-K-KK|D--D--D-K-KKK-K-|D--D--D-K-KKK---|D-----DDD-K-KKK-|D-----DDD-K-K-KK|K-KKK-KKD-DDD-DD|D---D---DDDDDDDD',
G:'D-----------D---|D-------------D-|D--D--D---------|D--D--D---------|D-----------D---|D-------------D-|D---D---D---D---|D---D---D-D-D-D-',
S:'D-ddd-ddD-ddd-dd*3|D--D--D-dddddddd|D-ddd-ddD-ddd-dd*2|D-ddD-ddD-ddD-dd|D-d-D-d-DdDdDdDd'}],
['Scaglie',4,{
N:'DDDDddddDDDDdddd*2|DDDDDDDDdddddddd|ddddddddDDDDDDDD',
Q:'ddddDDDDddddDDDD*2|ddddddddDDDDDDDD|ddddddddDDDDDDDD',
G:'D---------------|D-------D-------|D---D---D---D---|D-D-D-D-D-D-D-D-',
S:'K---K---K---K---*2|K-------K-------|d-d-d-d-dddddddd'}],
['Occhi nel buio',4,{
S:'d--d--d-d--d--d-|d--d--d-dddd----|K-------K--K----|d-d-dddddddddddd',
N:'------------k-k-|--------------k-|-|-',Q:'-|------------k---|----k-------k-k-|-',
G:'-*2|D---------------|-'}],
['Il grande respiro',8,{
G:'D-------D--D----|D---D---D-DDD---|D--D--D--D--D---|DDDDDDDDD-------|D-DDD-D-D-DDD-D-|D--DD--DD--DD-D-|DdddDdddDdddDddd|DDDDDDDDDDDDDDDD',
N:'K---------------|-|K---------------|--------K-K-K---|K-------K-------*2|K---K---K---K---|K-K-K-K-DDDDDDDD',
Q:'-|K---------------|-|--------K-K-K---|----K-------K---*2|K---K---K---K---|K-K-K-K-DDDDDDDD',
S:'d---d---d---d---*4|D-d-D-d-D-d-D-d-*3|DdDdDdDdDDDDDDDD'}],
['In volo',8,{
N:'D--DD--DD--DD-D-|D--DD--DK-K-K-K-|D--DD--DD--DD-D-|DDDDD-DDDDD-D---|D--DD--DD--DD-D-|D--DD--DK-K-K-K-|D-DDD-DDD-DDD-DD|D--D--D-D---D---',
Q:'K-K-K-K-K-K-K-K-|K-K-K-K-D--DD-D-|K-K-K-K-K-K-K-K-|K-K-K---DDDDD---|K-K-K-K-K-K-K-K-|K-K-K-K-D--DD-D-|D-DDD-DDD-DDD-DD|D--D--D-D---D---',
G:'D-------D-------|D-------D--D--D-|D-------D-------|D-----D-----D---|D-------D-------|D-------D--D--D-|D---D---D---D---|D--D--D-D---D---',
S:'DdddDdddDdddDddd*7|D--D--D-D---D---'}],
['Fiamma',4,{
N:'DDDDDDDDD---D---|D---D---DDDDDDDD|D-D-D-D-DDDDDDDD|DDDDDDDDDDDDDDDD',
Q:'D---D---DDDDDDDD|DDDDDDDDD---D---|D-D-D-D-DDDDDDDD|DDDDDDDDDDDDDDDD',
G:'D---D---D---D---*2|D-D-D-D-D-D-D-D-|DDDDDDDDDDDDDDDD',
S:'DdddDdddDdddDddd*2|DdDdDdDdDDDDDDDD|DDDDDDDDDDDDDDDD'}],
['Torna il silenzio',4,{
G:'D---------------|-|D---------------|--------D-------',
N:'D---------------|--------k--k--k-|-|--------D-------',Q:'D---------------|-|----k--k--k-----|--------D-------',
S:'D---------------|-|-|----d-d-D-------'}]],
f:'ABCDEFBGHGDHI'},

{i:'ferro',d:'Teso e velocissimo',n:'Vento di ferro',p:'GNQOS',m:'g',l:5,q:132,t:'Teso e velocissimo: gruppi di tre che spingono contro il quattro, un canone tra i nagado e assoli brevi. Studialo una frase alla volta.',s:[
['Lame',4,{
S:X3s+'*4',O:'-|'+'K--K--K--K--K-K-*3',N:'-*2|D---------------|------------DDDD',Q:'-*2|--------D-------|------------DDDD',G:'-*2|D-------D-------|D---D---D-D-----'}],
['Raffica',8,{
N:X3+'|D-DDD-DDD-DDD---|'+X3+'|D-DDD-DDD-K-K-K-|DD-DD-DD-DD-D-D-|D-DDD-DDD-DDD---|D--D--D--DDDDDDD|D---D---D-------',
Q:'K-K-K-K-K-K-K-K-|----------K-K-K-|K-K-K-K-K-K-K-K-|--------D-DDDDD-|K-KK-KK-KK-KK-K-|----------K-K-K-|D--D--D--DDDDDDD|D---D---D---DDDD',
O:'KKDKKDKKDKKDKKDD|D-KKD-KKD-KKDDKK|KKDKKDKKDKKDKKDD|D-KKD-KKDDDDK-K-|KKDKKDKKDKKDKKDD|D-KKD-KKD-KKDDKK|D--D--D--KKKKKKK|D---D---D-------',
S:X3s+'|'+Jt+'|'+X3s+'|'+Jt+'|'+X3s+'|'+Jt+'|'+X3s+'|D---D---DDDDDDDD',
G:X3+'|D-------D-------|'+X3+'|D-------D-------|'+X3+'|D-------D-------|D--D--D--D------|D---D---D-------'}],
['Inseguimento',8,{
N:'D-DDD-D-DDDDK-K-|D--DD--DD-D-K---|D-DDD-D-DDDDK-K-|D--DD--DD-D-K---|DDDDDDDDD-K-D-K-|K-KKD-DDK-KKD-DD|D--D--D--D--D-D-|D-D-D-D-DDDDDDDD',
Q:'----D-DDD-D-DDDD|K-K-D--DD--DD-D-|K---D-DDD-D-DDDD|K-K-D--DD--DD-D-|K---DDDDDDDDD-K-|D-K-K-KKD-DDK-KK|D-DD--D--D--D--D|D-D-D-D-DDDDDDDD',
O:'k---k---k---k---*4|K---K---K---K---*2|K-K-K-K-K-K-K-K-|KKKKKKKKKKKKKKKK',
S:'D-d-D-d-D-d-D-d-*4|'+Jt+'*3|DdddDdddDDDDDDDD',
G:'D---------------*4|D-------D-------*2|D---D---D---D---|D-D-D-D-D-D-D-D-'}],
['Shime da solo',4,{
S:'DdddDdDdDddDddDd|DDdDDdDDdDDdDDDD|DddddDddddDdddDd|DDDDddddDDDDDDDD',
N:'K-------K-------*3|----------------',Q:'----K-------K---*3|----------------',O:'-*3|--------KKKKKKKK',G:'D---------------*3|--------D-D-D-D-'}],
['Okedo da solo',4,{
O:'DDKDDKDDKDDKDKDK|D-KKD-KKDKDKDKDK|DDDDKKDDDDKKDDKK|KDKDKDKDDDDDDDDD',
S:Jt+'*3|D---D---DDDDDDDD',N:'K-------K-------*3|----------------',Q:'----K-------K---*3|----------------',G:'D---------------*3|--------D-D-D-D-'}],
['Calma tesa',8,{
G:'D---------------|-|D-------D-------|-|D---D---D---D---|D---D---D-D-D---|D-D-D-D-D-D-D-D-|DDDDDDDDDDDDDDDD',
S:'d--d--d--d--d-d-*4|D--d--D--d--D-d-*2|'+X3s+'|DdddDdddDDDDDDDD',
N:'-*2|--------k--k----|----k--k--k-----|k-k-k-k-k-k-k-k-*2|dddddddddddddddd|ddddddddDDDDDDDD',
Q:'-*2|k--k------------|k-----------k-k-|--------k--k--k-*2|dddddddddddddddd|ddddddddDDDDDDDD',
O:'-*4|K--K--K--K--K-K-*2|KKKKKKKKKKKKKKKK|KKKKKKKKDDDDDDDD'}],
['Tempesta',8,{
N:'DDDDD-DDDDD-D-D-|'+X3+'|DDDDD-DDDDD-D-D-|D-DDD-DDDDDDD---|DD-DD-DD-DD-D-D-|'+X3+'|DDDDDDDDDDDDDDDD|D---D---D-------',
Q:'K-K-KKK-K-K-KKK-|'+X3+'|K-K-KKK-K-K-KKK-|D-DDD-DDDDDDD---|K-KK-KK-KK-KK-K-|'+X3+'|DDDDDDDDDDDDDDDD|D---D---D-------',
O:'DDKKDDKKDDKKDDKK|DKKDKKDKKDKKDKDK|DDKKDDKKDDKKDDKK|D-KKD-KKDDDDD---|DDKKDDKKDDKKDDKK|DKKDKKDKKDKKDKDK|KKKKKKKKDDDDDDDD|D---D---D-------',
S:J4+'|'+X3s+'|'+Jt+'|DdddDdddDDDDD---|'+J4+'|'+X3s+'|DDDDDDDDDDDDDDDD|D---D---D-------',
G:'D-----D-----D---|'+X3+'|D-----D-----D---|D-------D---D---|D-----D-----D---|'+X3+'|D-D-D-D-DDDDDDDD|D---D---D-------'}],
['Ultimo taglio',4,{
N:'D--D------------|D--D--D---------|'+X3+'|D---------------',Q:'D--D------------|D--D--D---------|'+X3+'|D---------------',
O:'D--D------------|D--D--D---------|'+X3+'|D---------------',S:'D--D----dddddddd|D--D--D-dddddddd|'+X3s+'|D---------------',G:'D--D------------|D--D--D---------|'+X3+'|D---------------'}]],
f:'ABCBDEFGCGH'},

{i:'scoppi',d:'Un assolo per ogni tamburo',n:'Fuochi sul fiume',p:'GNQOS',m:'a',l:5,q:116,t:'I fuochi d\'artificio: la salita è un rullo che cresce, lo scoppio è dell\'odaiko, le scintille sono dello shime. Un assolo per ciascuno.',s:[
['Riva al buio',8,{
S:'-*2|d---------------|----d-------d---|d---d---d---d---|d-d-d-d-d-d-d-d-|D-d-D-d-D-d-D-d-|D-d-D-d-DdDdDdDd',
O:'-*3|--------k-------|-|----k-------k-k-|k-K-k-K-k-K-k-K-*2',
N:'-*4|------------d-d-|d---------------|D-------D-------|D-------D-D-D---',Q:'-*6|----D-------D---|----D---D-D-D-D-',G:'D---------------|-*3|D---------------|-*3'}],
['Primo razzo',4,{
N:'dddddddddddddddd|ddddddddDDDDDDDD|-|--------------DD',Q:'-|dddddddddddddddd|-|--------------DD',
O:'kkkkkkkkkkkkkkkk|KKKKKKKKKKKKKKKK|------k--k-k----|--k---k---------',S:'-|dddddddddddddddd|D-DD--D-D--D-d--|D--D--d---d-----',G:'-*2|D---------------|D---------------'}],
['Pioggia d\'oro',8,{
N:'D---D-D-D-DDD---|D--D--D-D-D-D---|D---D-D-D-DDD---|K-K-K-KKD-D-D---|D---D-D-D-DDD---|D--D--D-D-D-D---|D-DDD-DDD-DDD-DD|D---D---D---K-K-',
Q:'K-K-----K-K-----|D--D--D-K-K-K---|K-K-----K-K-----|D-D-D-DDK-K-K---|K-K-----K-K-----|D--D--D-K-K-K---|D-DDD-DDK-KKK-KK|D---D---D-------',
O:'D-KKK-KKD-KKK-KK*3|D-KKK-KKD-D-D---|D-KKK-KKD-KKK-KK*3|D---D---KKKKK-K-',
S:Jt+'*3|DdddDdddD-D-D---|'+Jt+'*3|D---D---DDDDD-D-',
G:'D-------D-------|D--D--D---------|D-------D-------|D-------D-D-D---|D-------D-------|D--D--D---------|D---D---D---D---|D---D---D-------'}],
['Assolo dei nagado',8,{
N:'D-DDDDD-D-D-K-K-|DDDDDDDDD---K---|------------K-K-|--------K-K-K-K-|D-D-DDDDD-------|D-DDK-KK--------|DDDD----DDDD----|DDDDDDDDDDDDDDDD',
Q:'------------K-K-|--------K-K-K-K-|D-DDDDD-D-D-K-K-|DDDDDDDDD---K---|--------D-D-DDDD|D-------D-DDK-KK|----DDDD----DDDD|DDDDDDDDDDDDDDDD',
O:'K---K---K---K---*6|K-K-K-K-K-K-K-K-|KKKKKKKKKKKKKKKK',S:Jt+'*7|DdddDdddDDDDDDDD',G:'D---------------*6|D-------D-------|D---D---D-D-D-D-'}],
['Assolo dell\'okedo',4,{
O:'D-KKDDKKD-KKDDKK|DDDKDDDKDDKKDDKK|DKKDKKDKKDKKDKDK|DDDDKKKKDDDDDDDD',N:'----D-------D---*3|--------D-D-D-D-',Q:'-*3|--------D-D-D-D-',S:Jt+'*4',G:'D---------------*3|D-------D-------'}],
['Assolo dell\'odaiko',8,{
G:'D-------D-------|D---D---D-D-D---|D--D--D-D--D--D-|D-DDD-D-D-------|D-DDD-DDD-DDD---|DDDD--DDDD--DDDD|D-D-DDDDD-D-DDDD|DDDDDDDDDDDDDDDD',
S:'d---d---d---d---*4|D-d-D-d-D-d-D-d-*3|DdddDdddDDDDDDDD',N:'-*3|----------K-K-K-|----K-------K---*2|K---K---K---K---|K-K-K-K-DDDDDDDD',Q:'-*3|----------K-K-K-|-*2|--K---K---K---K-|K-K-K-K-DDDDDDDD',O:'-*4|K---K---K---K---*2|K-K-K-K-K-K-K-K-|KKKKKKKKKKKKKKKK'}],
['Tre razzi insieme',4,{
N:'ddddddddDDDDDDDD|D---------------|ddddDDDDD-------|ddddDDDDD-------',Q:'ddddddddDDDDDDDD|D---------------|--------ddddDDDD|D-------ddddDDDD',
O:'kkkkkkkkKKKKKKKK|--k-k---k--k-k--|KKKKKKKKKKKKKKKK*2',S:'ddddddddDDDDDDDD|D-DD-d-DD--D-d-d|DdDdDdDdDdDdDdDd|DdDdDdDdDDDDDDDD',G:'-|D---------------|--------D-------|D-------D-------'}],
['Gran finale',8,{
N:'D-DDD-D-D-DDDDD-|D--D--D-D-DDD-D-|D-DDD-D-D-DDDDD-|K-KKK-KKD-D-D---|DDDDD-D-DDDDD-D-|D--D--D-D-DDD-D-|DDDDDDDDDDDDDDDD|D--D--D-D-------',
Q:'K-KKK-K-D-DDDDD-|D--D--D-K-KKK-K-|K-KKK-K-D-DDDDD-|D-DDD-DDK-K-K---|K-K-K-K-DDDDD-D-|D--D--D-K-KKK-K-|DDDDDDDDDDDDDDDD|D--D--D-D-------',
O:'DDKKDDKKDDKKDDKK|D--D--D-DDKKDDKK|DDKKDDKKDDKKDDKK|D-KKD-KKD-D-D---|DDKKDDKKDDKKDDKK|D--D--D-DDKKDDKK|KKKKKKKKDDDDDDDD|D--D--D-D-------',
S:J4+'|D--D--D-DdddDddd|'+J4+'|DdddDdddD-D-D---|'+J4+'|D--D--D-DdddDddd|DDDDDDDDDDDDDDDD|D--D--D-D-------',
G:'D-------D---D---|D--D--D-D-------|D-------D---D---|D-------D-D-D---|D---D---D---D---|D--D--D-D---D---|D-D-D-D-DDDDDDDD|D--D--D-D-------'}],
['Buonanotte',4,{
N:'D-------D-------|-|dddddddddddddddd|D---------------',Q:'D-------D-------|-|dddddddddddddddd|D---------------',O:'D-------D-------|----k---k---k---|kkkkkkkkkkkkkkkk|D---------------',S:'D-------D-------|d---d---d---d---|dddddddddddddddd|D---------------',G:'D-------D-------|-|--------D-D-D-D-|D---------------'}]],
f:'ABCDCEFGHBHI'}];
// ---- concerti per handpan e tamburi. Sezione: [nome, handpan, tamburi]. Un apostrofo rende la nota leggera
const W12='D-dD-dD-dD-d',T12='DddDddDddDdd';
const ENS=[
// ---------------------------------------------------------------- allegri
{i:'isola',n:'Isola che balla',p:'NOS',m:'a',l:3,b:4,k:1,q:116,d:'Danza di Okinawa, tutta sorrisi',t:'Scala di Okinawa: Fa, La, Si bemolle, Do, Mi. Il ding qui riposa. Suona rimbalzando sulle ginocchia, come nelle danze eisa.',s:[
['Tamburi in spiaggia',"r4|r4|%.5 r x r x r x x x|r2 a b c e",{
N:'D---D---D---K-K-*2|D---D---D-D-K-K-|D---D---DDDDD---',O:'-|K-K-K-K-K-K-K-K-|D-KKD-KKD-KKD-KK|D-KKD-KKK-------',S:'D-d-D-d-D-d-D-d-*2|'+'D-ddD-ddD-ddD-dd|D-ddD-ddD---D---'}],
['Danza',"%.5 [cf] x f e c x e x|[cf] x [cA] x [cf] r x x|[cA] x f e f x c x|[bf] x c x a r x x|a b c x e x f x|e f e c b x a x|c e f e c b a b|c x e x [af] r x x",{
N:'D---D---D---K-K-|D---K-K-D---K-K-|D---D---D---K-K-|D-D-D---D---K-K-|D---D---D---K-K-|D---K-K-D---K-K-|D---D-D-D---D-D-|D-D-D---DDD-K-K-',
O:'D-KKD-KKD-KKD-KK*3|D-KKD-KKDDKKD---|D-KKD-KKD-KKD-KK*3|K-K-K---DDKKD---',S:'D-ddD-ddD-ddD-dd*7|D-ddD-ddDDD-D-D-'}],
['Ehi, ehi!',"A.5 A.5 A1 r2|e.5 f.5 e1 r2|f.5 e.5 c1 r2|b.5 c.5 a1 r2|A.5 f.5 A1 r2|f.5 e.5 f1 r2|%.5 c b a b c e f e|[cf]1 [cA]1 [cf]2",{
N:'--------D-D-D---|--------K-K-K---|--------D-DDD---|--------K-KKK---|--------D-D-D---|--------D-DDD---|D---D---D---D---|D---D---D-DDD-D-',
O:'--------K-K-K---|--------D-D-D---|--------K-KKK---|--------D-DDD---|--------K-K-K---|--------K-KKK---|D-KKD-KKD-KKD-KK|D---D---D-KKK-K-',S:'D-d-D-d-D-D-D---*6|DdddDdddDdddDddd|D---D---DDDDD---'}],
['Acqua bassa',"%.5 a f' c' A c' f' c' f'|a A' e A' c A' e A'|b c' f c' A c' f c'|e f' e b c b' a b'|a f' c' A c' f' c' f'|a A' e A' c A' e A'|b c' f c' A c' f c'|c b a b c e f1",{
N:'D-------d-------*3|D-------d---d-d-|D-------d-------*3|D---D-D-D-------',O:'k--k--k-k--k--k-*4|K--k--K-k--K--k-*3|K-K-K-KKK-------',S:'d-ddd-ddd-ddd-dd*7|D-ddD-ddD-------'}],
['Gara di tamburi',"[cf]4|r4|[ae]4|r4|[bf]4|r4|%.5 a b c e a b c e|f1 r1 [cA]1 r1",{
N:'D-DDD-DDD-K-K-K-|D--D--D-D-DDD---|K-------K-------*2|K-------K-------*2|D-D-D-D-D-DDD-DD|D---DDD-D---DDD-',
O:'K---K---K---K---*2|D-KKDDKKD-KKDDKK|D--K--D-DDKKD---|K---K---K---K---*2|D-KKD-KKDDKKDDKK|D---KKK-D---KKK-',
S:'D-d-D-d-D-d-D-d-*4|DdDdDdddDdDdDddd|DddDddDdDDDDD---|DdddDdddDdddDddd|D---DDD-D---DDD-'}],
['Tutti in cerchio',"%.5 [cf] f' f e [ce] x e c|[cf] x [cA] A' [cf] f' x x|[cA] A' f e [cf] x c e|[bf] f' c b [ae] x a b|a b c e f x A x|A f e f e c b a|c e f e c b a b|[ce] x [ce] x [cf]1 r1",{
N:'D-DDD-D-D-D-K-K-|D-D-K-K-D-D-K-K-|D-DDD-D-D-D-K-K-|D--D--D-D-DDK-K-|D-DDD-D-D-D-K-K-|D-D-K-K-D-D-K-K-|D-DDD-DDD-DDD-DD|D---D---D-------',
O:'DDKKD-KKDDKKD-KK*3|D--D--D-K-KKK-K-|DDKKD-KKDDKKD-KK*2|DDKKDDKKDDKKDDKK|D---D---D---K-K-',S:'DdddDdddDdddDddd*7|D---D---D---DDDD'}],
['Si va a cena',"%.5 a b c e f x f x|a b c e f x A x|A f e c b c a b|[cf]1 [cA]1 [cf]2",{
N:'D---D---D-DDD---*2|D-D-D-D-DDDDDDDD|D---D---D-------',O:'K-KKK---D-KKD---*2|K-K-K-K-KKKKKKKK|D---D---D-------',S:'D-ddD-ddD---D---*2|DdDdDdDdDDDDDDDD|D---D---D-------'}]],
f:'ABBCDECFFG'},

{i:'agosto',n:'Lanterne d\'agosto',p:'GNOS',m:'a',l:4,b:12,k:3,q:372,d:'Festa di mezza estate, a passo saltellante',t:'Il ritmo zoppica apposta: lungo e corto, lungo e corto, come i passi del bon odori. Nella parte del flauto ribatti la stessa nota con due mani.',s:[
['Si accendono',"r12|r12|x2 x'1 x2 x'1 x2 x'1 x3|r6 c2 d1 f2 g1",{
S:'d--d--d--d--|d-dd-dd-dd-d|D-dD-dD-dD-d*2',O:'-|K--K--K-KK--|K-KK-KK-KK-K|K-KK-KKKKK--',N:'-*2|------D--D--|D--D--D-DD--',G:'D-----------|-|D-----------|D-----D-----'}],
['Bon odori',"[cA]2 A1 A2 g1 f2 g1 A2 x1|[dg]2 f1 d2 f1 g2 x1 x2 x1|[af]2 f1 f2 d1 c2 d1 f2 x1|[Dd]2 c1 a2 c1 d2 x1 x2 x1|[Dd]2 f1 g2 f1 g2 A1 g2 f1|[cA]2 g1 f2 d1 c2 x1 x2 x1|a2 c1 d2 f1 g2 A1 g2 f1|[cf]2 x1 [af]2 g1 f2 x1 x2 x1",{
N:'D--D--D--K-K|D--D--K-KK--|D--D--D--K-K|D-DD--K-KK--|D--D--D--K-K|D--D--K-KK--|D-DD-DD-DD-D|D--D--D-KK--',
O:'K-DK-DK-DK-D*3|K-KK-KD-DD--|K-DK-DK-DK-D*3|D--D--D-DD--',S:W12+'*7|D-dD-dDDDD--',G:'D-----D-----*3|D-----D--D--|D-----D-----*2|D--D--D--D--|D--D--D-----'}],
['Flauto',"A1 A1 A1 g2 A1 g2 f1 d3|f1 f1 f1 d2 f1 d2 c1 a3|c1 d1 f1 g2 f1 g2 A1 g3|A2 g1 f2 g1 d3 x2 x1|A1 g1 A1 g2 A1 g2 f1 d2 D1|f1 d1 f1 d2 f1 d2 c1 a2 a1|d1 f1 g1 A2 g1 f2 d1 c2 d1|f2 g1 f2 c1 d3 x2 x1",{
N:'d-----d-----*3|d-----K-KK--|D-----d-----*3|D--D--K-KK--',O:'k-kk-kk-kk-k*4|K-kK-kK-kK-k*3|K--K--D-DD--',S:'D--d--D--d-d*4|'+W12+'*4',G:'D-----------*4|D-----D-----*3|D--D--D-----'}],
['Wasshoi!',"[DA]3 r3 [DA]3 r3|[Dg]3 r3 [Df]2 g1 A3|[DA]3 r3 [DA]3 r3|[Dg]2 f1 d2 c1 d3 r3|x2 x1 [DA]3 x2 x1 [Dg]3|x2 x1 [Df]3 x2 x1 [Dd]3|D1 a'1 d1 f1 a'1 d'1 g1 d'1 a'1 A1 a'1 d'1|[DA]3 [DA]3 [DA]2 g1 f2 g1",{
N:'D--DDDD--DDD|D--K-KD--D--|D--DDDD--DDD|D-DD-DD--K-K|DDDD--DDDD--*2|D--D--D--D--|D--D--DDDDDD',
O:'D--KKKD--KKK|D--D-DD--D--|D--KKKD--KKK|D-DD-DD--K-K|KKKD--KKKD--*2|KKKKKKKKKKKK|D--D--KKKKKK',S:'D--DDDD--DDD*3|D-DD-DD-----|DddD--DddD--*2|DDDDDDDDDDDD|D--D--DddDdd',G:'D-----D-----*3|D-----D--D--|---D-----D--*2|D--D--D--D--|D--D--D--D--'}],
['Vicolo',"%1 A g f g f d f d c d c a|c d f d f g f g A g3|f g A f g A g2 f1 d3|c d f c d f d2 c1 a3|A g f g f d f d c d c a|c d f d f g f g A g3|A f d g d c f c a d a D|[Dd]3 [af]3 [cf]3 x2 x1",{
N:'-*4|K-----K-----*3|D--D--D-----',O:'-*2|k-----k-----*2|k-kk-kk-kk-k*3|K--K--K--K-K',S:'d--d--d--d--*3|d-dd-dd-----|'+W12.replace(/D/g,'d')+'*3|D--D--D-dD-d',G:'D-----------|-|D-----------|-|D-----------*2|D-----D-----|D--D--D-----'}],
['Il grande cerchio',"[cA]2 [cA]1 [cA]2 [cg]1 [cf]2 [cg]1 [cA]2 x1|[dg]2 f1 d2 f1 [dg]2 x1 [dg]2 x1|[af]2 [af]1 [af]2 d1 c2 d1 [af]2 x1|[Dd]2 c1 a2 c1 [Dd]2 x1 [Dd]2 x1|[Dd]2 f1 g2 f1 g2 A1 g2 f1|[cA]2 g1 f2 d1 [ac]2 x1 x2 x1|a2 c1 d2 f1 g2 A1 g2 f1|[cf]3 [cf]3 [af]3 r3",{
N:'D-DD-DD-DK-K|D-DD-DK-KK-K|D-DD-DD-DK-K|D--D--D-DD--|D-DD-DD-DK-K|D-DD-DK-KK-K|D-DD-DD-DDDD|D--D--D--DDD',
O:'D-KD-KD-KD-K*3|D--D--K-KK--|D-KD-KD-KD-K*2|DKKDKKDKKDKK|D--D--D--KKK',S:T12+'*7|D--D--D--DDD',G:'D-----D--D--*3|D--D--D-DD--|D-----D--D--*2|D--D--D--D--|D--D--D-----'}],
['Ultima lanterna',"A1 A1 A1 g2 A1 g2 f1 d3|f1 f1 f1 d2 f1 d2 c1 a3|a1 c1 d1 c1 d1 f1 d1 f1 g1 f1 g1 A1|[cA]3 [cf]3 [af]6",{
N:'D--D--D--K-K*2|D-DD-DDDDDDD|D--D--D-----',O:'K-KK-KK-KK-K*2|K-KK-KKKKKKK|D--D--D-----',S:W12+'*2|DddDddDDDDDD|D--D--D-----',G:'D-----D-----*2|D--D--D-DD-D|D--D--D-----'}]],
f:'ABCBDECFFG'},

{i:'tarantamburi',n:'Tarantella dei tamburi',p:'NOS',m:'a',l:4,b:6,k:3,q:396,d:'Il Sud Italia incontra il Giappone',t:'Una tarantella in Re minore: l\'okedo fa il tamburello, lo shime le nacchere. Comincia piano, il giro di note è sempre sotto le dita.',s:[
['Tamburelli',"r6|r6|r6|r6|x3 x3|x1 x'1 x'1 x3|x3 x3|r3 a1 c1 e1",{
O:'Dkkdkk*3|DkkDDD|DkkDkk*3|DkkD--',S:'-*2|D--D--|D-dD-d|D-dD-d*3|D-dD--',N:'-*4|D-----|D--D--|D-----|D--D--'}],
['Tarantella',"%1 A g f e f g|[DA]2 f d3|g f e d e f|[cg]2 e c3|f e d c d e|[bf]2 d b3|d c b a b c|[Dd]3 D2 x|A g f e f g|[DA]2 f d3|g f e d e f|[cg]2 e c3|f e d c d e|f g A g f e|f e d e c e|[Dd]3 [Dd]2 x",{
O:'DkkDkk|DkkDKK|DkkDkk|DkkDKK|DkkDkk|DkkDKK|DkkDkk|D--DKK|DkkDkk|DkkDKK|DkkDkk|DkkDKK|DKKDKK*3|D--D--',S:'D-dD-d*7|D-dDDD|D-dD-d*6|DddDdd|D--D--',N:'D-----|D--D--|D-----|D--D--|D-----|D--D--|D--D--|D--D-D|D-----|D--D--|D-----|D--D--|D--D--|D--D--|D-DD-D|D--D--'}],
['Piazza',"%1 c f A A2 g|f g A g2 x|b d g g2 f|e f g f2 x|c f A A2 g|f2 d b2 d|c e g g f e|[cf]3 [af]2 x|c f A A2 g|f g A g2 x|b d g g2 f|e f g f2 x|c f A A2 g|f2 d b2 d|c d e f g e|[af]3 r3",{
O:'D-KD-K*7|D--KKK|D-KD-K*7|D--DDD',S:'D--D-d*7|D--DDD|D-dD-d*7|D--DDD',N:'D--K-K*7|D--D--|D-DK-K*7|D--DDD'}],
['Pizzica',"%1 D a' d D a' d|D a' e D a' e|D a' f D a' f|D a' e D a' d|D d' f D d' f|c e' g c e' g|b d' f b d' f|a c' e a c' e|[DA] a' d' [Dg] a' d'|[Df] a' d' [De] a' d'|[Df] a' d' [Dg] a' d'|[DA] a' d' [DA] a' d'|A f d A f d|g e c g e c|f d b f d b|e c a e2 x",{
N:'D--DDD|D--K-K|D--DDD|K-KD--|D--DDD|D--K-K|DDDDDD|D--D--|D-DD-D|K-KK-K|D-DD-D|KKKD--|DDDKKK|DDDKKK|DKDKDK|D--D--',
O:'DKKDKK*7|D--KKK|DKKDKK*7|D--D--',S:'DddDdd*15|D--D--'}],
['Fiato corto',"%1 [DA] r2 [DA] r2|A g f e f d|[cg] r2 [cg] r2|g f e d e c|[bf] r2 [bf] r2|f e d c d b|a b c d e f|g A g [DA]3",{
N:'D--D--|-|D--D--|-|D--D--|-|D--D--|DDDD--',O:'D--D--|kkkkkk|D--D--|kkkkkk|D--D--|kkkkkk|KKKKKK|KKKD--',S:'D--D--|d-dd-d|D--D--|d-dd-d|D--D--|d-dd-d|DddDdd|DDDD--'}],
['Tutti in piazza',"%1 [DA] g f [ce] f g|[DA]2 f [ad]2 f|[cg] f e [bd] e f|[cg]2 e [ac]2 e|[bf] e d [ac] d e|[bf]2 d b2 d|d c b a b c|[Dd]3 [Dd]3|[DA] g f [ce] f g|[DA]2 f [ad]2 f|[cg] f e [bd] e f|[cg]2 e [ac]2 e|[bf] e d [ac] d e|f g A g f e|d e f e d c|[Dd]3 [DA]3",{
N:'D-DD-D|D--KKK|D-DD-D|D--KKK|D-DD-D|D--KKK|DDDDDD|D--D--|D-DD-D|D--KKK|D-DD-D|D--KKK|D-DD-D|K-KK-K|DDDDDD|D--D--',
O:'DKKDKK*7|D--DDD|DKKDKK*6|DDDKKK|D--D--',S:'DddDdd*7|D--DDD|DddDdd*6|DDDDDD|D--D--'}],
['Chiusa',"%1 A f d A f d|g e c g e c|f d b f d b|a c e g e c|[DA] r2 [DA] r2|[DA] r2 [DA] r2|a b c d e f|[DA]3 [Dd]3",{
N:'D--DDD|D--DDD|D--DDD|DDDDDD|D--D--|DDDD--|DDDDDD|D--D--',O:'DKKDKK*3|KKKKKK|D--D--|KKKD--|KKKDDD|D--D--',S:'DddDdd*3|DDDDDD|D--D--|DDDD--|DDDDDD|D--D--'}]],
f:'ABCBDECDFFG'},

// ---------------------------------------------------------------- stile giapponese
{i:'neve',n:'Neve sul tempio',p:'GNS',m:'g',l:4,b:4,k:1,q:80,d:'Quiete, tempesta e di nuovo quiete',t:'La scala dei canti antichi: La, Si bemolle, Re, Mi, Fa. All\'inizio lascia cadere le note come fiocchi, senza fretta. La tempesta arriva da sola.',s:[
['Prima neve',"A2 f1 e1|d3 r1|b1 d1 e1.5 f.5|e3 r1|A1.5 f.5 e1 d1|e1 d.5 b.5 a2|b.5 d.5 e1 d.5 b.5 a1|a3 r1",{
G:'D---------------|-|-|--------d-------|D---------------|-|-|--------D-------',N:'-*3|------------k---|-*3|----k-----------',S:'-*8'}],
['La campana',"%.5 D a' d' a' e a' d' a'|D a' d' a' f a' e a'|D b' d' b' e b' d' b'|D b' d' b' d r a r|D a' d' a' A a' f a'|D a' d' a' e a' d a'|D b' d' b' f b' e b'|D a' d' e a' d' [aA]1",{
G:'D-------d-------*7|D-------D---D---',N:'-*2|----k-------k---*4|----k-------k-k-|----k---d-d-d-d-',S:'-*4|d---d---d---d---*3|d---d---d-d-d-d-'}],
['Passi nella neve',"D.5 a'.25 d'.25 e1 f.25 e.25 d.25 b.25 a1|D.5 a'.25 d'.25 e1 d.25 b.25 a.25 b.25 d1|D.5 b'.25 d'.25 f1 A.25 f.25 e.25 d.25 e1|D.5 a.25 b.25 d.5 e.5 f.5 e.5 d.5 r.5|D.5 a'.25 d'.25 e1 f.25 e.25 d.25 b.25 a1|D.5 a'.25 d'.25 A1 f.25 e.25 d.25 e.25 f1|b.25 d.25 e.25 f.25 A1 f.25 e.25 d.25 b.25 a1|[Dd]1 a.5 b.5 d.5 e.5 f.5 A.5",{
G:'D---------D-----*3|D-------D---D---|D---------D-----*3|D---D---D-D-D-D-',N:'d-------d-d-----*3|K-------K-K-K---|D-------d-d-d---*3|dddddddddDDDDDDD',S:'d-ddd-ddd-ddd-dd*7|DdddDdddDDDDDDDD'}],
['Tempesta',"%.25 [DA] a' d' a' [DA] a' d' a' f a' d' a' e a' d' a'|[DA] a' d' a' [DA] a' d' a' f e d b a b d e|[Df] b' d' b' [Df] b' d' b' e b' d' b' d b' a b'|[De] a' d' a' [De] a' d' a' d b a b d e f e|[DA] a' d' a' [DA] a' d' a' f a' d' a' e a' d' a'|A f e f e d e d b d b a b d e f|A a' d' a' A a' d' a' f a' d' a' f a' d' a'|[DA]1 r1 [DA].5 [Df].5 [De].5 [Dd].5",{
G:'D--D--D-D--D--D-*3|D-----D-D-D-D-D-|D--D--D-D--D--D-*2|D---D---D---D---|D-------D-D-D-D-',N:'D-DDD-DDD-DDD-DD*3|D-DDD-DDDDDDDDDD|D-DDD-DDD-DDD-DD*2|DdDdDdDdDDDDDDDD|D---DDDDD-D-D-D-',S:'DdddDdddDdddDddd*7|D---DDDDD-D-D-D-'}],
['Il tempio',"[aA]2 [Df]1 [De]1|[Dd]2 %.25 a d e f A f e d|[bf]1 [bd]1 [De]1.5 f.5|[De]2 %.25 b d e f e d b a|[aA]1.5 f.5 [De]1 [bd]1|[De]1 d.5 b.5 [Da]2|%.5 b d e f A f e d|[Dd]2 [aA]2",{
G:'D-------D---D---|D-------D-DDD---|D-------D-----D-|D-------D-DDD---|D-----D-D---D---|D---D---D-------|D---D---D---D---|D-------D-------',N:'D-------D---D---|--------DDDDDDDD|D---D---D-----D-|--------DDDDDDDD|D-----D-D---D---|D---K-K-D---K-K-|D-D-D-D-DDDDDDDD|D-------D---DDDD',S:'D---d-d-D---d-d-|D-ddD-ddDDDDDDDD|D---d-d-D---d-d-|D-ddD-ddDDDDDDDD|D-ddD-ddD-ddD-dd*2|DdddDdddDDDDDDDD|D-------D---DDDD'}],
['Impronte',"A2 f1 e1|d3 r1|b1 d1 e2|d1 b1 a2|%.5 D a' d' a' e a' d' a'|D a' d' a' d' a' r1|a1 b1 d1 e1|a4",{
G:'D---------------|-|--------d-------|-|d-------d-------*2|-|d---------------',N:'-|----k-------k---|-|--------k---k---|-*4',S:'-*8'}]],
f:'ABCDECDEF'},

{i:'spada',n:'La via della spada',p:'GNOS',m:'g',l:5,b:4,k:1,q:104,d:'Un duello, dal primo respiro al fodero',t:'Tesa e precisa: Re, Mi, Fa, La, Si bemolle. Handpan e tamburi colpiscono insieme come due lame. Nell\'Inchino tutto si ferma: respira.',s:[
['Il respiro',"D4|[DA]2 f1 e1|D4|[De]2 d.5 b.5 a.5 b.5",{
G:'D---------------*3|D-------d-d-d-d-',N:'-*2|------------k---|--------dddddddd',O:'-|--------k-------|-|--------kkkkkkkk',S:'-*3|--------dddddddd'}],
['In guardia',"%.25 D x a x D x d e f r e r d r a x|D x a x D x b d e r d r b r a x|D x a x D x d e f r e r d r a x|D x a x D x d e f e d b a b d e|D x a x D x d e f r A r f r e x|D x b x D x d f e r d r b r d x|D x a x b x d x e x f x A x f x|[DA]1 r.5 [Df].5 [De]1 [Dd]1",{
G:'D-------D-------*3|D-------D-----D-|D-------D-------*2|D---D---D---D---|D-----D-D---D---',N:'D---K---D-DDK---*3|D---K---D-DDDDDD|D---K---D-DDK---*2|D-D-D-D-DDDDDDDD|D-----D-D---D---',O:'K-kkK-kkK-kkK-kk*3|K-kkK-kkKKKKKKKK|D-KKD-KKD-KKD-KK*2|K-K-K-K-KKKKKKKK|D-----D-D---D---',S:'D-ddD-ddD-ddD-dd*7|D-----D-D---DDDD'}],
['Primo assalto',"%.5 [DA] a' d' [Df] a' d' [De] a'|[Dd] a' b [De] a' b [Df] e|[DA] a' d' [Df] a' d' [DA] f|[De] a' b [Dd] b a [Da]1|[DA] a' d' [Df] a' d' [De] a'|[bf] d' b [ae] d' a [bd] e|%.25 A f e d f e d b e d b a d b a b|[Dd]1 r1 [Dd].5 [Dd].5 [DA]1",{
G:'D-----D-----D---*3|D-----D-----D-D-|D-----D-----D---*2|D---D---D---D---|D-------D-D-D---',N:'D-KKK-D-KKK-D-K-*3|D-DDD-D-DDD-D-D-|D-KKK-D-KKK-D-K-*2|DDDDK---DDDDK---|D---DDDDD-D-D---',O:'D-DDK-D-DDK-D-K-*3|D-KKK-D-KKK-D-K-|D-DDK-D-DDK-D-K-*2|----DDDD----DDDD|D---KKKKD-D-D---',S:'DdddddDdddddDddd*6|DdddDdddDdddDddd|D---DDDDD-D-D---'}],
['Lama che gira',"%.25 D a' d' a' e a' d' a' f a' d' a' e a' d' a'|D a' d' a' e a' d' a' f e d e f A f e|D b' d' b' e b' d' b' f b' d' b' e b' d' b'|D b' d' b' e b' d' b' A f e f e d b d|D a' d' a' e a' d' a' f a' d' a' e a' d' a'|D a' d' a' e a' d' a' f e d e f A f e|a b d e b d e f d e f A e f A f|A f e d f e d b e d b a [Dd]1",{
G:'D---------------*4|D-------D-------*2|D---D---D---D---|D---D---D---D---',N:'d---K---d---K---|d---K---dddddddd|d---K---d---K---|d---K---dddddddd|D---K---D---K---|D---K---DDDDDDDD|D---D---D---D---|D---D---D---D---',O:'k-k-k-k-k-k-k-k-*4|K-K-K-K-K-K-K-K-*2|KKKKKKKKKKKKKKKK|D---D---D---D---',S:'d-ddd-ddd-ddd-dd*4|DdddDdddDdddDddd*2|DDDDDDDDDDDDDDDD|D---D---D---D---'}],
['Inchino',"[DA]1.5 g.5 f1 g1|[cA]2 g.5 f.5 d1|[bf]1.5 g.5 f1 d1|[ac]2 a1 c1|[Dd]1.5 f.5 g1 A1|[cg]1 f1 d1 c1|d1 f.5 g.5 f.5 d.5 c.5 d.5|[Dd]3 r1",{
G:'D---------------|--------d-------|D---------------|--------d-------|D-------d-------*3|D---------------',N:'-*4|----k-------k---*3|-',O:'-*8',S:'-*2|----d-------d---*2|d---d---d---d---*3|d---------------'}],
['Duello',"%.25 D a d e f e d a D a d e f1|r4|D b d e f A f e d b a b d1|r4|A f e f e d e d b d b a b1|r4|[DA]1 r1 [Df]1 r1|%.5 [DA] [DA] r [DA] r [DA] [DA]1",{
G:'D---------------|-|D---------------|-|D---------------|-|D---D-D-D---D-D-|D-D---D---D-D---',N:'-|D-DDD-DDDDDDD---|-|K-------K-------|-|K-------K-------|D---DDDDD---DDDD|D-D---D---D-D---',O:'-|K-------K-------|-|DKKDKKDKKDKKDKDK|-|K-------K-------|D---KKKKD---KKKK|D-D---D---D-D---',S:'d-d-d-d-d-d-d-d-|D-------D-------|d-d-d-d-d-d-d-d-|D-------D-------|d-d-d-d-d-d-d-d-|DdddDdDdDddDddDd|D---DDDDD---DDDD|D-D---D---D-D---'}],
['Ultimo assalto',"%.5 [DA] a' d' [Df] a' d' [De] f|[DA] a' d' [Df] a' d' [De] d|[bf] b' d' [be] b' d' [bd] e|[ae] a' d' [ad] a' b [De] f|%.25 A a' d' a' A a' d' a' f a' d' a' f a' d' a'|e a' d' a' e a' d' a' f a' d' a' A a' d' a'|a b d e b d e f d e f A e f A f|[DA]1 [DA]1 [DA]1 r1",{
G:'D-----D-----D---*3|D-----D-----D-D-|D---D---D---D---*2|D-D-D-D-DDDDDDDD|D---D---D-------',N:'D-DDD-D-DDD-D-D-*4|DDDDK---DDDDK---*2|DDDDDDDDDDDDDDDD|D---D---D---DDDD',O:'D-KKD-D-KKD-DDKK*4|----KKKK----KKKK*2|KKKKKKKKDDDDDDDD|D---D---D---KKKK',S:'DdddDdddDdddDddd*6|DDDDDDDDDDDDDDDD|D---D---D---DDDD'}],
['Nel fodero',"D2 A2|f1 e1 d2|b1 d1 a2|[Dd]4",{
G:'D---------------|-|--------d-------|D---------------',N:'D---------------|-|----k-----------|-',O:'D---------------|-|--------k-------|-',S:'D---------------|d---d---d-------|-|-'}]],
f:'ABCDBEFCDGH'},

{i:'cavalli',n:'Cavalli nella nebbia',p:'GNOS',m:'g',l:4,b:12,k:3,q:348,d:'Lontani, poi al galoppo',t:'Note lunghe che spuntano dalla nebbia, poi il galoppo. Nei Salti le tue mani contano a due mentre i tamburi contano a tre: non farti trascinare.',s:[
['Nebbia',"d6 f3 g3|A9 r3|g6 f3 d3|c9 r3|d6 f3 g3|A6 g3 f3|d3 c3 a6|d9 r3",{
S:'d-----------|d-----d-----*3|d--d--d--d--*3|d-dd-dd--d-d',G:'D-----------|-|D-----------|-|D-----------*3|D-----D-----',N:'-*4|k-----k-----*3|K-----D--D-D',O:'-*5|------k-kk--|------k-kk--|K-KK-KK-KK-K'}],
['Primo galoppo',"D2 a'1 d2 a'1 D2 a'1 d2 f1|D2 a'1 d2 a'1 g2 f1 d2 c1|D2 a'1 d2 a'1 D2 a'1 d2 f1|g2 A1 g2 f1 d3 x2 x'1|c2 a'1 c2 d1 f2 d1 f2 g1|A2 g1 f2 g1 A3 x2 x'1|g2 f1 d2 c1 a2 c1 d2 f1|[Dd]3 D2 a'1 [Dd]3 x2 x'1",{
S:W12+'*7|D--D--DDDD--',G:'D-----D-----*3|D--D--D-----|D-----D-----*3|D-----D-----',N:'D-DD-DD-DD-D|D-DD-DK-KK-K|D-DD-DD-DD-D|D-DK-KD--K-K|D-DD-DD-DD-D|D-DK-KD--K-K|D-DD-DD-DD-D|D--D--D-DD--',O:'K--K--K--K--*3|K-KK-KD--D-D|K--K--K--K--*2|K-KK-KK-KK-K|D--D--D-KK--'}],
['Criniere al vento',"%1 [DA] a' d' f a' d' g d' a' f a' d'|[Dd] a' f' f c' d' g d' a' A c' f'|[cg] d' a' f c' d' d a' f' c f' a'|[Dd] a' f' d a' f' a d' f' c d' f'|[DA] a' d' f a' d' g d' a' f a' d'|[DA] a' d' A c' f' g d' a' f c' d'|[cg] d' a' f c' d' d a' f' c f' a'|[Dd] a' d' f a' d' [Dd]3 x2 x'1",{
S:T12+'*7|D-dD-dD-----',G:'D-----D-----*7|D-----D--D--',N:'D--D-DD--D-D*3|D--D-DK-KK-K|D--D-DD--D-D*3|D--D--D-DD-D',O:'K-KD-KK-KD-K*7|D--D--D-KK--'}],
['Salti',"%1 D a' d a' f a' d a' f a' g f|A a' f a' d a' f a' d a' c a'|D c' d c' f c' d c' f c' g f|A c' g d' f c' d a' c a' d r|D a' d a' f a' d a' f a' g f|A a' f a' d a' f a' d a' c a'|a d c f d g f A g A f g|[DA]3 [Dg]3 [Df]3 [Dd]3",{
S:'D--D--D--D--*3|D--D--D-dD-d|'+W12+'*3|D--D--D--D--',G:'D-----D-----*3|D-----------|D-----D-----*3|D--D--D--D--',N:'D--D--D--D--*3|D--D--K-KK-K|D-DD-DD-DD-D*3|D--D--D--D--',O:'-*4|K-KK-KK-KK-K*3|D--D--D--D--'}],
['Radura',"[af]6 g3 f3|d6 c6|[bd]6 f3 g3|[cg]9 r3|[DA]6 g3 f3|g3 f3 d6|c3 d3 f3 g3|A6 r3 a1 c1 d1",{
S:'-*4|d--d--d--d--*3|d-dd-dD-DD-D',G:'D-----------|------d-----|D-----------|------d-----|D-----------*3|D-----D--D--',N:'-*3|------k-kk--|-*2|k-----k-----|K-KK-KD-DD-D',O:'-*7|------K-KK-K'}],
['Tutto il branco',"[Dd]2 a1 d2 f1 [DA]2 g1 f2 d1|[Dd]2 a1 d2 f1 [Dg]2 f1 d2 c1|[Dd]2 a1 d2 f1 [DA]2 g1 f2 g1|[DA]2 g1 f2 g1 [Dd]3 x2 x1|[cf]2 c1 f2 g1 [cA]2 g1 f2 g1|[cA]2 g1 f2 d1 [cf]3 x2 x1|[dg]2 f1 d2 c1 a2 c1 d2 f1|[Dd]3 [Dd]3 [Dd]3 r3",{
S:T12+'*3|DddDddD-DD-D|'+T12+'*3|D--D--D--DDD',G:'D--D--D--D--*3|D--D--D-DD--|D--D--D--D--*3|D--D--D-----',N:'DDDD-DDDDD-D*3|D-DK-KD-DD-D|DDDD-DDDDD-D*2|DDDDDDDDDDDD|D--D--D--DDD',O:'D-KD-KD-KD-K*3|K-KD-DK-KK-K|D-KD-KD-KD-K*2|KKKKKKKKKKKK|D--D--D--KKK'}],
['Orizzonte',"A6 g3 f3|d6 c3 a3|d9 r3|[Dd]12",{
S:'d--d--d--d--|d-----d-----|d-----------|-',G:'D-----------|-|d-----------|D-----------',N:'k-----k-----|-*3',O:'-*4'}]],
f:'ABCDBECDFFG'}];
// ---- duetti: solo handpan e odaiko
const DUO=[
{i:'cuore',n:'Il cuore della montagna',p:'G',m:'d',l:4,b:4,k:1,q:104,d:'Un battito che diventa corsa',t:'L\'odaiko è il cuore: due colpi, uno forte e uno piano. L\'handpan gli cammina sopra a tre, tre, due. In vetta suonate insieme.',s:[
['Battito',"D.5 D'.5 r3|D.5 D'.5 r1 a1 d1|D.5 D'.5 r1 c1 f1|D.5 D'.5 r1 g.5 f.5 e.5 c.5",{
G:'D-d-------------*3|D-d-----d-d-d-d-'}],
['Sentiero',"%.5 [Dd] x' a' f x' a' A x'|[cg] x' c' e x' c' g x'|[af] x' c' A x' c' f x'|[bg] x' d' A x' d' g f|[Dd] x' a' f x' a' A x'|[bf] x' d' g x' d' f x'|[ce] x' a' g x' a' A x'|[DA]1 r a c d f g",{
G:'D--d--D--d--D-d-*3|D--d--D--d--D-D-|D--d--D--d--D-d-*2|D--d--D--d--D-D-|D-------D-DDDDD-'}],
['Torrente',"%.25 [DA] a' f' a' d a' f' a' A a' f' a' g f e c|[cf] a' f' a' A a' f' a' g a' f' a' f e d c|[bd] g' f' g' b g' f' g' d g' f' g' f g d a|[ce] D' e D' g D' e D' e D' c D' a c d e|[DA] a' f' a' d a' f' a' A a' f' a' g f e c|[cf] a' f' a' A a' f' a' g a' f' a' f e d c|[bg] d' g' d' g d' b' d' f d' g' d' d b a c|[aA]1 r1 a c d e f g A r",{
G:'D-----d-d---d---|D-----d-d---d-d-|D-----d-d---d---|D---d---D-D-D---|D-----d-D---d---|D-----d-D---d-d-|D-d-D-d-D-d-D-d-|D-------ddddDDDD'}],
['La voce del tamburo',"%.5 D x' a' d' x' a' f' x'|D x' a' c' x' a' e' x'|D x' a' d' x' a' f' x'|D x' a' c' x' a' e' x'|D x' a' d' x' a' g' x'|D x' a' c' x' a' f' x'|[Dd] x' [Dd] x' [Dd] x' [Dd] x'|[DA]1 r3",{
G:'D-------D-D-----|D--D--D-----D-D-|D-DDD-D-D-------|D--D--D--D--D-D-|DdddDdddD-D-D---|DDDDD---DDDDD---|DdddDdddDdddDddd|DDDDDDDDDDDDD---'}],
['Vetta',"%.5 [fA] a' d' [fA] a' d' [eg] a'|[df] a' c' [df] a' c' [ce] a'|[bf] a' d' [bf] a' d' [dg] a'|[cA] f' c' [cA] f' c' [cg] f|[bg] d' g' [bg] d' g' [dA] g|[cg] e' c' [cg] e' c' [ce] g|[af] c' f' [ae] c' e' [ad] c|[DA] r [DA] r [DA] a c e",{
G:'D-d-d-D-d-d-D-DD*3|D-d-d-D---D-D-D-|D-d-d-D-d-d-D-DD*2|D-d-d-D-d-d-D-d-|D---D---D---dddd'}],
['Eco',"A.25 g.25 f.25 e.25 d1 r2|g.25 f.25 e.25 d.25 c1 r2|f.25 e.25 d.25 c.25 a.5 c.5 d1 r1|%.25 a c d e f g A g [DA]1 r1",{
G:'--------D-DDD---|--------D-DDD-D-|------------DDDD|--------D---DDDD'}],
['Il cuore rallenta',"%.5 [Dd] x' a' f x' a' A x'|[cg] x' c' e x' c' g x'|[af] x' c' A x' c' f x'|[bg]1 r1 A1 g1|D D' r1 f1 A1|D D' r1 g1 f1|D D' r1 [ad]2|[Dd]4",{
G:'D--d--D--d--D-d-*3|D---------------|D-d-------------*2|D-d-----d-------|D---------------'}]],
f:'ABBCDEFBCEEG'},

{i:'ondegiganti',n:'Onde giganti',p:'G',m:'d',l:4,b:12,k:3,q:336,d:'Arpeggi che salgono, onde che cadono',t:'Tre note per ogni battito: la prima canta, le altre due la cullano. Nella Cresta l\'handpan conta a due e l\'odaiko a tre.',s:[
['Mare largo',"[bf]6 r3 a1 b1 d1|[cA]6 r6|[bf]6 r3 a1 c1 d1|[cg]6 e3 c3",{
G:'d-----------|------d--d--|d-----------|------d--d-d'}],
['Prima onda',"%1 [bf] a' d' g d' a' A c' f' g d' c'|[cf] a' f' c f' a' d c' f' c f' a'|[ce] f' c' f c' d' g d' c' f c' d'|[Dd] a' f' a d' c' d a' f' e f' e'|[bf] a' d' g d' a' A c' f' g d' c'|[cA] c' f' g f' c' f c' d' c f' a'|[bd] a' f' e d' a' f c' d' g d' a'|[cA] e' f' g f' e' [ce]3 r3",{
G:'D--d--D--d-d|D--d--D--D--|D--d--D--d-d|D--d--D-DD--|D--d--D--d-d|D--d--D--D--|D-dD-dD-dD-d|D--D--DDDDDD'}],
['Cresta',"%1 [DA] x' f x' d x' [Dg] x' f x' d x'|[cg] x' e x' c x' [cf] x' e x' c x'|[bf] x' d x' b x' [be] x' d x' b x'|[ae] x' c x' a x' c x' d x' e x'|[DA] x' f x' d x' [Dg] x' f x' d x'|[cg] x' e x' c x' [cA] x' g x' e x'|[bd] x' f x' A x' g x' f x' d x'|[ce]2 [cg]2 [cA]2 [cg]3 r3",{
G:'D--D--D--D-D|D--D--D-DD--|D--D--D--D-D|D--D--D-DD--|D-DD-DD-DD-D|D-DD-DD-DD--|DDDDDDDDDDDD|D-D-D-D-----'}],
['Risacca',"%1 b' d' f' A f' d' g f' d' f d' b'|a' d' f' A f' d' g f' d' f d' a'|c' e' g' A g' e' g e' c' e c' e'|c' f' A' g f' c' f c' a' c a' c'|b' d' f' A f' d' g f' d' f d' b'|a' d' f' A f' d' g f' d' f d' a'|b' d' g' A g' d' g d' b' d b' d'|[ce]3 [cg]3 [cA]3 r3",{
G:'d-----------|------d-----|d-----------|------d--d--|d-----d-----*3|D-----D--DDD'}],
['Il mare risponde',"%1 A g f g f d r6|g f d f d c r6|f d c d c a r6|a c d c d f d f g f g A|[DA]3 r3 [Dg]3 r3|[Df]3 r3 [Dd]3 r3|[DA]2 [Dg]2 [Df]2 [Dg]2 [Df]2 [Dd]2|[DA]3 r9",{
G:'------D-DD--|------D-DDDD|------DDDDDD|D-----dddDDD|---D-D---D-D|---DDD---DDD|D-D-D-D-D-D-|D--DDDDDDDDD'}],
['Onda gigante',"%1 [bf] a' d' [bg] d' a' [bA] c' f' [bg] d' c'|[cf] a' f' [cA] f' a' [cg] f' a' [cf] d' a'|[ce] f' c' [cf] c' d' [cg] d' c' [cA] f' c'|[DA] a' f' [Dg] d' a' [Df] a' d' [De] d' a'|[bf] a' d' [bg] d' a' [bA] c' f' [bg] d' c'|[cA] c' f' [cA] f' c' [cg] f' a' [cf] d' a'|[bd] a' f' [ce] d' a' [df] c' d' [eg] d' a'|[fA]3 [fA]3 [DA]3 r3",{
G:'D-DD-DD--D--*3|D-DD-DD-DDDD|D-DD-DD--D--*2|DDDDDDDDDDDD|D--D--D-----'}],
['Bonaccia',"[bf]6 g3 A3|[cA]6 r6|[bd]6 f6|[Dd]12",{
G:'d-----------|------d-----|d-----------|D-----------'}]],
f:'ABCBDEFCFG'},

{i:'farfalla',n:'Il gigante e la farfalla',p:'G',m:'d',l:3,b:4,k:1,q:120,d:'Un gioco: lui cammina, lei svolazza',t:'L\'odaiko fa i passi del gigante, l\'handpan è la farfalla che gli gira intorno. Quando dorme, suona in punta di dita: si sveglierà di colpo.',s:[
['Il gigante cammina',"r2 A.25 g.25 f.25 g.25 A1|r2 g.25 f.25 d.25 f.25 g1|r2 f.25 d.25 c.25 d.25 f1|r1 c.5 d.5 f.5 g.5 A1|r2 A.25 g.25 f.25 g.25 A1|r2 c.25 d.25 f.25 g.25 A1|r1 A.5 g.5 f.5 d.5 c.5 d.5|[cf]2 r2",{
G:'D---D-----------*3|D---------------|D---D-----------*2|D---------------|--------D---D---'}],
['Girotondo',"%.5 [cf] f g A [cg] x f x|d f d c [ad] x a x|c d f g [af] x d x|g A g f [dg] r x x|[cA] x A g [cf] x g x|A g f d [ac] x c x|d f g f A g f d|[cf] x [af] x [cf] r x x",{
G:'D---K---D-D-K---|D---K---D---K-K-|D---K---D-D-K---|D-D-D---K-K-K---|D---K---D-D-K---|D---K---D---K-K-|D-D-D-D-D-D-D-D-|D---D---D---K-K-'}],
['La farfalla scappa',"%.25 A g f g A g f d f g f d c1|r4|g f d f g f d c d f d c a1|r4|a c d c d f d f g f g A g1|r2 A.5 A.5 A1|A A g g f f d d c c a a c d f g|[cA]1 r1 [cf]1 r1",{
G:'D---------------|D---D---DDDDD---|D---------------|D-DDD-DDDDDDD---|D---------------|D---D-----------|D---D---D---D---|----D-------D---'}],
['Il gigante dorme',"%.5 a' c' f' c' A1 g1|a' c' f' c' f2|a' d' f' d' g1 f1|a' d' f' d' d2|c' f' g' f' A1 g1|c' f' g' f' f1 d1|a' c' d' c' f1 d1|c3 r1",{
G:'d---------------|--------d-------|d---------------|--------d-------|d---------------|--------d-------|d---------------|------------DDDD'}],
['Volano insieme',"[cf].5 f.25 g.25 [cA].5 g.5 [cf].5 g.5 [cA]1|[dg].5 f.25 g.25 [df].5 d.5 [ac].5 d.5 [df]1|[cf].5 f.25 g.25 [cA].5 g.5 [cf].5 d.5 [ac]1|c.5 d.5 f.5 g.5 [cA]1 [cg]1|[cf].5 f.25 g.25 [cA].5 g.5 [cf].5 g.5 [cA]1|[dg].5 f.25 g.25 [df].5 d.5 [ac].5 d.5 [df]1|%.25 A g f d g f d c f d c a d c a D|[cf]1 [cA]1 [cf]1 r1",{
G:'D-D-K-K-D-D-K-K-|D-DDD---K-KKK---|D-D-K-K-D-D-K-K-|D-D-D-D-D---D---|D-D-K-K-D-D-K-K-|D-DDD---K-KKK---|D-D-D-D-DDDDDDDD|D---D---D-------'}],
['Ciao, gigante',"r2 A.25 g.25 f.25 g.25 A1|r2 g.25 f.25 d.25 f.25 g1|r1 f.25 g.25 A.25 g.25 f1 r1|[cf]1 r3",{
G:'D---D-----------*2|D---------------|--------D-------'}]],
f:'ABCBDECEF'},

{i:'lunatuono',n:'Luna di tuono',p:'G',m:'d',l:5,b:5,k:1,q:138,d:'Cinque tempi, scuro e potente',t:'Cinque battiti divisi in tre, tre, due, due mezzi battiti: contali prima a voce. La scala è quella dei canti antichi, il tamburo è il temporale dietro la luna.',s:[
['Luna bassa',"[Dd]5|A2 f1 e2|[Dd]5|d1 b1 a3",{
G:'D---------|-|D---------|------d-d-'}],
['Ombre',"%.5 [DA] a' d' f a' d' e a' d a'|[DA] a' d' f a' d' e a' b a'|[Df] b' d' e b' d' d b' e b'|[De] a' d' d a' b' a r b d|[DA] a' d' f a' d' e a' d a'|[DA] a' d' f a' d' A f e d|b d e f d e A f e d|[Dd]1 r [Dd]1 r [Da]1 [Dd]1",{
G:'D--D--D-D-|D-dD--D-D-|D--D--D-D-|D-dD-dDDD-|D--D--D-D-|D-dD-dD-D-|D-DD-DD-D-|D--D--D-D-'}],
['Tuono',"%.5 A f e d f e d b e d|[Da]5|f e d b e d b a d b|[Dd]5|a b d b d e d e f A|[DA]2.5 [De]2.5|[DA] r1 [Df] r1 [De] r [Dd] r|[DA]5",{
G:'D---------|DDD-DDD-DD|D---------|DD-DD-DDDD|D-----D---|DDDDDDDDDD|D--D--D-D-|DDDDDDDDDD'}],
['Nuvole',"D1 a'1 d'1 e1 d1|D1 a'1 d'1 f1 e1|D1 b'1 d'1 e1 d1|D1 b'1 d'1 b2|D1 a'1 d'1 A1 f1|e2 d1 b2|a1 b1 d1 e1 f1|[DA]3 r2",{
G:'d---------|------d---|d---------|------d---|d-----d---*3|D-----dddd'}],
['Eclissi',"%.5 [DA] a' [Df] [DA] a' [Df] [De] a' [Dd] a'|[DA] a' [Df] [DA] a' [Df] [De] f e d|[bf] d' [be] [bf] d' [be] [bd] e' [bd] a|[ae] d' [ad] [ae] d' [ad] b d e f|[DA] a' [Df] [DA] a' [Df] [De] a' [Dd] a'|[DA] a' [Df] [DA] a' [Df] A f e d|b d e d e f e f A f|[DA]1.5 [DA]1.5 [DA]1 [DA]1",{
G:'D-DD-DD-DD*3|D-DD-DDDDD|D-DD-DD-DD*2|DDDDDDDDDD|D--D--D-D-'}],
['Alba fredda',"A2 f1 e2|d3 b2|a5|[Dd]5",{
G:'d---------|-|d---------|D---------'}]],
f:'ABCBDECEF'}];

// i concerti si aggiungono ai brani di Taiko e di Insieme; songOf trova un brano dell'handpan ovunque sia scritto
TK.push(...TK2.map(t=>({...t,u:1})));
const CON=[...DUO,...ENS];INS.push(...CON.map(l=>[l.i,l.p,l.d]));
