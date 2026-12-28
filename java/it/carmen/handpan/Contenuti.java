package it.carmen.handpan;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Properties;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Le schermate dell'app (gli stessi file di assets/: pagine, brani, suoni, immagini) si aggiornano da qui, senza installare niente.
 * Il pacchetto è un archivio di file per la pagina: non contiene programmi per Android e vale solo se è firmato con la chiave dell'app.
 * Una versione nuova resta in prova finché la pagina non dice di essere partita: se non ci riesce, si torna a quella di prima.
 * Solo java.*: così si prova anche senza un telefono.
 */
final class Contenuti {
    static final int PROVE = 3, MASSIMO = 64 << 20, FILE = 500;

    private final File base;
    private final int apk;
    private final String apkNome;
    private final byte[] chiave;
    private volatile File cartella; // null: si usano i file dentro l'app
    private volatile int code;
    private volatile String nome;
    private volatile boolean prova;

    /** apk e apkNome: la versione dei file dentro l'app. chiave: la parte pubblica di quella che firma l'APK. */
    Contenuti(File base, int apk, String apkNome, byte[] chiave) {
        this.base = base;
        this.apk = apk;
        this.apkNome = apkNome;
        this.chiave = chiave;
        code = apk;
        nome = apkNome;
    }

    int code() { return code; }
    String nome() { return nome; }
    boolean inProva() { return prova; }

    /** Ogni volta che si apre la pagina: decide da dove prendere i file. */
    synchronized void scegli() {
        Properties s = leggi();
        int c = numero(s, "code"), p = numero(s, "prima"), prove = numero(s, "prove");
        if (c > apk && prove <= PROVE && intera(c)) {
            if (prove > 0) {
                s.setProperty("prove", String.valueOf(prove + 1));
                scrivi(s);
            }
            usa(c, s.getProperty("nome", ""), prove > 0);
        } else if (p > apk && intera(p)) {
            Properties n = new Properties();
            n.setProperty("code", String.valueOf(p));
            n.setProperty("nome", s.getProperty("primaNome", ""));
            scrivi(n);
            usa(p, n.getProperty("nome"), false);
            pulisci(p);
        } else {
            usa(0, apkNome, false);
            if (base.exists()) cancella(base);
        }
    }

    private void usa(int c, String n, boolean inProva) {
        cartella = c > 0 ? new File(base, String.valueOf(c)) : null;
        code = c > 0 ? c : apk;
        nome = n;
        prova = inProva;
    }

    /** La pagina è partita: la versione in prova diventa quella buona e le altre si buttano. */
    synchronized void buona() {
        if (!prova) return;
        Properties s = new Properties();
        s.setProperty("code", String.valueOf(code));
        s.setProperty("nome", nome);
        if (!scrivi(s)) return;
        prova = false;
        pulisci(code);
    }

    /** La versione in prova non parte: dalla prossima apertura si torna a quella di prima. */
    synchronized void scarta() {
        if (!prova) return;
        Properties s = leggi();
        s.setProperty("prove", String.valueOf(PROVE + 1));
        scrivi(s);
    }

    /** Un file della versione aggiornata, o null se si usano quelli dentro l'app. */
    InputStream apri(String p) throws IOException {
        File c = cartella;
        if (c == null) return null;
        if (!pulito(p)) throw new FileNotFoundException(p);
        return new FileInputStream(new File(c, p));
    }

    /** Controlla un pacchetto scaricato e lo mette da parte: vale dalla prossima apertura della pagina. */
    void installa(File pacco, int c, String n, String sha, byte[] firma) throws IOException {
        if (c <= code) throw new IOException("versione non più recente");
        if (!impronta(pacco).equalsIgnoreCase(sha)) throw new IOException("file non integro");
        if (!firmato(c, n, sha, firma)) throw new IOException("firma non valida");
        File t = new File(base, "nuova"), d = new File(base, String.valueOf(c));
        cancella(t);
        if (!t.mkdirs()) throw new IOException("spazio non disponibile");
        try {
            estrai(pacco, t);
            if (!new File(t, "index.html").isFile()) throw new IOException("pacchetto incompleto");
            synchronized (this) {
                cancella(d);
                if (!t.renameTo(d)) throw new IOException("spazio non disponibile");
                Properties s = new Properties();
                s.setProperty("code", String.valueOf(c));
                s.setProperty("nome", n);
                s.setProperty("prove", "1");
                if (cartella != null) {
                    s.setProperty("prima", String.valueOf(code));
                    s.setProperty("primaNome", nome);
                }
                if (!scrivi(s)) throw new IOException("spazio non disponibile");
            }
        } finally {
            cancella(t);
        }
    }

