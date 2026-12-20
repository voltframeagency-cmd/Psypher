import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("C:/Users/mahdi/.gemini/antigravity-ide/scratch/filekit/node_modules/playwright");

const ART_DIR = "C:/Users/mahdi/.gemini/antigravity/brain/a4226b75-bae0-4692-8408-3050158f0a3d";
const BASE = "http://localhost:3000";
const TIMESTAMPS = [0, 250, 500, 750, 1000, 1250, 1500, 1800, 2500];

(async () => {
  const browser = await chromium.launch({ headless: true });

  // 1. 9-frame transition filmstrip
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  const warnings = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
    if (m.type() === "warning" && m.text().includes("GSAP")) warnings.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);

  const lfY = await page.evaluate(() => {
    const el = document.querySelector(".laser-flow-container");
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });

  // Jump cleanly into Section 4 and capture exact relative elapsed frames
  const results = [];
  await page.evaluate((y) => window.scrollTo({ top: Math.max(0, y + 60), behavior: "instant" }), lfY);
  const start = Date.now();
  for (const ms of TIMESTAMPS) {
    const wait = Math.max(0, ms - (Date.now() - start));
    if (wait > 0) await page.waitForTimeout(wait);
    const metrics = await page.evaluate(() => {
      const container = document.querySelector("#__next") || document.querySelector("main") || document.body.firstElementChild;
      const navPill = document.querySelector(".nav-links-pill");
      const navItem = document.querySelector(".nav-item");
      const card = document.querySelector(".report-card");
      const c = document.querySelector(".laser-flow-canvas");
      const gl = c ? c.getContext("webgl2") : null;
      const p = gl ? gl.getParameter(gl.CURRENT_PROGRAM) : null;
      return {
        bg: container ? getComputedStyle(container).backgroundColor : null,
        navPillBg: navPill ? getComputedStyle(navPill).backgroundColor : null,
        navColor: navItem ? getComputedStyle(navItem).color : null,
        cardOpacity: card ? getComputedStyle(card).opacity : null,
        bloom: p ? Array.from(gl.getUniform(p, gl.getUniformLocation(p, "uIntro")))[1] : null,
      };
    });
    const outPath = path.join(ART_DIR, `laser_film_${String(ms).padStart(4, "0")}ms.png`);
    await page.screenshot({ path: outPath });
    results.push({ ms, ...metrics });
  }

  // 2. Fast scroll, reverse scroll, repeated entry, window resize
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(250);
  await page.evaluate((y) => window.scrollTo({ top: y + 60, behavior: "instant" }), lfY);
  await page.waitForTimeout(250);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(250);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  const edgeState = await page.evaluate(() => {
    const c = document.querySelector(".laser-flow-canvas");
    const gl = c ? c.getContext("webgl2") : null;
    return {
      canvasSize: c ? [c.width, c.height] : null,
      contextLost: gl ? gl.isContextLost() : null,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  await context.close();

  // 3. Reduced motion check (0 neural frames downloaded)
  const rmCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const rmPage = await rmCtx.newPage();
  const rmNeuralUrls = [];
  rmPage.on("request", (req) => {
    if (req.url().includes("neural_sequence")) rmNeuralUrls.push(req.url());
  });
  await rmPage.goto(BASE, { waitUntil: "networkidle" });
  await rmPage.evaluate((y) => window.scrollTo({ top: y + 60, behavior: "instant" }), lfY);
  await rmPage.waitForTimeout(400);
  await rmCtx.close();

  // 4. Short video walkthrough recording (WebM)
  const vidDir = path.join(ART_DIR, "scratch");
  fs.mkdirSync(vidDir, { recursive: true });
  const vidCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: vidDir, size: { width: 1280, height: 720 } },
  });
  const vidPage = await vidCtx.newPage();
  await vidPage.goto(BASE, { waitUntil: "networkidle" });
  await vidPage.waitForTimeout(500);
  const targetY = await vidPage.evaluate(() => {
    const el = document.querySelector(".laser-flow-container");
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });
  await vidPage.evaluate((y) => window.scrollTo({ top: Math.max(0, y - 500), behavior: "instant" }), targetY);
  await vidPage.waitForTimeout(400);
  await vidPage.evaluate((y) => window.scrollTo({ top: y + 50, behavior: "smooth" }), targetY);
  await vidPage.waitForTimeout(1800);
  await vidPage.evaluate((y) => window.scrollTo({ top: Math.max(0, y - 600), behavior: "smooth" }), targetY);
  await vidPage.waitForTimeout(900);
  await vidPage.evaluate((y) => window.scrollTo({ top: y + 50, behavior: "instant" }), targetY);
  await vidPage.waitForTimeout(900);
  const videoPath = await vidPage.video().path();
  await vidCtx.close();
  const finalVid = path.join(ART_DIR, "laserflow_transition_walkthrough.webm");
  fs.copyFileSync(videoPath, finalVid);

  await browser.close();

  console.log(JSON.stringify({
    filmstrip: results,
    edgeState,
    reducedMotionNeuralRequests: rmNeuralUrls.length,
    videoPath: finalVid,
    errors,
    gsapWarnings: warnings,
  }, null, 2));
})();
