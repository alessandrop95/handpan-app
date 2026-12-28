package it.carmen.handpan;

import android.app.Activity;
import android.graphics.Insets;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;

/** Da Android 15 un'app occupa tutto lo schermo, anche dietro le barre di sistema, la fotocamera e la tastiera: qui si lascia libero quello spazio. */
final class Bordi {
    static void prepara(Activity a, View casa, final Fondo fondo) {
        a.getWindow().setNavigationBarContrastEnforced(false);
        casa.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets w) {
                Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                fondo.alto(i.top);
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
        });
    }

    /** chiaro: lo sfondo sotto le icone è chiaro, quindi le icone devono essere scure. */
    static void barre(Activity a, boolean sopraChiaro, boolean sottoChiaro, boolean nascoste) {
        WindowInsetsController c = a.getWindow().getInsetsController();
        if (c == null) return;
        int s = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS, n = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        c.setSystemBarsAppearance((sopraChiaro ? s : 0) | (sottoChiaro ? n : 0), s | n);
        if (nascoste) {
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else {
            c.show(WindowInsets.Type.systemBars());
        }
    }
}
