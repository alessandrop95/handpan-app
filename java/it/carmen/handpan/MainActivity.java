package it.carmen.handpan;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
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
import java.util.HashMap;
import java.util.Map;
import org.json.JSONObject;

/** Contenitore dell'app: schermate in assets/, qui microfono, tasto indietro, file e aggiornamenti. */
public class MainActivity extends Activity {
    /** Descrive l'ultima versione: {code, name, url, sha256, notes[]}. */
    static final String UPDATES = "https://raw.githubusercontent.com/alessandrop95/handpan-app/main/aggiornamento.json";
    static final String HOME = "https://appassets.androidplatform.net/";
    static final int REQ_MIC = 1, REQ_SAVE = 2, REQ_OPEN = 3, REQ_SOURCES = 4;

    private WebView web;
    private PermissionRequest micRequest;
    private volatile boolean busy;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(20, 25, 28));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(true);
        web.setLongClickable(true);
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override public boolean onLongClick(View v) {
                WebView.HitTestResult h = web.getHitTestResult();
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
        setContentView(web);
        web.loadUrl(HOME + "index.html");
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.onBack?onBack():false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) {
                if (!"true".equals(v)) moveTaskToBack(true);
            }
        });
    }

    // Non in onPause: la richiesta del microfono mette in pausa l'attività ma la pagina deve restare viva.
    @Override protected void onStop() { super.onStop(); web.onPause(); }
    @Override protected void onStart() { super.onStart(); web.onResume(); }

    @Override protected void onDestroy() {
        web.destroy();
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
                if (!isDestroyed()) web.evaluateJavascript("window.onNative&&onNative(" + JSONObject.quote(kind) + "," + json + ")", null);
            }
        });
    }

    void fail(String msg) {
        send("fail", "{\"msg\":" + JSONObject.quote(msg) + "}");
    }

    // ---- schermate servite dagli assets, su un indirizzo https interno (serve per usare il microfono)
    class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!"appassets.androidplatform.net".equals(u.getHost())) return null;
            String p = u.getPath() == null ? "" : u.getPath().replaceFirst("^/+", "");
            if (p.isEmpty()) p = "index.html";
            try {
                return new WebResourceResponse(mime(p), p.endsWith(".woff2") ? null : "utf-8", getAssets().open(p));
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
                    + ",\"dark\":" + dark(getResources().getConfiguration()) + "}";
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
                @Override public void run() { web.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP); }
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
                        getWindow().getDecorView().setSystemUiVisibility(f);
                    } catch (Exception ignored) { }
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

        @JavascriptInterface public void fileOpen() {
            open(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), REQ_OPEN);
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
