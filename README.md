# Ensō

App per imparare a suonare l'handpan in Re minore, il taiko e lo shinobue, da soli o in gruppo, su iPhone, Android e computer. *Ensō* (円相) è il cerchio che i maestri zen dipingono in un solo gesto; scritto 演奏 si pronuncia allo stesso modo e vuol dire suonare uno strumento. Fino alla 2.2 l'app si chiamava Handpan: pacchetto Android, nome dell'APK e indirizzo degli aggiornamenti sono rimasti gli stessi, così chi l'ha già installata si aggiorna senza perdere niente. Cinque aree: Handpan (percorso, 90 brani ed esercizi, accordi, composizione, accordatore), Taiko (nagado, shime, okedo e odaiko: percorso, voce, esercizi, brani per uno o più tamburi, concerti), Insieme (concerti e canzoni per handpan, tamburi, shinobue e gong, anche con più telefoni nella stessa stanza), Allenamento (gli strumenti che vuoi, a tutto schermo, da suonare liberamente con metronomo, basi e registrazioni), Gruppo (repertorio in comune, chi suona che cosa, prove, scalette). Ogni strumento ha le sue lezioni di tecnica animate, e di ogni brano si può avere la pagella dopo averlo suonato. L'account è facoltativo: salva brani e progressi online e serve per i gruppi. In Crea si compongono ritmi e si uniscono in una canzone, e c'è una chat con l'AI che compone brani e li cambia, per handpan, tamburi, shinobue, shakuhachi, gong e campane. Ogni brano, dell'app o proprio, si manda con un link, come MP3, come spartito in PDF o come video verticale.

## Installare
- **iPhone, iPad, Android, computer:** apri https://alessandrop95.github.io/handpan-app/ e aggiungila alla schermata Home. Funziona anche senza internet e si aggiorna da sola quando la riapri.
- **Android con l'APK:** apri `handpan.apk` dal telefono e conferma. Gli aggiornamenti successivi arrivano dentro l'app, senza installare altro: Profilo, Aggiornamenti.

