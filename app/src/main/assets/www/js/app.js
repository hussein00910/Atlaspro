// المنسّق الرئيسي: الخريطة، أزرار الطبقات، نافذة المفتاح، بطاقة التفاصيل.
(function () {
  const cfg = window.ATLAS_CONFIG;
  const KEY_STORE = "atlas.aisstream.key";

  const el = (id) => document.getElementById(id);
  const statusEl = el("status");

  const helpers = {
    getKey() { try { return localStorage.getItem(KEY_STORE) || ""; } catch (_) { return ""; } },
    setKey(k) { try { localStorage.setItem(KEY_STORE, k); } catch (_) {} },
    needKey() { openKeyModal(); },
    setStatus(txt, cls) { statusEl.textContent = txt; statusEl.className = "status" + (cls ? " " + cls : ""); },
    setCount(id, n) { const c = el("cnt-" + id); if (c) c.textContent = n > 999 ? (n / 1000).toFixed(1) + "k" : n; },
  };

  const map = new maplibregl.Map({
    container: "map",
    style: cfg.mapStyle,
    center: cfg.startCenter,
    zoom: cfg.startZoom,
    attributionControl: { compact: true },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "left");

  const layers = {};        // id -> كائن الطبقة
  const active = new Set(); // الطبقات المفعّلة

  map.on("load", function () {
    layers.ships = window.AISLayer(map, helpers);
    layers.quakes = window.QuakesLayer(map, helpers);
    wireFeatureClicks();
    helpers.setStatus("جاهز", "");
  });

  // أزرار الطبقات
  document.querySelectorAll(".layer-btn[data-layer]").forEach(function (btn) {
    if (btn.classList.contains("soon")) return;
    btn.addEventListener("click", function () {
      const id = btn.dataset.layer;
      const layer = layers[id];
      if (!layer) return;
      if (active.has(id)) {
        layer.disable(); active.delete(id); btn.classList.remove("active");
      } else {
        layer.enable(); active.add(id); btn.classList.add("active");
      }
    });
  });

  // النقر على ميزة لعرض بطاقتها
  function wireFeatureClicks() {
    Object.values(layers).forEach(function (layer) {
      if (!layer.pointLayerId) return;
      map.on("click", layer.pointLayerId, function (e) {
        if (!e.features || !e.features.length) return;
        showSheet(layer.getFeatureDetail(e.features[0]));
      });
      map.on("mouseenter", layer.pointLayerId, function () { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", layer.pointLayerId, function () { map.getCanvas().style.cursor = ""; });
    });
  }

  // بطاقة التفاصيل
  function showSheet(detail) {
    const body = el("sheetbody");
    let html = '<h3>' + esc(detail.title) + ' <span class="badge">' + esc(detail.badge) + '</span></h3>';
    detail.rows.forEach(function (r) {
      html += '<div class="row"><span class="k">' + esc(r[0]) + '</span><span class="v">' + esc(r[1]) + '</span></div>';
    });
    body.innerHTML = html;
    el("sheet").classList.remove("hidden");
  }
  el("sheetclose").addEventListener("click", function () { el("sheet").classList.add("hidden"); });

  // نافذة المفتاح
  function openKeyModal() {
    el("keyinput").value = helpers.getKey();
    el("keymodal").classList.remove("hidden");
  }
  function closeKeyModal() { el("keymodal").classList.add("hidden"); }
  el("keycancel").addEventListener("click", function () {
    closeKeyModal();
    // إلغاء تفعيل زر السفن إن لم يُدخَل مفتاح
    if (!helpers.getKey()) {
      active.delete("ships");
      document.querySelector('.layer-btn[data-layer="ships"]').classList.remove("active");
    }
  });
  el("keysave").addEventListener("click", function () {
    const k = el("keyinput").value.trim();
    if (!k) return;
    helpers.setKey(k);
    closeKeyModal();
    if (layers.ships) { layers.ships.disable(); layers.ships.enable(); active.add("ships"); }
  });

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
})();
