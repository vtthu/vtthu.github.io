package vn.armyenglish.banklistener

import android.content.Context
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class PrefsStore(context: Context) {
    private val prefs = context.applicationContext.getSharedPreferences("army_bank_listener", Context.MODE_PRIVATE)

    var webhookUrl: String
        get() = prefs.getString("webhook_url", "") ?: ""
        set(v) = prefs.edit().putString("webhook_url", v.trim()).apply()

    var webhookSecret: String
        get() = prefs.getString("webhook_secret", "") ?: ""
        set(v) = prefs.edit().putString("webhook_secret", v.trim()).apply()

    var deviceName: String
        get() = prefs.getString("device_name", "${Build.MANUFACTURER} ${Build.MODEL}") ?: "Android"
        set(v) = prefs.edit().putString("device_name", v.trim()).apply()

    var extraPackages: String
        get() = prefs.getString("extra_packages", "") ?: ""
        set(v) = prefs.edit().putString("extra_packages", v.trim()).apply()

    var keepAliveEnabled: Boolean
        get() = prefs.getBoolean("keep_alive", true)
        set(v) = prefs.edit().putBoolean("keep_alive", v).apply()

    @Synchronized
    fun enqueuePending(item: JSONObject) {
        val arr = getPendingQueue()
        val key = item.optString("dedupId", "")
        if (key.isNotEmpty()) {
            for (i in 0 until arr.length()) {
                if (arr.optJSONObject(i)?.optString("dedupId") == key) return
            }
        }
        arr.put(item)
        // Giới hạn tối đa 200 bản ghi trong hàng đợi offline
        val trimmed = JSONArray()
        val start = if (arr.length() > 200) arr.length() - 200 else 0
        for (i in start until arr.length()) trimmed.put(arr.get(i))
        prefs.edit().putString("pending_queue", trimmed.toString()).apply()
    }

    @Synchronized
    fun getPendingQueue(): JSONArray {
        return try {
            JSONArray(prefs.getString("pending_queue", "[]") ?: "[]")
        } catch (_: Exception) {
            JSONArray()
        }
    }

    @Synchronized
    fun savePendingQueue(arr: JSONArray) {
        prefs.edit().putString("pending_queue", arr.toString()).apply()
    }

    @Synchronized
    fun appendLog(line: String) {
        val ts = SimpleDateFormat("HH:mm:ss dd/MM", Locale.getDefault()).format(Date())
        val entry = "[$ts] $line"
        val arr = try {
            JSONArray(prefs.getString("local_logs", "[]") ?: "[]")
        } catch (_: Exception) {
            JSONArray()
        }
        val next = JSONArray()
        next.put(entry)
        val maxKeep = minOf(arr.length(), 29)
        for (i in 0 until maxKeep) next.put(arr.get(i))
        prefs.edit().putString("local_logs", next.toString()).apply()
    }

    @Synchronized
    fun getLogsText(): String {
        val arr = try {
            JSONArray(prefs.getString("local_logs", "[]") ?: "[]")
        } catch (_: Exception) {
            JSONArray()
        }
        if (arr.length() == 0) return "Chưa có thông báo nào được bắt."
        val sb = StringBuilder()
        for (i in 0 until arr.length()) {
            if (i > 0) sb.append('\n')
            sb.append(arr.optString(i))
        }
        return sb.toString()
    }
}
