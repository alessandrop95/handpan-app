package it.carmen.handpan;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.text.DateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import org.json.JSONObject;

/** Contenitore dell'app: schermate in assets/, qui microfono, tasto indietro, file e aggiornamenti. */
public class MainActivity extends Activity {
    /** Descrive l'ultima versione: {code, name, url, sha256, notes[]}. */
    static final String UPDATES = "https://raw.githubusercontent.com/alessandrop95/handpan-app/main/aggiornamento.json";
    static final String HOME = "https://appassets.androidplatform.net/";
    static final int IMMERSA = View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
    int barre;
    boolean immersa;
    static final int REQ_MIC = 1, REQ_SAVE = 2, REQ_OPEN = 3, REQ_SOURCES = 4;

    private WebView web;
    private PermissionRequest micRequest;
    private volatile boolean busy;

    private FrameLayout casa;
    private boolean visibile, spenta, fermata;
    private final Handler dopo = new Handler(Looper.getMainLooper());
    private final Risveglio risveglio = new Risveglio(new Risveglio.Casa() {
        @Override public void chiama() { if (web != null) web.evaluateJavascript("window.awake&&awake()", null); }
        @Override public void guarda(Risveglio.Occhio o) {
            if (Build.VERSION.SDK_INT >= 26) Schermo.guarda(MainActivity.this, o); else o.visto(false);
        }
        @Override public void ridisegna() {
            if (web == null) return;
            casa.removeView(web);
            casa.addView(web, pieno());
            web.requestFocus();
            web.invalidate();
        }
        @Override public void ricrea(String motivo) { apri(motivo); }
        @Override public void fra(long ms, Runnable r) { dopo.postDelayed(r, ms); }
    });

