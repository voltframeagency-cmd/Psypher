import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.env.PSYPHER_BASE_URL || "http://localhost:3000";
const ART_DIR = process.env.PSYPHER_ARTIFACT_DIR || path.join(process.cwd(), "test-results");
fs.mkdirSync(ART_DIR, { recursive: true });
const RUNS = 3;

function median(arr) {
  const s = arr.filter((v) => typeof v === "number" && Number.isFinite(v)).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? Number(((s[m - 1] + s[m]) / 2).toFixed(4)) : Number(s[m].toFixed(4));
}

async function runPass(browser, cfg) {
  const ctx = await browser.newContext({
    viewport: cfg.viewport,
    reducedMotion: cfg.reducedMotion ? "reduce" : "no-preference",
  });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");

  if (cfg.cpuRate && cfg.cpuRate > 1) {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cfg.cpuRate });
  }
  if (cfg.network) {
    await cdp.send("Network.emulateNetworkConditions", cfg.network);
  }
  if (cfg.warm) {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
  }

  const net = new Map();
  cdp.on("Network.responseReceived", (e) => {
    net.set(e.requestId, { url: e.response.url, type: e.type, wire: 0, decoded: 0 });
  });
  cdp.on("Network.loadingFinished", (e) => {
    const rec = net.get(e.requestId);
    if (rec) rec.wire = e.encodedDataLength;
  });
  page.on("response", async (res) => {
    try {
      const u = res.url();
      const buf = await res.body().catch(() => null);
      if (!buf) return;
      for (const rec of net.values()) {
        if (rec.url === u && rec.decoded === 0) {
          rec.decoded = buf.length;
          break;
        }
      }
    } catch {}
  });

  await page.addInitScript(() => {
    window.__m = {
      fcp: null,
      lcp: null,
      lcpElement: null,
      clsRawSum: 0,
      clsSessionWindow: 0,
      customObservationBlockingMs: 0,
      longTaskCount: 0,
    };
    let winVal = 0;
    let winFirst = 0;
    let winLast = 0;
    try {
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          if (e.name === "first-contentful-paint") window.__m.fcp = Math.round(e.startTime);
        }
      }).observe({ type: "paint", buffered: true });
      new PerformanceObserver((l) => {
        const es = l.getEntries();
        if (es.length) {
          const last = es[es.length - 1];
          window.__m.lcp = Math.round(last.startTime);
          window.__m.lcpElement = {
            tag: last.element ? last.element.tagName : null,
            className: last.element ? String(last.element.className || "").slice(0, 60) : null,
            url: last.url || null,
            size: last.size || 0,
          };
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          if (e.hadRecentInput) continue;
          window.__m.clsRawSum += e.value;
          // W3C standard CLS session-window calculation (1s max gap, 5s max window)
          if (winVal > 0 && e.startTime - winLast < 1000 && e.startTime - winFirst < 5000) {
            winVal += e.value;
            winLast = e.startTime;
          } else {
            winVal = e.value;
            winFirst = e.startTime;
            winLast = e.startTime;
          }
          if (winVal > window.__m.clsSessionWindow) window.__m.clsSessionWindow = winVal;
        }
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          if (e.duration > 50) {
            window.__m.customObservationBlockingMs += e.duration - 50;
            window.__m.longTaskCount += 1;
          }
        }
      }).observe({ type: "longtask", buffered: true });
    } catch {}
  });

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  let wire = 0, decoded = 0, jsWire = 0, jsDecoded = 0, mediaWire = 0, neuralWire = 0;
  for (const r of net.values()) {
    wire += r.wire;
    decoded += r.decoded;
    if (r.type === "Script") { jsWire += r.wire; jsDecoded += r.decoded; }
    if (r.url.includes(".mp4")) mediaWire += r.wire;
    if (r.url.includes("neural_sequence")) neuralWire += r.wire;
  }

  const vitals = await page.evaluate(() => ({
    fcpMs: window.__m.fcp,
    lcpMs: window.__m.lcp,
    lcpElement: window.__m.lcpElement,
    clsSessionWindow: Number(window.__m.clsSessionWindow.toFixed(4)),
    clsRawSum: Number(window.__m.clsRawSum.toFixed(4)),
    customObservationBlockingMs: Math.round(window.__m.customObservationBlockingMs),
    longTaskCount: window.__m.longTaskCount,
    heapMB: performance.memory ? Number((performance.memory.usedJSHeapSize / 1048576).toFixed(2)) : null,
  }));

  await ctx.close();
  return {
    net: {
      wireKB: Math.round(wire / 1024),
      decodedKB: Math.round(decoded / 1024),
      jsWireKB: Math.round(jsWire / 1024),
      jsDecodedKB: Math.round(jsDecoded / 1024),
      mediaWireKB: Math.round(mediaWire / 1024),
      neuralWireKB: Math.round(neuralWire / 1024),
    },
    vitals,
  };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const configs = [
    { name: "desktop_broadband_cold", viewport: { width: 1440, height: 900 }, warm: false, cpuRate: 1 },
    { name: "desktop_broadband_warm", viewport: { width: 1440, height: 900 }, warm: true, cpuRate: 1 },
    { name: "mobile_cold_unthrottled", viewport: { width: 390, height: 844 }, warm: false, cpuRate: 1 },
    {
      name: "mobile_4g_4xcpu_cold",
      viewport: { width: 390, height: 844 },
      warm: false,
      cpuRate: 4,
      network: {
        offline: false,
        latency: 150,
        downloadThroughput: (1.6 * 1024 * 1024) / 8,
        uploadThroughput: (750 * 1024) / 8,
      },
    },
    { name: "desktop_reduced_motion", viewport: { width: 1440, height: 900 }, warm: false, cpuRate: 1, reducedMotion: true },
  ];

  const out = { methodology: "custom-playwright-cdp-3run-median", note: "customObservationBlockingMs accumulates (>50ms) long tasks across load+700ms window; NOT identical to standardized Lighthouse TBT. clsSessionWindow follows W3C 5s/1s gap windowing.", profiles: {} };
  for (const cfg of configs) {
    const passes = [];
    for (let i = 0; i < RUNS; i++) passes.push(await runPass(browser, cfg));
    out.profiles[cfg.name] = {
      runs: RUNS,
      wireKB: median(passes.map((p) => p.net.wireKB)),
      decodedKB: median(passes.map((p) => p.net.decodedKB)),
      jsWireKB: median(passes.map((p) => p.net.jsWireKB)),
      jsDecodedKB: median(passes.map((p) => p.net.jsDecodedKB)),
      mediaWireKB: median(passes.map((p) => p.net.mediaWireKB)),
      neuralWireKB: median(passes.map((p) => p.net.neuralWireKB)),
      fcpMs: median(passes.map((p) => p.vitals.fcpMs)),
      lcpMs: median(passes.map((p) => p.vitals.lcpMs)),
      lcpElement: passes[1].vitals.lcpElement,
      clsSessionWindow: median(passes.map((p) => p.vitals.clsSessionWindow)),
      clsRawSum: median(passes.map((p) => p.vitals.clsRawSum)),
      customObservationBlockingMs: median(passes.map((p) => p.vitals.customObservationBlockingMs)),
      longTaskCount: median(passes.map((p) => p.vitals.longTaskCount)),
      heapMB: median(passes.map((p) => p.vitals.heapMB)),
    };
  }
  await browser.close();
  const outPath = path.join(ART_DIR, "custom-perf-summary.json");
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
})();
