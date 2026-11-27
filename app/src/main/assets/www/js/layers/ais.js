// طبقة السفن المباشرة عبر AISStream (WebSocket).
// تحتاج مفتاحاً مجانياً من aisstream.io يُدخَل داخل التطبيق.
window.AISLayer = function (map, helpers) {
  const cfg = window.ATLAS_CONFIG;
  const vessels = new Map();   // MMSI -> بيانات السفينة
  let ws = null;
  let renderTimer = null;
  let moveHandler = null;
  let enabled = false;

  const SRC = "ais-src";
  const LYR = "ais-pts";

  function ensureLayer() {
    if (map.getSource(SRC)) return;
    map.addSource(SRC, { type: "geojson", data: emptyFC() });
    map.addLayer({
      id: LYR, type: "circle", source: SRC,
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 2.5, 8, 5, 12, 7],
        "circle-color": ["case", [">", ["get", "sog"], 0.5], "#28e0d0", "#6a8aa0"],
        "circle-stroke-width": 1,
        "circle-stroke-color": "rgba(10,14,20,0.9)",
        "circle-opacity": 0.9,
      },
    });
  }

  function emptyFC() { return { type: "FeatureCollection", features: [] }; }

  function boundsBox() {
    const b = map.getBounds();
    // AISStream: [[lat1,lon1],[lat2,lon2]] لزاويتين متقابلتين.
    return [[[b.getSouth(), b.getWest()], [b.getNorth(), b.getEast()]]];
  }

  function connect() {
    const key = helpers.getKey();
    if (!key) { helpers.needKey(); return; }
    close();
    helpers.setStatus("جارٍ الاتصال بالسفن…", "");
    try { ws = new WebSocket(cfg.aisStreamUrl); }
    catch (e) { helpers.setStatus("تعذّر الاتصال بالسفن", "err"); return; }

    ws.onopen = function () {
      ws.send(JSON.stringify({
        APIKey: key,
        BoundingBoxes: boundsBox(),
        FilterMessageTypes: ["PositionReport", "ShipStaticData"],
      }));
      helpers.setStatus("السفن مباشرة", "live");
    };

    ws.onmessage = function (ev) {
      let d; try { d = JSON.parse(ev.data); } catch (_) { return; }
      if (d.error) { helpers.setStatus("مفتاح AISStream غير صالح", "err"); return; }
      const m = d.MetaData || {};
      const mmsi = m.MMSI;
      if (!mmsi || m.latitude == null || m.longitude == null) return;
      const v = vessels.get(mmsi) || {};
      v.mmsi = mmsi;
      v.lat = m.latitude; v.lon = m.longitude;
      v.name = (m.ShipName || v.name || "").trim();
      v.updated = Date.now();
      if (d.MessageType === "PositionReport") {
        const p = (d.Message && d.Message.PositionReport) || {};
        v.sog = p.Sog; v.cog = p.Cog; v.heading = p.TrueHeading;
      } else if (d.MessageType === "ShipStaticData") {
        const s = (d.Message && d.Message.ShipStaticData) || {};
        v.type = s.Type; v.dest = s.Destination; v.callSign = s.CallSign;
      }
      vessels.set(mmsi, v);
      if (vessels.size > cfg.aisMaxVessels) {
        // أزل الأقدم تحديثاً
        let oldestK = null, oldestT = Infinity;
        for (const [k, val] of vessels) if (val.updated < oldestT) { oldestT = val.updated; oldestK = k; }
        if (oldestK != null) vessels.delete(oldestK);
      }
    };

    ws.onerror = function () { helpers.setStatus("خطأ في اتصال السفن", "err"); };
    ws.onclose = function () { if (enabled) helpers.setStatus("انقطع اتصال السفن", "err"); };
  }

  function render() {
    if (!map.getSource(SRC)) return;
    const feats = [];
    for (const v of vessels.values()) {
      feats.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [v.lon, v.lat] },
        properties: { mmsi: v.mmsi, sog: v.sog || 0, name: v.name || "" },
      });
    }
    map.getSource(SRC).setData({ type: "FeatureCollection", features: feats });
    helpers.setCount("ships", vessels.size);
  }

  function close() {
    if (ws) { try { ws.onclose = null; ws.close(); } catch (_) {} ws = null; }
  }

  return {
    id: "ships",
    enable() {
      enabled = true;
      helpers.whenReady(function () {
        ensureLayer();
        map.setLayoutProperty(LYR, "visibility", "visible");
      });
      connect();
      renderTimer = setInterval(render, cfg.aisRenderMs);
      let t = null;
      moveHandler = function () { clearTimeout(t); t = setTimeout(connect, 900); };
      map.on("moveend", moveHandler);
    },
    disable() {
      enabled = false;
      close();
      if (renderTimer) { clearInterval(renderTimer); renderTimer = null; }
      if (moveHandler) { map.off("moveend", moveHandler); moveHandler = null; }
      if (map.getLayer(LYR)) map.setLayoutProperty(LYR, "visibility", "none");
      helpers.setCount("ships", 0);
    },
    getFeatureDetail(feature) {
      const props = feature.properties || {};
      const v = vessels.get(props.mmsi) || props;
      const rows = [
        ["الاسم", v.name || "غير معروف"],
        ["MMSI", v.mmsi],
        ["السرعة", v.sog != null ? v.sog + " عقدة" : "—"],
        ["الاتجاه", v.cog != null ? Math.round(v.cog) + "°" : "—"],
        ["الوجهة", v.dest ? v.dest.trim() : "—"],
      ];
      return { title: v.name || ("سفينة " + v.mmsi), badge: "AIS", rows };
    },
    pointLayerId: LYR,
  };
};
