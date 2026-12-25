import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

const BASE = process.env.PSYPHER_BASE_URL || "http://localhost:3000";
const ENGINE = (process.env.PSYPHER_ENGINE || "chromium").toLowerCase();
const ART_DIR = process.env.PSYPHER_ARTIFACT_DIR || path.join(process.cwd(), "test-results");
const EXPECT_INTERNAL_ENABLED = process.env.PSYPHER_EXPECT_INTERNAL_ENABLED === "true";

fs.mkdirSync(ART_DIR, { recursive: true });

const launchers = { chromium, firefox, webkit };
const launcher = launchers[ENGINE];
if (!launcher) throw new Error(`Unsupported PSYPHER_ENGINE: ${ENGINE}`);

const RUNTIME_ERROR_PATTERNS = [
  /PSYPHER \/\/ RUNTIME RECOVERY/i,
  /We hit an unexpected interruption/i,
];

function attachDiagnostics(page) {
  const pageErrors = [];
  const consoleErrors = [];
  const consoleWarnings = [];
  page.on("pageerror", (err) => {
    pageErrors.push(err?.stack || err?.message || String(err));
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    } else if (msg.type() === "warning" && /WebGL|CrystalizedBall|LaserFlow|GlassCoins/i.test(msg.text())) {
      consoleWarnings.push(msg.text());
    }
  });
  return { pageErrors, consoleErrors, consoleWarnings };
}

async function assertNoAppCrash(page, diag, label) {
  const bodyText = await page.evaluate(() => document.body?.innerText || "");
  for (const pat of RUNTIME_ERROR_PATTERNS) {
    if (pat.test(bodyText)) {
      throw new Error(
        `[${label}] Application error boundary rendered! Matched ${pat}. pageErrors=${JSON.stringify(diag.pageErrors)} consoleErrors=${JSON.stringify(diag.consoleErrors)}`
      );
    }
  }
  if (diag.pageErrors.length > 0) {
    throw new Error(
      `[${label}] Uncaught pageerror(s): ${diag.pageErrors.join(" | ")}`
    );
  }
}

const checks = [];

async function runCheckWithContext(browser, name, contextOptions, fn) {
  const ctx = await browser.newContext(contextOptions);
  const page = await ctx.newPage();
  const diag = attachDiagnostics(page);
  await ctx.tracing.start({ screenshots: true, snapshots: true }).catch(() => {});
  let failed = false;
  try {
    const detail = await fn({ ctx, page, diag });
    checks.push({
      name,
      ok: true,
      detail: detail ?? "ok",
      consoleWarnings: diag.consoleWarnings.slice(0, 6),
    });
    console.log(`  PASS [${ENGINE}]: ${name}`);
  } catch (err) {
    failed = true;
    const shotPath = path.join(ART_DIR, `fail-${ENGINE}-${name}.png`);
    const tracePath = path.join(ART_DIR, `trace-${ENGINE}-${name}.zip`);
    await page.screenshot({ path: shotPath, fullPage: false }).catch(() => {});
    await ctx.tracing.stop({ path: tracePath }).catch(() => {});
    const webglProbe = await page
      .evaluate(() => {
        try {
          const c = document.createElement("canvas");
          const gl2 = c.getContext("webgl2");
          return {
            hasWebGL2: Boolean(gl2),
            states: Array.from(document.querySelectorAll("[data-webgl-component]")).map((el) => ({
              component: el.getAttribute("data-webgl-component"),
              state: el.getAttribute("data-webgl-state"),
            })),
          };
        } catch (e) {
          return { probeError: String(e) };
        }
      })
      .catch(() => null);
    checks.push({
      name,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      pageErrors: diag.pageErrors,
      consoleErrors: diag.consoleErrors.slice(0, 10),
      consoleWarnings: diag.consoleWarnings.slice(0, 10),
      webglProbe,
      screenshot: path.basename(shotPath),
      trace: fs.existsSync(tracePath) ? path.basename(tracePath) : null,
    });
    console.log(`  FAIL [${ENGINE}]: ${name} -> ${err instanceof Error ? err.message : err}`);
  } finally {
    if (!failed) {
      await ctx.tracing.stop().catch(() => {});
    }
    await ctx.close().catch(() => {});
  }
}

