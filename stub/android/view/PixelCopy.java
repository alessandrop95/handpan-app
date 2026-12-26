package android.view;
/** Solo per compilare: la classe vera è in Android 8 e successivi. Non finisce nell'APK. */
public final class PixelCopy {
    public interface OnPixelCopyFinishedListener { void onPixelCopyFinished(int copyResult); }
    public static void request(Window source, android.graphics.Bitmap dest, OnPixelCopyFinishedListener l, android.os.Handler h) { throw new RuntimeException(); }
}
