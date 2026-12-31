package it.carmen.handpan;

import android.app.Activity;
import android.content.Context;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Stampa uno spartito già pronto in PDF. La stampante, i fogli e le copie si scelgono nella finestra di Android. */
final class Stampa extends PrintDocumentAdapter {
    private final File file;
    private final String nome;

    private Stampa(File file, String nome) { this.file = file; this.nome = nome; }

    static void apri(Activity a, File file, String nome) {
        PrintManager m = (PrintManager) a.getSystemService(Context.PRINT_SERVICE);
        if (m == null) throw new IllegalStateException("stampa non disponibile");
        m.print(nome, new Stampa(file, nome), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
    }

    @Override public void onLayout(PrintAttributes prima, PrintAttributes ora, CancellationSignal via, LayoutResultCallback r, Bundle altro) {
        if (via != null && via.isCanceled()) { r.onLayoutCancelled(); return; }
        r.onLayoutFinished(new PrintDocumentInfo.Builder(nome + ".pdf").setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).setPageCount(PrintDocumentInfo.PAGE_COUNT_UNKNOWN).build(), !ora.equals(prima));
    }

    @Override public void onWrite(PageRange[] pagine, ParcelFileDescriptor dove, CancellationSignal via, WriteResultCallback r) {
        try {
            InputStream i = new FileInputStream(file);
            try {
                OutputStream o = new FileOutputStream(dove.getFileDescriptor());
                byte[] b = new byte[16384];
                for (int n; (n = i.read(b)) > 0; ) {
                    if (via != null && via.isCanceled()) { r.onWriteCancelled(); return; }
                    o.write(b, 0, n);
                }
                o.flush();
            } finally { i.close(); }
            r.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES});
        } catch (IOException e) { r.onWriteFailed(e.getMessage()); }
    }
}
