package com.hussein.argosatlas

/** إعدادات الغلاف الأصلي. */
object AppConfig {
    /**
     * الواجهة مُجمّعة داخل التطبيق (assets/www) وتُقدَّم عبر عنوان آمن
     * باستخدام WebViewAssetLoader، لا من موقع خارجي.
     */
    const val ASSET_DOMAIN = "appassets.androidplatform.net"
    const val START_URL = "https://$ASSET_DOMAIN/assets/www/index.html"

    /** العناوين التي تبقى داخل التطبيق؛ ما عداها يُفتح في المتصفح. */
    private val INTERNAL_HOSTS = setOf(ASSET_DOMAIN)

    fun isInternal(host: String?): Boolean =
        host != null && INTERNAL_HOSTS.any { host == it || host.endsWith(".$it") }
}
