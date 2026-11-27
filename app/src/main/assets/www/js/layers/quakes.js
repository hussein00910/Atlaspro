// طبقة الزلازل من USGS (مجانية بلا مفتاح) — زلازل آخر 24 ساعة.
window.QuakesLayer = function (map, helpers) {
  const cfg = window.ATLAS_CONFIG;
  let timer = null;
  const SRC = "quakes-src";
  const LYR = "quakes-pts";
  let data = { type: "FeatureCollection", features: [] };

  function ensureLayer() {
    if (map.getSource(SRC)) return;
    map.addSource(SRC, { type: "geojson", data });
    map.addLayer({
      id: LYR, type: "circle", source: SRC,
      paint: {
        // الحجم حسب القوة
        "circle-radius": ["interpolate", ["linear"], ["get", "mag"], 1, 3, 4, 8, 6, 16, 8, 26],
        // اللون حسب القوة: أصفر → برتقالي → أحمر
        "circle-color": ["interpolate", ["linear"], ["get", "mag"],
          1, "#f5d623", 3, "#f5a623", 5, "#ff5a5a", 7, "#d61f1f"],
        "circle-opacity": 0.55,
        "circle-stroke-width": 1,
        "circle-stroke-color": "rgba(255,255,255,0.35)",
      },
    });
  }

  async function fetchData() {
    try {
      const r = await fetch(cfg.usgsFeed, { cache: "no-store" });
      if (!r.ok) throw new Error("http " + r.status);
      data = await r.json();
      if (map.getSource(SRC)) map.getSource(SRC).setData(data);
      helpers.setCount("quakes", (data.features || []).length);
    } catch (e) {
      helpers.setStatus("تعذّر جلب الزلازل", "err");
    }
  }

  return {
    id: "quakes",
    enable() {
      helpers.whenReady(function () {
        ensureLayer();
        map.setLayoutProperty(LYR, "visibility", "visible");
        fetchData();
      });
      timer = setInterval(fetchData, cfg.usgsRefreshMs);
    },
    disable() {
      if (timer) { clearInterval(timer); timer = null; }
      if (map.getLayer(LYR)) map.setLayoutProperty(LYR, "visibility", "none");
      helpers.setCount("quakes", 0);
    },
    getFeatureDetail(feature) {
      const p = feature.properties || {};
      const depth = feature.geometry && feature.geometry.coordinates
        ? feature.geometry.coordinates[2] : null;
      return {
        title: p.place || "زلزال",
        badge: "USGS",
        rows: [
          ["القوة", p.mag],
          ["المكان", p.place || "—"],
          ["الوقت", p.time ? new Date(p.time).toLocaleString("ar") : "—"],
          ["العمق", depth != null ? Math.round(depth) + " كم" : "—"],
        ],
      };
    },
    pointLayerId: LYR,
  };
};
