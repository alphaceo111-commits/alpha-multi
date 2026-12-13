package com.alphamulti.app;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.webkit.JavascriptInterface;

import java.util.regex.Pattern;

/** Lets the page ask which version is installed and open the official download page. It never installs anything itself. */
public class AppInfo {
    private static final Pattern OK = Pattern.compile(
            "^https://([a-z0-9-]+\\.)*(uptodown\\.com|aptoide\\.com|play\\.google\\.com)(/.*)?$|^https://github\\.com/alphaceo111-commits/.*$");
    private final Activity act;

    AppInfo(Activity a) {
        act = a;
    }

    @JavascriptInterface
    public int code() {
        try {
            PackageInfo p = act.getPackageManager().getPackageInfo(act.getPackageName(), 0);
            return android.os.Build.VERSION.SDK_INT >= 28 ? (int) p.getLongVersionCode() : p.versionCode;
        } catch (Exception e) {
            return 0;
        }
    }

    @JavascriptInterface
    public String name() {
        try {
            return act.getPackageManager().getPackageInfo(act.getPackageName(), 0).versionName;
        } catch (Exception e) {
            return "";
        }
    }

    /** Opens the download page in the browser or the store app. Only the allowed https sites are accepted. */
    @JavascriptInterface
    public boolean open(String url) {
        if (url == null || !OK.matcher(url).matches()) return false;
        try {
            act.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
