package vn.armyenglish.banklistener

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action == Intent.ACTION_BOOT_COMPLETED) {
            val store = PrefsStore(context)
            if (store.keepAliveEnabled) {
                KeepAliveService.start(context)
            }
            SyncWorker.schedule(context)
        }
    }
}
