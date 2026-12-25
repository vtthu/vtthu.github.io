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

    fun isTargetPackage(packageName: String, selectedPackages: Set<String>, hasCustomSelection: Boolean): Boolean {
        val pkg = packageName.trim().lowercase()
        if (pkg.isEmpty()) return false
        return if (hasCustomSelection) {
            selectedPackages.any { it.equals(pkg, ignoreCase = true) }
        } else {
            DEFAULT_PACKAGES.contains(pkg)
        }
    }
}
