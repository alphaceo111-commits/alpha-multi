package com.alphamulti.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;

/** Page-to-phone bridge for notifications. The page owns the on/off choice; this only starts and stops the service. */
public class AlphaNotify {
    private final Activity act;

    AlphaNotify(Activity a) {
        act = a;
    }

    @JavascriptInterface
    public boolean hasPermission() {
        return Build.VERSION.SDK_INT < 33 || act.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
    }

    @JavascriptInterface
    public void requestPermission() {
        if (Build.VERSION.SDK_INT >= 33 && !hasPermission())
            act.runOnUiThread(() -> act.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 78));
    }

    @JavascriptInterface
    public boolean start(String url, String key, String device, String secret, long cursor) {
        if (url == null || !url.startsWith("https://") || device == null || device.length() < 8) return false;
        NotifyService.prefs(act).edit().clear().putBoolean("on", true).putString("url", url).putString("key", key).putString("device", device).putString("secret", secret).putLong("cursor", cursor).apply();
        NotifyService.channels(act);
        try {
            Intent s = new Intent(act, NotifyService.class);
            if (Build.VERSION.SDK_INT >= 26) act.startForegroundService(s);
            else act.startService(s);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public void stop() {
        NotifyService.prefs(act).edit().clear().apply();
        act.stopService(new Intent(act, NotifyService.class));
    }

    @JavascriptInterface
    public boolean running() {
        return NotifyService.configured(act);
    }

    @JavascriptInterface
    public String device() {
        return NotifyService.prefs(act).getString("device", "");
    }

    /** The route of a tapped notification, handed over once. */
    @JavascriptInterface
    public String takeRoute() {
        String r = MainActivity.pendingRoute;
        MainActivity.pendingRoute = null;
        return r == null ? "" : r;
    }

    @JavascriptInterface
    public void openSettings() {
        Intent i = new Intent(Build.VERSION.SDK_INT >= 26 ? Settings.ACTION_APP_NOTIFICATION_SETTINGS : Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        if (Build.VERSION.SDK_INT >= 26) i.putExtra(Settings.EXTRA_APP_PACKAGE, act.getPackageName());
        else i.setData(Uri.parse("package:" + act.getPackageName()));
        act.startActivity(i);
    }
}
