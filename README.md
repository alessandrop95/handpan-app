# Handpan

App Android per imparare a suonare l'handpan in Re minore e il taiko, da soli o in gruppo. Tre aree: Handpan (percorso, 90 brani ed esercizi, accordi, composizione, accordatore), Taiko (nagado, shime, okedo e odaiko: percorso, voce, esercizi, brani per uno o più tamburi), Insieme (brani per handpan e tamburi, anche con più telefoni nella stessa stanza).

## Installare
Apri `handpan.apk` dal telefono e conferma. Gli aggiornamenti successivi si installano dall'app: Profilo, Aggiornamenti.

## Come è fatta
- `assets/` schermate e motore musicale (`songs.js` brani e percorso dell'handpan, `tamburi.js` ritmi, brani e percorso del taiko, `taiko.js` suono, disegno e ascolto dei tamburi, `colpi.js` dove sta ogni colpo nei file audio, `rete.js` la stanza, `aree.js` schermate di Taiko e Insieme, `ear.js` riconoscimento delle note dal microfono, `engine.js` suono e lettore, `app.js` schermate, `style.css` aspetto)
- `java/` parte Android: microfono, tasto indietro, salvataggio file, aggiornamenti, uscita audio (altoparlante o cuffie)
- `res/`, `AndroidManifest.xml` icona, tema, permessi
- `icona.py` ridisegna l'icona, `compila.sh` crea l'APK firmato

## Pubblicare una nuova versione
1. `KEY=handpan.jks PASS=password.txt ./compila.sh 2 1.1` (il primo numero deve sempre crescere)
2. In `aggiornamento.json` aggiorna `code`, `name`, `notes` e `sha256` dell'APK
3. Carica `handpan.apk` e `aggiornamento.json` sul ramo `main`

La chiave di firma non è nel repository. Senza la stessa chiave Android rifiuta l'aggiornamento.
- `java/.../Risveglio.java` e `Schermo.java` controllano che la pagina si veda quando l'app torna in primo piano; `stub/` serve solo a compilare
- `acciaio.py` calcola le immagini dell'handpan (`assets/pan-8.webp` e `pan-9.webp`, il numero è quello delle note nel cerchio)
- `tamburi.py` calcola le immagini dei quattro tamburi
- `suoni.py` ricrea i suoni dei tamburi (`assets/nagado.ogg`, `shime.ogg`, `okedo.ogg`, `odaiko.ogg` e la mappa `colpi.js`) da registrazioni libere di taiko veri

## Suoni dei tamburi
I colpi sono registrazioni di taiko veri con licenza Creative Commons: autori, modifiche e licenze sono in `assets/licenza-suoni.txt` e nell'app, in Profilo, Crediti. I quattro file audio sono CC BY-SA 4.0; questa licenza riguarda i file audio, non il codice.
Per usare i tuoi tamburi basta sostituire i colpi in `suoni.py` e rilanciarlo.

## La stanza
I telefoni si parlano con messaggi MQTT su server pubblici gratuiti (HiveMQ, EMQX ed Eclipse), senza account. Passano solo il soprannome, lo strumento scelto, il brano e gli orari di partenza. L'host manda un orario, non un "via": ogni telefono misura la differenza tra il proprio orologio e quello dell'host e parte da solo.
