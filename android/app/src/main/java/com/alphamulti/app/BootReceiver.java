package com.alphamulti.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Brings the notification connection back after the phone restarts or the app is updated, if the player turned it on. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (!NotifyService.configured(c)) return;
        try {
            Intent s = new Intent(c, NotifyService.class);
            if (android.os.Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
            else c.startService(s);
        } catch (Exception ignored) {
        }
    }
}