## Come è fatta
- `assets/` schermate e motore musicale (`songs.js` brani e percorso dell'handpan, `tamburi.js` ritmi, brani e percorso del taiko, `concerti.js` i brani lunghi scritti per esteso, `soli.js` quelli per handpan solo, `samurai.js` le storie di samurai, `facili.js` le versioni facili e medie dei brani per handpan solo, `duetti.js` i brani per handpan e odaiko in versione facile e media, `flauti.js` i brani e gli esercizi per shinobue, e la parte del gong nei brani più vecchi, `finali.js` come si chiude ogni brano, `racconti.js` nomi giapponesi e storie dei concerti, `taiko.js` suono, disegno e ascolto dei tamburi, `colpi.js` dove sta ogni colpo nei file audio, `luci.js` come si vede la nota da suonare, `aspetto.js` la pagina per sceglierlo, `rete.js` la stanza, `aree.js` cambio di area, schermate del taiko e della stanza, `gruppo.js` esercizi di gruppo, percorso di Insieme, brani composti nell'app e ritmi inventati, `insieme.js` le schermate di Insieme, `palco.js` la modalità Allenamento, `canzoni.js` le canzoni fatte di più ritmi, `link.js` i brani dentro un link, `manda.js` condividere, ricevere ed esportare in MP3 (`mp3.wasm`), `carta.js` gli spartiti in PDF (con `caratteri.js`, i caratteri ridotti che finiscono nel file), `filmato.js` il video verticale (con `aac.wasm` per l'audio), `pagella.js` la pagella a fine brano, `lezioni.js` le lezioni animate, `account.js` l'account e la copia online, `kumi.js` l'area Gruppo, `tabellone.js` tutte le parti insieme sullo schermo, `qr.js` i codici QR, `avvio.js` le novità della versione e l'avvio, `segni.js` la pagina Note e segni e l'esempio che scorre, `vento.js` suono e disegno di flauti, gong e campane, `fue.js` lo shinobue: numeri, dita, le sue pagine, `spartito.js` il modo corto di scrivere un brano, `ai.js` la chat: chiamate a Claude, istruzioni, spesa, `chat.js` le sue schermate, `condividi.js` link e codice QR, `ear.js` riconoscimento delle note dal microfono, `engine.js` suono e lettore, `app.js` schermate, `style.css` aspetto)
- `java/` parte Android: microfono, tasto indietro, salvataggio file, uscita audio (altoparlante o cuffie), barre dello schermo (`Bordi.java`, `Fondo.java`), schermate nuove (`Contenuti.java`), link aperti nell'app (`MainActivity.java`), file mandati ad altre app (`Porta.java`) e stampa degli spartiti (`Stampa.java`)
- `res/`, `AndroidManifest.xml` icona, tema, permessi
- `web/` versione per il browser, fatta con gli stessi `assets/`: `ponte.js` prende il posto del guscio Android, `sw.js` la fa funzionare senza internet, `installa.js` spiega come metterla sulla schermata Home, `sito.py` costruisce il sito, `elenco.js` gli dà i brani che hanno un indirizzo, `anteprime.py` ridisegna le immagini che si vedono accanto a un link nei messaggi
- `archivio/` la parte online: `schema.sql` le tabelle e le funzioni dell'archivio, `conto/index.ts` la funzione che crea gli account
- `caratteri.py` ritaglia i caratteri degli spartiti (`assets/caratteri.js`); `lettere.py` trasforma in tracciati i nomi delle note disegnati sull'handpan (`assets/lettere.js`)
- `logo.py` ridisegna il logo a pennello, le icone e `assets/enso.webp`; `compila.sh` crea l'APK firmato, `pacchetto.py` l'archivio firmato con le schermate nuove

## Pubblicare una nuova versione
Quasi sempre cambiano solo le schermate, cioè i file di `assets/`. In quel caso l'APK resta lo stesso:
1. In `aggiornamento.json`, voce `contenuti`, scrivi `code` (deve sempre crescere), `name` e `notes`
2. `KEY=handpan.jks PASS=password.txt python3 pacchetto.py 26 3.9` crea `contenuti.zip`, lo firma e completa `aggiornamento.json`
3. `python3 web/sito.py <cartella> 26 3.9` costruisce il sito, con dentro `app/contenuti.zip` e `app/aggiornamento.json`; carica la cartella sul ramo `gh-pages`

L'app Android scarica il pacchetto, ne controlla impronta e firma con la chiave pubblica che ha dentro e lo usa al posto dei propri file. Finché la pagina non chiama `Native.partita()` la versione nuova è in prova: se non parte entro 20 secondi, o per tre aperture di fila, si torna a quella di prima.

Se cambia la parte Android (`java/`, `res/`, `AndroidManifest.xml`) serve un APK nuovo: `KEY=… PASS=… ANDROID_JAR=… ./compila.sh 26 3.9`, poi in `aggiornamento.json` anche `code`, `name`, `notes` e `sha256` in cima, e `handpan.apk` sul ramo `main`. Se le schermate nuove hanno bisogno di qualcosa che gli APK precedenti non hanno, passa a `pacchetto.py` il codice del nuovo APK come terzo numero: chi ha un APK più vecchio lo scaricherà dal browser.

La chiave di firma non è nel repository. Senza la stessa chiave Android rifiuta l'APK e l'app rifiuta le schermate.

### Google Play Protect
Fino alla 3.4 l'app scaricava e installava da sola il proprio APK, con il permesso `REQUEST_INSTALL_PACKAGES`: per Play Protect è un comportamento tipico dei programmi dannosi. Dalla 3.5 non lo fa più e `compila.sh` si ferma se nell'APK compare un permesso diverso dai tre previsti (internet, microfono, impostazioni audio). `targetSdkVersion` va tenuto a non più di due versioni dall'ultimo Android.

## Altri file
- `java/.../Risveglio.java` e `Schermo.java` controllano che la pagina si veda quando l'app torna in primo piano
- `acciaio.py` calcola le immagini dell'handpan (`assets/pan-8.webp` e `pan-9.webp`, il numero è quello delle note nel cerchio)
- `tamburi.py` calcola le immagini dei quattro tamburi, `bronzo.py` quelle di flauti, gong e campane
- `suoni.py` ricrea i suoni dei tamburi (`assets/nagado.ogg`, `shime.ogg`, `okedo.ogg`, `odaiko.ogg` e la mappa `colpi.js`) da registrazioni libere di taiko veri; `fiati.py` quelli dello shakuhachi e del gong (`flauto.ogg`, `gong.ogg`), `shinobue.py` quello dello shinobue (`shinobue.ogg`). Le campane rin le calcola l'app

## Suoni dei tamburi
I colpi sono registrazioni di taiko veri con licenza Creative Commons: autori, modifiche e licenze sono in `assets/licenza-suoni.txt` e nell'app, in Profilo, Crediti. I quattro file audio dei tamburi sono CC BY-SA 4.0; questa licenza riguarda i file audio, non il codice. Lo shakuhachi nasce da una nota della raccolta FluidR3 GM (MIT), lo shinobue dalle registrazioni di otowabishinobue (MIT), il gong dalla Versilian Community Sample Library (CC0).
Per usare i tuoi tamburi basta sostituire i colpi in `suoni.py` e rilanciarlo.

## Aggiungere una base all'Allenamento
In `assets/palco.js`, elenco `BASI`: `q` battiti al minuto, `b` quarti per battuta, `s` passi per quarto, `ck` dove batte il metronomo, `v` volume. Ogni strumento ha una stringa con le battute separate da `|` e una lettera per passo: `D` centro, `d` centro leggero, `K` bordo, `k` bordo leggero, `-` silenzio; per l'handpan (`H`, e `L` per una seconda voce) le lettere delle note.

## Insieme: esercizi, percorso, brani composti
Tutto in `assets/gruppo.js`. Gli esercizi e i ritmi composti nell'app diventano brani come gli altri: passano da `songOf` e `insOf` (`tamburi.js`), quindi si aprono nel lettore, si dividono in frasi e i brani si suonano anche nella stanza.
- Esercizi: `TIENI` («Tieni il ritmo»: `io` è il ritmo da tenere per ogni strumento, `va` e `vb` quello che fanno gli altri prima e dopo il cambio), `ENTRA` («Entrate»: `g` quante battute di silenzio prima di ogni entrata, `co` se si vede il conto) e `JAMT` (basi con i tamburi per improvvisare: `jam` gli accordi, uno per battuta). Il nome dice tutto: `er2N` è il secondo livello di «Tieni il ritmo» per il nagado, `ee` le Entrate, `ej` le basi.
- Percorso: `IPATH`. Ogni prova è `[brano o esercizio, tamburo, velocità]` e vale per chi suona l'handpan e per chi suona i tamburi, con progressi separati.
- Ritmi composti: `{n titolo, m tempo, q unità al minuto, p strumenti, B battute, r quante volte si ripete}`. Una battuta ha una riga per strumento: lettere per i tamburi (`D-dd----`), una lista per l'handpan. I flauti hanno una lettera per nota, `_` se la nota di prima continua, `-` se tacciono. Stanno in `hp-g`, nella memoria dell'app, e nella copia di sicurezza. Nella stanza il brano viaggia con lo stato dell'host e ogni telefono lo controlla lettera per lettera prima di usarlo (`pulisci`).
- Ritmi inventati: `inventa` sceglie per ogni strumento cellule di due o tre ottavi dall'elenco `CELL`, dalla più rada alla più fitta, e le ripete come in un brano (a b a c).

## Come si vede la nota da suonare

- **Chi decide**: ogni strumento (`Pan`, `Drum`, `Vento`) a ogni fotogramma riceve `nxt`, cioè quali note arrivano, quanto manca (da 1 a 0) e con quale mano. Come farle vedere lo decide `luci.js`, uguale per tutti: `guida` disegna una nota, `guidaFine` quello che riguarda lo strumento intero (la pallina, il buio intorno al faro).
- **Le animazioni** stanno in `STILI` (`cerchio`, `pieno`, `luce`, `giro`, `palla`, `faro`), i loro nomi e le frasi in `GUIDE`. Per aggiungerne una: una funzione in `STILI`, una voce in `GUIDE`, e il disegno del riquadro in `Campione` se non basta una nota sola.
- **L'intensità** va da 0 a 3 e cambia spessori, trasparenze, lampi e onde (`FLG`, `ALG`, `OSG`, `OOG`). Con 2 e 3 i bordi hanno un filo scuro, l'attimo giusto un bordo bianco, e la scritta diventa scura sopra il colore pieno. «Cerchio» con intensità 1 è uguale a com'era prima della 5.1.
- **La scelta** è in `S.gd` e `S.gi`, e viaggia con l'account. Finché `S.gd` è vuoto vale il cerchio, che sta fermo se i movimenti sono spenti; chi sceglie un'animazione la vede sempre muoversi, perché l'ha scelta guardandola.
- **La pagina** è in `aspetto.js`: anteprima, riquadri e intensità. Nel lettore la stessa scelta si apre da Strumenti, e a brano fermo lo strumento fa vedere in silenzio le note che vengono dopo (`luLettore`, chiamata da `LUV`).

## Le canzoni
Più ritmi sotto un nome solo (`assets/canzoni.js`): uno dopo l'altro, ripetuti quanto serve, e due, tre o quattro che suonano insieme. Dentro ci va tutto quello che si crea nell'app: i ritmi e i brani di Insieme, le melodie per handpan, le registrazioni dell'Allenamento.
- **Come è scritta**: `{v: 4, n titolo, q 0, fin come finisce, R ritmi, B pezzi}`. In `R` c'è una copia di ogni ritmo, così la canzone basta a sé stessa anche su un altro telefono; quando un ritmo cambia, `rinfresca` aggiorna le copie. Un pezzo è `{r: [chiavi che suonano insieme], x: quante volte}`. Sta in `hp-g` insieme ai ritmi.
- **Tempo**: ogni ritmo tiene il suo metro e la sua velocità. Se `q` non è 0, sono le battute al minuto uguali per tutti. Quando due ritmi suonano insieme comanda il primo: le battute dell'altro si allineano alle sue, e il più corto si ripete.
- **Per il lettore** una canzone è un brano come gli altri, con in più `mb`, l'elenco delle battute con inizio, lunghezza e battiti: conto, metronomo, frasi e nastro lo seguono anche quando il metro cambia (`batteM`, `contaM` in `engine.js`). I brani senza `mb` suonano esattamente come prima.
- **Mani e sillabe** (`maniZ`): in ogni pezzo sono quelle che il ritmo ha da solo.
- **Limiti** (`ZB`, `ZR`, `ZX`, `ZT`): 60 pezzi, 4 ritmi insieme, 32 ripetizioni, 20 minuti in tutto.

## Mandare un brano
Da ogni brano, icona Condividi: un link o l'audio in MP3 (`assets/manda.js`).
- **Un brano dell'app** ha un indirizzo suo: `…/handpan-app/b/ode`, `b/insieme-yamabiko`, `b/taiko-festa`, con la versione dopo il cancelletto (`#f` facile, `#m` media, `#1`-`#4` quelle dell'handpan). `sito.py` crea una pagina per ognuno, con titolo e strumenti per l'anteprima nei messaggi.
- **Un brano di chi suona** (ritmo, canzone, melodia, registrazione) viaggia tutto dentro il link, dopo `b/#x1`: niente server, niente scadenza. `link.js` lo accorcia e lo stringe con un modello che parte già istruito su un esempio: un ritmo di quattro battute sta in una trentina di lettere, una canzone in un paio di centinaia. **Cambiare il modello o `ESEMPIO` rompe i link già mandati**: per un formato nuovo si cambia il numero dopo la `x` e si tiene anche il vecchio. Quello che arriva si controlla nota per nota (`daDati`) e si salva solo se chi lo riceve lo chiede.
- **Nell'app Android** i link si aprono da soli grazie a `/.well-known/assetlinks.json`, che sta nel repository `alessandrop95.github.io` e contiene l'impronta del certificato con cui è firmato l'APK. Chi non ha l'app apre lo stesso link nel browser. Chi aveva aperto il sito prima della 4.2 ne ha una copia che non conosce i link: le pagine in `b/` la aggiornano prima di passarle il brano.
- **MP3**: 192 kbit/s stereo, con titolo e copertina, ricalcolato dalle note e non registrato, con gli strumenti e la velocità che si vogliono. L'audio si prepara a pezzi di 45 secondi (`finestre`) per non riempire la memoria. Il codificatore è LAME (`mp3.wasm`, LGPL 2; vedi `assets/licenza-mp3.txt`) e si carica solo quando serve.

## La pagella
In un brano, terzo tasto in alto: si suona dall'inizio alla fine, sullo schermo o sullo strumento vero, e alla fine arrivano i voti (`assets/pagella.js`).
- **Che cosa si ascolta**: i colpi di handpan e tamburi con il riconoscimento di `ear.js` e `taiko.js`, i flauti con `FiatoEar`, che segue l'altezza della nota e quanto resta tenuta. Con il microfono acceso il telefono tace, tranne il conto iniziale, a meno di avere le cuffie. Nella stanza e nel gruppo la pagella non c'è: con altri strumenti intorno il microfono non può sapere chi ha suonato.
- **I voti** (`pagC`): tempo, note o colpi, continuità, e per i flauti intonazione e fiato. Il voto finale non è una media secca: una frase molto più debole delle altre pesa. `consiglio` sceglie una cosa sola da fare adesso, di solito la frase da rifare, e se serve la lezione giusta.
- **Nel tempo**: `P.pg[brano]` tiene le ultime quaranta pagelle, con il voto di ogni frase.

## Le lezioni di tecnica
Venti lezioni in `assets/lezioni.js`, disegnate a mano libera su un canvas di 360 per 270: ogni passo è una funzione che, dato il tempo, disegna la scena (`LEZS`). `LEZC` ha i testi, `LEZT` dice in quale tappa del percorso compaiono, `P.lz` quali sono state viste. Le dita dello shinobue vengono dalla stessa tabella del lettore (`ditaB`), così non possono dire cose diverse.

## Spartito e video
Da Condividi, senza server: tutto si prepara sul telefono.
- **PDF** (`carta.js`): una parte sola o tutte insieme, su A4, con sezioni, battute numerate, mani, dita dello shinobue e legenda. I caratteri sono ridotti ai soli segni usati (`caratteri.py`). Nell'app Android «Stampa» apre la stampa del telefono.
- **Video** (`filmato.js`): 1080 per 1920, 30 fotogrammi al secondo. I fotogrammi si disegnano uno per uno e li comprime il telefono (WebCodecs, H.264), l'audio è lo stesso dell'MP3 in AAC (`aac.wasm`, dal codificatore di FFmpeg, LGPL; vedi `assets/licenza-aac.txt`), e il file MP4 lo scrive l'app. Dove WebCodecs non c'è si registra il canvas in tempo reale.

## L'account e l'archivio online
Facoltativo: senza account l'app funziona come sempre e non manda niente. Con l'account brani, progressi e impostazioni dello strumento si ritrovano uguali su ogni telefono (`assets/account.js`).
- **Dove**: un progetto Supabase tutto suo. L'indirizzo e la chiave pubblica sono in `account.js`: quella chiave si può leggere, perché da sola non apre niente. Le tabelle stanno in uno schema privato (`enso`) e si toccano solo con le funzioni di `archivio/schema.sql`, che guardano chi è entrato.
- **Entrare**: email e password. L'account lo crea la funzione `archivio/conto`, che dà anche un codice di riserva: è l'unico modo di rifare la password, perché non partono email. Va pubblicata senza controllo del gettone (`verify_jwt = false`), perché chi si registra non ne ha ancora uno. Aperta da un browser risponde `{"ok":true}` se è collegata bene all'archivio e agli account.
- **La copia** (`cassetti`, `mosse`, `sincronia`): i dati sono divisi in cassetti con un nome (`p/ode`, `g/mio3`), ognuno con la sua versione. Il telefono manda solo quelli cambiati e dice da quale versione è partito; se intanto un altro telefono li ha cambiati l'archivio non li sovrascrive, li rimanda, e `unisciA` mette insieme le due modifiche. I minuti suonati si contano per telefono e si sommano. L'ombra di quello che l'archivio sa già sta in `hp-y`.
- **Mai online**: la chiave della chat con l'AI, le conversazioni, quello che sente il microfono.
- **Per rifarlo da capo**: progetto Supabase nuovo, eseguire `archivio/schema.sql`, pubblicare la funzione `conto`, cambiare indirizzo e chiave in cima ad `account.js`. Con il piano gratuito un progetto senza visite per una settimana si mette in pausa, e si riaccende dal pannello di Supabase.

## Il gruppo
`assets/kumi.js`. Chi crea un gruppo lo guida e può far guidare altri; si entra con un codice di sei segni, un link (`b/gruppo#CODICE`) o un QR.
- **Dati del gruppo**: un documento solo, che cambiano le guide: `r` il repertorio con le parti assegnate, `x` i brani scritti da chi suona, `p` le prove con i compiti, `s` le scalette. Ha una versione: se due guide lo cambiano nello stesso momento, `kuScrivi` rifà la seconda modifica sopra la prima.
- **Dati di ognuno**: a che punto è con ogni brano (lo dice lui, o lo calcola l'app dalle frasi imparate), se viene alle prove, quale versione suona. Li cambia solo lui, anche senza rete: partono appena torna.
- **La stanza del gruppo** è quella di sempre, ma gli altri la vedono comparire nel gruppo ed entrano senza codice, e a ognuno tocca la parte che ha nel repertorio (`kuPosto`).
- **In scena** (`R.gscena`): la scaletta un brano alla volta, a caratteri grandi, con il tempo che passa e la propria parte pronta da aprire.

## Il tabellone
Tutte le parti di un brano una sopra l'altra (`assets/tabellone.js`), da mettere davanti al gruppo su un tablet o un computer collegato a una TV. Si apre dalla pagina di un brano o dal lettore; in una stanza, con «Fa da schermo per tutti», un telefono può non suonare e mostrarlo. Il tempo è quello del lettore, che resta aperto sotto: il tabellone disegna soltanto. Quanto corrono le note dipende da quanto sono fitte. Nei messaggi della stanza chi fa da schermo ha un quarto elemento nella lista dei presenti: i telefoni con versioni di prima non lo guardano.

## Scrivere un concerto
In `assets/concerti.js` ogni brano è una serie di sezioni (`s`) e una forma (`f`), per esempio `ABCBD`. `q` è la velocità in unità al minuto, `b` le unità per battuta, `k` quelle per battito.
- Tamburi: una stringa per battuta, ogni carattere vale lo stesso tempo. `D` don forte, `d` don leggero, `K` e `k` sul bordo, `-` pausa, `|` nuova battuta, `*3` ripete tre volte. Le lettere delle parti: `N` e `Q` nagado, `S` shime, `O` okedo, `G` odaiko.
- Handpan: `D` ding, `a b c d e f g A` le otto note dal La basso al La alto, `x` tak, `r` pausa, `[Df]` insieme. Il numero dopo la nota è la durata, `%.5` quella di partenza, l'apostrofo (`a'`) la suona piano.

Il quarto elemento di una sezione, se c'è, è il volume: `.6`, oppure `'.5>1'` per un crescendo. Vale per tutti gli strumenti; nei brani per handpan solo il terzo è `0`.

### Le mani
Le mani dell'handpan si scelgono da sole (`hands` in `assets/engine.js`): ogni nota va alla mano dalla sua parte e si incrocia solo quando la stessa mano dovrebbe correre troppo. `>` (destra) e `<` (sinistra) dopo una nota la fissano. Le mani dei tamburi seguono i battiti (`dhands` in `assets/taiko.js`).

### Più versioni dello stesso brano
Un brano può avere anche una versione facile (`e` le note dell'handpan, una stringa per sezione, `g` le battute dell'odaiko, `le` il livello) e una media (`h`, `hg`, `lh`). Le battute devono essere le stesse del brano intero: così racconto, frasi e accompagnamento combaciano, e in una stanza ognuno può suonare la sua. Nell'app le versioni hanno lo stesso identificativo con `~` (facile) o `~~` (media) in fondo, per esempio `z:cuore~~:H`, e non compaiono negli elenchi. Le versioni dei brani più vecchi sono in `assets/duetti.js`, elenco `PIU`.

### Come finisce un brano
In `assets/finali.js`: `c` calando (rallenta, si abbassa e l'ultima nota resta a suonare; vale per tutti quelli non elencati), `a` allargando, `d` dissolvenza, `n` netto. `fine` aggiunge battute in coda. Il tempo rallenta con la stessa curva per l'handpan, i tamburi, il metronomo, l'audio salvato e tutti i telefoni di una stanza; non rallenta quando si ripete o si studia una frase sola. I ritmi composti in Insieme, Crea (`mio`) non rallentano mai: tengono fino all'ultimo colpo la velocità scelta. Fino alla 3.9.2 rallentavano, quindi nella stanza ogni telefono dice quali finali conosce (`FIN_V` in `rete.js`) e vale il numero più basso.

In `assets/racconti.js` ogni concerto ha il titolo in giapponese (`j`), il significato (`d`) e una riga di racconto per ogni sezione, nell'ordine in cui si suona (`r`): mentre il brano suona intero, la riga giusta compare sotto lo strumento; ` / ` divide una riga in più momenti. `t` è il consiglio per suonarlo, `v` dice che cosa è storia e che cosa è leggenda. I titoli usano il carattere Yuji Boku ridotto ai soli segni necessari: se ne aggiungi di nuovi, va ritagliato di nuovo con `pyftsubset`.

### La velocità nel compositore

La velocità si conta in **battute al minuto**, come un metronomo che batte sull'1: a 120 l'1 torna 120 volte al minuto in ogni tempo, e tra 4/4 e 3/4 cambia solo in quante parti si divide la battuta. Va da 10 a 208 (`VMIN`, `VMAX` in `gruppo.js`).
- I tempi sono in `METRI`: `b` le unità di una battuta, `s` le caselle, `a` quelle che hanno il numero sopra. Un brano salvato tiene sempre `q`, le unità al minuto, quindi suona come il giorno in cui è stato scritto: la velocità mostrata è `q / b` (`velB`). Fino alla 4.0.1 si contavano i numeri e non le battute: 160 di allora in 4/4 si legge 40.
- Il metronomo del compositore (`S.cmm`) batte solo l'1 oppure tutti i numeri, più piano. Quello del lettore batte solo l'1 se la battuta dura un secondo e mezzo o meno (`battI`): lo sa da `bt`, e da `cn` quante unità contare prima di partire (`conta0` in `engine.js`).
- Nella stanza `s.at` è sempre l'inizio del conto più corto, quello delle versioni di prima: chi conta di più comincia prima (`viaS` in `aree.js`) e la musica parte insieme. I brani troppo svelti per i telefoni fermi alla 4.0 viaggiano con un segno che quelli non leggono (`perRete`), così chiedono di aggiornare.
- Un brano svelto portato nella chat diventa uno spartito in cui ogni battuta è un battito (`spartI`).

## Lo shinobue
Lettera `B` nelle parti. Le note vanno dal Do (`B.0`) al Re due ottave sopra (`B.F`), solo quelle della scala dell'handpan in Re minore: stanno in uno shinobue numero 8, in Do, a sette fori.
- **Numeri e dita** (`fue.js`): `numB` dice, per un'altezza e un flauto, il numero da 1 a 7, il soffio (0 largo, 1 stretto, 2 strettissimo) e se un foro va chiuso a metà. `S.shn` è il numero del flauto di chi suona, da 1 a 12: i brani non cambiano, cambiano i numeri scritti sulle note. Con `S.sha` l'app si accorda al flauto (`accB`), ma solo quando l'handpan lo suona lei.
- **Colori**: nei flauti dicono come si soffia, non la mano. Rosso, in basso, le note gravi; blu, in alto, quelle acute. Il punto sotto o sopra il numero dice l'ottava, il mezzo cerchio il foro a metà.
- **Suono** (`vento.js`): un fiato solo per volta. Due note di seguito non si accavallano: si danno il cambio in 12 millesimi di secondo e nello stesso punto dell'onda (`onde`, `punto`), altrimenti si sente grattare. La stessa nota ripetuta resta la stessa voce, con un dito che batte (`ribatti`); una nota lunga ondeggia. In `shinobue.py` il fiato si separa dal suono, si toglie quello che scoppietta e si porta uguale per tutte le note.
- **Volume** (`conFiati` in `taiko.js`): quando c'è un flauto i picchi dei tamburi e del gong si arrotondano per conto loro, e con flauto e tamburi insieme tutto si abbassa un poco. L'ultimo stadio non deve mai distorcere una nota tenuta.
- **Brani** (`flauti.js`): `CONF` i brani, in due con l'handpan, in tre con l'odaiko o con più tamburi e il gong, con `pe` e `ph` le parti in versione facile e media quando cambiano (nei brani con l'odaiko anche la sua); `SOFFI` i primi esercizi; `GONG` la parte del gong per i brani che c'erano già. Il livello scritto accanto a una parte di flauto si calcola (`livB`).

Il gong da solo è la lettera `T`: `D` forte al centro, `d` piano sul bordo. `C` resta il gong con le quattro campane rin.

## La stanza
I telefoni si parlano con messaggi MQTT su server pubblici gratuiti (HiveMQ, EMQX ed Eclipse), senza account. Passano solo il soprannome, lo strumento scelto, il brano (con le sue note, se l'hai composto tu) e gli orari di partenza. L'host manda un orario, non un "via": ogni telefono misura la differenza tra il proprio orologio e quello dell'host e parte da solo.

## La chat con l'AI
In Handpan e in Insieme, sezione Crea. Il telefono chiama direttamente l'API di Claude (`https://api.anthropic.com/v1/messages`) con la chiave di chi usa l'app: non c'è nessun server in mezzo e nel repository non c'è nessuna chiave. L'abbonamento a Claude non paga le richieste fatte da altre app, quindi serve un conto con credito sulla console di Anthropic; l'app lo spiega in tre passi.
- **Con l'abbonamento**: chi ha già Claude può usarlo a mano. Ensō prepara il testo (istruzioni, brano, richiesta), si copia nell'app di Claude e si riporta qui la risposta: `ponteH`, `portaT` e `incollata` in `chat.js`. Da lì in poi è tutto uguale.
- **La chiave** sta da sola nella memoria dell'app (`hp-chiave`). Non entra nella copia di sicurezza, nella stanza o nell'audio salvato. Ad Anthropic arrivano solo le istruzioni, la richiesta e il brano (o le battute) su cui si lavora.
- **Spendere poco**: istruzioni fisse tenute in cache, brani scritti nel modo corto di `spartito.js`, solo il punto da cambiare con due battute intorno, le ultime due battute della conversazione e non tutta. Cambiare la velocità lo fa l'app da sola. In `ai.js`, `PIANI` dice quale modello e quale impegno usare per ogni lavoro (brano nuovo, tutto il brano, un punto) ai tre livelli di spesa; `CLA` ha nomi e prezzi. Se un modello va in pensione l'app cerca da sola quello nuovo della stessa famiglia. Ogni mese c'è un limite di spesa, che si cambia in Profilo, Chat con l'AI.
- **Conversazioni** (`hp-c`): le ultime dodici, con tutte le versioni del brano.

### Lo spartito corto
Una battuta è fatta di gruppi separati da spazi, uno per battito; i segni di un gruppo lo dividono in parti uguali. `D a d f` sono quattro note da un battito, `Da df` ottavi, `D-a-` due ottavi scritti come sedicesimi, `Daf` una terzina, `-` niente di nuovo, `'` piano, `[Da]` due note insieme, `|` una battuta nuova. Una riga più corta della sua sezione si ripete.
- `H` handpan (`D` ding, `a b c d e f g A C`, `x` tak), `B` shinobue (`c d e f g a b`, un'ottava sopra `C D E F G A B`, poi `X Y`, `.` respiro), `F` shakuhachi (`d e f g a b c` e un'ottava sopra `D E F G A`, `.` respiro), `T` gong (`D`, `d` piano), `C` gong e campane (`G` gong, `D F A C`; minuscole piano), `G N O S` tamburi (`D d K k`).
- Un brano: `titolo:`, `significato:`, `metro:`, `tempo:`, le sezioni `[A Nome | mp>f]` con le righe degli strumenti, `forma: A B A C`, `finale:` rallenta, sfuma, risuona o netto.
- Un cambio: `[B]` con le righe nuove vale ogni volta che la sezione torna, `@9-12` solo per quelle battute.

Quello che arriva dall'AI si controlla sempre: segni sconosciuti, battute troppo corte o troppo lunghe e note impossibili si aggiustano (`battS`), un brano troppo veloce per due mani si rallenta (`limita`), una risposta interrotta vale fin dove è completa. Un brano salvato dalla chat ha `v: 2` e le sezioni in `Z`; quelli per handpan solo diventano brani normali dell'area Handpan. `daBrano` fa il contrario: porta nello spartito corto qualunque brano dell'app.
