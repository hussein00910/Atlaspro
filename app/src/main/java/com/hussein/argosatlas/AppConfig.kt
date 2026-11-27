package com.hussein.argosatlas

/** إعدادات التطبيق: غيّر الرابط أو أضف نطاقات مسموحة هنا. */
object AppConfig {
    /** الصفحة التي يفتحها التطبيق عند التشغيل. */
    const val START_URL = "https://argosatlas.com/map/"

    /**
     * النطاقات التي تبقى داخل التطبيق. أي رابط http/https خارجها يُفتح في المتصفح.
     * إذا احتاج تسجيل الدخول إلى نطاق آخر (مزوّد دخول مثلاً) أضفه هنا.
     */
    private val INTERNAL_HOSTS = setOf("argosatlas.com")

    fun isInternal(host: String?): Boolean =
        host != null && INTERNAL_HOSTS.any { host == it || host.endsWith(".$it") }
}
