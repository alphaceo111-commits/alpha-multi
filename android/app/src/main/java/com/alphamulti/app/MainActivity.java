package com.alphamulti.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;

/** A full-screen web view that runs the game bundled inside the app. */
public class MainActivity extends Activity {
    // A made-up https address, answered from inside the app, so the page keeps its saved data.
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private AlphaNet net;
    private PermissionRequest pendingMic;
    private static final int MIC_CODE = 77;
    static volatile boolean visible;
    static volatile String pendingRoute;
    private static MainActivity instance;

    /** Hands a notification to the page while the app is open. Returns false if the page cannot take it. */
    static boolean deliver(org.json.JSONObject it) {
        final MainActivity a = instance;
        if (a == null || a.web == null) return false;
        final String js = "typeof ntfIn==='function'&&ntfIn([" + it.toString().replace("\u2028", " ").replace("\u2029", " ") + "])";
        a.runOnUiThread(() -> a.web.evaluateJavascript(js, null));
        return true;
    }

    private void route(Intent i) {
        if (i == null || i.getStringExtra("route") == null) return;
        pendingRoute = i.getStringExtra("route");
        i.removeExtra("route");
        if (web != null) web.evaluateJavascript("typeof ntfOpen==='function'&&ntfOpen(AlphaNotify.takeRoute())", null);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        route(i);
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Test builds can be inspected from a computer over USB; the automated device test relies on it.
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        web.setBackgroundColor(0xFF07080D);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        net = new AlphaNet(this, web);
        web.addJavascriptInterface(net, "AlphaNet");
        web.addJavascriptInterface(new AppInfo(this), "AppInfo");
        web.addJavascriptInterface(new AlphaNotify(this), "AlphaNotify");
        instance = this;
        NotifyService.channels(this);
        if (getIntent() != null && getIntent().getStringExtra("route") != null) pendingRoute = getIntent().getStringExtra("route");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                try {
                    if ("/index.html".equals(u.getPath()))
                        return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
                } catch (IOException ignored) {
                }
                return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            }

            // The page that holds the network bridge never navigates anywhere else.
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (HOST.equals(request.getUrl().getHost())) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, request.getUrl()));
                } catch (Exception ignored) {
                }
                return true;
            }
        });
        // Voice chat in rooms needs the microphone; ask only when the page asks, and only for our own page.
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    boolean mic = false;
                    for (String r : request.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) mic = true;
                    if (!mic || !HOST.equals(request.getOrigin().getHost())) {
                        request.deny();
                        return;
                    }
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    } else {
                        pendingMic = request;
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC_CODE);
                    }
                });
            }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code == MIC_CODE && pendingMic != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
                pendingMic.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else pendingMic.deny();
            pendingMic = null;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("typeof amBack==='function'&&amBack()", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
        visible = false;
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        visible = true;
    }

    @Override
    protected void onDestroy() {
        if (instance == this) instance = null;
        net.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
