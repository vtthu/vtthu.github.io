package vn.armyenglish.banklistener

import android.Manifest
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import android.text.Editable
import android.text.TextWatcher
import android.view.View
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.google.android.material.switchmaterial.SwitchMaterial
import com.journeyapps.barcodescanner.ScanContract
import com.journeyapps.barcodescanner.ScanOptions
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.concurrent.thread

data class AppEntry(val label: String, val packageName: String)

class MainActivity : AppCompatActivity() {

    private lateinit var store: PrefsStore
    private lateinit var tvConnBadge: TextView
    private lateinit var tvConnSub: TextView
    private lateinit var tvAppCountBadge: TextView
    private lateinit var tvSelectedApps: TextView
    private lateinit var tvPermStatus: TextView
    private lateinit var tvQueueCount: TextView
    private lateinit var tvLogs: TextView
    private lateinit var btnGrantNotify: Button
    private lateinit var btnIgnoreBattery: Button
    private lateinit var btnRetryQueue: Button
    private lateinit var layoutPermButtons: LinearLayout
    private lateinit var swKeepAlive: SwitchMaterial

    private val qrLauncher = registerForActivityResult(ScanContract()) { result ->
        val raw = result.contents?.trim() ?: return@registerForActivityResult
        applyQrConfig(raw)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        store = PrefsStore(this)
        tvConnBadge = findViewById(R.id.tvConnBadge)
        tvConnSub = findViewById(R.id.tvConnSub)
        tvAppCountBadge = findViewById(R.id.tvAppCountBadge)
        tvSelectedApps = findViewById(R.id.tvSelectedApps)
        tvPermStatus = findViewById(R.id.tvPermStatus)
        tvQueueCount = findViewById(R.id.tvQueueCount)
        tvLogs = findViewById(R.id.tvLogs)
        btnGrantNotify = findViewById(R.id.btnGrantNotify)
        btnIgnoreBattery = findViewById(R.id.btnIgnoreBattery)
        btnRetryQueue = findViewById(R.id.btnRetryQueue)
        layoutPermButtons = findViewById(R.id.layoutPermButtons)
        swKeepAlive = findViewById(R.id.swKeepAlive)

        swKeepAlive.isChecked = store.keepAliveEnabled

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 101)
            }
        }

        findViewById<Button>(R.id.btnScanQr).setOnClickListener {
            val opts = ScanOptions().apply {
                setPrompt("Đưa camera vào mã QR trên WebApp")
                setBeepEnabled(true)
                setOrientationLocked(false)
            }
            qrLauncher.launch(opts)
        }

        findViewById<Button>(R.id.btnTestPing).setOnClickListener {
            if (!store.isConfigured()) {
                Toast.makeText(this, "Vui lòng quét mã QR để kết nối trước.", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            verifyServerConnection()
        }

        findViewById<Button>(R.id.btnPickApps).setOnClickListener {
            openBankAppPickerDialog()
        }

        btnGrantNotify.setOnClickListener {
            startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
        }

        btnIgnoreBattery.setOnClickListener {
            Toast.makeText(this, "Chọn Pin → Không hạn chế để app chạy nền ổn định", Toast.LENGTH_LONG).show()
            val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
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

        btnRetryQueue.setOnClickListener {
            SyncWorker.schedule(this)
            Toast.makeText(this, "Đang gửi lại hàng đợi...", Toast.LENGTH_SHORT).show()
            refreshUI()
        }

        if (store.keepAliveEnabled) {
            KeepAliveService.start(this)
        }
    }

    override fun onResume() {
        super.onResume()
        refreshUI()
    }

    private fun applyQrConfig(raw: String) {
        try {
            val obj = JSONObject(raw)
            val url = obj.optString("url", "").trim()
            val secret = obj.optString("secret", "").trim()
            if (url.isEmpty() || secret.isEmpty()) {
                Toast.makeText(this, "Mã QR không đúng định dạng cấu hình.", Toast.LENGTH_LONG).show()
                return
            }
            store.webhookUrl = url
            store.webhookSecret = secret
            store.isServerConnected = false
            verifyServerConnection()
        } catch (_: Exception) {
            Toast.makeText(this, "Mã QR không hợp lệ.", Toast.LENGTH_LONG).show()
        }
    }

    private fun verifyServerConnection() {
        tvConnBadge.text = "Đang kiểm tra..."
        tvConnBadge.setBackgroundResource(R.drawable.bg_badge_warn)
        tvConnBadge.setTextColor(Color.parseColor("#92400E"))

        val url = store.webhookUrl
        val secret = store.webhookSecret
        thread {
            val res = WebhookSender.postJson(url, JSONObject().apply {
                put("action", "android_bank_ping")
                put("secret", secret)
            })
            val nowStr = SimpleDateFormat("HH:mm dd/MM/yyyy", Locale.getDefault()).format(Date())
            store.isServerConnected = res.ok
            if (res.ok) store.lastConnectedAt = nowStr
            store.appendLog(if (res.ok) "Kết nối máy chủ thành công" else "Kết nối thất bại: ${res.message}")
            runOnUiThread {
                refreshUI()
                Toast.makeText(
                    this,
                    if (res.ok) "Kết nối hệ thống thành công!" else "Lỗi kết nối: ${res.message}",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    private fun loadInstalledLaunchableApps(): List<AppEntry> {
        val pm = packageManager
        val intent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }
        val resolved = pm.queryIntentActivities(intent, 0)
        val map = LinkedHashMap<String, AppEntry>()
        for (ri in resolved) {
            val pkg = ri.activityInfo?.packageName ?: continue
            if (pkg == packageName) continue
            val key = pkg.lowercase()
            if (!map.containsKey(key)) {
                val label = ri.loadLabel(pm)?.toString()?.trim().orEmpty().ifEmpty { pkg }
                map[key] = AppEntry(label, pkg)
            }
        }
        return map.values.toList()
    }

    private fun getEffectiveSelectedSet(installed: List<AppEntry>): MutableSet<String> {
        if (store.hasCustomSelection) {
            return store.selectedPackages.toMutableSet()
        }
        return installed
            .map { it.packageName.lowercase() }
            .filter { BankPackages.DEFAULT_PACKAGES.contains(it) }
            .toMutableSet()
    }

    private fun openBankAppPickerDialog() {
        Toast.makeText(this, "Đang tải danh sách ứng dụng...", Toast.LENGTH_SHORT).show()
        thread {
            val allApps = loadInstalledLaunchableApps()
            val selected = getEffectiveSelectedSet(allApps)
            val sorted = allApps.sortedWith(
                compareByDescending<AppEntry> { selected.contains(it.packageName.lowercase()) }
                    .thenByDescending { BankPackages.DEFAULT_PACKAGES.contains(it.packageName.lowercase()) }
                    .thenBy { it.label.lowercase() }
            )
            runOnUiThread {
                showAppPickerDialog(sorted, selected)
            }
        }
    }

    private fun showAppPickerDialog(allApps: List<AppEntry>, selected: MutableSet<String>) {
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(40, 20, 40, 10)
        }
        val searchBox = EditText(this).apply {
            hint = "Tìm tên ứng dụng (VD: VCB, MB, Techcombank...)"
            textSize = 13.5f
        }
        val listView = ListView(this).apply {
            choiceMode = ListView.CHOICE_MODE_MULTIPLE
        }
        container.addView(searchBox)
        container.addView(
            listView,
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 900)
        )

        var filtered: List<AppEntry> = allApps
        val adapter = ArrayAdapter<String>(this, android.R.layout.simple_list_item_multiple_choice, mutableListOf())
        listView.adapter = adapter

        fun refreshList(query: String) {
            val q = query.trim().lowercase()
            filtered = if (q.isEmpty()) allApps else allApps.filter {
                it.label.lowercase().contains(q) || it.packageName.lowercase().contains(q)
            }
            adapter.clear()
            adapter.addAll(filtered.map { it.label })
            adapter.notifyDataSetChanged()
            for (i in filtered.indices) {
                listView.setItemChecked(i, selected.contains(filtered[i].packageName.lowercase()))
            }
        }

        listView.setOnItemClickListener { _, _, position, _ ->
            val app = filtered.getOrNull(position) ?: return@setOnItemClickListener
            val key = app.packageName.lowercase()
            if (listView.isItemChecked(position)) selected.add(key) else selected.remove(key)
        }

        searchBox.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                refreshList(s?.toString() ?: "")
            }
            override fun afterTextChanged(s: Editable?) {}
        })

        refreshList("")

        AlertDialog.Builder(this)
            .setTitle("Chọn App Ngân hàng")
            .setView(container)
            .setPositiveButton("Lưu lựa chọn") { _, _ ->
                store.selectedPackages = selected
                refreshUI()
                Toast.makeText(this, "Đã lưu ${selected.size} ứng dụng theo dõi!", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("Hủy", null)
            .show()
    }

    private fun isNotificationAccessGranted(): Boolean {
        val flat = Settings.Secure.getString(contentResolver, "enabled_notification_listeners") ?: return false
        val cn = ComponentName(this, BankNotificationService::class.java)
        return flat.contains(cn.flattenToString()) || flat.contains(packageName)
    }

    private fun isIgnoringBatteryOptimizations(): Boolean {
        val pm = getSystemService(POWER_SERVICE) as PowerManager
        return pm.isIgnoringBatteryOptimizations(packageName)
    }

    private fun refreshUI() {
        // 1. Trạng thái kết nối
        if (store.isConfigured() && store.isServerConnected) {
            tvConnBadge.text = "Đã kết nối ✓"
            tvConnBadge.setBackgroundResource(R.drawable.bg_badge_ok)
            tvConnBadge.setTextColor(Color.parseColor("#065F46"))
            tvConnSub.text = if (store.lastConnectedAt.isNotEmpty()) {
                "Sẵn sàng đồng bộ biến động · Xác thực lúc ${store.lastConnectedAt}"
            } else {
                "Sẵn sàng đồng bộ biến động số dư về hệ thống."
            }
        } else if (store.isConfigured()) {
            tvConnBadge.text = "Chưa xác thực"
            tvConnBadge.setBackgroundResource(R.drawable.bg_badge_warn)
            tvConnBadge.setTextColor(Color.parseColor("#92400E"))
            tvConnSub.text = "Đã có cấu hình. Bấm \"Kiểm tra\" hoặc quét lại mã QR mới."
        } else {
            tvConnBadge.text = "Chưa kết nối"
            tvConnBadge.setBackgroundResource(R.drawable.bg_badge_warn)
            tvConnBadge.setTextColor(Color.parseColor("#92400E"))
            tvConnSub.text = "Mở WebApp → Biến động ngân hàng → App Android và quét mã QR."
        }

        // 2. Danh sách app đang theo dõi (tải tên hiển thị gọn gàng)
        thread {
            val installed = loadInstalledLaunchableApps()
            val activeSet = getEffectiveSelectedSet(installed)
            val activeNames = installed
                .filter { activeSet.contains(it.packageName.lowercase()) }
                .map { it.label }
                .sorted()
            runOnUiThread {
                tvAppCountBadge.text = "${activeNames.size} app"
                tvSelectedApps.text = if (activeNames.isNotEmpty()) {
                    activeNames.joinToString(", ")
                } else {
                    "Chưa chọn ứng dụng nào. Bấm nút bên dưới để chọn App Ngân hàng."
                }
            }
        }

        // 3. Quyền hệ thống
        val hasNotify = isNotificationAccessGranted()
        val noBatteryOpt = isIgnoringBatteryOptimizations()
        tvPermStatus.text = buildString {
            append(if (hasNotify) "✓ Quyền đọc thông báo: Đã bật\n" else "✗ Quyền đọc thông báo: Chưa bật (bắt buộc)\n")
            append(if (noBatteryOpt) "✓ Chạy nền không tối ưu pin: Đã bật" else "! Tối ưu pin: Đang bật (nên tắt để không bị dừng nền)")
        }
        btnGrantNotify.visibility = if (hasNotify) View.GONE else View.VISIBLE
        btnIgnoreBattery.visibility = if (noBatteryOpt) View.GONE else View.VISIBLE
        layoutPermButtons.visibility = if (hasNotify && noBatteryOpt) View.GONE else View.VISIBLE

        // 4. Hàng đợi & Nhật ký
        val qLen = store.getPendingQueue().length()
        tvQueueCount.visibility = if (qLen > 0) View.VISIBLE else View.GONE
        btnRetryQueue.visibility = if (qLen > 0) View.VISIBLE else View.GONE
        if (qLen > 0) tvQueueCount.text = "Đang chờ gửi lại: $qLen thông báo"
        tvLogs.text = store.getLogsText()
    }
}
