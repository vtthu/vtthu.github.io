package vn.armyenglish.banklistener

import android.content.Context
import androidx.work.BackoffPolicy
import androidx.work.Constraints
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class SyncWorker(appContext: Context, params: WorkerParameters) : Worker(appContext, params) {

    override fun doWork(): Result {
        val store = PrefsStore(applicationContext)
        val url = store.webhookUrl
        val secret = store.webhookSecret
        if (url.isBlank() || secret.isBlank()) {
            return Result.success()
        }

        val queue = store.getPendingQueue()
        if (queue.length() == 0) return Result.success()

        val remaining = JSONArray()
        var needsRetry = false

        for (i in 0 until queue.length()) {
            val item = queue.optJSONObject(i) ?: continue
            val payload = JSONObject(item.toString()).apply {
                put("action", "android_bank_notify")
                put("secret", secret)
                put("deviceName", store.deviceName)
            }

            val res = WebhookSender.postJson(url, payload)
            val pkg = item.optString("packageName", "bank")
            if (res.ok) {
                store.appendLog("OK [$pkg]: ${res.message}")
            } else if (res.retryable) {
                remaining.put(item)
                needsRetry = true
                store.appendLog("RETRY [$pkg]: ${res.message}")
            } else {
                store.appendLog("ERR [$pkg]: ${res.message}")
            }
        }

        store.savePendingQueue(remaining)
        return if (needsRetry) Result.retry() else Result.success()
    }

    companion object {
        private const val UNIQUE_WORK = "army_bank_sync_queue"

        fun schedule(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()
            val req = OneTimeWorkRequestBuilder<SyncWorker>()
                .setConstraints(constraints)
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 15, TimeUnit.SECONDS)
                .build()
            WorkManager.getInstance(context.applicationContext)
                .enqueueUniqueWork(UNIQUE_WORK, ExistingWorkPolicy.REPLACE, req)
        }
    }
}
