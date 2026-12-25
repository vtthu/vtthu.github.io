package vn.armyenglish.banklistener

import android.Manifest
import android.content.ClipboardManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.google.android.material.switchmaterial.SwitchMaterial
import com.journeyapps.barcodescanner.ScanContract
import com.journeyapps.barcodescanner.ScanOptions
import org.json.JSONObject
import kotlin.concurrent.thread

class MainActivity : AppCompatActivity() {

    private lateinit var store: PrefsStore
    private lateinit var tvPermStatus: TextView
    private lateinit var tvQueueCount: TextView
    private lateinit var tvLogs: TextView
    private lateinit var etUrl: EditText
    private lateinit var etSecret: EditText
    private lateinit var etDevice: EditText
    private lateinit var etExtraPkg: EditText
    private lateinit var swKeepAlive: SwitchMaterial

    private val qrLauncher = registerForActivityResult(ScanContract()) { result ->
        val raw = result.contents?.trim() ?: return@registerForActivityResult
        applyJsonConfig(raw)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        store = PrefsStore(this)
        tvPermStatus = findViewById(R.id.tvPermStatus)
        tvQueueCount = findViewById(R.id.tvQueueCount)
        tvLogs = findViewById(R.id.tvLogs)
        etUrl = findViewById(R.id.etWebhookUrl)
        etSecret = findViewById(R.id.etWebhookSecret)
        etDevice = findViewById(R.id.etDeviceName)
        etExtraPkg = findViewById(R.id.etExtraPackages)
        swKeepAlive = findViewById(R.id.swKeepAlive)

        etUrl.setText(store.webhookUrl)
        etSecret.setText(store.webhookSecret)
        etDevice.setText(store.deviceName)
        etExtraPkg.setText(store.extraPackages)
        swKeepAlive.isChecked = store.keepAliveEnabled

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 101)
            }
        }

        findViewById<Button>(R.id.btnGrantNotify).setOnClickListener {
            startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
        }

        findViewById<Button>(R.id.btnIgnoreBattery).setOnClickListener {
            val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                data = Uri.parse("package:$packageName")
            }
            try {
                startActivity(intent)
            } catch (_: Exception) {
                startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
            }
        }

        swKeepAlive.setOnCheckedChangeListener { _, isChecked ->
            store.keepAliveEnabled = isChecked
            if (isChecked) KeepAliveService.start(this) else KeepAliveService.stop(this)
        }

        findViewById<Button>(R.id.btnScanQr).setOnClickListener {
            val opts = ScanOptions().apply {
                setPrompt("Quét mã QR trong mục App Android trên WebApp")
                setBeepEnabled(true)
                setOrientationLocked(false)
            }
            qrLauncher.launch(opts)
        }

        findViewById<Button>(R.id.btnPasteJson).setOnClickListener {
            val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            val clipText = cm.primaryClip?.getItemAt(0)?.text?.toString()?.trim() ?: ""
            if (clipText.isEmpty()) {
                Toast.makeText(this, "Clipboard đang trống!", Toast.LENGTH_SHORT).show()
            } else {
                applyJsonConfig(clipText)
            }
        }

        findViewById<Button>(R.id.btnSaveConfig).setOnClickListener {
            saveConfigFromInputs()
            Toast.makeText(this, "Đã lưu cấu hình!", Toast.LENGTH_SHORT).show()
        }

        findViewById<Button>(R.id.btnTestPing).setOnClickListener {
            saveConfigFromInputs()
            val url = store.webhookUrl
            val secret = store.webhookSecret
            if (url.isBlank() || secret.isBlank()) {
                Toast.makeText(this, "Vui lòng nhập Webhook URL và Secret trước.", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            Toast.makeText(this, "Đang kiểm tra kết nối...", Toast.LENGTH_SHORT).show()
            thread {
                val res = WebhookSender.postJson(url, JSONObject().apply {
                    put("action", "android_bank_ping")
                    put("secret", secret)
                })
                store.appendLog("PING: ${res.message}")
                runOnUiThread {
                    refreshStatusAndLogs()
                    Toast.makeText(this, res.message, Toast.LENGTH_LONG).show()
                }
            }
        }

        findViewById<Button>(R.id.btnRetryQueue).setOnClickListener {
            SyncWorker.schedule(this)
            Toast.makeText(this, "Đã kích hoạt gửi lại hàng đợi!", Toast.LENGTH_SHORT).show()
            refreshStatusAndLogs()
        }

        if (store.keepAliveEnabled) {
            KeepAliveService.start(this)
        }
    }

    override fun onResume() {
        super.onResume()
        refreshStatusAndLogs()
    }

    private fun saveConfigFromInputs() {
        store.webhookUrl = etUrl.text.toString()
        store.webhookSecret = etSecret.text.toString()
        store.deviceName = etDevice.text.toString().ifBlank { "${Build.MANUFACTURER} ${Build.MODEL}" }
        store.extraPackages = etExtraPkg.text.toString()
    }

    private fun applyJsonConfig(raw: String) {
        try {
            val obj = JSONObject(raw)
            val url = obj.optString("url", "").trim()
            val secret = obj.optString("secret", "").trim()
            if (url.isEmpty() || secret.isEmpty()) {
                Toast.makeText(this, "JSON thiếu trường url hoặc secret!", Toast.LENGTH_LONG).show()
                return
            }
            etUrl.setText(url)
            etSecret.setText(secret)
            saveConfigFromInputs()
            Toast.makeText(this, "Đã điền & lưu cấu hình thành công!", Toast.LENGTH_SHORT).show()
        } catch (_: Exception) {
            Toast.makeText(this, "Nội dung không phải JSON cấu hình hợp lệ.", Toast.LENGTH_LONG).show()
        }
    }

    private fun isNotificationAccessGranted(): Boolean {
        val flat = Settings.Secure.getString(contentResolver, "enabled_notification_listeners") ?: return false
        val cn = ComponentName(this, BankNotificationService::class.java)
        return flat.contains(cn.flattenToString()) || flat.contains(packageName)
    }

    private fun isIgnoringBatteryOptimizations(): Boolean {
        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        return pm.isIgnoringBatteryOptimizations(packageName)
    }

    private fun refreshStatusAndLogs() {
        val hasNotify = isNotificationAccessGranted()
        val noBatteryOpt = isIgnoringBatteryOptimizations()
        tvPermStatus.text = buildString {
            append(if (hasNotify) "✓ Quyền Đọc thông báo: ĐÃ CẤP\n" else "✗ Quyền Đọc thông báo: CHƯA CẤP (bắt buộc)\n")
            append(if (noBatteryOpt) "✓ Tối ưu pin: ĐÃ TẮT (chạy nền ổn định)" else "! Tối ưu pin: ĐANG BẬT (nên tắt để không bị giết nền)")
        }
        tvQueueCount.text = "Hàng đợi chờ gửi: ${store.getPendingQueue().length()}"
        tvLogs.text = store.getLogsText()
    }
}
