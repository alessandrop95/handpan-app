package it.carmen.handpan;

import android.app.Activity;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

/** Da Android 13 il gesto e il tasto "indietro" arrivano così; con le versioni più nuove onBackPressed da solo non basta. */
final class Indietro {
    static void ascolta(final Activity a) {
        a.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, new OnBackInvokedCallback() {
            @Override public void onBackInvoked() { a.onBackPressed(); }
        });
    }
}
