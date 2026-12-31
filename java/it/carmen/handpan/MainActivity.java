package it.carmen.handpan;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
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
import java.text.DateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import org.json.JSONObject;

/** Contenitore dell'app: schermate in assets/, qui microfono, tasto indietro, file e aggiornamenti. Non scarica e non installa programmi. */
public class MainActivity extends Activity {
    /** Descrive l'ultima versione. Alle schermate interessa "contenuti": {code, name, notes[], url, sha256, firma, guscio}. */
    static final String UPDATES = "https://alessandrop95.github.io/handpan-app/app/aggiornamento.json";
    /** Parte pubblica della chiave che firma l'APK: con la stessa chiave si firmano le schermate nuove (vedi Contenuti). */
    static final String CHIAVE = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAkelz0eR9PdB6ch+9desDNsIcIkGaKR+b6Uyb+Z0BjgC6XE9AYvNZe/Al"
            + "zmzGDjvq3YFCJLrFU6+QDC2ov/pdAfzNd6BO61ZpNggSfjaiyhdj6KhAkAJLjCLbgy6rrNSRYTs6Npvb/xOtggRvtUSDSAG9QMBL"
            + "1RK3lDG8DqrGYW0gg3YMYCUcXXST8yuuCdkNTiTmzHWDfAl0ucV438ysWLhAbj2zD0MrPAtCA9bPItv4JqUDBQ7lSqzmb0c8j9HP"
            + "BE+l3mSREb8cRtYioQnUH4KlXF1yS273JlxazT8t22no1165RprX8Zha0o8yPyDu/71kG+eFRBXhwS/yfIUUMQIDAQAB";
    static final String HOME = "https://appassets.androidplatform.net/";
    static final int IMMERSA = View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
    private boolean sopraChiaro, sottoChiaro, immersa;
    static final int REQ_MIC = 1, REQ_SAVE = 2, REQ_OPEN = 3;

    private WebView web;
    private PermissionRequest micRequest;
    private volatile boolean busy;

