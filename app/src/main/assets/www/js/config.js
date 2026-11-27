// إعدادات المصادر. المفاتيح الحسّاسة لا تُكتب هنا، بل تُدخَل داخل التطبيق
// وتُحفَظ في ذاكرة الجهاز (localStorage) حتى لا تُرفَع إلى GitHub.
window.ATLAS_CONFIG = {
  // خلفية الخريطة الداكنة (Carto dark-matter) — مجانية بلا مفتاح.
  mapStyle: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",

  // الموضع الابتدائي للخريطة [خط الطول, دائرة العرض] ومستوى التكبير.
  startCenter: [50.2, 26.2], // الخليج العربي كمثال
  startZoom: 5,

  // تغذية الزلازل من USGS (مجانية بلا مفتاح): زلازل آخر يوم.
  usgsFeed: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
  usgsRefreshMs: 60000,

  // AISStream: المفتاح يُدخَل داخل التطبيق (لا يُكتب هنا).
  aisStreamUrl: "wss://stream.aisstream.io/v0/stream",
  aisRenderMs: 1000,     // معدّل تحديث رسم السفن
  aisMaxVessels: 4000,   // حدّ أعلى لعدد السفن المحفوظة
};
