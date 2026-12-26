package it.carmen.handpan;

import android.app.Activity;
import android.graphics.Bitmap;
import android.os.Handler;
import android.os.Looper;
import android.view.PixelCopy;

/** Guarda se lo schermo dell'app è tutto di un solo colore scuro, cioè vuoto. Da usare solo da Android 8. */
final class Schermo {
    static void guarda(Activity a, final Risveglio.Occhio o) {
        try {
            final Bitmap b = Bitmap.createBitmap(120, 240, Bitmap.Config.ARGB_8888);
            PixelCopy.request(a.getWindow(), b, new PixelCopy.OnPixelCopyFinishedListener() {
                @Override public void onPixelCopyFinished(int esito) {
                    boolean v = false;
                    if (esito == 0) {
                        int w = b.getWidth(), h = b.getHeight(), y0 = h * 8 / 100, n = h * 88 / 100;
                        int[] p = new int[w * n];
                        b.getPixels(p, 0, w, 0, y0, w, n);
                        v = vuoto(p);
                    }
                    b.recycle();
                    o.visto(v);
                }
            }, new Handler(Looper.getMainLooper()));
        } catch (Throwable e) {
            o.visto(false);
        }
    }

    static boolean vuoto(int[] p) {
        int r = p[0] >> 16 & 255, g = p[0] >> 8 & 255, b = p[0] & 255;
        if (Math.max(r, Math.max(g, b)) > 45) return false;
        for (int c : p) if (Math.abs((c >> 16 & 255) - r) > 5 || Math.abs((c >> 8 & 255) - g) > 5 || Math.abs((c & 255) - b) > 5) return false;
        return true;
    }
}