    private FrameLayout casa;
    private final Fondo fondo = new Fondo();
    private Contenuti contenuti;
    private int guscio = 1;
    private boolean visibile, spenta, fermata;
    /** Il link con cui si è aperta l'app: la pagina lo prende una volta sola. */
    private volatile String link = "";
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
        String nome = "1.0";
        try {
            PackageInfo p = getPackageManager().getPackageInfo(getPackageName(), 0);
            guscio = p.versionCode;
            nome = p.versionName;
        } catch (Exception ignored) { }
        contenuti = new Contenuti(new File(getNoBackupFilesDir(), "contenuti"), guscio, nome, Base64.decode(CHIAVE, Base64.DEFAULT));
        File[] resti = getCacheDir().listFiles(); // scaricamenti interrotti; il file da salvare può servire ancora
        if (resti != null) for (File f : resti) if (f.isFile() && !f.equals(temp())) f.delete();
        File[] mandati = Porta.cartella(this).listFiles(); // l'audio già mandato: chi lo riceve se ne è fatto una copia
        if (mandati != null) for (File f : mandati) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete();
        casa = new FrameLayout(this);
        casa.setBackground(fondo);
        setContentView(casa);
        if (Build.VERSION.SDK_INT >= 35) Bordi.prepara(this, casa, fondo);
        if (Build.VERSION.SDK_INT >= 33) Indietro.ascolta(this);
        if (state == null) arriva(getIntent());
        apri(state != null ? "" : null);
    }

    /** Un link di Ensō toccato in un messaggio (vedi AndroidManifest). Riaprendo l'app dalle recenti non conta: era già stato aperto. */
    private boolean arriva(Intent i) {
        Uri u = i != null && Intent.ACTION_VIEW.equals(i.getAction()) && (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0 ? i.getData() : null;
        if (u == null || !"https".equals(u.getScheme()) || !"alessandrop95.github.io".equals(u.getHost())) return false;
        link = u.toString();
        return true;
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (arriva(i)) send("link", "1");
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
        contenuti.scegli();
        micRequest = null;
        spenta = false;
        immersa = false;
        web = new WebView(this);
        web.setBackgroundColor(Fondo.COLORE);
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
        web.setWebChromeClient(new Microfono());
        casa.addView(web, pieno());
        web.requestFocus();
        web.loadUrl(HOME + "index.html" + (motivo != null ? "#ritorno" : ""));
        if (!contenuti.inProva()) return;
        // schermate appena aggiornate: se in 20 secondi non partono si torna a quelle di prima
        final WebView questa = web;
        dopo.postDelayed(new Runnable() {
            @Override public void run() {
                if (web != questa || !visibile || !contenuti.inProva()) return;
                contenuti.scarta();
                web.clearCache(true);
                apri("aggiornamento annullato");
            }
        }, 20000);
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
        if (si && immersa) barre();
    }

    /** Icone chiare o scure sulle barre di Android, e barre nascoste quando si suona a tutto schermo. */
    void barre() {
        if (Build.VERSION.SDK_INT >= 35) {
            Bordi.barre(this, sopraChiaro, sottoChiaro, immersa);
            return;
        }
        int f = sopraChiaro ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0;
        if (Build.VERSION.SDK_INT >= 26 && sottoChiaro) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        getWindow().getDecorView().setSystemUiVisibility(f | (immersa ? IMMERSA : 0));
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
                InputStream in = contenuti.apri(p);
                String m = mime(p);
                return new WebResourceResponse(m, m.startsWith("text/") || m.endsWith("json") || m.endsWith("xml") ? "utf-8" : null, in != null ? in : getAssets().open(p));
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
            if (p.endsWith(".json")) return "application/json";
            if (p.endsWith(".svg")) return "image/svg+xml";
            if (p.endsWith(".png")) return "image/png";
            if (p.endsWith(".jpg")) return "image/jpeg";
            if (p.endsWith(".mp3")) return "audio/mpeg";
            if (p.endsWith(".flac")) return "audio/flac";
            if (p.endsWith(".wasm")) return "application/wasm";
            return "text/plain";
        }
    }

    // ---- microfono
    class Microfono extends WebChromeClient {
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
        /** code e name: le schermate in uso. guscio: la parte Android, che cambia solo installando un APK nuovo. */
        @JavascriptInterface public String info() {
            return "{\"code\":" + contenuti.code() + ",\"name\":" + JSONObject.quote(contenuti.nome()) + ",\"guscio\":" + guscio + ",\"sdk\":" + Build.VERSION.SDK_INT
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
                        int a = Color.parseColor(top), b = Color.parseColor(bottom);
                        fondo.colori(a, b);
                        if (Build.VERSION.SDK_INT < 35) {
                            getWindow().setStatusBarColor(a);
                            if (Build.VERSION.SDK_INT >= 26) getWindow().setNavigationBarColor(b);
                        }
                        sopraChiaro = topLight;
                        sottoChiaro = bottomLight;
                        barre();
                    } catch (Exception ignored) { }
                }
            });
        }

        /** Sul palco le barre di Android si nascondono: gli strumenti sono più grandi e un tocco vicino al bordo non esce dall'app. */
        @JavascriptInterface public void immerse(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    immersa = on;
                    barre();
                }
            });
        }

        // file: le schermate li mandano a pezzi, poi l'utente sceglie dove salvarli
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

        /** Il file appena preparato, con il suo nome, al posto di quello mandato prima. Null se non ci si riesce. */
        private File pronto(String name) {
            File d = Porta.cartella(MainActivity.this);
            File[] prima = d.listFiles();
            if (prima != null) for (File f : prima) f.delete();
            File f = new File(d, Porta.nome(name));
            if (!d.isDirectory() && !d.mkdirs() || !temp().renameTo(f)) { send("saved", "{\"ok\":false}"); return null; }
            return f;
        }

        /** Manda a qualcuno il file appena preparato (audio, spartito o video di un brano) con il pannello di condivisione. */
        @JavascriptInterface public void fileShare(String name, final String mime) {
            final File f = pronto(name);
            if (f == null) return;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        Uri u = Porta.indirizzo(f);
                        Intent i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        i.setClipData(ClipData.newRawUri(f.getName(), u)); // con questo il permesso di leggere arriva anche all'anteprima
                        startActivity(Intent.createChooser(i, mime.startsWith("video/") ? "Pubblica il video" : mime.endsWith("pdf") ? "Manda lo spartito" : "Manda l'audio"));
                    } catch (Exception e) { send("saved", "{\"ok\":false}"); }
                }
            });
        }

        /** Stampa lo spartito appena preparato in PDF. */
        @JavascriptInterface public void stampa(final String name) {
            final File f = pronto(name + ".pdf");
            if (f == null) return;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try { Stampa.apri(MainActivity.this, f, name); } catch (Exception e) { send("saved", "{\"ok\":false}"); }
                }
            });
        }

        /** Il link con cui si è aperta l'app, se ce n'è uno ancora da aprire. */
        @JavascriptInterface public String link() {
            String l = link;
            link = "";
            return l;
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

        /** Scarica e controlla le schermate nuove (json: la voce "contenuti"). Quando arriva "ready" la pagina le chiede con applica(). */
        @JavascriptInterface public void prendi(final String json) {
            if (busy) return;
            busy = true;
            new Thread(new Runnable() {
                @Override public void run() {
                    try { doPrendi(json); } finally { busy = false; }
                }
            }).start();
        }

        @JavascriptInterface public void applica() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (isDestroyed()) return;
                    if (web != null) web.clearCache(true);
                    apri("");
                }
            });
        }

        /** La pagina è partita fino in fondo: se era in prova, da adesso è quella buona. */
        @JavascriptInterface public void partita() { contenuti.buona(); }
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

    /** Solo file per la pagina (testi, suoni, immagini), firmati: l'app non scarica e non installa programmi. */
    void doPrendi(String json) {
        File f = new File(getCacheDir(), "contenuti.tmp");
        try {
            JSONObject j = new JSONObject(json);
            String url = j.getString("url"), sha = j.getString("sha256");
            if (!url.startsWith("https://")) throw new IOException("indirizzo non sicuro");
            HttpURLConnection c = connect(url);
            c.setRequestProperty("Accept-Encoding", "identity"); // così si conosce la grandezza e la barra avanza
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
                        if ((done += n) > Contenuti.MASSIMO) throw new IOException("troppo grande");
                        if (total > 0 && System.currentTimeMillis() - last > 80) {
                            last = System.currentTimeMillis();
                            send("progress", "{\"p\":" + (done / (double) total) + "}");
                        }
                    }
                } finally { o.close(); in.close(); }
            } finally { c.disconnect(); }
            if (!Contenuti.impronta(f).equalsIgnoreCase(sha)) {
                fail("Il file scaricato non è integro. Riprova.");
                return;
            }
            contenuti.installa(f, j.getInt("code"), j.getString("name"), sha, Base64.decode(j.getString("firma"), Base64.DEFAULT));
            send("progress", "{\"p\":1}");
            send("ready", "{}");
        } catch (Exception e) {
            fail("Aggiornamento non riuscito. Controlla la connessione e riprova.");
        } finally {
            f.delete();
        }
    }
}
