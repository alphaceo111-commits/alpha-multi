package com.alphamulti.app;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** The Decline button on a game invite: just clears it. */
public class DismissReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        c.getSystemService(NotificationManager.class).cancel(i.getIntExtra("id", 0));
    }
}