    /** Cuffie, Bluetooth o cavo: i tamburi suonano interi. Dall'altoparlante del telefono i bassi non escono e la pagina li regola da sola. */
    private final AudioDeviceCallback uscite = new AudioDeviceCallback() {
        @Override public void onAudioDevicesAdded(AudioDeviceInfo[] d) { send("uscita", "{\"fuori\":" + fuori() + "}"); }
        @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] d) { send("uscita", "{\"fuori\":" + fuori() + "}"); }
    };

    boolean fuori() {
        try {
            for (AudioDeviceInfo d : ((AudioManager) getSystemService(AUDIO_SERVICE)).getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
                switch (d.getType()) {
                    case 3: case 4: case 5: case 6: // cuffie e linea con filo
                    case 8: case 26: case 27: case 30: // Bluetooth per la musica
                    case 9: case 10: case 11: case 12: case 13: case 19: case 22: case 23: // HDMI, USB, base, apparecchi acustici
                        return true;
                    default:
                }
            }
        } catch (RuntimeException ignored) { }
        return false;
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        try { ((AudioManager) getSystemService(AUDIO_SERVICE)).registerAudioDeviceCallback(uscite, dopo); } catch (RuntimeException ignored) { }
        casa = new FrameLayout(this);
        casa.setBackgroundColor(Color.rgb(20, 25, 28));
        setContentView(casa);
        apri(state != null ? "" : null);
    }

    static FrameLayout.LayoutParams pieno() {
        return new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT);
    }

    /** Crea la pagina. Con un motivo (anche vuoto) riparte da dove l'utente era rimasto. */
    void apri(String motivo) {
        if (motivo != null && motivo.length() > 0) {
            getSharedPreferences("app", 0).edit().putString("diario", DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT, Locale.ITALY).format(new Date()) + ", " + motivo).apply();
        }
        chiudi();
        micRequest = null;
        spenta = false;
        immersa = false;
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(20, 25, 28));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(true);
        web.setLongClickable(true);
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override public boolean onLongClick(View v) {
                WebView.HitTestResult h = ((WebView) v).getHitTestResult();
                return h == null || h.getType() != WebView.HitTestResult.EDIT_TEXT_TYPE;
            }
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(Math.min(125, Math.round(getResources().getConfiguration().fontScale * 100)));
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        casa.addView(web, pieno());
        web.requestFocus();
        web.loadUrl(HOME + "index.html" + (motivo != null ? "#ritorno" : ""));
    }

    void chiudi() {
        if (web == null) return;
        WebView v = web;
        web = null;
        casa.removeView(v);
        try { v.destroy(); } catch (RuntimeException ignored) { }
    }

    @Override public void onBackPressed() {
        if (web == null) { moveTaskToBack(true); return; }
        web.evaluateJavascript("window.onBack?onBack():false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) {
                if (!"true".equals(v)) moveTaskToBack(true);
            }
        });
    }

    // La pagina si addormenta da sola quando non si vede (visibilitychange in app.js): qui si controlla solo il risveglio.
    @Override protected void onStop() {
        super.onStop();
        visibile = false;
        fermata = true;
        risveglio.ferma();
    }

    @Override protected void onStart() {
        super.onStart();
        visibile = true;
        if (spenta || web == null) apri("motore chiuso da Android");
        else if (fermata) risveglio.parti();
        fermata = false;
    }

    @Override public void onWindowFocusChanged(boolean si) {
        super.onWindowFocusChanged(si);
        if (si && immersa) getWindow().getDecorView().setSystemUiVisibility(barre | IMMERSA);
    }

    @Override protected void onDestroy() {
        risveglio.ferma();
        try { ((AudioManager) getSystemService(AUDIO_SERVICE)).unregisterAudioDeviceCallback(uscite); } catch (RuntimeException ignored) { }
        dopo.removeCallbacksAndMessages(null);
        chiudi();
        super.onDestroy();
    }

    @Override public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        send("theme", "{\"dark\":" + dark(c) + "}");
    }

    static boolean dark(Configuration c) {
        return (c.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    /** Avvisa le schermate di un evento. */
    void send(final String kind, final String json) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (!isDestroyed() && web != null) web.evaluateJavascript("window.onNative&&onNative(" + JSONObject.quote(kind) + "," + json + ")", null);
            }
        });
    }

    void fail(String msg) {
        send("fail", "{\"msg\":" + JSONObject.quote(msg) + "}");
    }

    // ---- schermate servite dagli assets, su un indirizzo https interno (serve per usare il microfono)
    class Client extends WebViewClient {
        /** Android ha chiuso il motore della pagina (poca memoria o errore): senza questo resta lo schermo nero. Chiamato da Android 8. */
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (v != web) return true;
            if (visibile) {
                dopo.post(new Runnable() {
                    @Override public void run() { if (!isDestroyed()) apri("motore chiuso"); }
                });
            } else {
                spenta = true;
            }
            return true;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!"appassets.androidplatform.net".equals(u.getHost())) return null;
            String p = u.getPath() == null ? "" : u.getPath().replaceFirst("^/+", "");
            if (p.isEmpty()) p = "index.html";
            try {
                return new WebResourceResponse(mime(p), p.endsWith(".woff2") || p.endsWith(".webp") || p.endsWith(".ogg") ? null : "utf-8", getAssets().open(p));
            } catch (IOException e) {
                WebResourceResponse no = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
                no.setStatusCodeAndReasonPhrase(404, "Not Found");
                return no;
            }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
            if (url.startsWith(HOME)) return false;
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Exception ignored) { }
            return true;
        }

        private String mime(String p) {
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js")) return "text/javascript";
            if (p.endsWith(".css")) return "text/css";
            if (p.endsWith(".woff2")) return "font/woff2";
            if (p.endsWith(".webp")) return "image/webp";
            if (p.endsWith(".ogg")) return "audio/ogg";
            return "text/plain";
        }
    }

    // ---- microfono
    class Chrome extends WebChromeClient {
        @Override public void onPermissionRequest(final PermissionRequest r) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    boolean audio = false;
                    for (String x : r.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) audio = true;
                    if (!audio || !r.getOrigin().toString().startsWith("https://appassets.androidplatform.net")) {
                        r.deny();
                    } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    } else {
                        micRequest = r;
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                    }
                }
            });
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code != REQ_MIC || micRequest == null) return;
        PermissionRequest r = micRequest;
        micRequest = null;
        if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else r.deny();
    }

    // ---- funzioni richiamabili dalle schermate
    class Bridge {
        @JavascriptInterface public String info() {
            int code = 1;
            String name = "1.0";
            try {
                PackageInfo p = getPackageManager().getPackageInfo(getPackageName(), 0);
                code = p.versionCode;
                name = p.versionName;
            } catch (Exception ignored) { }
            return "{\"code\":" + code + ",\"name\":" + JSONObject.quote(name) + ",\"sdk\":" + Build.VERSION.SDK_INT
                    + ",\"dark\":" + dark(getResources().getConfiguration())
                    + ",\"fuori\":" + fuori()
                    + ",\"diario\":" + JSONObject.quote(getSharedPreferences("app", 0).getString("diario", ""))
                    + ",\"qui\":" + JSONObject.quote(getSharedPreferences("app", 0).getString("qui", "")) + "}";
        }

        /** Dov'era l'utente quando ha lasciato l'app: salvato qui perché la memoria della pagina può arrivare su disco in ritardo. */
        @JavascriptInterface public void remember(String qui) {
            getSharedPreferences("app", 0).edit().putString("qui", qui).apply();
        }

        @JavascriptInterface public void awake() {
            runOnUiThread(new Runnable() {
                @Override public void run() { risveglio.viva(); }
            });
        }

        @JavascriptInterface public void keepOn(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        @JavascriptInterface public void haptic() {
            runOnUiThread(new Runnable() {
                @Override public void run() { if (web != null) web.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP); }
            });
        }

        @JavascriptInterface public void bars(final String top, final boolean topLight, final String bottom, final boolean bottomLight) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        getWindow().setStatusBarColor(Color.parseColor(top));
                        int f = topLight ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0;
                        if (Build.VERSION.SDK_INT >= 26) {
                            getWindow().setNavigationBarColor(Color.parseColor(bottom));
                            if (bottomLight) f |= 0x10; // SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
                        }
                        barre = f;
                        getWindow().getDecorView().setSystemUiVisibility(f | (immersa ? IMMERSA : 0));
                    } catch (Exception ignored) { }
                }
            });
        }

        // file: le schermate li mandano a pezzi, poi l'utente sceglie dove salvarli
        /** Sul palco le barre di Android si nascondono: gli strumenti sono più grandi e un tocco vicino al bordo non esce dall'app. */
        @JavascriptInterface public void immerse(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    immersa = on;
                    getWindow().getDecorView().setSystemUiVisibility(barre | (on ? IMMERSA : 0));
                }
            });
        }

        @JavascriptInterface public void fileBegin() { temp().delete(); }

        @JavascriptInterface public void fileChunk(String b64) {
            try {
                OutputStream o = new FileOutputStream(temp(), true);
                try { o.write(Base64.decode(b64, Base64.DEFAULT)); } finally { o.close(); }
            } catch (IOException ignored) { }
        }

        @JavascriptInterface public void fileEnd(final String name, final String mime) {
            open(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, name), REQ_SAVE);
        }

        @JavascriptInterface public void fileOpen() {
            open(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), REQ_OPEN);
        }

        /** Manda un testo (link, codice della stanza) con l'app che la persona preferisce. */
        @JavascriptInterface public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), "Condividi"));
                    } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface public void check() {
            new Thread(new Runnable() {
                @Override public void run() { doCheck(); }
            }).start();
        }

        @JavascriptInterface public void download(final String url, final String sha) {
            if (busy) return;
            busy = true;
            new Thread(new Runnable() {
                @Override public void run() {
                    try { doDownload(url, sha); } finally { busy = false; }
                }
            }).start();
        }

        @JavascriptInterface public void install() {
            runOnUiThread(new Runnable() {
                @Override public void run() { doInstall(); }
            });
        }
    }

    File temp() { return new File(getCacheDir(), "esporta.tmp"); }

    void open(final Intent i, final int req) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                try { startActivityForResult(i, req); } catch (Exception e) { send("saved", "{\"ok\":false}"); }
            }
        });
    }

    @Override protected void onActivityResult(final int req, int res, final Intent data) {
        if (req == REQ_SOURCES) {
            if (canInstall()) doInstall();
            return;
        }
        if (res != RESULT_OK || data == null || data.getData() == null) return;
        final Uri u = data.getData();
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    if (req == REQ_SAVE) {
                        InputStream in = new FileInputStream(temp());
                        OutputStream o = getContentResolver().openOutputStream(u);
                        try { copy(in, o); } finally { in.close(); o.close(); }
                        send("saved", "{\"ok\":true}");
                    } else if (req == REQ_OPEN) {
                        InputStream in = getContentResolver().openInputStream(u);
                        try { send("file", "{\"text\":" + JSONObject.quote(new String(bytes(in, 8 << 20), "UTF-8")) + "}"); } finally { in.close(); }
                    }
                } catch (Exception e) {
                    if (req == REQ_SAVE) send("saved", "{\"ok\":false}");
                    else send("file", "{\"text\":\"\"}");
                }
            }
        }).start();
    }

    static void copy(InputStream in, OutputStream o) throws IOException {
        byte[] b = new byte[65536];
        int n;
        while ((n = in.read(b)) > 0) o.write(b, 0, n);
    }

    static byte[] bytes(InputStream in, int max) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        int n;
        while ((n = in.read(b)) > 0) {
            o.write(b, 0, n);
            if (o.size() > max) throw new IOException("troppo grande");
        }
        return o.toByteArray();
    }

    // ---- aggiornamenti
    HttpURLConnection connect(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setUseCaches(false);
        return c;
    }

    void doCheck() {
        try {
            HttpURLConnection c = connect(UPDATES + "?t=" + System.currentTimeMillis());
            try {
                int code = c.getResponseCode();
                if (code == 404) { send("update", "{\"err\":\"none\"}"); return; }
                if (code != 200) throw new IOException("HTTP " + code);
                JSONObject j = new JSONObject(new String(bytes(c.getInputStream(), 1 << 20), "UTF-8"));
                j.getInt("code");
                j.getString("url");
                send("update", j.toString());
            } finally { c.disconnect(); }
        } catch (Exception e) {
            send("update", "{\"err\":\"net\"}");
        }
    }

    void doDownload(String url, String sha) {
        File f = ApkProvider.file(this);
        try {
            if (!url.startsWith("https://")) throw new IOException("indirizzo non sicuro");
            HttpURLConnection c = connect(url);
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            try {
                if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
                long total = c.getContentLength(), done = 0, last = 0;
                InputStream in = c.getInputStream();
                OutputStream o = new FileOutputStream(f);
                try {
                    byte[] b = new byte[32768];
                    int n;
                    while ((n = in.read(b)) > 0) {
                        o.write(b, 0, n);
                        md.update(b, 0, n);
                        done += n;
                        if (total > 0 && System.currentTimeMillis() - last > 80) {
                            last = System.currentTimeMillis();
                            send("progress", "{\"p\":" + (done / (double) total) + "}");
                        }
                    }
                } finally { o.close(); in.close(); }
            } finally { c.disconnect(); }
            StringBuilder hex = new StringBuilder();
            for (byte x : md.digest()) hex.append(String.format("%02x", x & 0xff));
            if (!hex.toString().equalsIgnoreCase(sha)) {
                f.delete();
                fail("Il file scaricato non è integro. Riprova.");
                return;
            }
            send("progress", "{\"p\":1}");
            send("ready", "{}");
        } catch (Exception e) {
            f.delete();
            fail("Download interrotto. Controlla la connessione e riprova.");
        }
    }

    boolean canInstall() {
        if (Build.VERSION.SDK_INT < 26) return true;
        try {
            return (Boolean) PackageManager.class.getMethod("canRequestPackageInstalls").invoke(getPackageManager());
        } catch (Exception e) { return true; }
    }

    void doInstall() {
        if (!ApkProvider.file(this).exists()) { fail("Scarica di nuovo l'aggiornamento."); return; }
        try {
            if (!canInstall()) {
                send("needperm", "{}");
                startActivityForResult(new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", Uri.parse("package:" + getPackageName())), REQ_SOURCES);
                return;
            }
            startActivity(new Intent(Intent.ACTION_VIEW)
                    .setDataAndType(ApkProvider.URI, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK));
        } catch (Exception e) {
            fail("Android non ha aperto l'installazione.");
        }
    }
}
