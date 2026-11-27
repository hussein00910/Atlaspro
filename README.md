# Argos Atlas — تطبيق أندرويد (WebView)

تطبيق Kotlin + Jetpack Compose يفتح https://argosatlas.com/map/ داخل WebView.

## الحصول على ملف APK (بدون Android Studio)
1. أنشئ مستودعاً جديداً على GitHub وارفع محتويات هذا المجلد إليه (بما فيه مجلد `.github`).
2. افتح تبويب **Actions** ← **Build APK** ← **Run workflow**.
3. بعد انتهاء البناء نزّل `argos-atlas-debug-apk` من قسم **Artifacts**، وفكّ الضغط، وثبّت `app-debug.apk` على هاتفك
   (يلزم السماح بالتثبيت من مصدر غير معروف).

## البناء من Android Studio
افتح المجلد في Android Studio واتركه يزامن Gradle. المشروع لا يحتوي Gradle Wrapper؛ إن اشتكى Studio من ذلك،
شغّل `gradle wrapper --gradle-version 8.9` داخل المجلد (يتطلب تثبيت Gradle على جهازك).

## التخصيص
- رابط البداية والنطاقات المسموحة: `app/src/main/java/com/hussein/argosatlas/AppConfig.kt`
- اسم التطبيق: `app/src/main/res/values/strings.xml`

## ملاحظات
- هذا غلاف لموقع طرف ثالث، ولم يُختبر على جهاز أو محاكي بعد.
- الحد الأدنى لأندرويد: 8.0 (API 26).
