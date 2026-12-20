import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("C:/Users/mahdi/.gemini/antigravity-ide/scratch/filekit/node_modules/playwright");

const BASE = "http://localhost:3000";
const RUNS = 3;

function median(arr) {
  const s = arr.filter((v) => typeof v === "number" && Number.isFinite(v)).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? Number(((s[m - 1] + s[m]) / 2).toFixed(2)) : Number(s[m].toFixed(2));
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
    window.__p = { fcp: null, lcp: null, cls: 0, tbt: 0, longTasks: 0 };
    try {
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (e.name === "first-contentful-paint") window.__p.fcp = Math.round(e.startTime);
      }).observe({ type: "paint", buffered: true });
      new PerformanceObserver((l) => {
        const es = l.getEntries();
        if (es.length) window.__p.lcp = Math.round(es[es.length - 1].startTime);
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) window.__p.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          if (e.duration > 50) {
            window.__p.tbt += e.duration - 50;
            window.__p.longTasks += 1;
          }
        }
      }).observe({ type: "longtask", buffered: true });
    } catch {}
  });

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  const summarize = () => {
    let wire = 0, decoded = 0, jsWire = 0, jsDecoded = 0, mediaWire = 0, neuralWire = 0;
    for (const r of net.values()) {
      wire += r.wire;
      decoded += r.decoded;
      if (r.type === "Script") {
        jsWire += r.wire;
        jsDecoded += r.decoded;
      }
      if (r.url.includes(".mp4")) mediaWire += r.wire;
      if (r.url.includes("neural_sequence")) neuralWire += r.wire;
    }
    return {
      wireKB: Math.round(wire / 1024),
      decodedKB: Math.round(decoded / 1024),
      jsWireKB: Math.round(jsWire / 1024),
      jsDecodedKB: Math.round(jsDecoded / 1024),
      mediaWireKB: Math.round(mediaWire / 1024),
      neuralWireKB: Math.round(neuralWire / 1024),
    };
  };

  const initialNet = summarize();
  const initialVitals = await page.evaluate(() => ({
    fcpMs: window.__p.fcp,
    lcpMs: window.__p.lcp,
    cls: Number(window.__p.cls.toFixed(4)),
    tbtMs: Math.round(window.__p.tbt),
    longTasks: window.__p.longTasks,
    heapMB: performance.memory ? Number((performance.memory.usedJSHeapSize / 1048576).toFixed(2)) : null,
  }));

  await ctx.close();
  return { initialNet, initialVitals };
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

  const out = {};
  for (const cfg of configs) {
    const passes = [];
    for (let i = 0; i < RUNS; i++) passes.push(await runPass(browser, cfg));
    out[cfg.name] = {
      runs: RUNS,
      wireKB: median(passes.map((p) => p.initialNet.wireKB)),
      decodedKB: median(passes.map((p) => p.initialNet.decodedKB)),
      jsWireKB: median(passes.map((p) => p.initialNet.jsWireKB)),
      jsDecodedKB: median(passes.map((p) => p.initialNet.jsDecodedKB)),
      mediaWireKB: median(passes.map((p) => p.initialNet.mediaWireKB)),
      neuralWireKB: median(passes.map((p) => p.initialNet.neuralWireKB)),
      fcpMs: median(passes.map((p) => p.initialVitals.fcpMs)),
      lcpMs: median(passes.map((p) => p.initialVitals.lcpMs)),
      cls: median(passes.map((p) => p.initialVitals.cls)),
      tbtMs: median(passes.map((p) => p.initialVitals.tbtMs)),
      longTasks: median(passes.map((p) => p.initialVitals.longTasks)),
      heapMB: median(passes.map((p) => p.initialVitals.heapMB)),
    };
  }
  await browser.close();
  console.log(JSON.stringify(out, null, 2));
})();
