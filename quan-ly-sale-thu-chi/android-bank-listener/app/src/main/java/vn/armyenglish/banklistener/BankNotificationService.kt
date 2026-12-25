package vn.armyenglish.banklistener

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import org.json.JSONObject

class BankNotificationService : NotificationListenerService() {

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        if (sbn == null) return
        val notification = sbn.notification ?: return

        // Bỏ qua thông báo nhóm (group summary) để tránh bắt trùng
        if ((notification.flags and Notification.FLAG_GROUP_SUMMARY) != 0) return

        val pkg = sbn.packageName ?: return
        if (pkg == packageName) return

        val store = PrefsStore(this)
        if (!BankPackages.isTargetPackage(pkg, store.extraPackages)) return

        val extras = notification.extras ?: return
        val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString()?.trim() ?: ""
        val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()?.trim() ?: ""
        val bigText = extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()?.trim() ?: ""

        if (title.isEmpty() && text.isEmpty() && bigText.isEmpty()) return

        val postedAt = if (sbn.postTime > 0) sbn.postTime else System.currentTimeMillis()
        val dedupId = "$pkg|${postedAt / 60000}|${(bigText.ifEmpty { text }).take(80)}"

        val item = JSONObject().apply {
            put("dedupId", dedupId)
            put("packageName", pkg)
            put("title", title)
            put("text", text)
            put("bigText", bigText)
            put("postedAtMs", postedAt)
            put("notificationKey", sbn.key ?: "")
        }

        store.enqueuePending(item)
        SyncWorker.schedule(this)
    }
}
