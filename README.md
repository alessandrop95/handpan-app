# Ensō

App per imparare a suonare l'handpan in Re minore e il taiko, da soli o in gruppo, su iPhone, Android e computer. *Ensō* (円相) è il cerchio che i maestri zen dipingono in un solo gesto; scritto 演奏 si pronuncia allo stesso modo e vuol dire suonare uno strumento. Fino alla 2.2 l'app si chiamava Handpan: pacchetto Android, nome dell'APK e indirizzo degli aggiornamenti sono rimasti gli stessi, così chi l'ha già installata si aggiorna senza perdere niente. Quattro aree: Handpan (percorso, 90 brani ed esercizi, accordi, composizione, accordatore), Taiko (nagado, shime, okedo e odaiko: percorso, voce, esercizi, brani per uno o più tamburi, concerti), Insieme (concerti e canzoni per handpan e tamburi, anche con più telefoni nella stessa stanza), Allenamento (gli strumenti che vuoi, a tutto schermo, da suonare liberamente con metronomo, basi e registrazioni).

## Installare
- **iPhone, iPad, Android, computer:** apri https://alessandrop95.github.io/handpan-app/ e aggiungila alla schermata Home. Funziona anche senza internet e si aggiorna da sola quando la riapri.
- **Android con l'APK:** apri `handpan.apk` dal telefono e conferma. Gli aggiornamenti successivi arrivano dentro l'app, senza installare altro: Profilo, Aggiornamenti.

## Come è fatta
- `assets/` schermate e motore musicale (`songs.js` brani e percorso dell'handpan, `tamburi.js` ritmi, brani e percorso del taiko, `concerti.js` i brani lunghi scritti per esteso, `soli.js` quelli per handpan solo, `samurai.js` le storie di samurai, `facili.js` le versioni facili e medie dei brani per handpan solo, `duetti.js` i brani per handpan e odaiko in versione facile e media, `finali.js` come si chiude ogni brano, `racconti.js` nomi giapponesi e storie dei concerti, `taiko.js` suono, disegno e ascolto dei tamburi, `colpi.js` dove sta ogni colpo nei file audio, `rete.js` la stanza, `aree.js` cambio di area, schermate del taiko e della stanza, `gruppo.js` esercizi di gruppo, percorso di Insieme, brani composti nell'app e ritmi inventati, `insieme.js` le schermate di Insieme, `palco.js` la modalità Allenamento, `segni.js` la pagina Note e segni e l'esempio che scorre, `condividi.js` link e codice QR, `ear.js` riconoscimento delle note dal microfono, `engine.js` suono e lettore, `app.js` schermate, `style.css` aspetto)
- `java/` parte Android: microfono, tasto indietro, salvataggio file, uscita audio (altoparlante o cuffie), barre dello schermo (`Bordi.java`, `Fondo.java`) e schermate nuove (`Contenuti.java`)
- `res/`, `AndroidManifest.xml` icona, tema, permessi
- `web/` versione per il browser, fatta con gli stessi `assets/`: `ponte.js` prende il posto del guscio Android, `sw.js` la fa funzionare senza internet, `installa.js` spiega come metterla sulla schermata Home, `sito.py` costruisce il sito
- `lettere.py` trasforma in tracciati i nomi delle note disegnati sull'handpan (`assets/lettere.js`)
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
- `tamburi.py` calcola le immagini dei quattro tamburi
- `suoni.py` ricrea i suoni dei tamburi (`assets/nagado.ogg`, `shime.ogg`, `okedo.ogg`, `odaiko.ogg` e la mappa `colpi.js`) da registrazioni libere di taiko veri

## Suoni dei tamburi
I colpi sono registrazioni di taiko veri con licenza Creative Commons: autori, modifiche e licenze sono in `assets/licenza-suoni.txt` e nell'app, in Profilo, Crediti. I quattro file audio sono CC BY-SA 4.0; questa licenza riguarda i file audio, non il codice.
Per usare i tuoi tamburi basta sostituire i colpi in `suoni.py` e rilanciarlo.

## Aggiungere una base all'Allenamento
In `assets/palco.js`, elenco `BASI`: `q` battiti al minuto, `b` quarti per battuta, `s` passi per quarto, `ck` dove batte il metronomo, `v` volume. Ogni strumento ha una stringa con le battute separate da `|` e una lettera per passo: `D` centro, `d` centro leggero, `K` bordo, `k` bordo leggero, `-` silenzio; per l'handpan (`H`, e `L` per una seconda voce) le lettere delle note.

## Insieme: esercizi, percorso, brani composti
Tutto in `assets/gruppo.js`. Gli esercizi e i brani composti nell'app diventano brani come gli altri: passano da `songOf` e `insOf` (`tamburi.js`), quindi si aprono nel lettore, si dividono in frasi e i brani si suonano anche nella stanza.
- Esercizi: `TIENI` («Tieni il ritmo»: `io` è il ritmo da tenere per ogni strumento, `va` e `vb` quello che fanno gli altri prima e dopo il cambio), `ENTRA` («Entrate»: `g` quante battute di silenzio prima di ogni entrata, `co` se si vede il conto) e `JAMT` (basi con i tamburi per improvvisare: `jam` gli accordi, uno per battuta). Il nome dice tutto: `er2N` è il secondo livello di «Tieni il ritmo» per il nagado, `ee` le Entrate, `ej` le basi.
- Percorso: `IPATH`. Ogni prova è `[brano o esercizio, tamburo, velocità]` e vale per chi suona l'handpan e per chi suona i tamburi, con progressi separati.
- Brani composti: `{n titolo, m tempo, q unità al minuto, p strumenti, B battute, r quante volte si ripete}`. Una battuta ha una riga per strumento: lettere per i tamburi (`D-dd----`), una lista per l'handpan. Stanno in `hp-g`, nella memoria dell'app, e nella copia di sicurezza. Nella stanza il brano viaggia con lo stato dell'host e ogni telefono lo controlla lettera per lettera prima di usarlo (`pulisci`).
- Ritmi inventati: `inventa` sceglie per ogni strumento cellule di due o tre ottavi dall'elenco `CELL`, dalla più rada alla più fitta, e le ripete come in un brano (a b a c).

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
In `assets/finali.js`: `c` calando (rallenta, si abbassa e l'ultima nota resta a suonare; vale per tutti quelli non elencati), `a` allargando, `d` dissolvenza, `n` netto. `fine` aggiunge battute in coda. Il tempo rallenta con la stessa curva per l'handpan, i tamburi, il metronomo, l'audio salvato e tutti i telefoni di una stanza; non rallenta quando si ripete o si studia una frase sola.

In `assets/racconti.js` ogni concerto ha il titolo in giapponese (`j`), il significato (`d`) e una riga di racconto per ogni sezione, nell'ordine in cui si suona (`r`): mentre il brano suona intero, la riga giusta compare sotto lo strumento; ` / ` divide una riga in più momenti. `t` è il consiglio per suonarlo, `v` dice che cosa è storia e che cosa è leggenda. I titoli usano il carattere Yuji Boku ridotto ai soli segni necessari: se ne aggiungi di nuovi, va ritagliato di nuovo con `pyftsubset`.

## La stanza
I telefoni si parlano con messaggi MQTT su server pubblici gratuiti (HiveMQ, EMQX ed Eclipse), senza account. Passano solo il soprannome, lo strumento scelto, il brano (con le sue note, se l'hai composto tu) e gli orari di partenza. L'host manda un orario, non un "via": ogni telefono misura la differenza tra il proprio orologio e quello dell'host e parte da solo.
