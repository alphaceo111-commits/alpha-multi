package com.alphamulti.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Real remote notifications without Google Play Services: this service asks the Alpha Multi server for new
 * notifications every ~45 seconds using a per-device secret (no account token is stored on the phone).
 * The server decides what to send (preferences, blocks, duplicates); this only shows what it returns.
 */
public class NotifyService extends Service {
    static final String PREFS = "alphanotify";
    static final String CH_SERVICE = "service", CH_SOCIAL = "social", CH_GAME = "game", CH_WALLET = "wallet", CH_NEWS = "news";
    private volatile boolean run;
    private Thread worker;

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    static boolean configured(Context c) {
        SharedPreferences p = prefs(c);
        return p.getBoolean("on", false) && p.getString("device", "").length() > 0;
    }

    static void channels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        mk(nm, CH_SOCIAL, "Friends and messages", NotificationManager.IMPORTANCE_HIGH);
        mk(nm, CH_GAME, "Game invites and rewards", NotificationManager.IMPORTANCE_HIGH);
        mk(nm, CH_WALLET, "Wallet and VIP", NotificationManager.IMPORTANCE_DEFAULT);
        mk(nm, CH_NEWS, "Events and announcements", NotificationManager.IMPORTANCE_DEFAULT);
        mk(nm, CH_SERVICE, "Background connection", NotificationManager.IMPORTANCE_MIN);
    }

    private static void mk(NotificationManager nm, String id, String name, int imp) {
        NotificationChannel ch = new NotificationChannel(id, name, imp);
        if (imp >= NotificationManager.IMPORTANCE_DEFAULT) ch.enableVibration(true);
        if (CH_SERVICE.equals(id)) ch.setShowBadge(false);
        nm.createNotificationChannel(ch);
    }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        channels(this);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH_SERVICE) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_mark).setContentTitle("Alpha Multi").setContentText("Notifications are on")
                .setContentIntent(open(this, null, 1)).setOngoing(true);
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, b.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        else startForeground(1, b.build());
        if (!configured(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (worker == null || !worker.isAlive()) {
            run = true;
            worker = new Thread(this::loop, "alpha-notify");
            worker.start();
        }
        return START_STICKY;
    }

    private void loop() {
        long wait = 45000;
        while (run) {
            try {
                SharedPreferences p = prefs(this);
                if (!p.getBoolean("on", false)) break;
                JSONObject body = new JSONObject().put("p_device", p.getString("device", "")).put("p_secret", p.getString("secret", "")).put("p_after", p.getLong("cursor", 0));
                HttpURLConnection c = (HttpURLConnection) new URL(p.getString("url", "") + "/rest/v1/rpc/device_poll").openConnection();
                c.setConnectTimeout(10000);
                c.setReadTimeout(15000);
                c.setRequestMethod("POST");
                c.setDoOutput(true);
                c.setRequestProperty("apikey", p.getString("key", ""));
                c.setRequestProperty("Content-Type", "application/json");
                try (OutputStream o = c.getOutputStream()) {
                    o.write(body.toString().getBytes(StandardCharsets.UTF_8));
                }
                if (c.getResponseCode() != 200) throw new Exception("http " + c.getResponseCode());
                java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
                byte[] buf = new byte[4096];
                int n;
                java.io.InputStream in = c.getInputStream();
                while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                JSONObject r = new JSONObject(bo.toString("UTF-8"));
                if (!r.optBoolean("ok")) {
                    // The server removed this device (signed out elsewhere or bad secret): stop for good.
                    p.edit().clear().apply();
                    break;
                }
                JSONArray items = r.getJSONArray("items");
                long cur = p.getLong("cursor", 0);
                for (int k = 0; k < items.length(); k++) {
                    JSONObject it = items.getJSONObject(k);
                    cur = Math.max(cur, it.getLong("id"));
                    show(it);
                }
                p.edit().putLong("cursor", cur).apply();
                wait = 45000;
            } catch (Exception e) {
                wait = Math.min(wait * 2, 300000);
            }
            try {
                Thread.sleep(wait);
            } catch (InterruptedException e) {
                break;
            }
        }
        run = false;
        stopForeground(true);
        stopSelf();
    }

    static PendingIntent open(Context c, JSONObject it, int req) {
        Intent i = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (it != null) i.putExtra("route", it.optJSONObject("data") != null ? it.optJSONObject("data").toString() : "{}");
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getActivity(c, req, i, fl);
    }

    private static String channelFor(String kind) {
        switch (kind) {
            case "message":
            case "friend_online":
                return CH_SOCIAL;
            case "invite":
            case "level":
            case "achievement":
            case "daily":
                return CH_GAME;
            case "wallet":
            case "vip":
                return CH_WALLET;
            default:
                return CH_NEWS;
        }
    }

    private void show(JSONObject it) throws Exception {
        // When the app is on screen the page shows it itself, so there is no duplicate in the shade.
        if (MainActivity.visible && MainActivity.deliver(it)) return;
        String kind = it.optString("kind"), ch = channelFor(kind);
        int id = (int) (it.getLong("id") % 2000000000L) + 10;
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, ch) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_mark).setColor(0xFF2DE2FF).setContentTitle(it.optString("title")).setContentText(it.optString("body"))
                .setStyle(new Notification.BigTextStyle().bigText(it.optString("body"))).setAutoCancel(true).setContentIntent(open(this, it, id))
                .setGroup(ch).setWhen(System.currentTimeMillis());
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
        if ("invite".equals(kind)) {
            Intent d = new Intent(this, DismissReceiver.class).putExtra("id", id);
            int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
            b.addAction(0, "Accept", open(this, it, id + 1));
            b.addAction(0, "Decline", PendingIntent.getBroadcast(this, id, d, fl));
        }
        getSystemService(NotificationManager.class).notify(id, b.build());
    }

    @Override
    public void onDestroy() {
        run = false;
        if (worker != null) worker.interrupt();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }
}
