package com.alphamulti.app;

import android.content.Context;
import android.net.wifi.WifiManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONObject;

/** What the page sees as window.AlphaNet. Results come back through window.__alphaNet(kind, data). */
public class AlphaNet {
    private final WebView web;
    private final LanLink link;
    private final WifiManager.MulticastLock lock;

    AlphaNet(Context context, WebView web) {
        this.web = web;
        WifiManager wifi = (WifiManager) context.getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        lock = wifi.createMulticastLock("alphamulti");
        lock.setReferenceCounted(false);
        link = new LanLink((kind, data) -> web.post(() -> web.evaluateJavascript(
                "window.__alphaNet&&window.__alphaNet(" + JSONObject.quote(kind) + "," + JSONObject.quote(data) + ")", null)));
    }

    @JavascriptInterface
    public void host() {
        link.host();
    }

    @JavascriptInterface
    public void join(String address) {
        link.join(address);
    }

    @JavascriptInterface
    public void send(String text) {
        link.send(text);
    }

    @JavascriptInterface
    public void close() {
        link.close();
    }

    @JavascriptInterface
    public void advertise(String game) {
        link.advertise(game);
    }

    @JavascriptInterface
    public void find() {
        lock.acquire();
        link.find();
    }

    @JavascriptInterface
    public void stopFind() {
        link.stopFind();
        if (lock.isHeld()) lock.release();
    }

    void shutdown() {
        stopFind();
        link.close();
    }
}
