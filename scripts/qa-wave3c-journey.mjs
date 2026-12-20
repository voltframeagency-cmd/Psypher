import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("C:/Users/mahdi/.gemini/antigravity-ide/scratch/filekit/node_modules/playwright");

const BASE = "http://localhost:3000";
const ART_DIR = "C:/Users/mahdi/.gemini/antigravity/brain/a4226b75-bae0-4692-8408-3050158f0a3d";

(async () => {
  const browser = await chromium.launch({ headless: true });
  const result = {};

  // 1. Mobile cold: assert 0 bytes of hero-bg.mp4 and 0 neural frames
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mCtx.newPage();
  const mReqs = [];
  mPage.on("request", (req) => mReqs.push(req.url()));
  await mPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await mPage.waitForTimeout(800);
  result.mobileMediaCheck = {
    mp4Requests: mReqs.filter((u) => u.includes("hero-bg.mp4")),
    neuralRequests: mReqs.filter((u) => u.includes("neural_sequence")),
    oglChunkRequests: mReqs.filter((u) => u.includes("ogl") || u.includes("0o59ac8426icc")),
  };
  await mCtx.close();

  // 2. Desktop Section 4 L1 clean overlap screenshot + Visual Gallery L1/L2/L3 in-context
  const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const dPage = await dCtx.newPage();
  await dPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const lfY = await dPage.evaluate(() => {
    const el = document.querySelector(".report-card");
    return el ? el.getBoundingClientRect().top + window.scrollY - 120 : 0;
  });
  await dPage.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), lfY);
  await dPage.waitForTimeout(1200);
  await dPage.screenshot({ path: `${ART_DIR}/wave3c_section4_l1_clean.png` });

  await dPage.goto(`${BASE}/visual-gallery`, { waitUntil: "networkidle" });
  await dPage.evaluate(() => {
    const h = Array.from(document.querySelectorAll("h2")).find((el) =>
      el.textContent?.includes("03B")
    );
    if (h) h.scrollIntoView({ behavior: "instant", block: "start" });
  });
  await dPage.waitForTimeout(400);
  await dPage.screenshot({ path: `${ART_DIR}/wave3c_locks_in_context.png` });

  // 3. Expired Report 410 tests (both ?token= and cookie path)
  await dPage.route("**/api/report**", (route) =>
    route.fulfill({
      status: 410,
      contentType: "application/json",
      body: JSON.stringify({
        error: "Your report access link has expired. Request a new private link at /restore.",
        code: "REPORT_EXPIRED",
      }),
    })
  );
  await dPage.goto(`${BASE}/report?token=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa`, {
    waitUntil: "domcontentloaded",
  });
  await dPage.waitForTimeout(600);
  const tokenText = await dPage.evaluate(() => document.body.innerText);
  await dPage.screenshot({ path: `${ART_DIR}/wave3c_report_expired_state.png` });

  await dPage.goto(`${BASE}/report`, { waitUntil: "domcontentloaded" });
  await dPage.waitForTimeout(600);
  const cookieText = await dPage.evaluate(() => document.body.innerText);
  await dPage.unroute("**/api/report**");

  result.expiredReportChecks = {
    tokenPathShowsExpired: /Report Access Expired/i.test(tokenText),
    tokenPathShowsRestoreCta: /Request New Magic Link/i.test(tokenText),
    cookiePathShowsExpired: /Report Access Expired/i.test(cookieText),
    cookiePathShowsRestoreCta: /Request New Magic Link/i.test(cookieText),
  };

  await dCtx.close();
  await browser.close();
  console.log(JSON.stringify(result, null, 2));
})();
