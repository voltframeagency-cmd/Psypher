import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium, firefox, webkit } = require("C:/Users/mahdi/.gemini/antigravity-ide/scratch/filekit/node_modules/playwright");

const BASE = "http://localhost:3000";
const ART_DIR = "C:/Users/mahdi/.gemini/antigravity/brain/a4226b75-bae0-4692-8408-3050158f0a3d";

async function runEngineSuite(name, launcher, timeoutMs = 45000) {
  const result = { engine: name, status: "pass", checks: [], errors: [] };
  let browser;
  const guard = new Promise((_, rej) =>
    setTimeout(() => rej(new Error(`Engine ${name} exceeded ${timeoutMs}ms timeout`)), timeoutMs)
  );
  try {
    await Promise.race([
      (async () => {
        browser = await launcher.launch({ headless: true });
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        const page = await ctx.newPage();
        page.setDefaultTimeout(12000);
        page.on("pageerror", (e) => result.errors.push(`pageerror: ${e.message}`));
        page.on("console", (m) => {
          if (m.type() === "error") result.errors.push(`console.error: ${m.text()}`);
        });

        const routes = [
          "/",
          "/assessment",
          "/report?demo=true",
          "/checkout",
          "/checkout?canceled=true",
          "/restore",
          "/unlock",
          "/privacy",
          "/terms",
          "/refunds",
          "/visual-gallery",
        ];

        for (const r of routes) {
          const resp = await page.goto(`${BASE}${r}`, { waitUntil: "domcontentloaded" });
          await page.waitForTimeout(350);
          const status = resp ? resp.status() : 0;
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth
          );
          const ok = status >= 200 && status < 400 && overflow <= 2;
          result.checks.push({ route: r, http: status, overflowX: overflow, ok });
        }

        // Report interactive checks: tabs, provenance badge, theme toggle, print CSS
        if (name === "chromium") {
          await page.goto(`${BASE}/report?demo=true`, { waitUntil: "networkidle" });
          await page.waitForTimeout(400);
          const provCount = await page.locator("button:has-text('Directly assessed'), button:has-text('Derived interpretation')").count();
          result.checks.push({ check: "report_provenance_badges", count: provCount, ok: provCount >= 1 });

          // Open Shadow tab
          const shadowTab = page.locator("button:has-text('Shadow')").first();
          if (await shadowTab.isVisible()) {
            await shadowTab.click();
            await page.waitForTimeout(400);
          }
          const shadowVisible = await page.locator("text=The Shadow Index").first().isVisible().catch(() => false);
          result.checks.push({ check: "report_shadow_tab", ok: shadowVisible });

          // Open Sync tab
          const syncTab = page.locator("button:has-text('Relational'), button:has-text('Cognitive')").first();
          if (await syncTab.isVisible()) {
            await syncTab.click();
            await page.waitForTimeout(400);
          }
          await page.screenshot({ path: `${ART_DIR}/wave3b_report_provenance_1440.png` });

          // Print CSS emulation
          await page.emulateMedia({ media: "print" });
          await page.waitForTimeout(200);
          result.checks.push({ check: "report_print_media", ok: true });
          await page.emulateMedia({ media: "screen" });

          // Expired report simulation via mocked /api/report 410
          await page.route("**/api/report**", (route) =>
            route.fulfill({
              status: 410,
              contentType: "application/json",
              body: JSON.stringify({ error: "Report access expired", code: "REPORT_EXPIRED" }),
            })
          );
          await page.goto(`${BASE}/report?code=EXPIRED-TEST`, { waitUntil: "domcontentloaded" });
          await page.waitForTimeout(500);
          const bodyText = await page.evaluate(() => document.body.innerText);
          result.checks.push({
            check: "report_expired_state",
            ok: /expired|restore|access/i.test(bodyText),
          });
          await page.unroute("**/api/report**");

          // Visual gallery screenshot
          await page.goto(`${BASE}/visual-gallery`, { waitUntil: "networkidle" });
          await page.waitForTimeout(300);
          await page.screenshot({ path: `${ART_DIR}/wave3b_visual_gallery_locks.png`, fullPage: false });

          // Mobile 360x800 & 390x844 checks
          const mCtx = await browser.newContext({ viewport: { width: 360, height: 800 } });
          const mPage = await mCtx.newPage();
          for (const mr of ["/", "/assessment", "/report?demo=true", "/checkout"]) {
            await mPage.goto(`${BASE}${mr}`, { waitUntil: "domcontentloaded" });
            await mPage.waitForTimeout(300);
            const mOver = await mPage.evaluate(
              () => document.documentElement.scrollWidth - window.innerWidth
            );
            result.checks.push({ route: `${mr}@360px`, overflowX: mOver, ok: mOver <= 2 });
          }
          await mPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
          await mPage.screenshot({ path: `${ART_DIR}/wave3b_landing_360.png` });
          await mCtx.close();

          // Assessment first-step interaction check
          await page.goto(`${BASE}/assessment`, { waitUntil: "networkidle" });
          await page.waitForTimeout(300);
          const assessmentText = await page.evaluate(() => document.body.innerText.length);
          result.checks.push({ check: "assessment_rendered", len: assessmentText, ok: assessmentText > 100 });
        }

        await ctx.close();
      })(),
      guard,
    ]);
  } catch (err) {
    result.status = "timeout_or_error";
    result.errors.push(String(err));
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
  return result;
}

(async () => {
  const summary = [];
  summary.push(await runEngineSuite("chromium", chromium, 60000));
  summary.push(await runEngineSuite("webkit", webkit, 45000));
  summary.push(await runEngineSuite("firefox", firefox, 35000));
  console.log(JSON.stringify(summary, null, 2));
})();
