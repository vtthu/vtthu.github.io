package vn.armyenglish.banklistener

import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

data class WebhookResult(
    val ok: Boolean,
    val retryable: Boolean,
    val message: String,
    val rawJson: JSONObject? = null
)

object WebhookSender {
    fun postJson(urlStr: String, payload: JSONObject): WebhookResult {
        if (urlStr.isBlank()) {
            return WebhookResult(false, false, "Chưa cấu hình Webhook URL")
        }
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 15000
                readTimeout = 20000
                doOutput = true
                instanceFollowRedirects = false // Tự xử lý 302 của Google Apps Script
                setRequestProperty("Content-Type", "text/plain; charset=UTF-8")
            }
            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                writer.write(payload.toString())
                writer.flush()
            }

            val code = conn.responseCode
            val responseText = if (code in 300..399) {
                val loc = conn.getHeaderField("Location")
                if (loc.isNullOrBlank()) {
                    return WebhookResult(false, true, "HTTP $code không có Location redirect")
                }
                followRedirectGet(loc)
            } else {
                readStream(conn, code)
            }

            val json = try {
                JSONObject(responseText)
            } catch (_: Exception) {
                return WebhookResult(false, true, "Phản hồi không phải JSON: ${responseText.take(120)}")
            }

            val success = json.optBoolean("success", false)
            val msg = json.optString("message", if (success) "OK" else "Lỗi không xác định")
            val isAuthErr = !success && msg.contains("Mã bí mật", ignoreCase = true)
            WebhookResult(
                ok = success,
                retryable = !success && !isAuthErr,
                message = msg,
                rawJson = json
            )
        } catch (e: Exception) {
            WebhookResult(false, true, "Lỗi mạng: ${e.message ?: e.javaClass.simpleName}")
        } finally {
            conn?.disconnect()
        }
    }

    private fun followRedirectGet(location: String): String {
        var c: HttpURLConnection? = null
        return try {
            c = (URL(location).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 15000
                readTimeout = 20000
                instanceFollowRedirects = true
            }
            readStream(c, c.responseCode)
        } finally {
            c?.disconnect()
        }
    }

    private fun readStream(conn: HttpURLConnection, code: Int): String {
        val stream = if (code in 200..299) conn.inputStream else (conn.errorStream ?: conn.inputStream)
        return BufferedReader(InputStreamReader(stream, Charsets.UTF_8)).use { it.readText() }
    }
}
