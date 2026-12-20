import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("C:/Users/mahdi/.gemini/antigravity-ide/scratch/filekit/node_modules/playwright");

const BASE = "http://localhost:3000";
const RUNS = 3;

function median(values) {
  const sorted = [...values].filter((v) => typeof v === "number" && Number.isFinite(v)).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

async function runPass(browser, { label, viewport, warm, scroll }) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();

  if (warm) {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
  }

  let jsBytes = 0;
  let imgBytes = 0;
  let mediaBytes = 0;
  let neuralBytes = 0;
  let totalBytes = 0;
  let neuralCount = 0;

  page.on("response", async (res) => {
    try {
      const req = res.request();
      const type = req.resourceType();
      const url = res.url();
      const headers = res.headers();
      let sz = Number(headers["content-length"] || 0);
      if (!sz) {
        const buf = await res.body().catch(() => null);
        sz = buf ? buf.length : 0;
      }
      totalBytes += sz;
      if (type === "script") jsBytes += sz;
      if (type === "image") imgBytes += sz;
      if (type === "media" || url.endsWith(".mp4")) mediaBytes += sz;
      if (url.includes("neural_sequence")) {
        neuralBytes += sz;
        neuralCount += 1;
      }
    } catch {
      // Ignore aborted responses
    }
  });

  await page.addInitScript(() => {
    window.__perf = { lcp: null, cls: 0, tbt: 0 };
    try {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) window.__perf.lcp = Math.round(last.startTime);
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (!e.hadRecentInput) window.__perf.cls += e.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.duration > 50) window.__perf.tbt += e.duration - 50;
        }
      }).observe({ type: "longtask", buffered: true });
    } catch {
      // unsupported observer
    }
  });

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);

  const initialSnapshot = {
    jsKB: Math.round(jsBytes / 1024),
    imgKB: Math.round(imgBytes / 1024),
    mediaKB: Math.round(mediaBytes / 1024),
    neuralKB: Math.round(neuralBytes / 1024),
    neuralFrames: neuralCount,
    totalKB: Math.round(totalBytes / 1024),
  };

  if (scroll) {
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= height; y += 900) {
      await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), y);
      await page.waitForTimeout(180);
    }
    await page.waitForTimeout(600);
  }

  const vitals = await page.evaluate(() => ({
    lcpMs: window.__perf?.lcp ?? null,
    cls: Number((window.__perf?.cls ?? 0).toFixed(4)),
    tbtMs: Math.round(window.__perf?.tbt ?? 0),
    heapMB: performance.memory
      ? Number((performance.memory.usedJSHeapSize / (1024 * 1024)).toFixed(2))
      : null,
  }));

  const postScrollSnapshot = {
    jsKB: Math.round(jsBytes / 1024),
    imgKB: Math.round(imgBytes / 1024),
    mediaKB: Math.round(mediaBytes / 1024),
    neuralKB: Math.round(neuralBytes / 1024),
    neuralFrames: neuralCount,
    totalKB: Math.round(totalBytes / 1024),
  };

  await ctx.close();
  return { label, initial: initialSnapshot, postScroll: postScrollSnapshot, vitals };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const configs = [
    { label: "desktop_cold", viewport: { width: 1440, height: 900 }, warm: false, scroll: true },
    { label: "desktop_warm", viewport: { width: 1440, height: 900 }, warm: true, scroll: false },
    { label: "mobile_cold", viewport: { width: 390, height: 844 }, warm: false, scroll: true },
    { label: "mobile_warm", viewport: { width: 390, height: 844 }, warm: true, scroll: false },
  ];

  const report = {};
  for (const cfg of configs) {
    const passes = [];
    for (let i = 0; i < RUNS; i++) {
      passes.push(await runPass(browser, cfg));
    }
    report[cfg.label] = {
      runs: RUNS,
      initialMedian: {
        jsKB: median(passes.map((p) => p.initial.jsKB)),
        imgKB: median(passes.map((p) => p.initial.imgKB)),
        mediaKB: median(passes.map((p) => p.initial.mediaKB)),
        neuralKB: median(passes.map((p) => p.initial.neuralKB)),
        neuralFrames: median(passes.map((p) => p.initial.neuralFrames)),
        totalKB: median(passes.map((p) => p.initial.totalKB)),
      },
      postScrollMedian: {
        jsKB: median(passes.map((p) => p.postScroll.jsKB)),
        imgKB: median(passes.map((p) => p.postScroll.imgKB)),
        mediaKB: median(passes.map((p) => p.postScroll.mediaKB)),
        neuralKB: median(passes.map((p) => p.postScroll.neuralKB)),
        neuralFrames: median(passes.map((p) => p.postScroll.neuralFrames)),
        totalKB: median(passes.map((p) => p.postScroll.totalKB)),
      },
      vitalsMedian: {
        lcpMs: median(passes.map((p) => p.vitals.lcpMs)),
        cls: median(passes.map((p) => p.vitals.cls)),
        tbtMs: median(passes.map((p) => p.vitals.tbtMs)),
        heapMB: median(passes.map((p) => p.vitals.heapMB)),
      },
    };
  }

  // Also capture /report?demo=true transfer
  const rCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const rPage = await rCtx.newPage();
  let rTotal = 0, rJs = 0, rImg = 0;
  rPage.on("response", async (res) => {
    try {
      const sz = Number(res.headers()["content-length"] || 0) || (await res.body().catch(() => null))?.length || 0;
      rTotal += sz;
      const t = res.request().resourceType();
      if (t === "script") rJs += sz;
      if (t === "image") rImg += sz;
    } catch {}
  });
  await rPage.goto(`${BASE}/report?demo=true`, { waitUntil: "networkidle" });
  await rPage.waitForTimeout(400);
  report.report_demo_cold = {
    totalKB: Math.round(rTotal / 1024),
    jsKB: Math.round(rJs / 1024),
    imgKB: Math.round(rImg / 1024),
  };
  await rCtx.close();

  await browser.close();
  console.log(JSON.stringify(report, null, 2));
})();
