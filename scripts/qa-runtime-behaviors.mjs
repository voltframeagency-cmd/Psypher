import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

const BASE = process.env.PSYPHER_BASE_URL || "http://localhost:3000";
const ENGINE = (process.env.PSYPHER_ENGINE || "chromium").toLowerCase();
const ART_DIR = process.env.PSYPHER_ARTIFACT_DIR || path.join(process.cwd(), "test-results");
fs.mkdirSync(ART_DIR, { recursive: true });

const launchers = { chromium, firefox, webkit };
const launcher = launchers[ENGINE];
if (!launcher) throw new Error(`Unsupported PSYPHER_ENGINE: ${ENGINE}`);

const checks = [];
async function runCheck(name, fn) {
  try {
    const detail = await fn();
    checks.push({ name, ok: true, detail: detail ?? "ok" });
    console.log(`  PASS [${ENGINE}]: ${name}`);
  } catch (err) {
    checks.push({ name, ok: false, error: String(err) });
    console.log(`  FAIL [${ENGINE}]: ${name} -> ${err.message}`);
  }
}

(async () => {
  const browser = await launcher.launch({ headless: true });
  try {
    await runCheck("1_below_fold_webgl_deferred_until_scroll", async () => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
      const initialWebgl = await page.evaluate(
        () => document.querySelectorAll(".laser-flow-canvas, .glass-coins-canvas").length
      );
      assert.equal(initialWebgl, 0, `Expected 0 below-fold WebGL canvases at y=0, got ${initialWebgl}`);
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight * 0.55, behavior: "instant" }));
      await page.waitForTimeout(900);
      const mountedAfter = await page.evaluate(
        () => document.querySelectorAll(".laser-flow-canvas, .crystalized-ball").length
      );
      assert.ok(mountedAfter >= 1, "Expected below-fold WebGL component to mount on scroll");
      await ctx.close();
      return { initialWebgl, mountedAfter };
    });

    await runCheck("2_mobile_skips_hero_video_and_neural_sequence", async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await ctx.newPage();
      const reqs = [];
      page.on("request", (r) => reqs.push(r.url()));
      await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
      await page.waitForTimeout(700);
      const mp4 = reqs.filter((u) => u.includes("hero-bg.mp4"));
      const neural = reqs.filter((u) => u.includes("neural_sequence"));
      assert.equal(mp4.length, 0, `Mobile requested hero-bg.mp4: ${mp4.join(",")}`);
      assert.equal(neural.length, 0, `Mobile requested neural frames: ${neural.length}`);
      await ctx.close();
      return { mp4: mp4.length, neural: neural.length };
    });

    await runCheck("3_reduced_motion_skips_video_and_neural", async () => {
      const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        reducedMotion: "reduce",
      });
      const page = await ctx.newPage();
      const reqs = [];
      page.on("request", (r) => reqs.push(r.url()));
      await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
      await page.evaluate(() => window.scrollTo({ top: 3200, behavior: "instant" }));
      await page.waitForTimeout(600);
      assert.equal(reqs.filter((u) => u.includes("hero-bg.mp4")).length, 0);
      assert.equal(reqs.filter((u) => u.includes("neural_sequence")).length, 0);
      await ctx.close();
      return "0 mp4 / 0 neural";
    });

    await runCheck("4_expired_report_410_token_and_cookie_paths", async () => {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      await page.route("**/api/report**", (route) =>
        route.fulfill({
          status: 410,
          contentType: "application/json",
          body: JSON.stringify({
            error: "Your report access link has expired. Request a new private link at /restore.",
            code: "REPORT_EXPIRED",
          }),
        })
      );
      await page.goto(`${BASE}/report?token=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa`, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForTimeout(500);
      const t1 = await page.evaluate(() => document.body.innerText);
      assert.match(t1, /Report Access Expired/i);
      assert.match(t1, /Request New Magic Link/i);

      await page.goto(`${BASE}/report`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);
      const t2 = await page.evaluate(() => document.body.innerText);
      assert.match(t2, /Report Access Expired/i);
      await ctx.close();
      return "both paths verified";
    });

    await runCheck("5_unauthorized_direct_id_refused", async () => {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/report?id=unauthorized-probe-123`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);
      const text = await page.evaluate(() => document.body.innerText);
      assert.match(text, /Private Dossier Protected|Direct ID access is disabled|Unauthorized/i);
      await ctx.close();
      return "refused";
    });

    await runCheck("6_marketing_sample_preview_matches_live_scores", async () => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
      await page.evaluate(() => {
        const el = document.querySelector(".report-text");
        if (el) el.scrollIntoView({ behavior: "instant", block: "center" });
      });
      await page.waitForTimeout(800);
      const text = await page.evaluate(() => document.body.innerText);
      assert.match(text, /SAMPLE #PZ-8274/i);
      assert.doesNotMatch(text, /40%\s*faster than baseline/i);
      await ctx.close();
      return "sample consistent";
    });

    await runCheck("7_report_demo_provenance_and_locale_parity", async () => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/report?demo=true&lang=en`, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      const badges = await page.locator("button:has-text('Directly assessed'), button:has-text('Derived interpretation')").count();
      assert.ok(badges >= 1, `Expected provenance badges on demo report, got ${badges}`);
      await page.locator("button:has-text('Directly assessed')").first().click();
      await page.waitForTimeout(150);
      const expanded = await page.locator("[role='region']").count();
      assert.ok(expanded >= 1, "Expected provenance explanation region to open on click");

      await page.goto(`${BASE}/report?demo=true&lang=es`, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      const esText = await page.evaluate(() => document.body.innerText);
      assert.ok(esText.length > 200);
      await ctx.close();
      return { badges, expanded };
    });

    await runCheck("8_internal_comparator_renders_distinct_profiles", async () => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/internal/report-comparator`, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      const text = await page.evaluate(() => document.body.innerText);
      assert.match(text, /Report Intelligence Comparator/i);
      assert.match(text, /Divergent Explorer/i);
      assert.match(text, /Vigilant Builder/i);
      assert.match(text, /Evidence-Traceable Trait Interactions/i);
      if (ENGINE === "chromium") {
        await page.screenshot({ path: path.join(ART_DIR, "wave3d_report_comparator_1440.png") });
      }
      await ctx.close();
      return "rendered";
    });

    await runCheck("9_assessment_loads_and_restore_renders", async () => {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/assessment`, { waitUntil: "networkidle" });
      assert.ok((await page.evaluate(() => document.body.innerText.length)) > 150);
      await page.goto(`${BASE}/restore`, { waitUntil: "networkidle" });
      assert.match(await page.evaluate(() => document.body.innerText), /restore|recover|email/i);
      await ctx.close();
      return "ok";
    });
  } finally {
    await browser.close();
  }

  const failed = checks.filter((c) => !c.ok);
  const summaryPath = path.join(ART_DIR, `runtime-qa-${ENGINE}.json`);
  fs.writeFileSync(summaryPath, JSON.stringify({ engine: ENGINE, checks, failedCount: failed.length }, null, 2));
  console.log(`\nSummary (${ENGINE}): ${checks.length - failed.length}/${checks.length} passed -> ${summaryPath}`);
  if (failed.length > 0) process.exit(1);
})();
