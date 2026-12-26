# Handpan

App Android per imparare a suonare l'handpan in Re minore: percorso a tappe, 90 brani ed esercizi, accordi, improvvisazione, composizione, accordatore.

## Installare
Apri `handpan.apk` dal telefono e conferma. Gli aggiornamenti successivi si installano dall'app: Profilo, Aggiornamenti.

## Come è fatta
- `assets/` schermate e motore musicale (`songs.js` brani e percorso, `ear.js` riconoscimento delle note dal microfono, `engine.js` suono e lettore, `app.js` schermate, `style.css` aspetto)
- `java/` parte Android: microfono, tasto indietro, salvataggio file, aggiornamenti
- `res/`, `AndroidManifest.xml` icona, tema, permessi
- `icona.py` ridisegna l'icona, `compila.sh` crea l'APK firmato

## Pubblicare una nuova versione
1. `KEY=handpan.jks PASS=password.txt ./compila.sh 2 1.1` (il primo numero deve sempre crescere)
2. In `aggiornamento.json` aggiorna `code`, `name`, `notes` e `sha256` dell'APK
3. Carica `handpan.apk` e `aggiornamento.json` sul ramo `main`

La chiave di firma non è nel repository. Senza la stessa chiave Android rifiuta l'aggiornamento.
- `java/.../Risveglio.java` e `Schermo.java` controllano che la pagina si veda quando l'app torna in primo piano; `stub/` serve solo a compilare
- `acciaio.py` calcola le immagini dell'handpan (`assets/pan-8.webp` e `pan-9.webp`, il numero è quello delle note nel cerchio)