(async () => {
  const browser = await launcher.launch({ headless: true });
  try {
    // 1. Below-fold WebGL deferred until scroll; settles to either active WebGL2 OR graceful static fallback
    await runCheckWithContext(
      browser,
      "1_below_fold_webgl_deferred_until_scroll",
      { viewport: { width: 1440, height: 900 } },
      async ({ page, diag }) => {
        await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
        await page.locator('[data-testid="lazy-crystalized-ball"]').waitFor({ state: "attached", timeout: 10000 });
        await assertNoAppCrash(page, diag, "initial");

        const initial = await page.evaluate(() => ({
          ballMounted: document.querySelector('[data-testid="lazy-crystalized-ball"]')?.getAttribute("data-lazy-mounted"),
          laserMounted: document.querySelector('[data-testid="lazy-laser-flow"]')?.getAttribute("data-lazy-mounted"),
          coinsMounted: document.querySelector('[data-testid="lazy-glass-coins"]')?.getAttribute("data-lazy-mounted"),
          activeCanvases: document.querySelectorAll(".laser-flow-canvas, .glass-coins-canvas").length,
        }));
        assert.equal(initial.laserMounted, "false", `Expected lazy-laser-flow deferred at y=0, got ${initial.laserMounted}`);
        assert.equal(initial.coinsMounted, "false", `Expected lazy-glass-coins deferred at y=0, got ${initial.coinsMounted}`);
        assert.equal(initial.activeCanvases, 0, `Expected 0 below-fold WebGL canvases at y=0, got ${initial.activeCanvases}`);

        // Scroll explicitly into Section 3 (CrystalizedBall)
        await page.locator('[data-testid="lazy-crystalized-ball"]').scrollIntoViewIfNeeded();
        await page.waitForFunction(
          () => {
            const host = document.querySelector('[data-testid="lazy-crystalized-ball"]');
            const stateEl = host?.querySelector('.crystalized-ball[data-webgl-component="crystalized-ball"]');
            const st = stateEl?.getAttribute("data-webgl-state");
            return host?.getAttribute("data-lazy-mounted") === "true" && (st === "active" || st === "fallback");
          },
          undefined,
          { timeout: 12000 }
        );
        await assertNoAppCrash(page, diag, "section3-crystalized-ball");
        const ballState = await page
          .locator('[data-testid="lazy-crystalized-ball"] .crystalized-ball[data-webgl-component="crystalized-ball"]')
          .first()
          .getAttribute("data-webgl-state");

        // Scroll explicitly into Section 4 (LaserFlow)
        await page.locator('[data-testid="lazy-laser-flow"]').scrollIntoViewIfNeeded();
        await page.waitForFunction(
          () => {
            const host = document.querySelector('[data-testid="lazy-laser-flow"]');
            const stateEl = host?.querySelector('.laser-flow-container[data-webgl-component="laser-flow"]');
            const st = stateEl?.getAttribute("data-webgl-state");
            return host?.getAttribute("data-lazy-mounted") === "true" && (st === "active" || st === "fallback");
          },
          undefined,
          { timeout: 12000 }
        );
        await assertNoAppCrash(page, diag, "section4-laser-flow");
        const laserState = await page
          .locator('[data-testid="lazy-laser-flow"] .laser-flow-container[data-webgl-component="laser-flow"]')
          .first()
          .getAttribute("data-webgl-state");

        return { initial, ballState, laserState };
      }
    );

    // 2. Mobile skips hero video and neural sequence
    await runCheckWithContext(
      browser,
      "2_mobile_skips_hero_video_and_neural_sequence",
      { viewport: { width: 390, height: 844 } },
      async ({ page, diag }) => {
        const reqs = [];
        page.on("request", (r) => reqs.push(r.url()));
        await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
        await page.locator("h1").waitFor({ state: "visible", timeout: 10000 });
        await assertNoAppCrash(page, diag, "mobile-landing");
        const mp4 = reqs.filter((u) => u.includes("hero-bg.mp4"));
        const neural = reqs.filter((u) => u.includes("neural_sequence"));
        assert.equal(mp4.length, 0, `Mobile requested hero-bg.mp4: ${mp4.join(",")}`);
        assert.equal(neural.length, 0, `Mobile requested neural frames: ${neural.length}`);
        return { mp4: mp4.length, neural: neural.length };
      }
    );

    // 3. Reduced motion skips hero video and neural sequence
    await runCheckWithContext(
      browser,
      "3_reduced_motion_skips_video_and_neural",
      { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" },
      async ({ page, diag }) => {
        const reqs = [];
        page.on("request", (r) => reqs.push(r.url()));
        await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
        await page.locator("#neural-canvas").scrollIntoViewIfNeeded();
        await page.waitForLoadState("networkidle").catch(() => {});
        await assertNoAppCrash(page, diag, "reduced-motion");
        assert.equal(reqs.filter((u) => u.includes("hero-bg.mp4")).length, 0, "Expected 0 hero-bg.mp4 under reduced motion");
        assert.equal(reqs.filter((u) => u.includes("neural_sequence")).length, 0, "Expected 0 neural_sequence frames under reduced motion");
        return "0 mp4 / 0 neural";
      }
    );

    // 4. Expired report HTTP 410 handling on token and cookie paths
    await runCheckWithContext(
      browser,
      "4_expired_report_410_token_and_cookie_paths",
      { viewport: { width: 1280, height: 800 } },
      async ({ page, diag }) => {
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
        await page.getByText(/Report Access Expired/i).waitFor({ state: "visible", timeout: 10000 });
        await page.getByText(/Request New Magic Link/i).waitFor({ state: "visible", timeout: 5000 });
        await assertNoAppCrash(page, diag, "expired-token");

        await page.goto(`${BASE}/report`, { waitUntil: "domcontentloaded" });
        await page.getByText(/Report Access Expired/i).waitFor({ state: "visible", timeout: 10000 });
        await assertNoAppCrash(page, diag, "expired-cookie");
        return "both paths verified";
      }
    );

    // 5. Unauthorized direct report ID refused
    await runCheckWithContext(
      browser,
      "5_unauthorized_direct_id_refused",
      { viewport: { width: 1280, height: 800 } },
      async ({ page, diag }) => {
        await page.goto(`${BASE}/report?id=unauthorized-probe-123`, { waitUntil: "domcontentloaded" });
        await page
          .getByText(/Private Dossier Protected|Direct ID access is disabled|Unauthorized/i)
          .first()
          .waitFor({ state: "visible", timeout: 10000 });
        await assertNoAppCrash(page, diag, "unauthorized-id");
        return "refused";
      }
    );

    // 6. Marketing sample preview #PZ-8274 renders cleanly and matches live computed scores numerically
    await runCheckWithContext(
      browser,
      "6_marketing_sample_preview_matches_live_scores",
      { viewport: { width: 1440, height: 900 } },
      async ({ page, diag }) => {
        await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
        await page.locator('[data-testid="lazy-report-preview"]').waitFor({ state: "attached", timeout: 10000 });
        await page.locator('[data-testid="lazy-report-preview"]').evaluate((el) =>
          el.scrollIntoView({ behavior: "instant", block: "center" })
        );
        const card = page.locator('[data-testid="marketing-preview-card"]');
        await card.waitFor({ state: "visible", timeout: 12000 });
        await assertNoAppCrash(page, diag, "marketing-preview");

        // Pin carousel to Slide 0 (Big Five BFI-2-S) and verify auto-cycle stops
        const slideButtons = card.locator('button[aria-label^="Show "]');
        if ((await slideButtons.count()) >= 1) {
          await slideButtons.first().click();
          await page.waitForFunction(
            () => {
              const el = document.querySelector('[data-testid="marketing-preview-card"]');
              return el?.getAttribute("data-active-layer-id") === "BIG5";
            },
            undefined,
            { timeout: 8000 }
          );
        }

        const cardText = await card.innerText();
        assert.match(cardText, /SAMPLE #PZ-8274/i, "Expected SAMPLE #PZ-8274 header inside marketing preview card");
        assert.doesNotMatch(cardText, /40%\s*faster than baseline/i, "Obsolete unsupported claim must not appear");

        // Extract Big Five trait scores rendered on the Radar view (deduplicated since Neuroticism also appears in Shadow Ring view)
        const traits = await card.evaluate(() => {
          const allowed = new Set(["Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Neuroticism"]);
          const seen = new Map();
          for (const el of Array.from(document.querySelectorAll('[data-testid="marketing-preview-trait-row"]'))) {
            const name = el.getAttribute("data-trait") || "";
            if (allowed.has(name) && !seen.has(name)) {
              seen.set(name, { name, score: Number(el.getAttribute("data-score")) });
            }
          }
          return Array.from(seen.values());
        });
        assert.equal(traits.length, 5, `Expected 5 Big Five rows in preview card, got ${traits.length}`);
        for (const t of traits) {
          assert.ok(Number.isFinite(t.score) && t.score >= 0 && t.score <= 100, `Invalid score for ${t.name}: ${t.score}`);
        }

        // Verify the two highest-scoring traits cited in the preview narrative match the actual highest scores
        const sorted = [...traits].sort((a, b) => b.score - a.score);
        const top = sorted[0];
        const second = sorted[1];
        const low = sorted[sorted.length - 1];
        assert.ok(
          cardText.includes(`${top.name} (${top.score}%)`),
          `Expected narrative to cite top trait "${top.name} (${top.score}%)" in: ${cardText}`
        );
        assert.ok(
          cardText.includes(`${second.name} (${second.score}%)`),
          `Expected narrative to cite 2nd trait "${second.name} (${second.score}%)" in: ${cardText}`
        );
        assert.ok(
          cardText.includes(`${low.name} (${low.score}%)`),
          `Expected narrative to cite lowest trait "${low.name} (${low.score}%)" in: ${cardText}`
        );

        return { top, second, low, traits };
      }
    );

    // 7. Report demo provenance badges and EN/ES locale parity
    await runCheckWithContext(
      browser,
      "7_report_demo_provenance_and_locale_parity",
      { viewport: { width: 1440, height: 900 } },
      async ({ page, diag }) => {
        await page.goto(`${BASE}/report?demo=true&lang=en`, { waitUntil: "domcontentloaded" });
        const badgeLocator = page.locator(
          "button:has-text('Directly assessed'), button:has-text('Derived interpretation')"
        );
        await badgeLocator.first().waitFor({ state: "visible", timeout: 12000 });
        await assertNoAppCrash(page, diag, "report-demo-en");
        const badges = await badgeLocator.count();
        assert.ok(badges >= 1, `Expected provenance badges on demo report, got ${badges}`);

        await page.locator("button:has-text('Directly assessed')").first().click();
        await page.locator("[role='region']").first().waitFor({ state: "visible", timeout: 5000 });
        const expanded = await page.locator("[role='region']").count();

        await page.goto(`${BASE}/report?demo=true&lang=es`, { waitUntil: "domcontentloaded" });
        await page.locator("h1, h2").first().waitFor({ state: "visible", timeout: 12000 });
        await assertNoAppCrash(page, diag, "report-demo-es");
        const esText = await page.evaluate(() => document.body.innerText);
        assert.ok(esText.length > 200, "Expected substantial Spanish report text");
        return { badges, expanded };
      }
    );

    // 8. Internal comparator: restricted in production OR full UI when authorized
    await runCheckWithContext(
      browser,
      "8_internal_comparator_gate_and_rendering",
      { viewport: { width: 1440, height: 900 } },
      async ({ page, diag }) => {
        await page.goto(`${BASE}/internal/report-comparator`, { waitUntil: "domcontentloaded" });
        await page.locator("h1").first().waitFor({ state: "visible", timeout: 10000 });
        await assertNoAppCrash(page, diag, "internal-comparator");
        const text = await page.evaluate(() => document.body.innerText);
        if (EXPECT_INTERNAL_ENABLED) {
          assert.match(text, /Report Intelligence Comparator/i);
          assert.match(text, /Divergent Explorer/i);
          assert.match(text, /Vigilant Builder/i);
          assert.match(text, /Evidence-Traceable Trait Interactions/i);
          if (ENGINE === "chromium") {
            await page.screenshot({ path: path.join(ART_DIR, "wave3e_report_comparator_1440.png") });
          }
          return "authorized-ui-rendered";
        }
        assert.match(text, /Internal QA Tool Restricted/i, `Expected production gate on /internal/report-comparator, got: ${text.slice(0, 200)}`);
        assert.doesNotMatch(text, /Divergent Explorer/i, "Internal fixture selector must not leak in production");
        return "production-gate-enforced";
      }
    );

    // 9. Assessment & Restore routes render cleanly with zero page errors
    await runCheckWithContext(
      browser,
      "9_assessment_loads_and_restore_renders",
      { viewport: { width: 1280, height: 800 } },
      async ({ page, diag }) => {
        await page.goto(`${BASE}/assessment`, { waitUntil: "domcontentloaded" });
        await page.locator("h1, h2, button").first().waitFor({ state: "visible", timeout: 10000 });
        await assertNoAppCrash(page, diag, "assessment");
        assert.ok((await page.evaluate(() => document.body.innerText.length)) > 150);

        await page.goto(`${BASE}/restore`, { waitUntil: "domcontentloaded" });
        await page.getByText(/restore|recover|email/i).first().waitFor({ state: "visible", timeout: 10000 });
        await assertNoAppCrash(page, diag, "restore");
        return "ok";
      }
    );

    // 10. Graceful degradation when WebGL2 is completely disabled AND simulated webglcontextlost
    await runCheckWithContext(
      browser,
      "10_webgl_unavailable_and_context_loss_graceful_fallback",
      { viewport: { width: 1440, height: 900 } },
      async ({ page, diag }) => {
        await page.addInitScript(() => {
          const orig = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
              return null;
            }
            return orig.call(this, type, ...args);
          };
        });

        await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
        await page.locator('[data-testid="lazy-crystalized-ball"]').scrollIntoViewIfNeeded();
        await page.waitForFunction(
          () => {
            const host = document.querySelector('[data-testid="lazy-crystalized-ball"]');
            const el = host?.querySelector('.crystalized-ball[data-webgl-component="crystalized-ball"]');
            return host?.getAttribute("data-lazy-mounted") === "true" && el?.getAttribute("data-webgl-state") === "fallback";
          },
          undefined,
          { timeout: 10000 }
        );

        await page.locator('[data-testid="lazy-laser-flow"]').scrollIntoViewIfNeeded();
        await page.waitForFunction(
          () => {
            const host = document.querySelector('[data-testid="lazy-laser-flow"]');
            const el = host?.querySelector('.laser-flow-container[data-webgl-component="laser-flow"]');
            return host?.getAttribute("data-lazy-mounted") === "true" && el?.getAttribute("data-webgl-state") === "fallback";
          },
          undefined,
          { timeout: 10000 }
        );
        await page.locator('[data-testid="marketing-preview-card"]').waitFor({ state: "visible", timeout: 10000 });

        await page.locator('[data-testid="lazy-glass-coins"]').scrollIntoViewIfNeeded();
        await page.waitForFunction(
          () => {
            const host = document.querySelector('[data-testid="lazy-glass-coins"]');
            const el = host?.querySelector('.glass-coins-container[data-webgl-component="glass-coins"]');
            return host?.getAttribute("data-lazy-mounted") === "true" && el?.getAttribute("data-webgl-state") === "fallback";
          },
          undefined,
          { timeout: 10000 }
        );

        await assertNoAppCrash(page, diag, "webgl-disabled");
        if (ENGINE === "chromium") {
          await page.locator('[data-testid="lazy-report-preview"]').scrollIntoViewIfNeeded();
          await page.screenshot({ path: path.join(ART_DIR, "wave3e_webgl_fallback_section4.png") });
        }
        return { ball: "fallback", laser: "fallback", coins: "fallback" };
      }
    );

    // 11. Simulated webglcontextlost triggers graceful fallback without crashing
    await runCheckWithContext(
      browser,
      "11_simulated_webglcontextlost_recovers_to_fallback",
      { viewport: { width: 1440, height: 900 } },
      async ({ page, diag }) => {
        await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
        await page.locator('[data-testid="lazy-laser-flow"]').scrollIntoViewIfNeeded();
        await page.waitForFunction(
          () => {
            const host = document.querySelector('[data-testid="lazy-laser-flow"]');
            const el = host?.querySelector('.laser-flow-container[data-webgl-component="laser-flow"]');
            const st = el?.getAttribute("data-webgl-state");
            return host?.getAttribute("data-lazy-mounted") === "true" && (st === "active" || st === "fallback");
          },
          undefined,
          { timeout: 12000 }
        );

        const beforeState = await page
          .locator('[data-testid="lazy-laser-flow"] .laser-flow-container[data-webgl-component="laser-flow"]')
          .first()
          .getAttribute("data-webgl-state");

        if (beforeState === "active") {
          await page.evaluate(() => {
            const canvas = document.querySelector(".laser-flow-canvas");
            if (canvas) {
              canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
            }
          });
          await page.waitForFunction(
            () => {
              const el = document.querySelector('[data-testid="lazy-laser-flow"] .laser-flow-container[data-webgl-component="laser-flow"]');
              return el?.getAttribute("data-webgl-state") === "fallback";
            },
            undefined,
            { timeout: 5000 }
          );
        }

        await assertNoAppCrash(page, diag, "webglcontextlost");
        const afterState = await page
          .locator('[data-testid="lazy-laser-flow"] .laser-flow-container[data-webgl-component="laser-flow"]')
          .first()
          .getAttribute("data-webgl-state");
        assert.equal(afterState, "fallback", `Expected laser-flow to degrade to fallback, got ${afterState}`);
        return { beforeState, afterState };
      }
    );

    // 12. Experimental 30-facet IPIP-NEO-120 deep dossier renders 3 distinct personas (Person A & B share 79% Extraversion)
    // Run in a fresh browser instance so Chromium's compositor isn't tainted by Check 11's simulated webglcontextlost.
    const browser2 = await launcher.launch({ headless: true });
    try {
      await runCheckWithContext(
        browser2,
        "12_deep_preview_30_facet_personas_render_distinctly",
        { viewport: { width: 1440, height: 900 } },
        async ({ page, diag }) => {
          const waitForPainted = () =>
            page.evaluate(
              () =>
                new Promise((resolve) =>
                  requestAnimationFrame(() => requestAnimationFrame(resolve))
                )
            );

          await page.goto(`${BASE}/report/deep-preview`, { waitUntil: "load" });
          await page.locator('[data-testid="deep-dossier-cover"]').waitFor({ state: "visible", timeout: 12000 });
          await assertNoAppCrash(page, diag, "deep-preview-a");
          await waitForPainted();

          // Wave 5C: verify cover sculpture loads cleanly (-alpha.webp), keyboard nav + 6-facet evidence drawer
          const coverImgState = await page.evaluate(async () => {
            const img = document.querySelector('[data-testid="dossier-cover-sculpture"]');
            if (!img) return { exists: false, complete: false, width: 0, src: "" };
            if (!img.complete) {
              await new Promise((res) => {
                img.addEventListener("load", res, { once: true });
                img.addEventListener("error", res, { once: true });
                setTimeout(res, 4000);
              });
            }
            return { exists: true, complete: img.complete, width: img.naturalWidth, src: img.getAttribute("src") || "" };
          });
          assert.ok(coverImgState.exists && coverImgState.complete && coverImgState.width > 0, `Cover sculpture failed to load: ${JSON.stringify(coverImgState)}`);
          assert.match(coverImgState.src, /-alpha\.webp$/, `Expected alpha cutout in Explorer, got ${coverImgState.src}`);

          // Test rapid click across Extraversion (verify strictly strengthAsset -alpha.webp, never overextension box)
          await page.locator('[data-testid="explorer-dim-EXTRAVERSION"]').click();
          await page.waitForFunction(
            () => (document.querySelector('[data-testid="dossier-cover-sculpture"]')?.getAttribute("src") || "").includes("extraversion-resonance-light-alpha.webp"),
            undefined,
            { timeout: 6000 }
          );
          const extImgSrc = await page.locator('[data-testid="dossier-cover-sculpture"]').getAttribute("src");
          assert.match(extImgSrc || "", /extraversion-resonance-light-alpha\.webp/);

          // Keyboard navigation: focus Extraversion tab -> ArrowRight -> Openness, Home -> Neuroticism, End -> Conscientiousness
          await page.locator('[data-testid="explorer-dim-EXTRAVERSION"]').focus();
          await page.keyboard.press("ArrowRight");
          await page.waitForFunction(
            () => document.querySelector('[data-testid="explorer-dim-OPENNESS"]')?.getAttribute("aria-selected") === "true",
            undefined,
            { timeout: 4000 }
          );
          await page.keyboard.press("End");
          await page.waitForFunction(
            () => document.querySelector('[data-testid="explorer-dim-CONSCIENTIOUSNESS"]')?.getAttribute("aria-selected") === "true",
            undefined,
            { timeout: 4000 }
          );

          // Open premium 6-facet evidence drawer + nested methodology details
          await page.locator('[data-testid="why-drawer-toggle"]').click();
          await page.locator('[data-testid="evidence-facet-list"]').waitFor({ state: "visible", timeout: 4000 });
          const facetRowCount = await page.locator('[data-testid^="evidence-facet-row-"]').count();
          assert.equal(facetRowCount, 6, `Expected 6 underlying facet rows in evidence drawer, got ${facetRowCount}`);
          await page.locator('[data-testid="methodology-details-toggle"]').click();
          await page.locator('[data-testid="methodology-details-body"]').waitFor({ state: "visible", timeout: 4000 });
          await page.locator('[data-testid="why-drawer-toggle"]').click();

          // Return to Agreeableness benchmark
          await page.locator('[data-testid="explorer-dim-AGREEABLENESS"]').click();
          await page.waitForTimeout(300);

          const scoreA = await page.locator('[data-testid="domain-score-EXTRAVERSION"]').innerText();
          const textA = await page.evaluate(() => document.body.innerText);
          assert.match(scoreA, /79\/100/, `Expected Person A Extraversion 79/100, got ${scoreA}`);
          assert.match(textA, /Sociable Connector Profile/i);
          assert.doesNotMatch(textA, /pending bespoke NB3|NB3 prestige plate|Tension-graded visual/i, "Internal production note leaked into customer DOM");
          assert.doesNotMatch(textA, /Switch: Sentinel|Replay Reveal|CONVERGING ASCII CURRENTS/i, "Internal prototype control leaked into customer DOM");
          if (ENGINE === "chromium") {
            await page.locator('[data-testid="toggle-lab-controls-btn"]').click();
            await page.waitForTimeout(150);
            await waitForPainted();
            await page.screenshot({ path: path.join(ART_DIR, "wave5b_dossier_100scale.png"), fullPage: false });
            await page.locator('[data-testid="toggle-lab-controls-btn"]').click();
            await page.waitForTimeout(150);
          }

          // Wave 5: verify Layer 04 Hidden Costs interactive toggle swaps copy AND sculpture src
          const hcCard = page.locator('[data-testid="hidden-cost-card-0"]');
          await hcCard.scrollIntoViewIfNeeded();
          await waitForPainted();
          const strengthSrc = await page.locator('[data-testid="hidden-cost-primary-img"]').getAttribute("src");
          const strengthCopy = await page.locator('[data-testid="hidden-cost-primary-copy"]').innerText();
          if (ENGINE === "chromium") {
            await page.screenshot({ path: path.join(ART_DIR, "wave5_hidden_costs_strength.png"), fullPage: false });
          }

          await page.locator('[data-testid="hidden-cost-tab-overextended"]').click();
          await page.waitForFunction(
            (prevSrc) => {
              const img = document.querySelector('[data-testid="hidden-cost-primary-img"]');
              return img && img.getAttribute("src") !== prevSrc;
            },
            strengthSrc,
            { timeout: 6000 }
          );
          const overImgState = await page.evaluate(async () => {
            const img = document.querySelector('[data-testid="hidden-cost-primary-img"]');
            if (!img) return { complete: false, width: 0, src: "" };
            if (!img.complete) {
              await new Promise((res) => {
                img.addEventListener("load", res, { once: true });
                img.addEventListener("error", res, { once: true });
                setTimeout(res, 4000);
              });
            }
            return { complete: img.complete, width: img.naturalWidth, src: img.getAttribute("src") || "" };
          });
          assert.ok(overImgState.complete && overImgState.width > 0, `Overextended sculpture failed to load: ${JSON.stringify(overImgState)}`);
          assert.notEqual(overImgState.src, strengthSrc, "Expected overextended tab to swap sculpture src");
          const overCopy = await page.locator('[data-testid="hidden-cost-primary-copy"]').innerText();
          assert.notEqual(overCopy, strengthCopy, "Expected overextended tab to swap copy");
          if (ENGINE === "chromium") {
            await page.screenshot({ path: path.join(ART_DIR, "wave5_hidden_costs_overextended.png"), fullPage: false });
          }

          await page.locator('[data-testid="hidden-cost-tab-watch"]').click();
          const watchCopy = await page.locator('[data-testid="hidden-cost-primary-copy"]').innerText();
          assert.notEqual(watchCopy, overCopy, "Expected watch tab to display reflection question");

          // Switch to Person B (same 79% Extraversion, opposite facet driver)
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.locator('[data-testid="persona-btn-assertive-driver"]').click();
          await page.waitForFunction(
            () => /Assertive Driver Profile/i.test(document.body.innerText),
            undefined,
            { timeout: 6000 }
          );
          const scoreB = await page.locator('[data-testid="domain-score-EXTRAVERSION"]').innerText();
          assert.match(scoreB, /79\/100/, `Expected Person B Extraversion 79/100, got ${scoreB}`);

          // Switch to Person C + Stockholm Light theme
          await page.locator('[data-testid="persona-btn-analytical-sentinel"]').click();
          await page.waitForFunction(
            () => /Analytical Sentinel/i.test(document.querySelector('[data-testid="chapter-nav-strip"]')?.textContent || ""),
            undefined,
            { timeout: 6000 }
          );
          await page.locator('[data-testid="theme-toggle-btn"]').click();
          await page.waitForTimeout(250);
          await waitForPainted();
          if (ENGINE === "chromium") {
            await page.screenshot({ path: path.join(ART_DIR, "wave5_cover_stockholm.png"), fullPage: false });
          }

          // Switch to Spanish locale and verify zero English executive/Wave 5 leaks & zero label truncation
          await page.locator('[data-testid="locale-toggle-btn"]').click();
          await page.waitForFunction(
            () => /Síntesis Ejecutiva/i.test(document.body.innerText),
            undefined,
            { timeout: 6000 }
          );
          const esLabelCheck = await page.evaluate(() => {
            const labels = Array.from(document.querySelectorAll('[data-testid^="explorer-dim-label-"]'));
            return labels.map((el) => ({
              text: el.textContent?.trim(),
              truncated: el.scrollWidth > el.clientWidth + 1,
            }));
          });
          assert.equal(esLabelCheck.length, 5, `Expected 5 ES dimension labels, got ${esLabelCheck.length}`);
          for (const lbl of esLabelCheck) {
            assert.equal(lbl.truncated, false, `Spanish dimension label truncated: ${lbl.text}`);
          }
          const esText = await page.evaluate(() => document.body.innerText);
          assert.doesNotMatch(
            esText,
            /Your highest domain|Insufficient information|When Overextended|What to Watch For|Obstacle matched|Trigger cue|Fresh-start window|The Cost of Your Strengths|Personal Development Plan|Under Pressure/i,
            "English leak in ES /report/deep-preview"
          );
          if (ENGINE === "chromium") {
            await page.locator("#ch-09").scrollIntoViewIfNeeded();
            await page.waitForTimeout(200);
            await page.screenshot({ path: path.join(ART_DIR, "wave5_operating_manual_es.png"), fullPage: false });
          }

          // Toggle back to EN + Compare 2 Personas mode
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.locator('[data-testid="locale-toggle-btn"]').click();
          await page.locator('[data-testid="compare-mode-btn"]').click();
          await page.locator('[data-testid="compare-mode-panel"]').waitFor({ state: "visible", timeout: 6000 });

          const overflowDesktop = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth
          );
          assert.ok(overflowDesktop <= 1, `Desktop overflow on /report/deep-preview: ${overflowDesktop}px`);

          // Mobile 360px check on Single dossier view
          await page.locator('[data-testid="compare-mode-btn"]').click();
          await page.locator('[data-testid="deep-dossier-cover"]').waitFor({ state: "visible", timeout: 6000 });
          await page.setViewportSize({ width: 360, height: 800 });
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(250);
          const overflowMobile = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth
          );
          assert.ok(overflowMobile <= 1, `Mobile 360px overflow on /report/deep-preview: ${overflowMobile}px`);
          if (ENGINE === "chromium") {
            await page.screenshot({ path: path.join(ART_DIR, "wave5_mobile_360.png"), fullPage: false });
          }

          return { scoreA, scoreB, overflowDesktop, overflowMobile, coverSrc: coverImgState.src, overSrc: overImgState.src };
        }
      );
    } finally {
      await browser2.close();
    }
  } finally {
    await browser.close();
  }

  const failed = checks.filter((c) => !c.ok);
  const summaryPath = path.join(ART_DIR, `runtime-qa-${ENGINE}.json`);
  fs.writeFileSync(
    summaryPath,
    JSON.stringify({ engine: ENGINE, expectInternalEnabled: EXPECT_INTERNAL_ENABLED, checks, failedCount: failed.length }, null, 2)
  );
  console.log(`\nSummary (${ENGINE}): ${checks.length - failed.length}/${checks.length} passed -> ${summaryPath}`);
  if (failed.length > 0) process.exit(1);
})();
