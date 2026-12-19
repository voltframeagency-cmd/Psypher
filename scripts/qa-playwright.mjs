import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium, firefox, webkit } = require(
  "C:/Users/mahdi/.gemini/antigravity-ide/scratch/filekit/node_modules/playwright"
);

const BASE_URL = process.env.QA_BASE_URL || "http://127.0.0.1:3100";
const OUT_DIR = "C:/Users/mahdi/Downloads/psypher/public/qa-screenshots";
const ARTIFACT_DIR =
  "C:/Users/mahdi/.gemini/antigravity/brain/a4226b75-bae0-4692-8408-3050158f0a3d";

fs.mkdirSync(OUT_DIR, { recursive: true });

const ROUTES = [
  { name: "landing", path: "/" },
  { name: "assessment", path: "/assessment" },
  { name: "checkout", path: "/checkout" },
  { name: "report_demo", path: "/report?demo=true" },
  { name: "unlock", path: "/unlock" },
  { name: "restore", path: "/restore" },
  { name: "visual_gallery", path: "/visual-gallery" },
  { name: "privacy", path: "/privacy" },
  { name: "terms", path: "/terms" },
  { name: "refunds", path: "/refunds" },
  { name: "not_found", path: "/nonexistent-route-404", expect404: true },
];

const CHROMIUM_VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

const CROSS_BROWSER_VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];

const RESULTS = {
  timestamp: new Date().toISOString(),
  baseUrl: BASE_URL,
  runs: [],
  summary: { total: 0, passed: 0, warnings: 0, failed: 0 },
};

async function runCheck(browserName, browser, route, vp, takeShot) {
  const context = await browser.newContext({ viewport: vp });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  page.on("requestfailed", (req) => {
    const url = req.url();
    if (!url.includes("favicon")) {
      failedRequests.push(`${url} (${req.failure()?.errorText || "failed"})`);
    }
  });

  const url = `${BASE_URL}${route.path}`;
  let status = 0;
  let overflowPx = 0;
  let brokenImages = [];
  let loadMs = 0;
  let transferBytes = 0;

  try {
    const t0 = Date.now();
    const res = await page.goto(url, { waitUntil: "load", timeout: 20000 });
    loadMs = Date.now() - t0;
    status = res?.status() ?? 0;

    await page.waitForTimeout(route.name === "report_demo" ? 1600 : 400);

    const metrics = await page.evaluate(() => {
      const overflow = Math.max(
        0,
        document.documentElement.scrollWidth - window.innerWidth
      );
      const imgs = Array.from(document.querySelectorAll("img"));
      const broken = imgs
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute("src") || "(no src)");
      const entries = performance.getEntriesByType("resource");
      const bytes = entries.reduce(
        (sum, e) => sum + (e.transferSize || 0),
        0
      );
      return { overflow, broken, bytes };
    });

    overflowPx = metrics.overflow;
    brokenImages = metrics.broken;
    transferBytes = metrics.bytes;

    if (takeShot) {
      const fileName = `${browserName}-${route.name}-${vp.width}x${vp.height}.png`;
      const fullPath = path.join(OUT_DIR, fileName);
      await page.screenshot({ path: fullPath, fullPage: false });
      if (
        browserName === "chromium" &&
        vp.width === 1440 &&
        ["landing", "checkout", "report_demo", "visual_gallery"].includes(route.name)
      ) {
        fs.copyFileSync(fullPath, path.join(ARTIFACT_DIR, `qa_${route.name}_1440.png`));
      }
    }
  } catch (err) {
    pageErrors.push(`NAV_ERROR: ${err.message}`);
  } finally {
    await context.close();
  }

  const statusOk = route.expect404 ? status === 404 : status >= 200 && status < 400;
  const hardFail = !statusOk || pageErrors.length > 0;
  const warn =
    overflowPx > 2 || brokenImages.length > 0 || consoleErrors.length > 0;

  RESULTS.summary.total++;
  if (hardFail) RESULTS.summary.failed++;
  else if (warn) RESULTS.summary.warnings++;
  else RESULTS.summary.passed++;

  RESULTS.runs.push({
    browser: browserName,
    route: route.path,
    viewport: `${vp.width}x${vp.height}`,
    status,
    loadMs,
    transferKB: Math.round(transferBytes / 1024),
    overflowPx,
    brokenImages,
    consoleErrors,
    pageErrors,
    failedRequests,
    verdict: hardFail ? "FAIL" : warn ? "WARN" : "PASS",
  });
}

