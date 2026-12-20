import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { firefox } = require("C:/Users/mahdi/.gemini/antigravity-ide/scratch/filekit/node_modules/playwright");

async function testConfig(label, options) {
  const t0 = Date.now();
  let browser;
  const run = (async () => {
    browser = await firefox.launch(options);
    const launchMs = Date.now() - t0;
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const ctxMs = Date.now() - t0;
    const page = await ctx.newPage();
    const pageMs = Date.now() - t0;
    await page.goto("about:blank");
    const blankMs = Date.now() - t0;
    await page.goto("http://localhost:3000/privacy", { waitUntil: "domcontentloaded", timeout: 8000 });
    const privacyMs = Date.now() - t0;
    return { label, status: "pass", launchMs, ctxMs, pageMs, blankMs, privacyMs };
  })();

  try {
    return await Promise.race([
      run,
      new Promise((_, rej) => setTimeout(() => rej(new Error("exceeded 12000ms")), 12000)),
    ]);
  } catch (err) {
    return { label, status: "timeout_or_error", elapsedMs: Date.now() - t0, error: err.message };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

(async () => {
  const out = [];
  out.push(await testConfig("default_headless", { headless: true }));
  out.push(
    await testConfig("software_webrender_no_webgl", {
      headless: true,
      firefoxUserPrefs: {
        "gfx.webrender.software": true,
        "layers.acceleration.disabled": true,
        "webgl.disabled": true,
      },
    })
  );
  console.log(JSON.stringify(out, null, 2));
})();
