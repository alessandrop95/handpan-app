package it.carmen.handpan;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/**
 * Fa leggere il file che si sta mandando (audio, spartito o video di un brano) all'app scelta nel pannello di condivisione, e nient'altro:
 * solo la cartella "mandati", solo in lettura, solo a chi riceve il permesso da Android per quel file.
 */
public final class Porta extends ContentProvider {
    static final String CHI = "it.carmen.handpan.mandati";

    static File cartella(Context c) { return new File(c.getCacheDir(), "mandati"); }

    static Uri indirizzo(File f) { return new Uri.Builder().scheme("content").authority(CHI).appendPath(f.getName()).build(); }

    /** Un nome che va bene per ogni app: niente barre, niente segni che altrove hanno un significato. */
    static String nome(String n) {
        String s = n == null ? "" : n.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", " ").replaceAll("\\s+", " ").trim();
        while (s.startsWith(".")) s = s.substring(1);
        return s.isEmpty() ? "Enso.mp3" : s.length() > 90 ? s.substring(s.length() - 90) : s;
    }

    private File file(Uri u) throws FileNotFoundException {
        String n = u.getPathSegments().size() == 1 ? u.getLastPathSegment() : null;
        if (n == null || !n.equals(nome(n))) throw new FileNotFoundException();
        File f = new File(cartella(getContext()), n);
        if (!f.isFile()) throw new FileNotFoundException(n);
        return f;
    }

    @Override public boolean onCreate() { return true; }

    @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
        if (!"r".equals(modo)) throw new FileNotFoundException("sola lettura");
        return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public String getType(Uri u) {
        String n = String.valueOf(u.getLastPathSegment());
        return n.endsWith(".mp3") ? "audio/mpeg" : n.endsWith(".pdf") ? "application/pdf" : n.endsWith(".mp4") ? "video/mp4" : "application/octet-stream";
    }

    /** Nome e peso: li chiedono le app di messaggi prima di aprire il file. */
    @Override public Cursor query(Uri u, String[] colonne, String s, String[] a, String o) {
        String[] c = colonne != null ? colonne : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor m = new MatrixCursor(c, 1);
        try {
            File f = file(u);
            Object[] r = new Object[c.length];
            for (int i = 0; i < c.length; i++) r[i] = OpenableColumns.DISPLAY_NAME.equals(c[i]) ? f.getName() : OpenableColumns.SIZE.equals(c[i]) ? (Object) f.length() : null;
            m.addRow(r);
        } catch (FileNotFoundException ignored) { }
        return m;
    }

    @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
}