async function main() {
  console.log("=== PSYPHER CROSS-BROWSER PLAYWRIGHT QA ===");
  // 1. Chromium: all routes at 1440x900 + key routes across all 8 viewports
  const chrom = await chromium.launch({ headless: true, timeout: 15000 });
  console.log("  Launched chromium");
  try {
    for (const route of ROUTES) {
      await runCheck("chromium", chrom, route, { width: 1440, height: 900 }, true);
    }
    const responsiveRoutes = ROUTES.filter((r) =>
      ["landing", "assessment", "checkout", "report_demo", "visual_gallery"].includes(r.name)
    );
    for (const route of responsiveRoutes) {
      for (const vp of CHROMIUM_VIEWPORTS) {
        if (vp.width === 1440) continue;
        await runCheck("chromium", chrom, route, vp, vp.width === 390);
      }
    }
  } finally {
    await chrom.close();
  }

  // 2. Firefox & WebKit: representative desktop + mobile
  const skipEngines = new Set(
    (process.env.QA_SKIP_ENGINES || "").split(",").map((s) => s.trim()).filter(Boolean)
  );
  for (const [name, launcher] of [
    ["firefox", firefox],
    ["webkit", webkit],
  ]) {
    if (skipEngines.has(name)) {
      console.log(`  Skipped ${name} (QA_SKIP_ENGINES)`);
      continue;
    }
    let inst;
    try {
      inst = await launcher.launch({ headless: true, timeout: 12000 });
      console.log(`  Launched ${name}`);
      for (const route of ROUTES.filter((r) =>
        ["landing", "assessment", "checkout", "report_demo", "unlock"].includes(r.name)
      )) {
        for (const vp of CROSS_BROWSER_VIEWPORTS) {
          await runCheck(name, inst, route, vp, vp.width === 1440 && route.name === "landing");
        }
      }
    } catch (err) {
      console.log(`  [ENGINE_ERROR] ${name}: ${err.message}`);
      RESULTS.runs.push({
        browser: name,
        route: "(launch)",
        viewport: "n/a",
        status: 0,
        verdict: "FAIL",
        pageErrors: [err.message],
      });
      RESULTS.summary.total++;
      RESULTS.summary.failed++;
    } finally {
      if (inst) await inst.close();
    }
  }

  const outJson = path.join(OUT_DIR, "qa-results.json");
  fs.writeFileSync(outJson, JSON.stringify(RESULTS, null, 2));

  console.log("\nSUMMARY:", JSON.stringify(RESULTS.summary));
  for (const r of RESULTS.runs) {
    if (r.verdict !== "PASS") {
      console.log(
        `  [${r.verdict}] ${r.browser} ${r.route} @ ${r.viewport} | status=${r.status} overflow=${r.overflowPx}px brokenImgs=${r.brokenImages.length} consoleErr=${r.consoleErrors.length} pageErr=${r.pageErrors.length}`
      );
      if (r.brokenImages.length) console.log("     broken:", r.brokenImages);
      if (r.consoleErrors.length) console.log("     console:", r.consoleErrors.slice(0, 2));
      if (r.pageErrors.length) console.log("     pageErr:", r.pageErrors.slice(0, 2));
    }
  }
}

main().catch((err) => {
  console.error("QA SCRIPT ERROR:", err);
  process.exit(1);
});
