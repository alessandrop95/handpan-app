package it.carmen.handpan;

import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.drawable.Drawable;

/** Sta dietro la pagina e si vede solo dove la pagina lascia posto alle barre di Android: un colore per quella in alto, uno per il resto. */
final class Fondo extends Drawable {
    static final int COLORE = Color.rgb(20, 25, 28);
    private final Paint pennello = new Paint();
    private int sopra = COLORE, sotto = COLORE, alto;

    void colori(int a, int b) {
        sopra = a;
        sotto = b;
        invalidateSelf();
    }

    /** Altezza della barra in alto, in pixel. */
    void alto(int px) {
        alto = px;
        invalidateSelf();
    }

    @Override public void draw(Canvas c) {
        Rect r = getBounds();
        pennello.setColor(sotto);
        c.drawRect(r.left, r.top + alto, r.right, r.bottom, pennello);
        pennello.setColor(sopra);
        c.drawRect(r.left, r.top, r.right, r.top + alto, pennello);
    }

    @Override public void setAlpha(int a) { }
    @Override public void setColorFilter(ColorFilter f) { }
    @Override public int getOpacity() { return PixelFormat.OPAQUE; }
}
