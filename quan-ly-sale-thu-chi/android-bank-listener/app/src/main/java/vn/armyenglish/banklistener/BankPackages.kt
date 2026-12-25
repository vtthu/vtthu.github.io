package vn.armyenglish.banklistener

object BankPackages {
    val DEFAULT_PACKAGES: Set<String> = setOf(
        "com.vcb",                       // Vietcombank Digibank
        "vn.com.techcombank.bb.app",     // Techcombank Mobile
        "com.mbmobile",                  // MB Bank
        "com.vnpay.bidv",                // BIDV SmartBanking
        "mobile.acb.com.vn",             // ACB ONE
        "com.vnpay.vpbankonline",        // VPBank NEO
        "com.sacombank.ewallet",         // Sacombank Pay
        "src.com.sacombank",             // Sacombank mBanking
        "com.vnpay.agribank3g",          // Agribank Plus
        "com.vietinbank.ipay"            // VietinBank iPay
    )

    fun isTargetPackage(packageName: String, extraCsv: String): Boolean {
        val pkg = packageName.trim().lowercase()
        if (pkg.isEmpty()) return false
        if (DEFAULT_PACKAGES.contains(pkg)) return true
        val extras = extraCsv.split(",", ";", "\n")
            .map { it.trim().lowercase() }
            .filter { it.isNotEmpty() }
        return extras.contains(pkg)
    }
}