    /** La firma lega insieme numero, nome e impronta: un pacchetto vecchio non può passare per nuovo. */
    static String messaggio(int c, String n, String sha) { return "enso\n" + c + "\n" + n + "\n" + sha.toLowerCase(java.util.Locale.ROOT); }

    boolean firmato(int c, String n, String sha, byte[] firma) {
        try {
            PublicKey k = KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(chiave));
            Signature v = Signature.getInstance("SHA256withRSA");
            v.initVerify(k);
            v.update(messaggio(c, n, sha).getBytes("UTF-8"));
            return v.verify(firma);
        } catch (Exception e) {
            return false;
        }
    }

    static String impronta(File f) throws IOException {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            InputStream in = new FileInputStream(f);
            try {
                byte[] b = new byte[32768];
                int n;
                while ((n = in.read(b)) > 0) md.update(b, 0, n);
            } finally { in.close(); }
            StringBuilder o = new StringBuilder();
            for (byte x : md.digest()) o.append(Character.forDigit(x >> 4 & 15, 16)).append(Character.forDigit(x & 15, 16));
            return o.toString();
        } catch (GeneralSecurityException e) { throw new IOException(e); }
    }

    /** Solo file semplici, senza cartelle: niente può finire fuori dalla cartella della versione. */
    static boolean pulito(String p) { return p != null && p.length() <= 100 && p.matches("[A-Za-z0-9_-][A-Za-z0-9._-]*") && !p.contains(".."); }

    private static void estrai(File pacco, File in) throws IOException {
        ZipInputStream z = new ZipInputStream(new BufferedInputStream(new FileInputStream(pacco)));
        try {
            byte[] b = new byte[32768];
            long tutto = 0;
            int quanti = 0;
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                if (e.isDirectory() || !pulito(e.getName()) || ++quanti > FILE) throw new IOException("pacchetto non valido");
                OutputStream o = new FileOutputStream(new File(in, e.getName()));
                try {
                    int n;
                    while ((n = z.read(b)) > 0) {
                        if ((tutto += n) > MASSIMO) throw new IOException("pacchetto troppo grande");
                        o.write(b, 0, n);
                    }
                } finally { o.close(); }
            }
        } finally { z.close(); }
    }

    private boolean intera(int c) { return new File(new File(base, String.valueOf(c)), "index.html").isFile(); }

    private void pulisci(int tieni) {
        File[] l = base.listFiles();
        if (l != null) for (File f : l) if (f.isDirectory() && !f.getName().equals(String.valueOf(tieni)) && !f.getName().equals("nuova")) cancella(f);
    }

    private Properties leggi() {
        Properties p = new Properties();
        try {
            InputStream in = new FileInputStream(new File(base, "stato"));
            try { p.load(in); } finally { in.close(); }
        } catch (IOException e) {
            p.clear();
        } catch (IllegalArgumentException e) {
            p.clear();
        }
        return p;
    }

    /** Prima un file a parte, poi lo scambio: se il telefono si spegne a metà resta quello di prima. */
    private boolean scrivi(Properties p) {
        File t = new File(base, "stato.tmp");
        try {
            if (!base.isDirectory() && !base.mkdirs()) return false;
            FileOutputStream o = new FileOutputStream(t);
            try {
                p.store(o, null);
                o.getFD().sync();
            } finally { o.close(); }
            return t.renameTo(new File(base, "stato"));
        } catch (IOException e) { return false; }
    }

    private static int numero(Properties p, String k) {
        try { return Integer.parseInt(p.getProperty(k, "0")); } catch (NumberFormatException e) { return 0; }
    }

    static void cancella(File f) {
        File[] l = f.listFiles();
        if (l != null) for (File x : l) cancella(x);
        f.delete();
    }
}
