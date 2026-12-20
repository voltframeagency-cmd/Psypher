import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("C:/Users/mahdi/.gemini/antigravity-ide/scratch/filekit/node_modules/playwright");

const BASE = "http://localhost:3000";

async function measureScenario(browser, name, fn) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__cls = { total: 0, entries: [] };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (!e.hadRecentInput) {
          window.__cls.total += e.value;
          window.__cls.entries.push({
            value: Number(e.value.toFixed(4)),
            start: Math.round(e.startTime),
            sources: (e.sources || []).map((s) =>
              s.node ? `${s.node.tagName}.${String(s.node.className || "").slice(0, 40)}` : "null"
            ),
          });
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await fn(page);
  await page.waitForTimeout(400);
  const res = await page.evaluate(() => ({
    cls: Number(window.__cls.total.toFixed(4)),
    entries: window.__cls.entries.slice(0, 8),
  }));
  await ctx.close();
  return { scenario: name, ...res };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const results = [];

  results.push(await measureScenario(browser, "1_initial_load_no_interaction", async (page) => {
    await page.waitForTimeout(1000);
  }));

  results.push(await measureScenario(browser, "2_gradual_user_scroll", async (page) => {
    for (let i = 0; i < 16; i++) {
      await page.mouse.wheel(0, 450);
      await page.waitForTimeout(140);
    }
  }));

  results.push(await measureScenario(browser, "3_fast_scroll", async (page) => {
    const h = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= h; y += 1400) {
      await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), y);
      await page.waitForTimeout(80);
    }
  }));

  results.push(await measureScenario(browser, "4_reverse_scroll", async (page) => {
    const h = await page.evaluate(() => document.body.scrollHeight);
    await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), h);
    await page.waitForTimeout(250);
    for (let y = h; y >= 0; y -= 900) {
      await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), y);
      await page.waitForTimeout(100);
    }
  }));

  results.push(await measureScenario(browser, "5_programmatic_scroll", async (page) => {
    await page.evaluate(() => window.scrollTo(0, 3200));
    await page.waitForTimeout(250);
    await page.evaluate(() => window.scrollTo(0, 5200));
  }));

  results.push(await measureScenario(browser, "6_viewport_resize", async (page) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.waitForTimeout(250);
    await page.setViewportSize({ width: 1440, height: 900 });
  }));

  results.push(await measureScenario(browser, "7_refresh_at_scroll_position", async (page) => {
    await page.evaluate(() => window.scrollTo(0, 2200));
    await page.waitForTimeout(250);
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(500);
  }));

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
})();
